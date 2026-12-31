import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";
import { dirname, join } from "node:path";
import ts from "typescript";

const output = process.argv[2];
if (!output) throw new Error("Pass the path for the Markdown route inventory.");

const app = "frontend/src/app";
const e2e = "frontend/e2e";
const gateCache = new Map();
function readRoleGates(file) {
  if (gateCache.has(file)) return gateCache.get(file);
  if (!existsSync(file)) return [];
  const source = ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  const gates = [];
  function visit(node) {
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      node.tagName.getText(source) === "RoleGate"
    ) {
      const attributes = node.attributes.properties
        .filter(ts.isJsxAttribute)
        .filter((attribute) =>
          ["allowed", "permissions"].includes(attribute.name.getText(source)),
        )
        .map((attribute) => {
          const initializer = attribute.initializer;
          const expression =
            initializer && ts.isJsxExpression(initializer)
              ? initializer.expression
              : undefined;
          const value =
            expression &&
            ts.isArrayLiteralExpression(expression) &&
            expression.elements.every(ts.isStringLiteralLike)
              ? expression.elements.map((element) => element.text).join(", ")
              : "dynamic";
          return `${attribute.name.getText(source)} = ${value || "none"}`;
        });
      gates.push(attributes.join(" or ") || "dynamic");
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  gateCache.set(file, gates);
  return gates;
}

const browserReferences = new Map();
for (const spec of readdirSync(e2e).filter((file) =>
  file.endsWith(".spec.ts"),
)) {
  const source = ts.createSourceFile(
    spec,
    readFileSync(join(e2e, spec), "utf8"),
    ts.ScriptTarget.Latest,
  );
  function visit(node) {
    const destination =
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      node.expression.name.text === "goto"
        ? node.arguments[0]
        : undefined;
    if (
      destination &&
      ts.isStringLiteralLike(destination) &&
      destination.text.startsWith("/")
    ) {
      const route = destination.text.split(/[?#]/, 1)[0];
      if (!browserReferences.has(route))
        browserReferences.set(route, new Set());
      browserReferences.get(route).add(spec);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}

const routes = readdirSync(app, { recursive: true })
  .map((file) => file.split(/[/\\]/))
  .filter((parts) => parts.at(-1) === "page.tsx")
  .map((parts) => {
    const directory = parts.slice(0, -1);
    const route =
      "/" + directory.filter((part) => !part.startsWith("(")).join("/");
    const layouts = [
      join(app, "layout.tsx"),
      ...directory.map((_, index) =>
        join(app, ...directory.slice(0, index + 1), "layout.tsx"),
      ),
    ];
    return {
      route,
      gates: [...layouts, join(app, ...parts)].flatMap(readRoleGates),
    };
  })
  .sort((first, second) => first.route.localeCompare(second.route));

const rows = routes.map(({ route, gates }) => {
  const specs = [...(browserReferences.get(route) ?? [])].sort();
  return `| \`${route}\` | ${gates.join(" / ") || "—"} | ${specs.join(", ") || "No literal goto reference"} |`;
});

mkdirSync(dirname(output), { recursive: true });
writeFileSync(
  output,
  [
    "# Browser route inventory",
    "",
    `${routes.length} pages discovered from the Next.js App Router.`,
    "References are static test leads. Consult executed results to verify coverage.",
    "Dynamic URLs and routes reached through navigation may have no literal goto reference.",
    "The role column shows RoleGate declarations in the page and ancestor layouts.",
    "A blank entry can still have other UI guards and server authorization.",
    "",
    "| Page | RoleGate declarations | Browser specs with a literal goto reference |",
    "| --- | --- | --- |",
    ...rows,
    "",
  ].join("\n"),
);
