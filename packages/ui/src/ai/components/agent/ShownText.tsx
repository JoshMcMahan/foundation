import type { ReactNode } from 'react'
import { codePointLabel, HIDDEN_MARK, shownParts } from '../../agent/toolfmt'
import { useChatConfig } from '../../core/config'

/** Model-controlled text in the order it runs, with each hidden character marked where it is and
 *  named for anyone who points at it or hears it. */
export function ShownText({ text, multiline = false }: { text: string; multiline?: boolean }) {
  const { strings } = useChatConfig()
  const t = strings.agentTranscript
  const out: ReactNode[] = []
  let offset = 0
  for (const part of shownParts(text, multiline)) {
    if (typeof part === 'string') {
      out.push(part)
      offset += part.length
      continue
    }
    const code = codePointLabel(part.hidden)
    const name = part.kind === 'direction' ? t.hiddenDirection(code) : t.hiddenInvisible(code)
    out.push(
      <span
        key={offset}
        role="img"
        aria-label={name}
        title={name}
        className="mx-px rounded-sm bg-(--theme-warning-muted) px-0.5 text-(--theme-warning-text)"
      >
        {HIDDEN_MARK}
      </span>,
    )
    offset += 1
  }
  return <>{out}</>
}
