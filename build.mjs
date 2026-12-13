import { build } from "esbuild";
import { mkdirSync, copyFileSync } from "node:fs";
mkdirSync("dist", { recursive: true });
for (const file of ["icon.svg", "index.html"])
  copyFileSync("web/" + file, "dist/" + file);
await build({
  entryPoints: ["web/main.jsx"],
  bundle: true,
  minify: true,
  outfile: "dist/app.js",
  loader: { ".js": "jsx" },
  drop: ["console"],
  define: { "process.env.NODE_ENV": '"production"' },
});
