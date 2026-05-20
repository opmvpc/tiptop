import { mkdir, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { findTiptapLeaks } from "../../scripts/check-no-tiptap-leak-core.mjs"

describe("check-no-tiptap-leak", () => {
  it("passes declaration files without Tiptap references", async ({ task }) => {
    const distDir = join(process.cwd(), "node_modules", ".tmp", task.id, "clean")
    await mkdir(distDir, { recursive: true })
    await writeFile(
      join(distDir, "index.d.ts"),
      "export interface EditorAPI { focus(): void }",
      "utf8",
    )

    await expect(findTiptapLeaks(distDir)).resolves.toEqual([])
  })

  it("ignores internal declarations that are not reachable from the public entry", async ({
    task,
  }) => {
    const distDir = join(process.cwd(), "node_modules", ".tmp", task.id, "internal")
    await mkdir(join(distDir, "adapters"), { recursive: true })
    await writeFile(
      join(distDir, "index.d.ts"),
      "export interface EditorAPI { focus(): void }",
      "utf8",
    )
    await writeFile(
      join(distDir, "adapters", "TiptapAdapter.d.ts"),
      "import type { Editor } from '@tiptap/core'; export declare class TiptapAdapter {}",
      "utf8",
    )

    await expect(findTiptapLeaks(distDir)).resolves.toEqual([])
  })

  it("ignores documentation comments that mention Tiptap", async ({ task }) => {
    const distDir = join(process.cwd(), "node_modules", ".tmp", task.id, "comments")
    await mkdir(distDir, { recursive: true })
    await writeFile(
      join(distDir, "index.d.ts"),
      "/** Opaque JSON shape that does not expose Tiptap. */ export interface EditorAPI {}",
      "utf8",
    )

    await expect(findTiptapLeaks(distDir)).resolves.toEqual([])
  })

  it("detects imports and exposed Tiptap names", async ({ task }) => {
    const distDir = join(process.cwd(), "node_modules", ".tmp", task.id, "leaky")
    await mkdir(distDir, { recursive: true })
    await writeFile(
      join(distDir, "index.d.ts"),
      "import type { Editor } from '@tiptap/core'; export type TiptapEditor = Editor;",
      "utf8",
    )

    const leaks = await findTiptapLeaks(distDir)

    expect(leaks).toHaveLength(1)
    expect(leaks[0]?.patterns.join(" ")).toContain("@tiptap")
  })
})
