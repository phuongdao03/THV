import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";

const image = "registry.invalid/cns-certificate-backend";
const id = "sha256:" + "a".repeat(64);
const manifest = {
  schemaVersion: 2,
  mediaType: "application/vnd.oci.image.manifest.v1+json",
  config: {
    digest: id,
    mediaType: "application/vnd.oci.image.config.v1+json",
    size: 123,
  },
  layers: [
    {
      digest: "sha256:" + "d".repeat(64),
      size: 123,
      mediaType: "application/vnd.oci.image.layer.v1.tar+gzip",
    },
  ],
};
const digest = (raw) =>
  "sha256:" + createHash("sha256").update(raw).digest("hex");
const sha = "c".repeat(40);

test("checks exported config and layer bytes once per digest without upgrading scan evidence", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "thv-export-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const artifact = join(dir, "artifact");
  const blobs = join(dir, "blobs", "sha256");
  mkdirSync(artifact);
  mkdirSync(blobs, { recursive: true });
  function blob(template, bytes) {
    const hash = digest(bytes);
    const path = join(blobs, hash.slice(7));
    writeFileSync(path, bytes);
    return {
      path,
      descriptor: { ...template, digest: hash, size: bytes.length },
    };
  }
  const bytes = Buffer.alloc(200000, 7);
  const layer = blob(manifest.layers[0], bytes);
  const inputs = [];
  let configPath;
  for (const component of ["backend", "frontend"]) {
    const config = blob(manifest.config, JSON.stringify({ component }));
    configPath = config.path;
    const raw = JSON.stringify({
      ...manifest,
      config: config.descriptor,
      layers: [layer.descriptor],
    });
    const ref = `registry.invalid/cns-certificate-${component}@${digest(raw)}`;
    const path = join(dir, component + ".json");
    writeFileSync(path, raw);
    inputs.push(ref, path);
    writeFileSync(
      join(artifact, "published-" + component + ".json"),
      JSON.stringify({
        commit: sha,
        image: ref,
        config: config.descriptor.digest,
        binding: "config-only",
        scan: "HIGH,CRITICAL",
      }),
    );
  }
  function run(expected = sha) {
    const result = spawnSync(
      process.execPath,
      [
        "infrastructure/scripts/check-image-report.mjs",
        "--pair-blobs",
        blobs,
        expected,
        artifact,
        ...inputs,
      ],
      { encoding: "utf8", timeout: 5000 },
    );
    assert.ifError(result.error);
    assert.doesNotMatch(
      result.stdout + result.stderr,
      /PRIVATE_FIXTURE|thv-export-|sha256:/,
    );
    return result;
  }
  const ok = run();
  assert.equal(ok.status, 0, ok.stderr);
  assert.deepEqual(JSON.parse(ok.stdout), {
    identity: "matched",
    binding: "config-only",
    components: 2,
    verifiedBlobs: 3,
  });
  assert.equal(run("b".repeat(40)).status, 1);
  bytes[bytes.length - 1] ^= 1;
  writeFileSync(layer.path, bytes);
  const corrupt = run();
  assert.equal(corrupt.status, 1);
  assert.match(corrupt.stderr, /blob-digest/);
  bytes[bytes.length - 1] ^= 1;
  writeFileSync(layer.path, bytes);
  writeFileSync(configPath, "PRIVATE_FIXTURE");
  const truncated = run();
  assert.equal(truncated.status, 1);
  assert.match(truncated.stderr, /blob-size/);
  rmSync(configPath);
  assert.equal(run().status, 1);
  mkdirSync(configPath);
  assert.equal(run().status, 1);
});
const tag = image + ":" + sha;

