// Lets plain Node import the project's TypeScript content modules:
// resolves "@/x" to the project root and adds the missing ".ts" extension.
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";
const ROOT = path.resolve(fileURLToPath(import.meta.url), "../../..");
export function resolve(spec, ctx, next) {
  let s = spec;
  if (s.startsWith("@/")) s = pathToFileURL(path.join(ROOT, s.slice(2))).href;
  if ((s.startsWith(".") || s.startsWith("file:")) && !/\.[cm]?[jt]sx?$|\.json$/.test(s)) {
    const base = s.startsWith("file:") ? fileURLToPath(s) : path.resolve(path.dirname(fileURLToPath(ctx.parentURL)), s);
    for (const ext of [".ts", ".tsx", "/index.ts"]) if (existsSync(base + ext)) return next(pathToFileURL(base + ext).href, ctx);
  }
  return next(s, ctx);
}
