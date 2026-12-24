import { build } from "esbuild";

const keepNodeModulesExternal = {
  name: "keep-node-modules-external",
  setup(builder) {
    builder.onResolve({ filter: /^[^./]/ }, (args) =>
      args.path.startsWith("@happyfit/") ? undefined : { path: args.path, external: true },
    );
  },
};

await build({
  entryPoints: ["src/build-app.ts"],
  outfile: "dist/build-app.mjs",
  bundle: true,
  platform: "node",
  format: "esm",
  target: "node22",
  plugins: [keepNodeModulesExternal],
});
