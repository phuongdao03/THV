import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";

test("frontend Docker context excludes local scratch and runtime directories", () => {
  const rules = readFileSync("frontend/.dockerignore", "utf8").split(/\r?\n/);
  for (const dir of [".tmp", ".codex-runtime", ".next.*", ".next_*"]) {
    assert.ok(rules.includes(dir), `Exclude ${dir} from the frontend build`);
  }
});

/** @param {string} path */
const readJson = (path) => JSON.parse(readFileSync(path, "utf8"));

/** @param {string} root */
const sourceFiles = (root) =>
  readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => `${entry.parentPath}/${entry.name}`.replaceAll("\\", "/"))
    .filter((path) => /\.(py|ts|tsx)$/.test(path));

const approvedRootEntries = new Set([
  ".editorconfig",
  ".env.example",
  ".firebaserc.example",
  ".gitattributes",
  ".github",
  ".gitignore",
  ".gitleaksignore",
  ".gitleaks.toml",
  ".node-version",
  ".npmrc",
  ".nvmrc",
  ".prettierignore",
  ".prettierrc.json",
  ".python-version",
  "AGENTS.md",
  "README.md",
  "SECURITY.md",
  "backend",
  "compose.yaml",
  "contracts",
  "docs",
  "frontend",
  "infrastructure",
  "package-lock.json",
  "package.json",
  "tests",
  "vercel.json",
]);
const generatedDirectoryNames = new Set([
  "__pycache__",
  ".mypy_cache",
  ".next",
  ".pytest_cache",
  ".ruff_cache",
  "coverage",
  "node_modules",
  "playwright-report",
  "test-results",
]);
const isGeneratedDirectoryName = (segment) =>
  generatedDirectoryNames.has(segment) ||
  /^\.next(?:[-_]|$)/i.test(segment) ||
  /^\.pytest(?:[-_]|$)/i.test(segment) ||
  /^\.mypy(?:[-_]|$)/i.test(segment) ||
  /^\.ruff(?:[-_]|$)/i.test(segment) ||
  /^\.tmp(?:[-_]|$)/i.test(segment) ||
  segment === ".runtime";
const largeFileReviewLimit = 25 * 1024 * 1024;
const largeFileAllowlist = new Set([
  // Retained as source media; this file is not copied into the frontend image.
  "docs/design/source-assets/tinh-hoa-viet-15-year-intro.mp4",
]);
const validAmbiguousFilenameAllowlist = new Set([
  "infrastructure/scripts/validate-backup.sh",
]);

/** @returns {string[]} */
const repositoryPaths = () =>
  execFileSync(
    "git",
    ["ls-files", "--cached", "--others", "--exclude-standard", "-z"],
    { encoding: "utf8" },
  )
    .split("\0")
    .filter((path) => path && existsSync(path))
    .map((path) => path.replaceAll("\\", "/"));

/** @param {string[]} paths */
const repositoryHygieneViolations = (paths) =>
  paths.flatMap((path) => {
    const segments = path.split("/");
    const filename = segments.at(-1) ?? path;
    const stem = filename.replace(/\.[^.]+$/, "");
    const violations = [];

    if (
      segments.length === 1 &&
      /\.(avif|gif|jpe?g|png|svg|webp|mp4|mov|webm|woff2?|ttf|otf|eot)$/i.test(
        filename,
      )
    ) {
      violations.push(`${path}: runtime or design asset at repository root`);
    }
    if (!approvedRootEntries.has(segments[0])) {
      violations.push(`${path}: root entry ${segments[0]} is not allowlisted`);
    }
    if (segments.some(isGeneratedDirectoryName)) {
      violations.push(`${path}: generated output or cache is tracked`);
    }
    if (/^ChatGPT Image\s/i.test(filename)) {
      violations.push(`${path}: default image-generator filename`);
    }
    if (
      !validAmbiguousFilenameAllowlist.has(path) &&
      /(?:^|[-_. ])(?:final|copy|backup|temp|tmp)\d*$/i.test(stem)
    ) {
      violations.push(`${path}: temporary or ambiguous filename suffix`);
    }
    if (/\.(log|pyc|pyo)$/i.test(filename)) {
      violations.push(`${path}: generated log or bytecode file`);
    }

    return violations;
  });

