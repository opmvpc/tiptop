import { existsSync } from "node:fs"
import { readdir, readFile } from "node:fs/promises"
import { join } from "node:path"
import { fileURLToPath } from "node:url"

const distDir = fileURLToPath(new URL("../dist", import.meta.url))

if (!existsSync(distDir)) {
  console.log("dist directory not found, skipping Tiptap leak check")
  process.exit(0)
}

const files = await readdir(distDir, { recursive: true })
const declarationFiles = files.filter((file) => file.endsWith(".d.ts"))
const leaks = []

for (const file of declarationFiles) {
  const content = await readFile(join(distDir, file), "utf8")
  if (content.includes("@tiptap/")) {
    leaks.push(file)
  }
}

if (leaks.length > 0) {
  console.error(`Tiptap types leaked in public declarations: ${leaks.join(", ")}`)
  process.exit(1)
}

console.log("No Tiptap type leak detected")
