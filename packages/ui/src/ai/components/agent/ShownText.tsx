import type { ReactNode } from 'react'
import {
  codePointLabel,
  HIDDEN_MARK,
  type HiddenPart,
  type ShownOptions,
  shownParts,
} from '../../agent/toolfmt'
import { useChatConfig } from '../../core/config'
import type { ChatStrings } from '../../strings'

type TranscriptStrings = ChatStrings['agentTranscript']

// Tinted without padding, so a mark in a monospace line keeps the columns after it in place.
const markClasses = 'rounded-sm bg-(--theme-warning-muted) text-(--theme-warning-text)'

// A run of marks is one tinted span, hidden from screen readers, which hear one name for the run. The
// name sits beside it in a box of its own, as sr-only's absolute position makes it anyway, so an
// accessible name sets it apart from the text on either side; a copy leaves it out and takes the marks.
function Marks({ count, name }: { count: number; name: string }) {
  return (
    <>
      <span aria-hidden="true" title={name} className={markClasses}>
        {HIDDEN_MARK.repeat(count)}
      </span>
      <span className="sr-only select-none" style={{ display: 'inline-block' }}>
        {name}
      </span>
    </>
  )
}

function nameOf(part: HiddenPart, t: TranscriptStrings): string {
  const code = codePointLabel(part.codePoint)
  return part.kind === 'direction'
    ? t.hiddenDirection(code)
    : part.kind === 'control'
      ? t.hiddenControl(code)
      : t.hiddenInvisible(code)
}

// Hebrew, Arabic, Syriac, Thaana, N'Ko and the other right-to-left scripts, with their presentation forms.
const RIGHT_TO_LEFT = /[֐-ࣿיִ-﷿ﹰ-ﻼ\u{10800}-\u{10fff}\u{1e800}-\u{1efff}]+/gu

// Under a forced run order a right-to-left word would draw backwards, so each run of right-to-left
// letters is isolated to read as written, while the text around it keeps the order it runs in.
function isolated(text: string, key: number): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  for (const match of text.matchAll(RIGHT_TO_LEFT)) {
    if (match.index > last) {
      out.push(text.slice(last, match.index))
    }
    out.push(
      <bdi key={key + match.index} dir="rtl">
        {match[0]}
      </bdi>,
    )
    last = match.index + match[0].length
  }
  if (last < text.length) {
    out.push(text.slice(last))
  }
  return out
}

// Marks already in text, from `sanitizeLabel` or `sanitizePanelText`, tinted and named generically:
// only where a hidden character was is known. A literal mark is tinted too: a false alarm, never a
// hidden character shown as plain text.
function tinted(
  text: string,
  key: number,
  t: TranscriptStrings,
  render: (s: string, k: number) => ReactNode[],
): ReactNode[] {
  const out: ReactNode[] = []
  let offset = 0
  for (const match of text.matchAll(new RegExp(`([^${HIDDEN_MARK}]+)|(${HIDDEN_MARK}+)`, 'gu'))) {
    const [whole, plain] = match
    if (plain !== undefined) {
      out.push(...render(plain, key + offset))
    } else {
      out.push(
        <Marks
          key={key + offset}
          count={whole.length}
          name={whole.length === 1 ? t.hiddenMark : t.hiddenMarks(whole.length)}
        />,
      )
    }
    offset += whole.length
  }
  return out
}

/** Model-controlled text in the order it runs, with each hidden character marked where it is and
 *  named for anyone who points at it or hears it. `runOrder` is for text drawn with its bidi
 *  overridden, so its right-to-left words still read as written. `marked` also tints the marks text
 *  already carries, for text a host may have run through `sanitizeLabel` first. */
export function ShownText({
  text,
  runOrder = false,
  marked = false,
  ...options
}: { text: string; runOrder?: boolean; marked?: boolean } & ShownOptions) {
  const { strings } = useChatConfig()
  const t = strings.agentTranscript
  const plain = (s: string, key: number): ReactNode[] => (runOrder ? isolated(s, key) : [s])
  const out: ReactNode[] = []
  let run: HiddenPart[] = []
  let offset = 0
  const flush = () => {
    const first = run[0]
    const last = run.at(-1)
    if (first && last) {
      const name =
        run.length === 1
          ? nameOf(first, t)
          : t.hiddenRun(run.length, codePointLabel(first.codePoint), codePointLabel(last.codePoint))
      out.push(<Marks key={offset} count={run.length} name={name} />)
      offset += run.length
      run = []
    }
  }
  for (const part of shownParts(text, options)) {
    if (typeof part === 'string') {
      flush()
      out.push(...(marked ? tinted(part, offset, t, plain) : plain(part, offset)))
      offset += part.length
    } else {
      run.push(part)
    }
  }
  flush()
  return <>{out}</>
}

/** Text already made safe by `sanitizeLabel` or `sanitizePanelText`, with its marks tinted and named. */
export function MarkedText({ text }: { text: string }) {
  const { strings } = useChatConfig()
  if (!text.includes(HIDDEN_MARK)) {
    return <>{text}</>
  }
  return <>{tinted(text, 0, strings.agentTranscript, (s) => [s])}</>
}
