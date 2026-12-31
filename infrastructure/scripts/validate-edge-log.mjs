import { createInterface } from "node:readline";

// Match the two thv_edge templates exactly, including key order. Reject duplicate
// keys before JSON.parse can silently discard a value. Never echo a log line.
const format =
  /^\{"time":"\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d[+-]\d\d:\d\d","request_id":"[a-f0-9]{32}","status":[1-5]\d\d,"duration_s":\d+(?:\.\d+)?,"limit":"(?:PASSED|REJECTED)?"\}$/;
const counts = { rows: 0, proxy429: 0, other429: 0, serverErrors: 0 };
const args = process.argv.slice(2);
const end = args.length ? Date.parse(args[1]) : null;
if (
  args.length &&
  (args.length !== 2 ||
    args[0] !== "--window-end" ||
    !Number.isFinite(end) ||
    new Date(end).toISOString().replace(".000Z", "Z") !== args[1])
) {
  console.error(
    "Usage: validate-edge-log.mjs [--window-end YYYY-MM-DDTHH:mm:ssZ]",
  );
  process.exit(1);
}
let lineNumber = 0;

try {
  const lines = createInterface({ input: process.stdin, crlfDelay: Infinity });
  for await (const line of lines) {
    lineNumber++;
    if (!format.test(line)) throw new Error();
    const row = JSON.parse(line);
    const timestamp = Date.parse(row.time);
    const date = row.time.slice(0, 10);
    if (
      !Number.isFinite(timestamp) ||
      new Date(date).toISOString().slice(0, 10) !== date ||
      row.time.slice(11, 13) === "24" ||
      !Number.isFinite(row.duration_s) ||
      (row.limit === "REJECTED" && row.status !== 429)
    ) {
      throw new Error();
    }
    // Validate the entire input, even when aggregating only [start, end).
    if (end !== null && (timestamp < end - 300_000 || timestamp >= end))
      continue;
    if (row.limit === "REJECTED") {
      counts.proxy429++;
    } else if (row.status === 429) {
      counts.other429++;
    }
    if (row.status >= 500) counts.serverErrors++;
    counts.rows++;
  }
  if (!counts.rows) {
    console.error("No thv_edge samples in the requested range.");
    process.exit(1);
  }
  if (end !== null) {
    counts.edge5xxRatio = counts.serverErrors / counts.rows;
    counts.aboveThreshold = counts.edge5xxRatio > 0.02;
  }
  console.log(JSON.stringify(counts));
} catch {
  console.error(
    "Expected nonempty thv_edge access log. Check line %d.",
    lineNumber,
  );
  process.exitCode = 1;
}
