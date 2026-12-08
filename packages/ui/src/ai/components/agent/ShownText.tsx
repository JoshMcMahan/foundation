import type { ReactNode } from 'react'
import {
  codePointLabel,
  HIDDEN_MARK,
  type HiddenPart,
  type ShownOptions,
  shownParts,
} from '../../agent/toolfmt'
import { useChatConfig } from '../../core/config'

// Tinted without padding, so a mark in a monospace line keeps the columns after it in place.
const markClasses = 'rounded-sm bg-(--theme-warning-muted) text-(--theme-warning-text)'

// A run of marks is one tinted span, hidden from screen readers, which hear the names instead. The
// names sit beside it in a box of their own, as sr-only's absolute position makes them anyway, so an
// accessible name sets them apart from the text on either side.
function Marks({ count, names }: { count: number; names: string[] }) {
  const spoken = names.join(', ')
  return (
    <>
      <span aria-hidden="true" title={spoken} className={markClasses}>
        {HIDDEN_MARK.repeat(count)}
      </span>
      <span className="sr-only" style={{ display: 'inline-block' }}>
        {spoken}
      </span>
    </>
  )
}

/** Model-controlled text in the order it runs, with each hidden character marked where it is and
 *  named for anyone who points at it or hears it. */
export function ShownText({ text, ...options }: { text: string } & ShownOptions) {
  const { strings } = useChatConfig()
  const t = strings.agentTranscript
  const nameOf = (part: HiddenPart) => {
    const code = codePointLabel(part.codePoint)
    return part.kind === 'direction'
      ? t.hiddenDirection(code)
      : part.kind === 'control'
        ? t.hiddenControl(code)
        : t.hiddenInvisible(code)
  }
  const out: ReactNode[] = []
  let run: HiddenPart[] = []
  let offset = 0
  const flush = () => {
    if (run.length > 0) {
      out.push(<Marks key={offset} count={run.length} names={run.map(nameOf)} />)
      offset += run.length
      run = []
    }
  }
  for (const part of shownParts(text, options)) {
    if (typeof part === 'string') {
      flush()
      out.push(part)
      offset += part.length
    } else {
      run.push(part)
    }
  }
  flush()
  return <>{out}</>
}

/** Text already made safe by `sanitizeLabel` or `sanitizePanelText`, with its marks tinted and named.
 *  It only knows where a hidden character was, so a mark is named generically, and a literal mark
 *  in the text is tinted too: a false alarm, never a hidden character shown as plain text. */
export function MarkedText({ text }: { text: string }) {
  const { strings } = useChatConfig()
  const name = strings.agentTranscript.hiddenMark
  if (!text.includes(HIDDEN_MARK)) {
    return <>{text}</>
  }
  const out: ReactNode[] = []
  let offset = 0
  for (const match of text.matchAll(new RegExp(`([^${HIDDEN_MARK}]+)|(${HIDDEN_MARK}+)`, 'gu'))) {
    const [whole, plain] = match
    out.push(
      plain !== undefined ? (
        plain
      ) : (
        <Marks key={offset} count={whole.length} names={Array(whole.length).fill(name)} />
      ),
    )
    offset += whole.length
  }
  return <>{out}</>
}
