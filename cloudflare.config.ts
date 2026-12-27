import { bindings, defineConfig, triggers } from "cf/config";
export default defineConfig({
  worker: {
    name: "vanitas-profile-v2",
    entrypoint: "./worker.mjs",
    compatibilityDate: "2026-12-27",
    workersDev: true,
    previewUrls: true,
    triggers: [triggers.fetch({ pattern: "vanitasbot.my.id/*", zone: "vanitasbot.my.id" })],
    assets: { htmlHandling: "none", notFoundHandling: "none", runWorkerFirst: true },
    env: { ASSETS: bindings.assets() }
  }
});