test("checks both published identities against independent manifests and the run SHA", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "thv-pair-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const artifact = join(dir, "artifact");
  mkdirSync(artifact);
  const files = {};
  const inputs = [];
  for (const component of ["backend", "frontend"]) {
    const config = component === "backend" ? id : digest("frontend");
    const bytes = JSON.stringify({
      ...manifest,
      config: { ...manifest.config, digest: config },
    });
    const ref = `registry.invalid/cns-certificate-${component}@${digest(bytes)}`;
    const path = join(dir, component + ".json");
    writeFileSync(path, bytes);
    inputs.push(ref, path);
    files[component] = {
      commit: sha,
      config,
      image: ref,
      binding: "config-only",
      scan: "HIGH,CRITICAL",
    };
    writeFileSync(
      join(artifact, "published-" + component + ".json"),
      JSON.stringify(files[component]),
    );
  }
  function run(expected = sha, args = inputs) {
    const result = spawnSync(
      process.execPath,
      [
        "infrastructure/scripts/check-image-report.mjs",
        "--pair",
        expected,
        artifact,
        ...args,
      ],
      { encoding: "utf8", timeout: 5000 },
    );
    assert.ifError(result.error);
    assert.doesNotMatch(result.stdout + result.stderr, /PRIVATE_FIXTURE/);
    return result;
  }
  const ok = run();
  assert.equal(ok.status, 0, ok.stderr);
  assert.deepEqual(JSON.parse(ok.stdout), {
    identity: "matched",
    binding: "config-only",
    components: 2,
  });
  assert.equal(run("e".repeat(40)).status, 1);
  assert.equal(run(sha, [...inputs.slice(2), ...inputs.slice(0, 2)]).status, 1);
  assert.equal(run(sha, [inputs[0], inputs[3], ...inputs.slice(2)]).status, 1);
  const extra = join(artifact, "PRIVATE_FIXTURE.json");
  writeFileSync(extra, "PRIVATE_FIXTURE");
  assert.equal(run().status, 1);
  rmSync(extra);
  const file = join(artifact, "published-frontend.json");
  // Both summaries match their own manifests, but a shared blob cannot change size.
  const conflict = join(dir, "conflict.json");
  for (const descriptor of [manifest.layers[0], manifest.config]) {
    const bytes = JSON.stringify({
      ...manifest,
      config: { ...manifest.config, digest: files.frontend.config },
      layers: [
        {
          ...manifest.layers[0],
          digest: descriptor.digest,
          size: descriptor.size + 1,
        },
      ],
    });
    const ref = `registry.invalid/cns-certificate-frontend@${digest(bytes)}`;
    writeFileSync(conflict, bytes);
    writeFileSync(file, JSON.stringify({ ...files.frontend, image: ref }));
    const result = run(sha, [inputs[0], inputs[1], ref, conflict]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /blob-size/);
  }
  const duplicate = inputs[0].replace("-backend@", "-frontend@");
  writeFileSync(file, JSON.stringify({ ...files.backend, image: duplicate }));
  assert.equal(
    run(sha, [inputs[0], inputs[1], duplicate, inputs[1]]).status,
    1,
  );
  const other = inputs[2].replace("registry.invalid", "other.invalid");
  writeFileSync(file, JSON.stringify({ ...files.frontend, image: other }));
  assert.equal(run(sha, [inputs[0], inputs[1], other, inputs[3]]).status, 1);
  for (const change of [
    { commit: "f".repeat(40) },
    { image: files.backend.image },
    { config: id },
    { binding: "digest" },
    { scan: "CRITICAL" },
    { extra: "PRIVATE_FIXTURE" },
  ]) {
    writeFileSync(file, JSON.stringify({ ...files.frontend, ...change }));
    assert.equal(run().status, 1);
  }
  rmSync(file);
  assert.equal(run().status, 1);
});
const clean = {
  SchemaVersion: 2,
  ArtifactName: image + ":candidate",
  ArtifactType: "container_image",
  Metadata: {
    ImageID: id,
    ImageConfig: { os: "linux", architecture: "amd64" },
  },
  Results: [
    { Class: "os-pkgs", Target: "alpine" },
    { Class: "lang-pkgs", Target: "python" },
  ],
};

test("CI retains only sanitized evidence for the scanned config and pushed repository", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "thv-summary-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const file = join(dir, "scan.json");
  function execute(args, input) {
    const result = spawnSync(
      process.execPath,
      ["infrastructure/scripts/check-image-report.mjs", ...args],
      {
        input: JSON.stringify(input),
        encoding: "utf8",
        timeout: 5000,
      },
    );
    assert.ifError(result.error);
    assert.doesNotMatch(result.stdout + result.stderr, /PRIVATE_FIXTURE/);
    return result;
  }
  const report = { ...clean, ArtifactName: tag, Extra: "PRIVATE_FIXTURE" };
  const scan = execute(["--summary", tag], report);
  assert.equal(scan.status, 0, scan.stderr);
  writeFileSync(file, scan.stdout);
  const ref = image + "@" + digest(JSON.stringify(manifest));
  const inspect = {
    Id: id,
    RepoDigests: [ref],
    Config: { Env: ["PRIVATE_FIXTURE"] },
  };
  const publish = (data, expected = tag) =>
    execute(["--published", expected, file], data);
  const matched = publish(inspect);
  assert.equal(matched.status, 0, matched.stderr);
  assert.deepEqual(JSON.parse(matched.stdout), {
    commit: sha,
    image: ref,
    config: id,
    binding: "config-only",
    scan: "HIGH,CRITICAL",
  });
  assert.equal(
    publish({ ...inspect, Id: "sha256:" + "e".repeat(64) }).status,
    1,
  );
  assert.equal(publish(inspect, image + ":" + "e".repeat(40)).status, 1);
  assert.equal(
    publish({ ...inspect, RepoDigests: ["other.invalid/app@" + id] }).status,
    1,
  );
  assert.equal(
    publish({ ...inspect, RepoDigests: [ref, image + "@" + id] }).status,
    1,
  );
  assert.equal(execute(["--summary", tag], clean).status, 1);
  assert.equal(
    execute(["--summary", tag], {
      ...report,
      Results: [
        ...report.Results,
        {
          Class: "secret",
          Target: "PRIVATE_FIXTURE",
          Secrets: [{ Match: "PRIVATE_FIXTURE" }],
        },
      ],
    }).status,
    1,
  );
});

