import { describe, expect, it } from 'vitest'
import { CODE_THEMES } from '../components/codeTheme'
import { CODE_SCOPES } from './codeScopes'
import { THEME_TOKENS } from './derive'

describe('CODE_SCOPES', () => {
  it('draws each kind of code in a token the theme generates', () => {
    for (const { token } of CODE_SCOPES) {
      expect(THEME_TOKENS).toContain(token)
    }
  })

  it('names each kind and each scope once', () => {
    const kinds = CODE_SCOPES.map(({ kind }) => kind)
    const scopes = CODE_SCOPES.flatMap(({ scopes }) => scopes)
    expect(new Set(kinds).size).toBe(kinds.length)
    expect(new Set(scopes).size).toBe(scopes.length)
  })

  it('is the table code blocks are colored with', () => {
    for (const theme of CODE_THEMES) {
      expect(theme.tokenColors).toEqual(
        CODE_SCOPES.map(({ scopes, token, fontStyle }) => ({
          scope: scopes,
          settings: { foreground: `var(${token})`, ...(fontStyle ? { fontStyle } : {}) },
        })),
      )
    }
  })
})
