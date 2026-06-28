import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"

export default defineConfig({
  cacheDir: ".vite-cache",
  plugins: [tailwindcss()],
})
