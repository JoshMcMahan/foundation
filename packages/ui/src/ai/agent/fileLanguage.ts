// The language an edited file is written in, by its name; it imports nothing, so a host without a DOM reads
// files' languages as the diffs do.
const EXT_LANG: Record<string, string> = {
  ts: 'typescript',
  tsx: 'tsx',
  mts: 'typescript',
  cts: 'typescript',
  js: 'javascript',
  jsx: 'jsx',
  mjs: 'javascript',
  cjs: 'javascript',
  go: 'go',
  py: 'python',
  rb: 'ruby',
  rs: 'rust',
  java: 'java',
  c: 'c',
  h: 'c',
  cc: 'cpp',
  cpp: 'cpp',
  hpp: 'cpp',
  cs: 'csharp',
  php: 'php',
  swift: 'swift',
  kt: 'kotlin',
  scala: 'scala',
  sh: 'shellscript',
  bash: 'shellscript',
  zsh: 'shellscript',
  fish: 'fish',
  ps1: 'powershell',
  sql: 'sql',
  json: 'json',
  jsonc: 'jsonc',
  yaml: 'yaml',
  yml: 'yaml',
  toml: 'toml',
  xml: 'xml',
  html: 'html',
  css: 'css',
  scss: 'scss',
  less: 'less',
  md: 'markdown',
  mdx: 'mdx',
  vue: 'vue',
  svelte: 'svelte',
  tf: 'terraform',
  hcl: 'hcl',
  proto: 'proto',
  graphql: 'graphql',
  gql: 'graphql',
  dockerfile: 'dockerfile',
  lua: 'lua',
  r: 'r',
  pl: 'perl',
  ex: 'elixir',
  exs: 'elixir',
  zig: 'zig',
}

// Shiki language id for a file path, or null when unknown — null skips
// coloring rather than guessing.
export function languageForPath(path: string | undefined): string | null {
  if (!path) {
    return null
  }
  const base = path.split('/').pop() ?? ''
  if (base.toLowerCase() === 'dockerfile') {
    return 'dockerfile'
  }
  const dot = base.lastIndexOf('.')
  if (dot <= 0) {
    return null
  }
  const ext = base.slice(dot + 1).toLowerCase()
  return EXT_LANG[ext] ?? null
}
