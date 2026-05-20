import { existsSync } from "node:fs"
import { readFile } from "node:fs/promises"
import { dirname, join, normalize } from "node:path"

export const TIPTAP_LEAK_PATTERNS = [
  /from\s+["']@tiptap\//,
  /import\s*\(["']@tiptap\//,
  /import\s+["']@tiptap\//,
  /@tiptap\//,
  /\bTiptap[A-Za-z0-9_]*/,
  /\bProseMirror[A-Za-z0-9_]*/,
]

const RELATIVE_DECLARATION_PATTERN =
  /(?:import|export)\s+(?:type\s+)?(?:[\s\S]*?\s+from\s+)?["'](\.[^"']+)["']/g

export async function collectDeclarationFiles(distDir) {
  const entryFile = join(distDir, "index.d.ts")
  const visited = new Set()

  await collectReachableDeclarations(entryFile, visited)

  return [...visited]
}

export async function findTiptapLeaks(distDir) {
  const declarationFiles = await collectDeclarationFiles(distDir)
  const leaks = []

  for (const filePath of declarationFiles) {
    const content = await readFile(filePath, "utf8")
    const contentWithoutComments = stripComments(content)
    const matchedPatterns = TIPTAP_LEAK_PATTERNS.filter((pattern) =>
      pattern.test(contentWithoutComments),
    )

    if (matchedPatterns.length > 0) {
      leaks.push({
        filePath,
        patterns: matchedPatterns.map((pattern) => pattern.source),
      })
    }
  }

  return leaks
}

async function collectReachableDeclarations(filePath, visited) {
  const normalizedPath = normalize(filePath)

  if (visited.has(normalizedPath) || !existsSync(normalizedPath)) {
    return
  }

  visited.add(normalizedPath)

  const content = await readFile(normalizedPath, "utf8")
  const currentDir = dirname(normalizedPath)

  for (const match of content.matchAll(RELATIVE_DECLARATION_PATTERN)) {
    const specifier = match[1]
    const resolvedPath = resolveDeclarationPath(currentDir, specifier)

    if (resolvedPath) {
      await collectReachableDeclarations(resolvedPath, visited)
    }
  }
}

function resolveDeclarationPath(currentDir, specifier) {
  const candidates = [
    join(currentDir, `${specifier}.d.ts`),
    join(currentDir, specifier, "index.d.ts"),
    join(currentDir, specifier),
  ]

  return candidates.find((candidate) => candidate.endsWith(".d.ts") && existsSync(candidate))
}

function stripComments(content) {
  return content.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, "")
}