test("defines the required monorepo roots", () => {
  for (const directory of [
    "frontend",
    "backend",
    "contracts",
    "infrastructure",
  ]) {
    assert.equal(statSync(directory).isDirectory(), true);
  }
});

for (const dir of [".", "frontend", "contracts"]) {
  test(`${dir} direct dependencies agree with the npm lockfile`, () => {
    const manifest = readJson(`${dir}/package.json`);
    const { packages } = readJson(`${dir}/package-lock.json`);
    for (const group of ["dependencies", "devDependencies"]) {
      const declared = manifest[group] ?? {};
      assert.deepEqual(packages[""][group] ?? {}, declared, group);
      for (const [name, spec] of Object.entries(declared)) {
        const locked = packages[`node_modules/${name}`];
        assert.ok(locked?.version, `Missing locked version for ${name}`);
        if (/^\d+\.\d+\.\d+$/.test(spec)) {
          assert.equal(locked.version, spec, name);
        }
      }
    }
  });
}

test("installed version check detects drift and missing scoped packages offline", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "thv-versions-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const check = () =>
    spawnSync(
      process.execPath,
      [resolve("infrastructure/scripts/check-installed-versions.mjs")],
      { cwd, encoding: "utf8" },
    );
  const name = "@example/tool";
  const installed = "node_modules/@example/tool";
  for (const dir of [".", "frontend", "contracts"]) {
    mkdirSync(join(cwd, dir, installed), { recursive: true });
    const alias = dir === "contracts";
    const declarations = {
      [dir === "frontend" ? "dependencies" : "devDependencies"]: {
        [name]: alias ? "npm:other-tool@1.2.0" : "^1.0.0",
      },
    };
    writeFileSync(join(cwd, dir, "package.json"), JSON.stringify(declarations));
    writeFileSync(
      join(cwd, dir, "package-lock.json"),
      JSON.stringify({
        packages: {
          "": declarations,
          [installed]: {
            name: alias ? "other-tool" : undefined,
            version: "1.2.0",
          },
        },
      }),
    );
    writeFileSync(
      join(cwd, dir, installed, "package.json"),
      JSON.stringify({ name: alias ? "other-tool" : name, version: "1.2.0" }),
    );
  }
  const clean = check();
  assert.equal(clean.status, 0, clean.stderr);
  const tool = join(cwd, "frontend", installed, "package.json");
  writeFileSync(tool, JSON.stringify({ name: "other-tool", version: "1.2.0" }));
  const wrongName = check();
  assert.equal(wrongName.status, 1);
  assert.match(wrongName.stderr, /frontend.*@example\/tool.*name mismatch/);
  writeFileSync(tool, JSON.stringify({ name, version: "1.2.0" }));
  const manifest = join(cwd, "frontend/package.json");
  const original = readFileSync(manifest);
  writeFileSync(
    manifest,
    JSON.stringify({
      dependencies: { [name]: "fixture-range", added: "1" },
    }),
  );
  const stale = check();
  assert.equal(stale.status, 1);
  assert.match(stale.stderr, /frontend.*dependencies.*@example\/tool/);
  assert.match(stale.stderr, /frontend.*dependencies.*added/);
  assert.doesNotMatch(stale.stderr, /fixture-range/);
  rmSync(manifest);
  const absent = check();
  assert.equal(absent.status, 1);
  assert.match(absent.stderr, /frontend.*missing package.json/);
  writeFileSync(manifest, original);
  writeFileSync(
    join(cwd, "frontend", installed, "package.json"),
    JSON.stringify({ name, version: "1.1.0" }),
  );
  rmSync(join(cwd, "contracts", installed, "package.json"));
  const drift = check();
  assert.equal(drift.status, 1);
  assert.match(drift.stderr, /frontend.*@example\/tool.*1\.2\.0.*1\.1\.0/);
  assert.match(drift.stderr, /contracts.*@example\/tool.*missing/);
  rmSync(join(cwd, "package-lock.json"));
  const missingLock = check();
  assert.equal(missingLock.status, 1);
  assert.match(missingLock.stderr, /missing lockfile/);
});

