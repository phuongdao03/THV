import { lstatSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Read metadata directly so a parent node_modules cannot mask a missing install.
function readMetadata(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return null;
    throw new Error(`Cannot read package metadata at ${path}`);
  }
}

// Compare the declared specs, not resolved versions. A stale lock can still
// agree with an old install. Never log specs, which can contain private URLs.
function readCheckedLock(dir) {
  const packages = readMetadata(join(dir, "package-lock.json"))?.packages;
  const root = packages?.[""];
  const manifest = readMetadata(join(dir, "package.json"));
  if (!root || !manifest) {
    console.error(
      `${dir}: missing ${!root ? "lockfile or root entry" : "package.json"}`,
    );
    process.exitCode = 1;
    return null;
  }
  for (const group of [
    "dependencies",
    "devDependencies",
    "optionalDependencies",
    "peerDependencies",
  ]) {
    const declared = manifest[group] ?? {};
    const locked = root[group] ?? {};
    for (const name of Object.keys({ ...declared, ...locked })) {
      if (
        typeof declared[name] !== "string" ||
        declared[name] !== locked[name]
      ) {
        console.error(`${dir} ${group} ${name}: manifest/lock mismatch`);
        process.exitCode = 1;
      }
    }
  }
  return packages;
}

// Next traces a subset of the frontend install. Check only package roots,
// never application code or package.json files inside a package's dist tree.
function checkStandalone(dir, sharpTarget) {
  const packages = readCheckedLock("frontend");
  if (!packages) return;
  if (!packages["node_modules/next"]?.version) {
    throw new Error("Missing frontend lock entry for next");
  }
  let foundNext = false;
  let matched = 0;
  let total = 0;
  function fail(key, reason) {
    console.error(`${key}: ${reason}`);
    process.exitCode = 1;
  }
  function visit(folder, scope = "") {
    const path = join(dir, folder);
    if (!lstatSync(path, { throwIfNoEntry: false })?.isDirectory()) {
      fail(folder, "expected a physical directory");
      return;
    }
    for (const entry of readdirSync(path, { withFileTypes: true })) {
      if (entry.name === ".bin" || entry.name === ".package-lock.json")
        continue;
      const key = `${folder}/${entry.name}`;
      if (!entry.isDirectory()) {
        fail(key, "expected a physical package directory");
        continue;
      }
      if (!scope && entry.name.startsWith("@")) {
        visit(key, entry.name + "/");
        continue;
      }
      total++;
      if (key === "node_modules/next") foundNext = true;
      const expected = packages[key];
      const manifest = join(dir, key, "package.json");
      try {
        const actual = lstatSync(manifest, { throwIfNoEntry: false })?.isFile()
          ? readMetadata(manifest)
          : null;
        if (!expected) fail(key, "missing lock entry");
        else if (!actual) fail(key, "missing package metadata");
        else if (actual.name !== (expected.name ?? scope + entry.name))
          fail(key, "package name mismatch");
        else if (!expected.version || expected.version !== actual.version)
          fail(key, "version mismatch");
        else matched++;
      } catch {
        fail(key, "invalid package metadata");
      }
      const nested = key + "/node_modules";
      if (lstatSync(join(dir, nested), { throwIfNoEntry: false }))
        visit(nested);
    }
  }
  visit("node_modules");
  if (!foundNext) {
    fail("node_modules/next", "missing standalone runtime");
  }
  console.log(
    `standalone: ${matched}/${total} package names and versions match`,
  );
  if (sharpTarget && !process.exitCode)
    checkSharp(dir, sharpTarget, packages, fail);
}

