import { execFileSync } from "node:child_process";
import { cpSync } from "node:fs";
import { defineConfig } from "vite";

// The WebGL edition runs its own Vite build with configFile disabled.
export default defineConfig({
  build: {
    rolldownOptions: { input: ["create/index.html"] },
  },
  plugins: [
    {
      name: "joymass-journey",
      apply: "build",
      writeBundle() {
        execFileSync(process.execPath, ["descent/edition.mjs"], {
          stdio: "inherit",
        });
        cpSync("dist-light", "dist", { recursive: true });
      },
    },
  ],
});
