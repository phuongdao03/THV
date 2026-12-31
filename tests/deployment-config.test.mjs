import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { access, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import test from "node:test";

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), "utf8");

test("edge replay compares a five-minute sample with the strict 5xx threshold", async () => {
  const policy = await read("infrastructure/monitoring/alert-policies.yaml");
  assert.match(
    policy,
    /name: api_error_rate\s+signal: http_5xx_ratio\s+condition: greater_than\s+threshold: 0\.02\s+window: 5m\b/,
  );
  const script = fileURLToPath(
    new URL("../infrastructure/scripts/validate-edge-log.mjs", import.meta.url),
  );
  const run = (rows, end = "2026-12-29T05:05:00Z") =>
    spawnSync(process.execPath, [script, "--window-end", end], {
      encoding: "utf8",
      input: rows
        .map((value, index) =>
          JSON.stringify({
            time: value[0],
            request_id: index.toString(16).padStart(32, "0"),
            status: value[1],
            duration_s: 0.05,
            limit: "",
          }),
        )
        .join("\n"),
    });
  const rows = [
    ["2026-12-29T12:05:00+07:00", 502],
    ["2026-12-29T12:00:00+07:00", 503],
    ["2026-12-29T11:59:59+07:00", 500],
    ...Array(49).fill(["2026-12-29T05:04:59+00:00", 200]),
  ];
  const boundary = run(rows);
  assert.equal(boundary.status, 0);
  assert.deepEqual(JSON.parse(boundary.stdout), {
    rows: 50,
    proxy429: 0,
    other429: 0,
    serverErrors: 1,
    edge5xxRatio: 0.02,
    aboveThreshold: false,
  });
  const over = run(rows.slice(0, -1));
  assert.equal(over.status, 0);
  assert.equal(JSON.parse(over.stdout).aboveThreshold, true);
  for (const invalid of [
    run(rows.slice(0, 1)),
    run(rows, "2026-02-30T05:05:00Z"),
    run(rows, "invalid"),
    run([["2026-02-30T05:00:00+00:00", 500], ...rows]),
  ]) {
    assert.equal(invalid.status, 1);
    assert.equal(invalid.stdout, "");
  }
});

test("edge log check separates proxy rejections and never echoes invalid input", () => {
  const script = fileURLToPath(
    new URL("../infrastructure/scripts/validate-edge-log.mjs", import.meta.url),
  );
  const run = (input) =>
    spawnSync(process.execPath, [script], { input, encoding: "utf8" });
  const row = {
    time: "2026-12-29T12:00:00+07:00",
    request_id: "a".repeat(32),
    status: 429,
    duration_s: 0.001,
    limit: "REJECTED",
  };
  const valid = run(
    [row, { ...row, limit: "PASSED" }, { ...row, status: 503, limit: "" }]
      .map((value) => JSON.stringify(value))
      .join("\r\n"),
  );
  assert.equal(valid.status, 0);
  assert.deepEqual(JSON.parse(valid.stdout), {
    rows: 3,
    proxy429: 1,
    other429: 1,
    serverErrors: 1,
  });
  for (const input of [
    "",
    "legacy PRIVATE_MARK",
    JSON.stringify({ ...row, request_id: "PRIVATE_MARK" }),
    JSON.stringify({ ...row, limit: "PRIVATE_MARK" }),
    JSON.stringify({ ...row, status: 503 }),
    JSON.stringify({ ...row, duration_s: -1 }),
    JSON.stringify({ ...row, time: "PRIVATE_MARK" }),
    JSON.stringify({ ...row, path: "PRIVATE_MARK" }),
    JSON.stringify(row).replace("{", '{"time":"PRIVATE_MARK",'),
    JSON.stringify(row) + "\nPRIVATE_MARK",
  ]) {
    const result = run(input);
    assert.equal(result.status, 1);
    assert.equal(result.stdout, "");
    assert.doesNotMatch(result.stderr, /PRIVATE_MARK/);
  }
});

