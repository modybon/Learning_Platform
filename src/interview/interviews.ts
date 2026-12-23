import { codeInterviews } from './codeInterviews'
import { designInterviews } from './designInterviews'
import type { Interview } from './types'

export const interviews: Interview[] = [...designInterviews, ...codeInterviews]
export const findInterview = (id?: string) => interviews.find((x) => x.id === id)
/** Key for saved progress. The score is a percentage. */
export const interviewKey = (x: Interview) => `interview:${x.id}`
