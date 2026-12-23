import { runChecks, type CodeCheck } from './runCode'

const post = (message: unknown) => (self as unknown as { postMessage: (m: unknown) => void }).postMessage(message)
self.onmessage = (e: MessageEvent<{ code: string; checks: CodeCheck[] }>) => post(runChecks(e.data.code, e.data.checks))
post('ready')
