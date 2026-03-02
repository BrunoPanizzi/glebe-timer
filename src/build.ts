await Bun.$`rm -rf dist`;

await Bun.build({
  entrypoints: ["./src/index.html"],
  outdir: "./dist",
  env: "inline",
});

export {};
