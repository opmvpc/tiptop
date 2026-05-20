export interface TiptapLeak {
  filePath: string
  patterns: string[]
}

export const TIPTAP_LEAK_PATTERNS: RegExp[]

/**
 * Collect declarations reachable from the public `dist/index.d.ts` entry.
 */
export function collectDeclarationFiles(distDir: string): Promise<string[]>

export function findTiptapLeaks(distDir: string): Promise<TiptapLeak[]>