// Compare with a clean install for the same target, without loading native code.
function checkSharp(dir, target, packages, fail) {
  if (!/^(?:win32|linuxmusl|linux)-[a-z0-9]+$/.test(target)) {
    fail("Sharp", "unsupported target");
    return;
  }
  const addon = `@img/sharp-${target}`;
  const windows = target.startsWith("win32-");
  const vips = windows ? addon : `@img/sharp-libvips-${target}`;
  const stat = (path) => lstatSync(path, { throwIfNoEntry: false });
  function matches(source, path) {
    const actual = stat(path);
    return (
      actual?.isFile() &&
      actual.size > 0 &&
      actual.size === stat(source)?.size &&
      readFileSync(source).equals(readFileSync(path))
    );
  }
  let count = 0;
  try {
    for (const name of new Set(["sharp", addon, vips])) {
      const key = "node_modules/" + name;
      const reference = join("frontend", key);
      const shipped = join(dir, key);
      const metadata = readMetadata(join(reference, "package.json"));
      if (
        !packages[key]?.version ||
        metadata?.name !== name ||
        metadata.version !== packages[key].version
      ) {
        fail(key, "missing or mismatched Sharp reference");
        return;
      }
      // Standalone traversal already checked all present package roots.
      if (!stat(shipped)?.isDirectory()) {
        fail(key, "missing Sharp package");
        return;
      }
      if (name === "sharp") continue;
      if (name === addon) {
        // Pinned Sharp 0.35.5 loads the platform binding through this bridge.
        // Never follow a path supplied by the artifact or execute its loader.
        const installed = readMetadata(join(shipped, "package.json"));
        if (
          metadata.exports?.["./sharp.node"] !== "./index.cjs" ||
          installed.exports?.["./sharp.node"] !== "./index.cjs" ||
          !matches(join(reference, "index.cjs"), join(shipped, "index.cjs"))
        ) {
          fail(key, "missing or different Sharp loader");
          return;
        }
      }
      const lib = join(reference, "lib");
      const files = readdirSync(lib, { withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => entry.name);
      const bindings =
        name === addon ? files.filter((file) => file.endsWith(".node")) : [];
      const libraries =
        name === vips
          ? files.filter((file) =>
              windows
                ? /^libvips.*\.dll$/i.test(file)
                : /^libvips.*\.so(?:\.\d+)*$/.test(file),
            )
          : [];
      if (
        (name === addon && !bindings.length) ||
        (name === vips && !libraries.length)
      ) {
        fail(key, "incomplete Sharp reference");
        return;
      }
      const dest = join(shipped, "lib");
      for (const file of [...bindings, ...libraries]) {
        const path = join(dest, file);
        const source = join(lib, file);
        if (!stat(dest)?.isDirectory() || !matches(source, path)) {
          fail(`${key}/lib/${file}`, "missing or different binary");
        } else count++;
      }
    }
  } catch {
    fail("Sharp", "cannot read reference or standalone files");
    return;
  }
  if (!process.exitCode)
    console.log(`${target}: ${count} Sharp binaries match`);
}

const args = process.argv.slice(2);
if (args.length) {
  const withSharp =
    args.length === 4 && args[2] === "--sharp-target" && args[3];
  if (
    (args.length !== 2 && !withSharp) ||
    args[0] !== "--standalone" ||
    !args[1]
  ) {
    console.error(
      "Usage: npm run check:installed -- --standalone <directory> [--sharp-target <platform-arch>]",
    );
    process.exitCode = 1;
  } else {
    checkStandalone(args[1], args[3]);
  }
} else {
  for (const dir of [".", "frontend", "contracts"]) checkDirectVersions(dir);
}

function checkDirectVersions(dir) {
  const packages = readCheckedLock(dir);
  if (!packages) return;
  const root = packages[""];
  const names = Object.keys({
    ...root?.dependencies,
    ...root?.devDependencies,
  });
  if (!names.length) {
    console.error(`${dir}: missing lockfile or direct dependency declarations`);
    process.exitCode = 1;
    return;
  }

  let matched = 0;
  for (const name of names) {
    const key = `node_modules/${name}`;
    const expected = packages[key];
    const actual = readMetadata(join(dir, key, "package.json"));
    if (actual && actual.name !== (expected?.name ?? name)) {
      console.error(`${dir} ${name}: package name mismatch`);
      process.exitCode = 1;
    } else if (expected?.version && expected.version === actual?.version) {
      matched++;
    } else {
      console.error(
        `${dir} ${name}: locked ${expected?.version ?? "missing"}, installed ${actual?.version ?? "missing"}`,
      );
      process.exitCode = 1;
    }
  }
  console.log(`${dir}: ${matched}/${names.length} direct versions match`);
}