test("release wait rejects unhealthy Compose even if public liveness responds", (context) => {
  const bash =
    process.platform === "win32" ? "C:/Program Files/Git/bin/bash.exe" : "bash";
  if (process.platform === "win32" && !existsSync(bash)) {
    context.skip("Git Bash is unavailable");
    return;
  }

  const result = spawnSync(
    bash,
    [
      "-c",
      [
        "source infrastructure/scripts/release-lib.sh",
        "DEPLOY_HEALTH_TIMEOUT_SECONDS=5",
        "compose_command() { return 42; }",
        "verify_public_health() { echo public-liveness-called; return 0; }",
        "wait_for_release",
      ].join("\n"),
    ],
    {
      cwd: fileURLToPath(new URL("../", import.meta.url)),
      encoding: "utf8",
    },
  );

  assert.equal(result.status, 42, result.stderr);
  assert.doesNotMatch(result.stdout, /public-liveness-called/);
});

test("video posters use a bounded minimal FFmpeg build, not the full runtime package", async () => {
  const backend = await read("backend/Dockerfile");
  assert.match(backend, /AS poster-builder/);
  assert.match(backend, /--disable-autodetect/);
  assert.match(backend, /--disable-everything/);
  assert.match(backend, /--enable-decoder=h264,hevc,vp8,vp9,mjpeg,mpeg4/);
  assert.match(backend, /sha256sum -c/);
  assert.match(backend, /COPY --from=poster-builder.+ffmpeg/);
  const runtime = backend.split(/AS runtime/)[1];
  assert.doesNotMatch(runtime, /apk add[^\n]*ffmpeg/);
});

test("production images are multi-stage, non-root and health checked", async () => {
  const [backend, frontend] = await Promise.all([
    read("backend/Dockerfile"),
    read("frontend/Dockerfile"),
  ]);

  for (const dockerfile of [backend, frontend]) {
    assert.match(dockerfile, /FROM .+ AS .+/);
    assert.match(dockerfile, /USER \d+|USER (?:app|node)/);
    assert.match(dockerfile, /HEALTHCHECK/);
    assert.doesNotMatch(dockerfile, /latest/);
  }
  assert.match(frontend, /standalone/);
  assert.match(backend, /pip install --no-cache-dir --no-compile/);
  assert.match(frontend, /ARG NEXT_PUBLIC_RELEASE_MODE=full/);

  for (const buildArgument of [
    "NEXT_PUBLIC_RELEASE_MODE",
    "NEXT_PUBLIC_APP_BASE_URL",
    "NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID",
    "NEXT_PUBLIC_FIREBASE_API_KEY",
    "NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN",
    "NEXT_PUBLIC_FIREBASE_PROJECT_ID",
    "NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET",
    "NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID",
    "NEXT_PUBLIC_FIREBASE_APP_ID",
  ]) {
    assert.match(frontend, new RegExp(`ARG ${buildArgument}`));
  }
});

test("Vercel preview exposes the Next.js frontend and FastAPI backend as services", async () => {
  const config = JSON.parse(await read("vercel.json"));

  assert.deepEqual(config.experimentalServices, {
    frontend: {
      entrypoint: "frontend",
      routePrefix: "/",
    },
    backend: {
      entrypoint: "backend/app/main.py",
      routePrefix: "/backend",
      maxDuration: 60,
      memory: 2048,
    },
  });
});

test("the local environment template enables real workflows instead of preview fixtures", async () => {
  const environment = await read(".env.example");

  assert.match(environment, /^APP_ENV=local$/m);
  assert.match(environment, /^RELEASE_MODE=full$/m);
  assert.match(environment, /^NEXT_PUBLIC_RELEASE_MODE=full$/m);
  assert.match(
    environment,
    /^NEXT_PUBLIC_APP_BASE_URL=http:\/\/localhost:3000$/m,
  );
});

test("production environment templates reference the published CNS images", async () => {
  const [preview, production] = await Promise.all([
    read("infrastructure/.env.preview.example"),
    read("infrastructure/.env.production.example"),
  ]);

  for (const environment of [preview, production]) {
    assert.match(environment, /^IMAGE_PREFIX=cns-certificate$/m);
  }
});

