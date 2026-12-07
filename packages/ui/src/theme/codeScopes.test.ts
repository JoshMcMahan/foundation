import { createHighlighter } from 'shiki'
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript'
import { describe, expect, it } from 'vitest'
import { CODE_THEME } from '../components/codeTheme'
import { CODE_SCOPES, type CodeKind } from './codeScopes'

// Every kind, so a kind dropped from the table fails here rather than leaving a host without its color.
const KINDS: Record<CodeKind, true> = {
  comment: true,
  keyword: true,
  string: true,
  number: true,
  function: true,
  type: true,
  property: true,
  text: true,
  inserted: true,
  deleted: true,
}

describe('CODE_SCOPES', () => {
  it('draws each kind of code in its token, comments in italics and a diff’s lines in the ANSI green and red', () => {
    expect(CODE_SCOPES.map(({ kind, token, fontStyle }) => [kind, token, fontStyle])).toEqual([
      ['comment', '--theme-code-comment', 'italic'],
      ['keyword', '--theme-code-keyword', undefined],
      ['string', '--theme-code-string', undefined],
      ['number', '--theme-code-number', undefined],
      ['function', '--theme-code-function', undefined],
      ['type', '--theme-code-type', undefined],
      ['property', '--theme-code-property', undefined],
      ['text', '--theme-code-text', undefined],
      ['inserted', '--theme-ansi-green', undefined],
      ['deleted', '--theme-ansi-red', undefined],
    ])
  })

  it('has an entry for every kind, and names each scope once', () => {
    expect(new Set(CODE_SCOPES.map(({ kind }) => kind))).toEqual(new Set(Object.keys(KINDS)))
    const scopes = CODE_SCOPES.flatMap(({ scopes }) => scopes)
    expect(new Set(scopes).size).toBe(scopes.length)
  })

  it('colors code blocks: each kind of code in its token', async () => {
    const highlighter = await createHighlighter({
      themes: [CODE_THEME],
      langs: ['ts', 'diff'],
      engine: createJavaScriptRegexEngine({ forgiving: true }),
    })
    const ts = highlighter.codeToTokensBase('const total: number = sum(1, "a") // note', {
      lang: 'ts',
      theme: CODE_THEME,
    })[0]
    const colorOf = (text: string) => ts?.find((token) => token.content === text)?.color
    expect(colorOf('const')).toBe('var(--theme-code-keyword)')
    expect(colorOf('number')).toBe('var(--theme-code-type)')
    expect(colorOf('sum')).toBe('var(--theme-code-function)')
    expect(colorOf('1')).toBe('var(--theme-code-number)')
    expect(colorOf('a')).toBe('var(--theme-code-string)')
    expect(ts?.find((token) => token.content.includes('note'))).toMatchObject({
      color: 'var(--theme-code-comment)',
      fontStyle: 1,
    })
    const diff = highlighter.codeToTokensBase('-old\n+new', { lang: 'diff', theme: CODE_THEME })
    expect(diff[0]?.find((token) => token.content === 'old')?.color).toBe('var(--theme-ansi-red)')
    expect(diff[1]?.find((token) => token.content === 'new')?.color).toBe('var(--theme-ansi-green)')
  })
})
