import { defineConfig } from "vitepress";

// https://vitepress.dev/reference/site-config
export default defineConfig({
  base: "/docs/",
  title: "YIIY API",
  themeConfig: {
    socialLinks: [
      {
        icon: "github",
        link: "https://github.com/Roy-Jin/yiiy-api",
      },
    ],
    footer: {
      message: "© 2026-present, Roy-Jin.",
    },
    sidebar: {
      "/guide/": [
        {
          text: "Guide",
          items: [
            { text: "Getting Started", link: "/guide/getting-started" },
            { text: "Configuration", link: "/guide/configuration" },
            { text: "Admin Panel", link: "/guide/admin-panel" },
          ],
        },
      ],
      "/api/": [
        {
          text: "API Reference",
          items: [
            { text: "Chat Completions", link: "/api/chat-completions" },
            { text: "Models", link: "/api/models" },
            { text: "Admin API", link: "/api/admin" },
            { text: "Error Codes", link: "/api/errors" },
          ],
        },
      ],
    },
    nav: [
      { text: "Guide", link: "/guide/getting-started" },
      { text: "API Reference", link: "/api/chat-completions" },
    ],
  },
  outDir: ".vitepress/out/docs",
});