for (const target of ["win32-x64", "linuxmusl-x64"]) {
  test(`standalone checks Sharp binaries against the build install on ${target}`, (t) => {
    const cwd = mkdtempSync(join(tmpdir(), "thv-sharp-"));
    t.after(() => rmSync(cwd, { recursive: true, force: true }));
    const check = () =>
      spawnSync(
        process.execPath,
        [
          resolve("infrastructure/scripts/check-installed-versions.mjs"),
          "--standalone",
          "bundle",
          "--sharp-target",
          target,
        ],
        { cwd, encoding: "utf8" },
      );
    const addon = `@img/sharp-${target}`;
    const vips =
      target === "win32-x64" ? addon : `@img/sharp-libvips-${target}`;
    const packages = { "": {} };
    for (const name of new Set(["next", "sharp", addon, vips])) {
      const key = "node_modules/" + name;
      packages[key] = { version: "1.0.0" };
      for (const root of ["frontend", "bundle"]) {
        const dir = join(cwd, root, key);
        mkdirSync(join(dir, "lib"), { recursive: true });
        const exports =
          name === addon ? { "./sharp.node": "./index.cjs" } : undefined;
        writeFileSync(
          join(dir, "package.json"),
          JSON.stringify({ name, version: "1.0.0", exports }),
        );
      }
    }
    writeFileSync(join(cwd, "frontend/package.json"), "{}");
    writeFileSync(
      join(cwd, "frontend/package-lock.json"),
      JSON.stringify({ packages }),
    );
    const lib = join(
      "node_modules",
      vips,
      "lib",
      target === "win32-x64" ? "libvips-42.dll" : "libvips-cpp.so.8.18.7",
    );
    for (const root of ["frontend", "bundle"]) {
      writeFileSync(
        join(cwd, root, "node_modules", addon, "index.cjs"),
        "throw new Error('never execute')",
      );
      writeFileSync(
        join(cwd, root, "node_modules", addon, "lib", "sharp.node"),
        "addon",
      );
    }
    assert.notEqual(check().status, 0, "incomplete reference");
    writeFileSync(join(cwd, "frontend", lib), "correct");
    const missing = check();
    assert.equal(missing.status, 1);
    assert.match(missing.stderr, /missing or different binary/);
    writeFileSync(join(cwd, "bundle", lib), "changed");
    assert.equal(check().status, 1);
    writeFileSync(join(cwd, "bundle", lib), "correct");
    const clean = check();
    assert.equal(clean.status, 0, clean.stderr);
    assert.match(clean.stdout, /2 Sharp binaries match/);
    const loader = join(cwd, "bundle/node_modules", addon, "index.cjs");
    writeFileSync(loader, "changed");
    assert.equal(check().status, 1, "changed loader");
    rmSync(loader);
    const missingLoader = check();
    assert.equal(missingLoader.status, 1);
    assert.match(missingLoader.stderr, /Sharp loader/);
    writeFileSync(loader, "throw new Error('never execute')");
    writeFileSync(
      join(cwd, "frontend/node_modules", addon, "package.json"),
      JSON.stringify({ name: addon, version: "2.0.0" }),
    );
    const mismatch = check();
    assert.equal(mismatch.status, 1);
    assert.match(mismatch.stderr, /mismatched Sharp reference/);
  });
}

