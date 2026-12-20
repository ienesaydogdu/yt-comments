const fs = require("node:fs");
const path = require("node:path");

const ignored = new Set([
  ".git", "node_modules", "artifacts", ".npm-cache", ".codex", ".agents",
  ".idea", ".vscode", "_bonsai_out", "_bonsai_trash", "coverage", ".nyc_output",
  ".DS_Store", "Thumbs.db", "Desktop.ini", ".npmrc.local"
]);

function isIgnored(name) {
  return ignored.has(name) || /\.(log|zip|pem|key)$/.test(name)
    || (name.startsWith(".env") && name !== ".env.example");
}

function projectFiles(directory = ".") {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    if (isIgnored(entry.name)) return [];
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? projectFiles(file) : [file];
  });
}

module.exports = { projectFiles };
