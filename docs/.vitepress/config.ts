import { defineConfig } from "vitepress"

export default defineConfig({
  title: "Tiptop",
  description: "Drop-in Vue WYSIWYG editor with a stable API over Tiptap.",
  themeConfig: {
    nav: [
      { text: "Guide", link: "/guide/getting-started" },
      { text: "API", link: "/api/component" },
    ],
    sidebar: [
      {
        text: "Guide",
        items: [{ text: "Getting started", link: "/guide/getting-started" }],
      },
      {
        text: "API",
        items: [{ text: "Component", link: "/api/component" }],
      },
    ],
  },
})
