// The expected registry reference for offline comparison must come from
// independent release evidence, never from the report being checked.
import { createHash } from "node:crypto";
import {
  createReadStream,
  lstatSync,
  readdirSync,
  readFileSync,
} from "node:fs";
import { join } from "node:path";

const manifestTypes = new Map([
  [
    "application/vnd.oci.image.manifest.v1+json",
    "application/vnd.oci.image.config.v1+json",
  ],
  [
    "application/vnd.docker.distribution.manifest.v2+json",
    "application/vnd.docker.container.image.v1+json",
  ],
]);
const isDigest = (value) =>
  typeof value === "string" && /^sha256:[a-f0-9]{64}$/.test(value);
const layerTypes = [
  /^application\/vnd\.oci\.image\.layer(?:\.nondistributable)?\.v1\.tar(?:\+(?:gzip|zstd))?$/,
  /^application\/vnd\.docker\.image\.rootfs\.(?:foreign\.)?diff\.tar(?:\.gzip)?$/,
];
function isDescriptor(value) {
  return (
    isDigest(value?.digest) &&
    Number.isSafeInteger(value.size) &&
    value.size > 0 &&
    typeof value.mediaType === "string"
  );
}
class EvidenceError extends Error {}
function requireEvidence(condition, reason) {
  if (!condition) throw new EvidenceError(reason);
}
function readManifest(ref, manifestFile, sizes = new Map()) {
  const [repo, expected, ...extra] = ref.split("@");
  requireEvidence(
    !extra.length &&
      isDigest(expected) &&
      /^[a-z0-9.-]+(?::\d+)?\/[a-z0-9._/-]+$/.test(repo),
    "reference",
  );
  const bytes = readFileSync(manifestFile);
  requireEvidence(
    "sha256:" + createHash("sha256").update(bytes).digest("hex") === expected,
    "digest",
  );
  const manifest = JSON.parse(bytes);
  requireEvidence(
    manifest.schemaVersion === 2 &&
      manifestTypes.has(manifest.mediaType) &&
      manifest.config?.mediaType === manifestTypes.get(manifest.mediaType) &&
      isDescriptor(manifest.config) &&
      Array.isArray(manifest.layers) &&
      manifest.layers.length > 0 &&
      manifest.layers.every(
        (layer) =>
          isDescriptor(layer) &&
          layerTypes.some((type) => type.test(layer.mediaType)),
      ),
    "manifest",
  );
  // A digest identifies one blob, including across images in the same pair.
  for (const { digest, size } of [manifest.config, ...manifest.layers]) {
    requireEvidence(
      !sizes.has(digest) || sizes.get(digest) === size,
      "blob-size",
    );
    sizes.set(digest, size);
  }
  return { repo, manifest };
}

// Stream each referenced blob once, even if both images share a large layer.
async function verifyBlobs(directory, sizes) {
  requireEvidence(lstatSync(directory).isDirectory(), "blob-directory");
  for (const [digest, size] of sizes) {
    const path = join(directory, digest.slice("sha256:".length));
    const stat = lstatSync(path);
    requireEvidence(stat.isFile(), "blob-file");
    requireEvidence(stat.size === size, "blob-size");
    const hash = createHash("sha256");
    for await (const chunk of createReadStream(path)) hash.update(chunk);
    requireEvidence("sha256:" + hash.digest("hex") === digest, "blob-digest");
  }
  return sizes.size;
}

// Check the two summaries from a single run without promoting their scan binding.
async function checkPair(blobDirectory, commit, directory, ...inputs) {
  requireEvidence(/^[a-f0-9]{40}$/.test(commit), "commit");
  requireEvidence(
    lstatSync(directory).isDirectory() && readdirSync(directory).length === 2,
    "artifact",
  );
  let registry;
  const configs = new Set();
  const sizes = new Map();
  for (const [index, component] of ["backend", "frontend"].entries()) {
    const ref = inputs[index * 2];
    const { repo, manifest } = readManifest(ref, inputs[index * 2 + 1], sizes);
    registry ??= repo.slice(0, repo.lastIndexOf("/"));
    requireEvidence(
      repo === `${registry}/cns-certificate-${component}`,
      "repository",
    );
    const file = join(directory, `published-${component}.json`);
    requireEvidence(lstatSync(file).isFile(), "summary");
    const record = JSON.parse(readFileSync(file, "utf8"));
    requireEvidence(
      record?.commit === commit &&
        record.image === ref &&
        record.config === manifest.config.digest &&
        record.binding === "config-only" &&
        record.scan === "HIGH,CRITICAL" &&
        Object.keys(record).length === 5,
      "summary",
    );
    configs.add(record.config);
  }
  requireEvidence(configs.size === 2, "duplicate-config");
  const result = { identity: "matched", binding: "config-only", components: 2 };
  if (blobDirectory !== undefined) {
    result.verifiedBlobs = await verifyBlobs(blobDirectory, sizes);
  }
  return result;
}

