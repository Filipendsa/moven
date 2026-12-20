import { registerHooks } from "node:module";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import ts from "typescript";

const srcRoot = path.resolve(import.meta.dirname, "../src");
const repoRoot = path.resolve(import.meta.dirname, "..");

process.env.NEXT_PUBLIC_SUPABASE_URL ??= "https://example.supabase.co";
process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??= "pk-test";
process.env.SUPABASE_SECRET_KEY ??= "sk-test";
process.env.ADMIN_EMAILS ??= "lider@moven.org";
process.env.EVEN3_SCHOOL_CHECKOUT_URL ??= "https://example.com/school";
process.env.EVEN3_MISSION_CHECKOUT_URL ??= "https://example.com/mission";
process.env.EVEN3_BOTH_CHECKOUT_URL ??= "https://example.com/both";

function resolveTsTarget(candidate) {
  for (const ext of ["", ".ts", ".tsx", "/index.ts", "/index.tsx"]) {
    const full = `${candidate}${ext}`;
    if (existsSync(full)) {
      return pathToFileURL(full).href;
    }
  }
  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === "next/server") {
      return nextResolve("next/server.js", context);
    }
    if (specifier.startsWith("@/")) {
      const target = resolveTsTarget(path.join(srcRoot, specifier.slice(2)));
      if (target) {
        return { url: target, shortCircuit: true };
      }
    }
    if (
      (specifier.startsWith("./") || specifier.startsWith("../")) &&
      context.parentURL?.startsWith("file:")
    ) {
      const parentDir = path.dirname(fileURLToPath(context.parentURL));
      const target = resolveTsTarget(path.resolve(parentDir, specifier));
      if (target) {
        return { url: target, shortCircuit: true };
      }
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.startsWith("file:") && (url.endsWith(".ts") || url.endsWith(".tsx"))) {
      const filePath = fileURLToPath(url);
      if (!filePath.startsWith(repoRoot + path.sep) || filePath.includes(`${path.sep}node_modules${path.sep}`)) {
        return nextLoad(url, context);
      }
      const source = readFileSync(filePath, "utf8");
      const transpiled = ts.transpileModule(source, {
        fileName: filePath,
        compilerOptions: {
          module: ts.ModuleKind.ESNext,
          target: ts.ScriptTarget.ES2022,
          jsx: ts.JsxEmit.ReactJSX,
          esModuleInterop: true,
        },
      });
      return {
        format: "module",
        source: transpiled.outputText,
        shortCircuit: true,
      };
    }
    return nextLoad(url, context);
  },
});
