import { show, type CheckResult, type CodeCheck } from './runCode'

const LIMIT = 2000 // ms

/** Runs the candidate's code outside the page, so that an endless loop cannot freeze it. */
export function runSafely(code: string, checks: CodeCheck[]): Promise<CheckResult[]> {
  return new Promise((resolve) => {
    const worker = new Worker(new URL('./runCode.worker.ts', import.meta.url), { type: 'module' })
    let timer: ReturnType<typeof setTimeout> | undefined
    const end = (results: CheckResult[]) => {
      clearTimeout(timer)
      worker.terminate()
      resolve(results)
    }
    const failed = (got: string) => end(checks.map((c) => ({ name: c.name, ok: false, got, expected: show(c.expect) })))
    worker.onmessage = (e: MessageEvent<'ready' | CheckResult[]>) => {
      if (e.data !== 'ready') return end(e.data)
      timer = setTimeout(() => failed('no answer after 2 seconds. Is there an endless loop?'), LIMIT)
      worker.postMessage({ code, checks })
    }
    worker.onerror = () => failed('the code could not be started')
  })
}