test("standalone check compares shipped packages at their exact lock paths", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "thv-standalone-check-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const check = (bundle = "bundle") =>
    spawnSync(
      process.execPath,
      [
        resolve("infrastructure/scripts/check-installed-versions.mjs"),
        "--standalone",
        bundle,
      ],
      { cwd, encoding: "utf8" },
    );
  const next = "node_modules/next";
  const nested = next + "/node_modules/@example/adapter";
  mkdirSync(join(cwd, "frontend"));
  const manifest = join(cwd, "frontend/package.json");
  const declarations = { dependencies: { next: "1.0.0" } };
  writeFileSync(manifest, JSON.stringify(declarations));
  writeFileSync(
    join(cwd, "frontend/package-lock.json"),
    JSON.stringify({
      packages: {
        "": declarations,
        [next]: { version: "1.0.0" },
        [nested]: { version: "2.0.0" },
        "node_modules/@example/adapter": { version: "3.0.0" },
      },
    }),
  );
  const ship = (key, name, version) => {
    const dir = join(cwd, "bundle", key);
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "package.json"), JSON.stringify({ name, version }));
  };
  ship(next, "next", "1.0.0");
  ship(nested, "@example/adapter", "2.0.0");
  const clean = check();
  assert.equal(clean.status, 0, clean.stderr);
  assert.match(clean.stdout, /2\/2/);
  writeFileSync(
    manifest,
    JSON.stringify({ devDependencies: { next: "1.0.0" } }),
  );
  const moved = check();
  assert.equal(moved.status, 1);
  assert.match(moved.stderr, /dependencies.*next/);
  assert.match(moved.stderr, /devDependencies.*next/);
  writeFileSync(manifest, JSON.stringify(declarations));
  rmSync(join(cwd, "bundle", nested, "package.json"));
  const missing = check();
  assert.equal(missing.status, 1);
  assert.match(missing.stderr, /adapter.*missing package metadata/);
  ship(nested, "@example/adapter", "3.0.0");
  ship("node_modules/extra", "extra", "1.0.0");
  const drift = check();
  assert.equal(drift.status, 1);
  assert.match(drift.stderr, /next\/node_modules\/@example\/adapter.*version/);
  assert.match(drift.stderr, /extra.*lock/);
  ship(next, "different", "1.0.0");
  writeFileSync(
    join(cwd, "bundle", nested, "package.json"),
    "invalid-metadata",
  );
  const bad = check();
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /next.*name/);
  assert.match(bad.stderr, /adapter.*metadata/);
  assert.doesNotMatch(bad.stderr, /invalid-metadata/);
  const empty = mkdtempSync(join(cwd, "empty-"));
  mkdirSync(join(empty, "node_modules"));
  const noRuntime = check(empty);
  assert.equal(noRuntime.status, 1);
  assert.match(noRuntime.stderr, /missing standalone runtime/);
});

test("pins the root JavaScript toolchain and exposes quality scripts", () => {
  const packageJson = readJson("package.json");

  assert.equal(packageJson.engines.node, "24.18.0");
  assert.equal(packageJson.packageManager, "npm@11.16.0");
  assert.equal(packageJson.devDependencies.prettier, "3.6.2");
  assert.equal(packageJson.devDependencies.typescript, "5.9.3");

  for (const script of ["format", "lint", "typecheck", "test"]) {
    assert.equal(typeof packageJson.scripts[script], "string");
  }
  assert.equal(
    packageJson.scripts.test,
    "npm run test:root && npm run test:frontend && npm run test:backend",
  );
  assert.equal(
    packageJson.scripts["test:root"],
    "node --test tests/repository-structure.test.mjs",
  );
});

test("enables strict checks for TypeScript and Python", () => {
  const tsconfig = readJson("frontend/tsconfig.json");
  const pyproject = readFileSync("backend/pyproject.toml", "utf8");

  assert.equal(tsconfig.compilerOptions.strict, true);
  assert.equal(tsconfig.compilerOptions.noEmit, true);
  assert.match(pyproject, /requires-python = "==3\.12\.13"/);
  assert.match(pyproject, /\[tool\.mypy\][\s\S]*strict = true/);
  assert.match(pyproject, /\[tool\.ruff\][\s\S]*target-version = "py312"/);
});

test("ignores local secrets and documents local validation", () => {
  const gitignore = readFileSync(".gitignore", "utf8");
  const readme = readFileSync("README.md", "utf8");

  assert.match(gitignore, /^\.env\*$/m);
  assert.match(gitignore, /^!\.env\.example$/m);
  assert.match(gitignore, /^!infrastructure\/\.env\.staging\.example$/m);
  assert.match(gitignore, /^\*\.pem$/m);
  assert.match(gitignore, /^client_secret_\*\.json$/m);
  assert.match(gitignore, /^firebase-service-account\*\.json$/m);
  assert.match(gitignore, /^\*firebase-adminsdk\*\.json$/m);
  assert.match(gitignore, /^service-account\*\.json$/m);
  assert.match(readme, /npm ci/);
  assert.match(readme, /npm run lint/);
  assert.match(readme, /npm run typecheck/);
  assert.match(readme, /npm test/);
});

