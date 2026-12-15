import { hostIsLoopback, originIsLoopback } from './loopback.ts'

export function traePostIsTrusted(headers: { host?: string | undefined; origin?: string | undefined; 'content-type'?: string | undefined }): boolean {
  if (!hostIsLoopback(headers.host) || !originIsLoopback(headers.origin)
    || !headers['content-type']?.trim().toLowerCase().startsWith('application/json')) return false
  // DSH Desktop's forwardWebRequest strips Origin before forwarding to loopback.
  // Browser requests with a present Origin still require the exact same origin.
  if (headers.origin === undefined) return true
  try { return new URL(headers.origin).origin === `http://${headers.host}` }
  catch { return false }
}