function check(ref, manifestFile, reportFile) {
  const { repo, manifest } = readManifest(ref, manifestFile);
  const report = JSON.parse(readFileSync(reportFile, "utf8"));
  const name = report.ArtifactName;
  requireEvidence(
    report.SchemaVersion === 2 &&
      report.ArtifactType === "container_image" &&
      typeof name === "string" &&
      (name === ref ||
        (name.startsWith(repo + ":") &&
          /^[\w][\w.-]{0,127}$/.test(name.slice(repo.length + 1)))),
    "artifact",
  );
  const metadata = report.Metadata;
  requireEvidence(
    metadata?.ImageID === manifest.config.digest &&
      metadata.ImageConfig?.os === "linux" &&
      metadata.ImageConfig.architecture === "amd64",
    "config",
  );
  // A local scan before push may only identify the image config.
  const { RepoDigests = [] } = metadata;
  requireEvidence(
    Array.isArray(RepoDigests) &&
      (!RepoDigests.length || RepoDigests.includes(ref)),
    "repository-digest",
  );
  const review = checkResults(report.Results);
  console.log(
    JSON.stringify({
      identity: "matched",
      binding: RepoDigests.length || name === ref ? "digest" : "config-only",
      reportedForReview: review,
    }),
  );
}

function checkResults(results) {
  requireEvidence(
    Array.isArray(results) &&
      results.some((r) => r?.Class === "os-pkgs") &&
      results.some((r) => r?.Class === "lang-pkgs"),
    "coverage",
  );
  let review = 0;
  for (const entry of results) {
    requireEvidence(
      typeof entry?.Target === "string" &&
        entry.Target.length > 0 &&
        typeof entry.Class === "string",
      "result",
    );
    const { Secrets = [], Vulnerabilities = [] } = entry;
    requireEvidence(
      Array.isArray(Secrets) && Array.isArray(Vulnerabilities),
      "findings",
    );
    requireEvidence(!Secrets.length, "secret");
    for (const item of Vulnerabilities) {
      requireEvidence(
        ["LOW", "MEDIUM", "UNKNOWN"].includes(item?.Severity),
        "severity",
      );
      review++;
    }
  }
  return review;
}

// CI streams scanner output through stdin. Persist only allowlisted fields.
function ciEvidence(mode, tag, file) {
  const match = /^([a-z0-9.-]+\/[a-z0-9._/-]+):([a-f0-9]{40})$/.exec(tag);
  requireEvidence(match, "commit-tag");
  const [, repo, commit] = match;
  const input = JSON.parse(readFileSync(0, "utf8"));
  if (mode === "--summary") {
    const metadata = input.Metadata;
    requireEvidence(
      input.SchemaVersion === 2 &&
        input.ArtifactType === "container_image" &&
        input.ArtifactName === tag,
      "artifact",
    );
    requireEvidence(
      isDigest(metadata?.ImageID) &&
        metadata.ImageConfig?.os === "linux" &&
        metadata.ImageConfig.architecture === "amd64",
      "config",
    );
    requireEvidence(checkResults(input.Results) === 0, "unexpected-severity");
    return { tag, config: metadata.ImageID };
  }
  const scan = JSON.parse(readFileSync(file, "utf8"));
  requireEvidence(
    scan.tag === tag && isDigest(scan.config) && scan.config === input.Id,
    "config",
  );
  const refs = input.RepoDigests.filter((ref) => ref.startsWith(repo + "@"));
  requireEvidence(
    refs.length === 1 && isDigest(refs[0].slice(repo.length + 1)),
    "repository-digest",
  );
  return {
    commit,
    image: refs[0],
    config: scan.config,
    binding: "config-only",
    scan: "HIGH,CRITICAL",
  };
}

const args = process.argv.slice(2);
const summary = args[0] === "--summary";
const withBlobs = args[0] === "--pair-blobs";
const pair = args[0] === "--pair" || withBlobs;
if (args.length !== (withBlobs ? 8 : pair ? 7 : summary ? 2 : 3)) {
  console.error(
    pair
      ? "Usage: node check-image-report.mjs (--pair | --pair-blobs <blobs/sha256>) <commit> <directory> <backend-ref> <backend-manifest> <frontend-ref> <frontend-manifest>"
      : "Usage: node check-image-report.mjs <repository@sha256:...> <manifest.json> <trivy.json>",
  );
  process.exitCode = 1;
} else {
  try {
    if (pair) {
      const directory = withBlobs ? args[1] : undefined;
      console.log(
        JSON.stringify(
          await checkPair(directory, ...args.slice(withBlobs ? 2 : 1)),
        ),
      );
    } else if (summary || args[0] === "--published") {
      console.log(JSON.stringify(ciEvidence(...args)));
    } else {
      check(...args);
    }
  } catch (error) {
    // Never echo JSON parser messages, paths, image metadata or secret matches.
    const reason = error instanceof EvidenceError ? error.message : "input";
    console.error(JSON.stringify({ rejected: reason }));
    process.exitCode = 1;
  }
}