test("pins a redacted full-history secret scan with a synthetic canary", () => {
  const workflow = readFileSync(".github/workflows/delivery.yml", "utf8");
  const scanner = readFileSync(
    "infrastructure/scripts/verify-gitleaks.sh",
    "utf8",
  );
  const config = readFileSync(".gitleaks.toml", "utf8");

  assert.match(workflow, /name: Secret scan/);
  assert.match(workflow, /fetch-depth: 0/);
  assert.match(workflow, /infrastructure\/scripts\/verify-gitleaks\.sh/);
  assert.match(scanner, /ghcr\.io\/gitleaks\/gitleaks:v8\.30\.1/);
  assert.match(scanner, /gitleaks[^\n]*git|\"\$\{scanner_image\}\" git/);
  assert.match(scanner, /--redact/);
  assert.match(scanner, /synthetic canary/i);
  assert.match(scanner, /--exit-code 42\s*\\\s*\/fixture/);
  assert.match(scanner, /canary_status\}" -ne 42 \]\]/);
  assert.match(scanner, /\[\[ -f "\$\{repository_root\}\/\$\{path\}" \]\]/);
  assert.match(scanner, /MSYS_NO_PATHCONV=1 docker run/);
  assert.match(scanner, /cygpath -w/);
  assert.match(config, /useDefault\s*=\s*true/);
  assert.match(config, /google-oauth-client-secret-json/);
});

test(
  "Gitleaks distinguishes synthetic findings from scanner errors",
  {
    skip:
      !process.env.GITLEAKS_BIN &&
      "Set GITLEAKS_BIN to the pinned local executable",
  },
  (t) => {
    const binary = resolve(process.env.GITLEAKS_BIN);
    const config = resolve(".gitleaks.toml");
    const cwd = mkdtempSync(join(tmpdir(), "thv-gitleaks-"));
    t.after(() => rmSync(cwd, { recursive: true, force: true }));
    const version = execFileSync(binary, ["version"], {
      cwd,
      encoding: "utf8",
    }).trim();
    assert.equal(version, "8.30.1");

    const value = ["synthetic-canary-not-real-", "0123456789abcdef"].join("");
    function scan(name, data, expected, rule, configFile = config) {
      const dir = mkdtempSync(join(cwd, "fixture-"));
      writeFileSync(join(dir, name), JSON.stringify(data));
      const result = spawnSync(
        binary,
        [
          "dir",
          "--config",
          configFile,
          "--redact",
          "--no-banner",
          "--exit-code",
          "42",
          "--report-format",
          "json",
          "--report-path",
          "-",
          dir,
        ],
        { cwd, encoding: "utf8", timeout: 15000 },
      );
      assert.ifError(result.error);
      assert.equal(result.status, expected, name);
      assert.ok(
        !result.stdout.includes(value) && !result.stderr.includes(value),
      );
      if (rule) {
        const findings = JSON.parse(result.stdout);
        assert.ok(
          findings.some(({ RuleID }) => RuleID === rule),
          rule,
        );
      }
    }
    scan("clean.json", {}, 0);
    scan(
      "canary.json",
      { client_secret: value },
      42,
      "google-oauth-client-secret-json",
    );
    scan("service-account-demo.json", {}, 42, "provider-credential-json-file");
    scan("error.json", {}, 1, null, join(cwd, "missing.toml"));
  },
);

test("production runtime is THVProofRegistry-only", () => {
  const archivedBackend = new Set(
    [
      "dependencies.py",
      "gateway.py",
      "human_signing_dependencies.py",
      "human_signing_service.py",
      "service.py",
    ].map((name) => `backend/app/modules/blockchain/${name}`),
  );
  archivedBackend.add("backend/app/workers/blockchain_tasks.py");

  const activeBackend = sourceFiles("backend/app")
    .filter((path) => !path.startsWith("backend/app/tests/"))
    .filter((path) => !path.startsWith("backend/app/migrations/"))
    .filter((path) => !archivedBackend.has(path));
  const activeFrontend = sourceFiles("frontend/src").filter(
    (path) => !/\.test\.(ts|tsx)$/.test(path),
  );
  const forbiddenRequestTokens = [
    /modules\.blockchain\.(gateway|service|dependencies|human_signing_service|human_signing_dependencies)/,
    /app\.workers\.blockchain_tasks/,
    /\bissueCertificate\b/,
    /\brevokeCertificate\b/,
    /\brecordDocumentEvidence\b/,
    /\bverifyDocumentEvidence\b/,
  ];

  for (const path of [...activeBackend, ...activeFrontend]) {
    const source = readFileSync(path, "utf8");
    for (const token of forbiddenRequestTokens) {
      assert.doesNotMatch(
        source,
        token,
        `${path} contains legacy runtime flow`,
      );
    }
  }

  const productionEnvironment = readFileSync(
    "infrastructure/.env.production.example",
    "utf8",
  );
  assert.doesNotMatch(productionEnvironment, /^CERTIFICATE_CONTRACT_ADDRESS=/m);
  assert.doesNotMatch(productionEnvironment, /^BLOCKCHAIN_CONTRACT_ABI_PATH=/m);
  assert.match(
    productionEnvironment,
    /^THV_PROOF_REGISTRY_CONTRACT_ADDRESS=0x4B7fFF9e719a55cA3792cF96fbb229611e505b5F$/m,
  );

  const pyproject = readFileSync("backend/pyproject.toml", "utf8");
  for (const path of archivedBackend) {
    assert.match(pyproject, new RegExp(path.replace(/^backend\//, "")));
  }

  for (const path of [
    ".github/workflows/contract-release.yml",
    "infrastructure/scripts/run-document-proof-production-gate.mjs",
  ]) {
    const productionGate = readFileSync(path, "utf8");
    assert.doesNotMatch(
      productionGate,
      /CertificateRegistry|test:provenance|smoke-anvil/,
      `${path} builds or exercises the archived registry`,
    );
  }
});

test("repository hygiene reports root clutter and generated artifacts", () => {
  const paths = [
    "logo.png",
    "animation-plans/scroll.md",
    "docs/ChatGPT Image Source.png",
    "frontend/test-results/.last-run.json",
    "frontend/.next-community-preview/cache.js",
    "src/banner-final2.svg",
    "backend/tmp/worker.log",
  ];
  const violations = repositoryHygieneViolations(paths);

  for (const path of paths) {
    assert.ok(violations.some((violation) => violation.startsWith(`${path}:`)));
  }
  assert.deepEqual(
    repositoryHygieneViolations(["infrastructure/scripts/validate-backup.sh"]),
    [],
  );
});

test("tracked and unignored repository files satisfy hygiene rules", () => {
  const paths = repositoryPaths();
  const violations = repositoryHygieneViolations(paths);
  const unreviewedLargeFiles = paths.filter(
    (path) =>
      statSync(path).size > largeFileReviewLimit &&
      !largeFileAllowlist.has(path),
  );
  const missingLargeFileReviews = [...largeFileAllowlist].filter(
    (path) => !paths.includes(path),
  );

  assert.deepEqual(violations, [], violations.join("\n"));
  assert.deepEqual(unreviewedLargeFiles, [], unreviewedLargeFiles.join("\n"));
  assert.deepEqual(missingLargeFileReviews, []);
});

test("Delivery runs the root repository checks on pull requests", () => {
  const workflow = readFileSync(".github/workflows/delivery.yml", "utf8");

  assert.match(workflow, /^  pull_request:/m);
  assert.match(workflow, /node --test tests\/\*\.test\.mjs/);
});

test("canonical runtime brand, voucher, rank, and PDF assets remain present", () => {
  for (const path of [
    "frontend/public/assets/brand/chim-lac.jpg",
    "frontend/public/assets/brand/logo-tinh-hoa-viet.png",
    "frontend/public/assets/brand/trong-dong.png",
    "frontend/public/images/promotions/golden-voucher.png",
    "frontend/public/assets/membership/pricing/bronze.png",
    "frontend/public/assets/membership/pricing/silver.png",
    "frontend/public/assets/membership/pricing/gold.png",
    "frontend/public/assets/membership/pricing/diamond.png",
    "frontend/public/assets/membership/avatar-frames/bronze.png",
    "frontend/public/assets/membership/avatar-frames/silver.png",
    "frontend/public/assets/membership/avatar-frames/gold.png",
    "frontend/public/assets/membership/avatar-frames/diamond.png",
    "backend/app/assets/images/logo-tinh-hoa-viet.png",
    "backend/app/assets/images/trong-dong.png",
  ]) {
    assert.equal(existsSync(path), true, `${path} must remain available`);
  }
});
