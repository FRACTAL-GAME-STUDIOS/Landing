import { describe, expect, it } from 'vitest'
import { TebexApiError } from '../lib/tebex/api'
import { keyNotice, noticeFromError, renderNotice } from './notice'

describe('noticeFromError', () => {
  it('translates network failures', () => {
    const notice = noticeFromError(new TebexApiError('x', undefined, 'network'))
    expect(renderNotice('en', notice)).toBe('Could not reach the store')
    expect(renderNotice('es', notice)).toBe('No se pudo contactar con la tienda')
  })

  it('includes the HTTP status for generic HTTP errors', () => {
    const notice = noticeFromError(new TebexApiError('x', 503, 'http'))
    expect(renderNotice('en', notice)).toContain('503')
  })

  it('keeps the literal server message, which cannot be translated', () => {
    const notice = noticeFromError(new TebexApiError('User must login', 422, 'http', true))
    expect(renderNotice('es', notice)).toBe('User must login')
  })

  it('falls back to a generic message for unknown errors', () => {
    expect(renderNotice('en', noticeFromError(new Error('boom')))).toBe('The operation could not be completed')
    expect(renderNotice('en', noticeFromError('nope'))).toBe('The operation could not be completed')
  })
})

describe('keyNotice', () => {
  it('re-renders in another locale', () => {
    const notice = keyNotice('store.redirecting', { provider: 'FiveM' })
    expect(renderNotice('es', notice)).toContain('Te llevamos')
    expect(renderNotice('en', notice)).toContain('Taking you')
  })
})
