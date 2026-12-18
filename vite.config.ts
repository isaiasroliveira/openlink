import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import { readFile, writeFile } from "node:fs/promises";

export default defineConfig({
  plugins: [
    react(),
    {
      name: "static-not-found",
      async writeBundle() {
        const html = await readFile(new URL("./dist/index.html", import.meta.url), "utf8");
        const notFoundHtml = html.replace(
          "</head>",
          '    <meta name="robots" content="noindex" />\n  </head>',
        );
        await writeFile(new URL("./dist/404.html", import.meta.url), notFoundHtml, "utf8");
      },
    },
  ],
  test: { environment: "jsdom", include: ["src/tests/**/*.test.{ts,tsx}"], restoreMocks: true },
});
