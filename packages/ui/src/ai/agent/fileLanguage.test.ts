import { describe, expect, it } from 'vitest'
import { languageForPath } from './fileLanguage'

describe('languageForPath', () => {
  it.each([
    ['src/a.ts', 'typescript'],
    ['src/App.tsx', 'tsx'],
    ['cmd/main.go', 'go'],
    ['script.py', 'python'],
    ['config.yaml', 'yaml'],
    ['config.yml', 'yaml'],
    ['Dockerfile', 'dockerfile'],
    ['run.sh', 'shellscript'],
    ['notes.txt', null],
    ['LICENSE', null],
    [undefined, null],
    ['.gitignore', null],
  ])('%s -> %s', (path, expected) => {
    expect(languageForPath(path as string | undefined)).toBe(expected)
  })
})
