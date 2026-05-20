import { existsSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { findTiptapLeaks } from "./check-no-tiptap-leak-core.mjs"

const distDir = fileURLToPath(new URL("../dist", import.meta.url))

if (!existsSync(distDir)) {
  console.log("dist directory not found, skipping Tiptap leak check")
  process.exit(0)
}

const leaks = await findTiptapLeaks(distDir)

if (leaks.length > 0) {
  console.error("Tiptap types leaked in public declarations:")
  for (const leak of leaks) {
    console.error(`- ${leak.filePath} (${leak.patterns.join(", ")})`)
  }
  process.exit(1)
}

console.log("No Tiptap type leak detected")
