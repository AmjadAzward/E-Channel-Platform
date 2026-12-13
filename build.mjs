import { build } from "esbuild";
import { mkdirSync, copyFileSync } from "node:fs";
const local = process.argv.includes("--local");
const out = local ? ".local/site" : "dist";
mkdirSync(out, { recursive: true });
for (const file of ["icon.svg", "index.html"])
  copyFileSync("web/" + file, out + "/" + file);
await build({
  entryPoints: ["web/main.jsx"],
  bundle: true,
  minify: true,
  outfile: out + "/app.js",
  loader: { ".js": "jsx" },
  drop: ["console"],
  define: {
    LOCAL_SERVICES: JSON.stringify(local),
    "process.env.NODE_ENV": '"production"',
  },
});
