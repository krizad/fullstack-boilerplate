import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  sourcemap: true,
  target: "node20",
  esbuildOptions(options, context) {
    if (context.format === "cjs") {
      options.define = {
        ...options.define,
        "import.meta.url": "importMetaUrlShim",
      };
      options.banner = {
        js: "var importMetaUrlShim = require('node:url').pathToFileURL(__filename).href;",
      };
    }
  },
});