test("runtime screens do not package a static demonstration catalogue", async () => {
  const runtimeFiles = await Promise.all([
    read("frontend/src/lib/api/public-catalog-server.ts"),
    read("frontend/src/lib/api/public-work-server.ts"),
    read("frontend/src/components/public/featured-assets.tsx"),
    read("frontend/src/components/public/public-library.tsx"),
    read("frontend/src/components/dashboard/dashboard-overview.tsx"),
    read("frontend/src/components/dashboard/applicant-upgrade-card.tsx"),
  ]);

  for (const source of runtimeFiles) {
    assert.doesNotMatch(source, /preview-catalog|PreviewDashboard/);
  }
  assert.doesNotMatch(runtimeFiles.at(-1), /preview\s*=/);
  await assert.rejects(access("frontend/src/lib/preview-catalog.ts"), {
    code: "ENOENT",
  });
});

test("production compose exposes only TLS proxy and uses versioned images", async () => {
  const [compose, productionEnvironment] = await Promise.all([
    read("infrastructure/compose.production.yaml"),
    read("infrastructure/.env.production.example"),
  ]);
  const frontendService = compose.match(
    /\n  frontend:\n([\s\S]*?)\n  worker:/,
  )?.[1];

  assert.match(compose, /IMAGE_TAG/);
  assert.match(compose, /"80:8080"/);
  assert.match(compose, /"443:8443"/);
  assert.doesNotMatch(compose, /"(?:3000|8000|6379):/);
  assert.match(compose, /read_only: true/g);
  assert.match(compose, /restart: unless-stopped/g);
  assert.ok(frontendService, "frontend service is missing");
  assert.doesNotMatch(frontendService, /env_file:/);
  assert.match(frontendService, /API_BASE_URL: http:\/\/backend:8000/);
  assert.match(frontendService, /APP_BASE_URL: \$\{APP_BASE_URL\}/);
  assert.doesNotMatch(frontendService, /NEXT_PUBLIC_/);
  assert.doesNotMatch(frontendService, /NEXT_PUBLIC_PREVIEW_MODE/);
  assert.match(compose, /profiles: \["full"\]/);
  assert.match(compose, /max-size: "10m"/);
  assert.match(compose, /worker:[\s\S]*?healthcheck:/);
  assert.match(compose, /scheduler:[\s\S]*?healthcheck:/);
  assert.doesNotMatch(
    compose,
    /BLOCKCHAIN_SIGNER_PRIVATE_KEY|\.key:\/|\.pem:\//,
  );
  assert.doesNotMatch(productionEnvironment, /BLOCKCHAIN_SIGNER_PRIVATE_KEY/);
  assert.match(productionEnvironment, /^RELEASE_MODE=full$/m);
  assert.match(
    productionEnvironment,
    /^NEXT_PUBLIC_APP_BASE_URL=https:\/\/decu\.tinhhoaviet\.org\.vn$/m,
  );
  assert.match(productionEnvironment, /^BLOCKCHAIN_SIGNER_MODE=human$/m);
  assert.doesNotMatch(productionEnvironment, /^BLOCKCHAIN_MANAGED_SIGNER_/m);
});

test("shared VPS deployment binds applications to loopback behind host nginx", async () => {
  const [override, environment, hostNginx, bootstrapNginx, deploy, rollback] =
    await Promise.all([
      read("infrastructure/compose.host-nginx.yaml"),
      read("infrastructure/.env.preview.example"),
      read("infrastructure/nginx/decu.tinhhoaviet.org.vn.conf.example"),
      read(
        "infrastructure/nginx/decu.tinhhoaviet.org.vn.bootstrap.conf.example",
      ),
      read("infrastructure/scripts/deploy.sh"),
      read("infrastructure/scripts/rollback.sh"),
    ]);

  assert.match(override, /127\.0\.0\.1:\$\{FRONTEND_HOST_PORT:-3100\}:3000/);
  assert.match(override, /127\.0\.0\.1:\$\{BACKEND_HOST_PORT:-8100\}:8000/);
  assert.match(override, /nginx:[\s\S]*?profiles: \["container-edge"\]/);
  assert.match(environment, /^EDGE_PROXY_MODE=host-nginx$/m);
  assert.match(environment, /^FRONTEND_HOST_PORT=3100$/m);
  assert.match(environment, /^BACKEND_HOST_PORT=8100$/m);
  assert.match(hostNginx, /server_name decu\.tinhhoaviet\.org\.vn/);
  assert.match(hostNginx, /proxy_pass http:\/\/127\.0\.0\.1:3100/);
  assert.match(hostNginx, /proxy_pass http:\/\/127\.0\.0\.1:8100/);
  assert.match(bootstrapNginx, /location \/\.well-known\/acme-challenge\//);
  assert.match(deploy, /compose\.host-nginx\.yaml/);
  assert.match(rollback, /compose\.host-nginx\.yaml/);
});

test("both proxies isolate throttling from upstream failures and log only operational fields", async () => {
  for (const file of [
    "production.conf.template",
    "decu.tinhhoaviet.org.vn.conf.example",
  ]) {
    const config = await read("infrastructure/nginx/" + file);
    const format =
      config.match(/log_format thv_edge escape=json([^;]+);/)?.[1] ?? "";
    assert.deepEqual(
      format.match(/\$\w+/g),
      [
        "$time_iso8601",
        "$request_id",
        "$status",
        "$request_time",
        "$limit_req_status",
      ],
      file,
    );
    assert.equal(
      config.match(/access_log \/var\/log\/nginx\/access\.log thv_edge;/g)
        ?.length,
      2,
    );
    const servers = config.split(/^server \{/m).slice(1);
    assert.equal(servers.length, 2, file);
    for (const server of servers) {
      assert.deepEqual(
        server.match(/^\s*error_log\s+[^;]+;/gm)?.map((line) => line.trim()),
        ["error_log /var/log/nginx/error.log crit;"],
        file,
      );
    }
    assert.match(config, /limit_req_status 429;/);
    assert.match(config, /limit_req_log_level info;/);
    assert.match(
      config,
      /map \$limit_req_status \$thv_retry_after \{\s*default "";\s*REJECTED 1;\s*\}/,
    );
    assert.match(
      config,
      /map \$limit_req_status \$thv_rejection_id \{\s*default "";\s*REJECTED \$request_id;\s*\}/,
    );
    assert.match(config, /add_header Retry-After \$thv_retry_after always;/);
    assert.match(config, /add_header X-Request-ID \$thv_rejection_id always;/);
    assert.doesNotMatch(config, /proxy_intercept_errors on|error_page 503/);
  }
});

test("nginx production config enforces TLS, headers and webhook isolation", async () => {
  const [nginx, hostNginx] = await Promise.all([
    read("infrastructure/nginx/production.conf.template"),
    read("infrastructure/nginx/decu.tinhhoaviet.org.vn.conf.example"),
  ]);

  assert.match(nginx, /ssl_protocols TLSv1\.2 TLSv1\.3/);
  assert.match(nginx, /Strict-Transport-Security/);
  assert.match(nginx, /Permissions-Policy[^\n]*geolocation=\(self\)/);
  assert.match(hostNginx, /Permissions-Policy[^\n]*geolocation=\(self\)/);
  for (const config of [nginx, hostNginx]) {
    const policy = config.match(
      /add_header Content-Security-Policy "([^"]+)"/,
    )?.[1];
    assert.deepEqual(
      policy
        ?.split("; ")
        .filter(
          (rule) => rule.includes("blob:") || rule.startsWith("media-src "),
        ),
      [
        "media-src 'self' https://api.cloudinary.com https://res.cloudinary.com blob:",
      ],
    );
    assert.match(
      config,
      /location \/ \{[\s\S]*?proxy_hide_header Permissions-Policy;/,
      "the edge proxy must send one authoritative geolocation policy",
    );
  }
  assert.match(nginx, /Content-Security-Policy/);
  assert.match(
    nginx,
    /location = \/health[\s\S]*?proxy_pass http:\/\/backend_upstream\/health/,
  );
  assert.match(nginx, /location \/api\/v1\/webhooks\/payments\//);
  assert.match(nginx, /limit_req/);
});

test("PayOS webhook registration is explicit and keeps credentials out of arguments", async () => {
  const script = await read(
    "infrastructure/scripts/configure-payos-webhook.sh",
  );

  assert.match(script, /^#!\/bin\/bash\nset -euo pipefail/m);
  assert.match(script, /PAYOS_CLIENT_ID/);
  assert.match(script, /PAYOS_API_KEY/);
  assert.match(script, /PAYOS_WEBHOOK_URL/);
  assert.match(script, /\/confirm-webhook/);
  assert.match(script, /x-client-id/);
  assert.match(script, /x-api-key/);
  assert.match(script, /\/api\/v1\/webhooks\/payments\/payos/);
  assert.doesNotMatch(script, /PAYOS_CHECKSUM_KEY.*printf/);
});

test("Delivery refreshes Alpine packages without invalidating build stages", async () => {
  const workflow = await read(".github/workflows/delivery.yml");
  for (const [app, stage] of [
    ["backend", "runtime"],
    ["frontend", "runner"],
  ]) {
    const dockerfile = await read(`${app}/Dockerfile`);
    const lastStage = dockerfile.slice(dockerfile.lastIndexOf("FROM "));
    assert.match(lastStage, new RegExp(`^FROM .+ AS ${stage}$`, "m"));
    assert.match(lastStage, /^RUN apk upgrade --no-cache/m);
    const build = workflow
      .split(/\r?\n/)
      .find(
        (line) =>
          line.includes("docker buildx build ") && line.endsWith(` ${app}`),
      );
    assert.ok(build?.includes(` --no-cache-filter ${stage} `), app);
    assert.match(build, / --cache-from /);
    assert.doesNotMatch(build, / --no-cache /);
  }
});

test("image scans fail before push and only sanitized identities are uploaded", async () => {
  const workflow = await read(".github/workflows/delivery.yml");
  const images = workflow
    .split(/^  images:\s*$/m)[1]
    .split("  deploy-staging:")[0];
  const scan = images.indexOf("--summary");
  const push = images.indexOf("docker push");
  const publish = images.indexOf("--published");
  assert.match(images.slice(0, scan), /set -Ee -o pipefail/);
  const commands = images
    .slice(0, scan)
    .replace(/\\\r?\n\s*/g, " ")
    .split("\n");
  const scans = commands.filter((line) => line.includes("aquasec/trivy:"));
  assert.equal(scans.length, 2);
  const secrets = scans.find((line) => line.includes("--scanners secret "));
  assert.ok(secrets, "scan image secrets separately at every severity");
  assert.doesNotMatch(secrets, /--severity|--ignore-unfixed/);
  assert.match(secrets, /--exit-code 1 --format json "\$image" > \/dev\/null/);
  assert.ok(scans.every((line) => line.includes("--image-src docker")));
  assert.ok(
    scans.some((line) =>
      line.includes("--scanners vuln --exit-code 1 --severity HIGH,CRITICAL"),
    ),
  );
  assert.match(
    images.slice(0, scan),
    /--exit-code 1 --severity HIGH,CRITICAL --format json/,
  );
  assert.ok(scan > 0 && scan < push && push < publish);
  assert.match(
    images.slice(scan, push),
    /if test "\$GITHUB_EVENT_NAME" = "push"/,
  );
  const upload = images
    .split("name: Retain sanitized image identities")[1]
    .split("- name:")[0];
  assert.match(upload, /if: github.event_name == 'push'/);
  assert.deepEqual(
    upload
      .split("path: |")[1]
      .split("if-no-files-found:")[0]
      .trim()
      .split(/\r?\n\s*/u),
    [
      "${{ runner.temp }}/published-backend.json",
      "${{ runner.temp }}/published-frontend.json",
    ],
  );
});

test("CI has quality, migration, image, staging and manual production gates", async () => {
  const workflow = await read(".github/workflows/delivery.yml");

  for (const gate of [
    "quality:",
    "migration:",
    "images:",
    "deploy-staging:",
    "deploy-production:",
    "npm audit --audit-level=high",
    "npm --prefix frontend ci",
    "npm --prefix contracts ci",
    "frontend/node_modules/.bin/playwright install --with-deps chromium",
    "aquasec/trivy:0.68.2",
    "docker/setup-buildx-action@v3",
    "NEXT_PUBLIC_FIREBASE_API_KEY",
    "NEXT_PUBLIC_APP_BASE_URL",
    "NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID",
    "--build-arg NEXT_PUBLIC_FIREBASE_PROJECT_ID",
    "--build-arg NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID",
    "check-image-size.sh",
  ]) {
    assert.ok(workflow.includes(gate), `missing delivery gate: ${gate}`);
  }
  assert.match(workflow, /environment: production/);
  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /vars\.STAGING_DEPLOY_ENABLED == 'true'/);
  assert.match(workflow, /STAGING_SSH_KNOWN_HOSTS/);
  assert.match(workflow, /PRODUCTION_SSH_KNOWN_HOSTS/);
  assert.match(workflow, /GHCR_PULL_TOKEN/);
  assert.match(workflow, /StrictHostKeyChecking=yes/);
  assert.match(workflow, /rsync -az/);
  assert.match(workflow, /\/var\/www\/tmi_blockchain/);
  assert.doesNotMatch(workflow, /\/opt\/cns-platform/);
  assert.match(workflow, /--build-arg NEXT_PUBLIC_RELEASE_MODE=full/);
  assert.match(workflow, /--build-arg NEXT_PUBLIC_APP_BASE_URL/);
  assert.match(
    workflow,
    /check-image-size\.sh "\$REGISTRY\/cns-certificate-frontend:\$TAG" 310/,
    "frontend image budget must accommodate the measured proposal assets without removing the size gate",
  );
  assert.match(
    workflow,
    /case "\$NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN" in[\s\S]*?\*\.firebaseapp\.com\)/,
    "image builds must reject a non-Firebase OAuth redirect domain",
  );

  const productionDeployment = workflow.match(
    /  deploy-production:[\s\S]*?(?=\n  [a-z-]+:|\n$)/,
  )?.[0];
  assert.ok(productionDeployment, "production deployment job is missing");
  assert.match(
    productionDeployment,
    /PRODUCTION_ENV_FILE=[^\s"']+\.env\.production/,
  );
  assert.doesNotMatch(productionDeployment, /\.env\.preview/);

  const foundryImage = "ghcr.io/foundry-rs/foundry:v1.7.1";
  for (const command of [
    "fmt --check",
    "build --force",
    "test --fuzz-runs 256",
  ]) {
    assert.match(
      workflow,
      new RegExp(
        `docker run [^\\n]*--entrypoint forge [^\\n]*${foundryImage.replaceAll(".", "\\.")} ${command.replaceAll("-", "\\-")}`,
      ),
      `CI must invoke the pinned image through the forge entrypoint: ${command}`,
    );
  }
});

test("deployment scripts wait for healthy services and preserve an image rollback path", async () => {
  const [deploy, rollback, releaseLibrary, rollbackWorkflow] =
    await Promise.all([
      read("infrastructure/scripts/deploy.sh"),
      read("infrastructure/scripts/rollback.sh"),
      read("infrastructure/scripts/release-lib.sh"),
      read(".github/workflows/rollback.yml"),
    ]);

  for (const script of [deploy, rollback]) {
    assert.match(script, /flock/);
    assert.match(script, /previous-image-tag/);
  }
  assert.match(releaseLibrary, /--wait-timeout/);
  assert.match(deploy, /AUTO_ROLLBACK_ON_FAILURE/);
  assert.match(deploy, /validate-preview-environment\.sh/);
  assert.match(
    deploy,
    /python -m app\.scripts\.backfill_public_works --apply/,
    "deploy must project previously issued certificates into private CMS drafts",
  );
  assert.ok(
    deploy.indexOf('export IMAGE_TAG="$release_tag"') <
      deploy.indexOf("compose_command config -q"),
    "release tag must override env values before compose validation",
  );
  assert.match(rollbackWorkflow, /workflow_dispatch:/);
  assert.match(rollbackWorkflow, /GHCR_PULL_TOKEN/);
  assert.match(rollbackWorkflow, /\/var\/www\/tmi_blockchain/);
  const productionRollback = rollbackWorkflow.match(
    /  rollback-production:[\s\S]*?(?=\n  [a-z-]+:|\n$)/,
  )?.[0];
  assert.ok(productionRollback, "production rollback job is missing");
  assert.match(
    productionRollback,
    /PRODUCTION_ENV_FILE=\/var\/www\/tmi_blockchain\/infrastructure\/\.env\.production/,
  );
  assert.doesNotMatch(productionRollback, /\.env\.preview/);
  assert.doesNotMatch(rollbackWorkflow, /\/opt\/cns-platform/);
});

test("preview VPS contract excludes deferred integrations and documents operator gates", async () => {
  const [environment, validator, sizeGate, runbook] = await Promise.all([
    read("infrastructure/.env.preview.example"),
    read("infrastructure/scripts/validate-preview-environment.sh"),
    read("infrastructure/scripts/check-image-size.sh"),
    read("docs/runbooks/public-preview-release.md"),
  ]);

  assert.match(environment, /^RELEASE_MODE=preview$/m);
  assert.match(environment, /^PAYMENT_PROVIDER=disabled$/m);
  assert.doesNotMatch(environment, /CLOUDINARY_|BLOCKCHAIN_|PAYOS_/);
  assert.doesNotMatch(environment, /NEXT_PUBLIC_FIREBASE_/);
  assert.match(validator, /required_keys/);
  assert.match(validator, /PAYMENT_PROVIDER/);
  assert.match(sizeGate, /docker image inspect/);
  assert.match(runbook, /Firebase.*build-time/is);
  assert.match(runbook, /firewall|UFW/i);
  assert.match(runbook, /rollback/i);
  assert.match(runbook, /does store real account/i);
});

test("monitoring and recovery configs contain actionable signals", async () => {
  const [alerts, incident, recovery] = await Promise.all([
    read("infrastructure/monitoring/alert-policies.yaml"),
    read("docs/runbooks/incident-response.md"),
    read("docs/runbooks/backup-and-restore.md"),
  ]);

  for (const signal of [
    "api_error_rate",
    "queue_backlog",
    "database_pool_exhaustion",
    "auth_failure_spike",
    "redis_unavailable",
    "payment_webhook_failure",
    "certificate_issuance_failure",
    "blockchain_pending_age",
    "wallet_balance",
    "blockchain_rpc_outage",
    "blockchain_stuck_nonce",
    "blockchain_reverted_transaction",
    "blockchain_state_mismatch",
    "backup_freshness",
  ]) {
    assert.ok(alerts.includes(signal), `missing alert signal: ${signal}`);
  }
  assert.match(incident, /SEV-1/);
  assert.match(incident, /rollback/i);
  assert.match(recovery, /RPO/);
  assert.match(recovery, /RTO/);
  assert.match(recovery, /restore drill/i);
  assert.match(recovery, /Redis-loss recovery/i);
});

test("Amoy release gate is fail-closed and publishes explorer evidence", async () => {
  const [script, stagingEnvironment, runbook] = await Promise.all([
    read("infrastructure/scripts/deploy-contract-amoy.sh"),
    read("infrastructure/.env.staging.example"),
    read("docs/runbooks/blockchain-release.md"),
  ]);

  assert.match(script, /set -euo pipefail/);
  assert.match(script, /chain_id[^\n]*80002|80002[^\n]*chain_id/);
  assert.match(script, /cast wallet address/);
  assert.match(script, /EXPECTED_DEPLOYER/);
  assert.match(script, /forge script/);
  assert.match(script, /export-artifacts\.mjs/);
  assert.match(script, /forge verify-contract/);
  assert.match(script, /record-explorer-evidence\.mjs/);
  assert.doesNotMatch(script, /echo[^\n]*DEPLOYER_PRIVATE_KEY/);

  assert.match(stagingEnvironment, /^APP_ENV=staging$/m);
  assert.match(stagingEnvironment, /^BLOCKCHAIN_NETWORK=amoy$/m);
  assert.match(stagingEnvironment, /^BLOCKCHAIN_CHAIN_ID=80002$/m);
  assert.match(stagingEnvironment, /^BLOCKCHAIN_SIGNER_MODE=human$/m);
  assert.match(stagingEnvironment, /^BLOCKCHAIN_SIGNING_ENABLED=true$/m);
  assert.doesNotMatch(stagingEnvironment, /^BLOCKCHAIN_SIGNER_PRIVATE_KEY=/m);
  assert.match(
    stagingEnvironment,
    /^BLOCKCHAIN_EXPLORER_BASE_URL=https:\/\/amoy\.polygonscan\.com$/m,
  );
  assert.match(runbook, /explorer-evidence\.json/);
  assert.match(runbook, /never commit/i);
});

test("Polygon production contract gate is read-only and approval protected", async () => {
  const [workflow, preflight, runbook, incident] = await Promise.all([
    read(".github/workflows/contract-release.yml"),
    read("infrastructure/scripts/blockchain-preflight.sh"),
    read("docs/runbooks/blockchain-release.md"),
    read("docs/runbooks/incident-response.md"),
  ]);

  assert.match(workflow, /workflow_dispatch:/);
  assert.match(workflow, /environment: production-blockchain/);
  assert.match(workflow, /ref: \$\{\{ inputs\.source_commit \}\}/);
  assert.match(workflow, /blockchain-preflight\.sh/);
  assert.match(workflow, /SIGNER_WALLET_ADDRESS/);
  assert.doesNotMatch(workflow, /BLOCKCHAIN_MANAGED_SIGNER_EXPECTED_ADDRESS/);
  assert.doesNotMatch(workflow, /forge script[^\n]*--broadcast/);

  assert.match(preflight, /set -euo pipefail/);
  assert.match(preflight, /https:\/\//);
  assert.match(preflight, /chain_id[^\n]*137|137[^\n]*chain_id/);
  assert.match(preflight, /cast balance/);
  assert.match(preflight, /runtime_(?:code|bytecode)/i);
  assert.match(preflight, /hasRole/);
  assert.match(preflight, /BLOCKCHAIN_ALLOWED_CONTRACT_ADDRESSES/);
  assert.match(preflight, /SIGNER_WALLET_ADDRESS/);
  assert.doesNotMatch(preflight, /BLOCKCHAIN_MANAGED_SIGNER_EXPECTED_ADDRESS/);
  assert.match(runbook, /canary/i);
  assert.match(runbook, /pause/i);
  assert.match(incident, /pause/i);
});

test("Playwright traces stay outside Next's watcher and both CI jobs collect them", async () => {
  const config = await read("frontend/playwright.config.ts");
  const output = "tests/test-results/frontend";
  assert.ok(config.includes("outputDir: `../" + output + "/"));
  for (const name of ["qa", "delivery"]) {
    const workflow = await read(`.github/workflows/${name}.yml`);
    assert.match(
      workflow,
      /frontend\/playwright-report\s+tests\/test-results\/frontend\s/,
    );
  }
});

test("browser E2E restarts the development server between desktop and mobile", async () => {
  const [playwrightConfig, e2eRunner] = await Promise.all([
    read("frontend/playwright.config.ts"),
    read("frontend/e2e/run-e2e.mjs"),
  ]);

  assert.match(
    playwrightConfig,
    /node node_modules\/next\/dist\/bin\/next dev --webpack/,
  );
  assert.match(playwrightConfig, /retries: process\.env\.CI \? 1 : 0/);
  assert.match(e2eRunner, /\["desktop-chrome", "mobile-chrome"\]/);
  assert.match(e2eRunner, /--project=\$\{project\}/);
});
