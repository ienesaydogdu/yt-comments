const fs = require("node:fs");
const acorn = require("acorn");
const { projectFiles } = require("./project-files.cjs");

const violations = [];
const stats = { files: 0, functions: 0, maxFileLines: 0, maxFunctionLines: 0 };
const functionTypes = new Set(["FunctionDeclaration", "FunctionExpression", "ArrowFunctionExpression"]);

function walk(node, visitor) {
  if (!node || typeof node !== "object") return;
  if (typeof node.type === "string") visitor(node);
  for (const value of Object.values(node)) {
    if (Array.isArray(value)) value.forEach((child) => walk(child, visitor));
    else if (value && typeof value === "object") walk(value, visitor);
  }
}

function inspectFunction(file, node) {
  if (!functionTypes.has(node.type)) return;
  const lines = node.loc.end.line - node.loc.start.line + 1;
  stats.functions++;
  stats.maxFunctionLines = Math.max(stats.maxFunctionLines, lines);
  if (lines > 15) violations.push(`${file}:${node.loc.start.line}: function spans ${lines} lines (maximum 15)`);
}

function inspectJavaScript(file, source) {
  try {
    const tree = acorn.parse(source, { ecmaVersion: "latest", locations: true });
    walk(tree, (node) => inspectFunction(file, node));
  } catch (error) {
    violations.push(`${file}: ${error.message}`);
  }
}

function inspectFile(file) {
  const buffer = fs.readFileSync(file);
  if (buffer.includes(0)) return;
  const source = buffer.toString("utf8");
  const lines = source.replace(/\r\n/g, "\n").split("\n").length - Number(source.endsWith("\n"));
  stats.files++;
  stats.maxFileLines = Math.max(stats.maxFileLines, lines);
  if (lines > 200) violations.push(`${file}: file spans ${lines} lines (maximum 200)`);
  if (/\.(c?js)$/.test(file)) inspectJavaScript(file, source);
}

projectFiles().forEach(inspectFile);
if (violations.length) {
  console.error(violations.join("\n"));
  process.exitCode = 1;
} else {
  console.log(`Structure and syntax verified: ${JSON.stringify(stats)}`);
}