test("matches the scanned image config to the exact published manifest without logging findings", (t) => {
  const dir = mkdtempSync(join(tmpdir(), "thv-report-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const reportFile = join(dir, "report.json");
  const manifestFile = join(dir, "manifest.json");
  const bytes = JSON.stringify(manifest);
  function run(report, raw = bytes, ref = image + "@" + digest(bytes)) {
    writeFileSync(
      reportFile,
      typeof report === "string" ? report : JSON.stringify(report),
    );
    writeFileSync(manifestFile, raw);
    const result = spawnSync(
      process.execPath,
      [
        "infrastructure/scripts/check-image-report.mjs",
        ref,
        manifestFile,
        reportFile,
      ],
      { encoding: "utf8", timeout: 5000 },
    );
    assert.ifError(result.error);
    assert.doesNotMatch(result.stdout + result.stderr, /PRIVATE_FIXTURE/);
    return result;
  }
  const valid = run(clean);
  assert.equal(valid.status, 0, valid.stderr);
  assert.match(valid.stdout, /matched/);
  assert.equal(JSON.parse(valid.stdout).binding, "config-only");
  const reject = (...args) => assert.equal(run(...args).status, 1);
  const ref = image + "@" + digest(bytes);
  const published = run({
    ...clean,
    ArtifactName: ref,
    Metadata: { ...clean.Metadata, RepoDigests: [ref] },
    Results: [
      ...clean.Results,
      {
        Class: "lang-pkgs",
        Target: "app",
        Vulnerabilities: [{ Severity: "MEDIUM" }],
      },
    ],
  });
  assert.equal(published.status, 0);
  assert.equal(JSON.parse(published.stdout).binding, "digest");
  assert.equal(JSON.parse(published.stdout).reportedForReview, 1);
  reject({
    ...clean,
    Metadata: { ...clean.Metadata, RepoDigests: [image + "@" + id] },
  });
  reject(clean, bytes + "\n");
  reject(clean, bytes, image + ":candidate");
  reject({
    ...clean,
    ArtifactName: "registry.invalid/cns-certificate-frontend:candidate",
  });
  reject({
    ...clean,
    Metadata: { ...clean.Metadata, ImageID: "sha256:" + "b".repeat(64) },
  });
  reject({
    ...clean,
    Metadata: {
      ...clean.Metadata,
      ImageConfig: { os: "linux", architecture: "arm64" },
    },
  });
  const index = JSON.stringify({ schemaVersion: 2, manifests: [] });
  reject(clean, index, image + "@" + digest(index));
  const docker = {
    schemaVersion: 2,
    mediaType: "application/vnd.docker.distribution.manifest.v2+json",
    config: {
      ...manifest.config,
      mediaType: "application/vnd.docker.container.image.v1+json",
    },
    layers: [
      {
        ...manifest.layers[0],
        mediaType: "application/vnd.docker.image.rootfs.diff.tar.gzip",
      },
    ],
  };
  const dockerBytes = JSON.stringify(docker);
  assert.equal(
    run(clean, dockerBytes, image + "@" + digest(dockerBytes)).status,
    0,
  );
  // Reusing the same layer is valid when both descriptors agree on byte size.
  const layer = manifest.layers[0];
  const repeated = JSON.stringify({ ...manifest, layers: [layer, layer] });
  assert.equal(run(clean, repeated, image + "@" + digest(repeated)).status, 0);
  // Recompute the expected digest so the descriptor check is exercised.
  for (const invalid of [
    { layers: [layer, { ...layer, size: layer.size + 1 }] },
    { layers: [{ ...layer, digest: id, size: manifest.config.size + 1 }] },
    { config: { ...manifest.config, size: undefined } },
    { config: { ...manifest.config, size: "123" } },
    { layers: [{ ...manifest.layers[0], size: -1 }] },
    { layers: [{ ...manifest.layers[0], size: 1.5 }] },
    { layers: [{ ...manifest.layers[0], mediaType: undefined }] },
    { layers: [manifest.layers[0], manifest.config] },
    { layers: [{ ...manifest.layers[0], mediaType: "PRIVATE_FIXTURE" }] },
  ]) {
    const raw = JSON.stringify({ ...manifest, ...invalid });
    reject(clean, raw, image + "@" + digest(raw));
  }
  reject("PRIVATE_FIXTURE");
  reject({ ...clean, Results: [] });
  reject({ ...clean, Results: [{ Class: "secret", Target: "sample" }] });
  for (const finding of [
    { Secrets: [{ Match: "PRIVATE_FIXTURE", Severity: "LOW" }] },
    { Vulnerabilities: [{ Severity: "HIGH", Title: "PRIVATE_FIXTURE" }] },
    { Vulnerabilities: [{ Severity: "CRITICAL" }] },
    { Vulnerabilities: [{}] },
    { Vulnerabilities: "invalid" },
  ])
    reject({
      ...clean,
      Results: [
        ...clean.Results,
        { Class: "lang-pkgs", Target: "sample", ...finding },
      ],
    });
});
