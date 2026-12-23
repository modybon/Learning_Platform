import { useRef, type KeyboardEvent } from 'react'

/** A plain text field that keeps the indentation. Escape, then Tab, leaves it with the keyboard. */
export function CodeEditor({ value, onChange, label, disabled }: { value: string; onChange: (value: string) => void; label: string; disabled?: boolean }) {
  const leaving = useRef(false)
  // insertText keeps the browser's own undo working.
  const insert = (text: string) => document.execCommand('insertText', false, text)
  const press = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const { value: text, selectionStart: at } = e.currentTarget
    if (e.key === 'Escape') leaving.current = true
    else if (e.key === 'Tab' && !e.shiftKey && !leaving.current) {
      e.preventDefault()
      insert('  ')
    } else if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault()
      const line = text.slice(text.lastIndexOf('\n', at - 1) + 1, at)
      insert(`\n${/^ */.exec(line)![0]}${/[{([]\s*$/.test(line) ? '  ' : ''}`)
    } else if (e.key !== 'Shift') leaving.current = false
  }
  return (
    <textarea
      value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={press} onBlur={() => { leaving.current = false }} aria-label={label} readOnly={disabled}
      rows={Math.max(16, value.split('\n').length + 1)} spellCheck={false} autoCapitalize="off" autoCorrect="off" wrap="off"
      className="block w-full resize-none overflow-x-auto bg-[#10223a] p-4 font-mono text-sm leading-relaxed text-[#eaf3fa] sm:p-6 sm:text-[15px]"
    />
  )
}
