/** `run` is the body of a function that can use the candidate's code and returns something. */
export interface CodeCheck { name: string; run: string; expect: unknown; hidden?: boolean }
export interface CheckResult { name: string; ok: boolean; got: string; expected: string }

export const show = (value: unknown): string => (value === undefined || typeof value === 'number' ? String(value) : typeof value === 'function' ? 'a function' : JSON.stringify(value))

/** Runs in a worker, see runner.ts. Each check gets a fresh copy of the code. */
export function runChecks(code: string, checks: CodeCheck[]): CheckResult[] {
  return checks.map(({ name, run, expect }) => {
    const expected = show(expect)
    try {
      const got = show(new Function(`"use strict";\n${code}\n;return (() => {\n${run}\n})()`)())
      return { name, ok: got === expected, got, expected }
    } catch (e) {
      return { name, ok: false, got: e instanceof Error ? `${e.name}: ${e.message}` : 'an error', expected }
    }
  })
}
