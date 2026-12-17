import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'
import type { Plugin } from "vite";

function adsense(): Plugin {
  const client = process.env.VITE_ADSENSE_CLIENT;
  return {
    name: "adsense",
    transformIndexHtml(html) {
      if (!client) return html;
      const tag = `<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}" crossorigin="anonymous"></script>`;
      return html.replace("</head>", `${tag}\n</head>`);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), adsense()],
})
// https://vite.dev/config/