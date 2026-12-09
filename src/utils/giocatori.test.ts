import { describe, it, expect } from 'vitest'
import { normalizeNomeGiocatore, getShortName } from './giocatori'

// ---------------------------------------------------------------------------
// normalizeNomeGiocatore
// ---------------------------------------------------------------------------
describe('normalizeNomeGiocatore', () => {
  it('converts to uppercase', () => {
    expect(normalizeNomeGiocatore('totti')).toBe('TOTTI')
  })

  it('trims surrounding whitespace', () => {
    expect(normalizeNomeGiocatore('  TOTTI  ')).toBe('TOTTI')
  })

  it.each([
    ['À', "A'"],
    ['Á', "A'"],
    ['È', "E'"],
    ['É', "E'"],
    ['Ì', "I'"],
    ['Í', "I'"],
    ['Ò', "O'"],
    ['Ó', "O'"],
    ['Ú', "O'"],
    ['Ù', "O'"],
  ])('replaces %s with %s', (input, expected) => {
    expect(normalizeNomeGiocatore(input)).toBe(expected)
  })
})

// ---------------------------------------------------------------------------
// getShortName
// ---------------------------------------------------------------------------
describe('getShortName', () => {
  it('returns the longest significant word', () => {
    expect(getShortName('DE VRIJ J.')).toBe('VRIJ')
  })

  it('returns the single word when only one significant word is present', () => {
    expect(getShortName('TOTTI')).toBe('TOTTI')
  })

  it('truncates to maxLength when provided', () => {
    expect(getShortName('ALEX SANDRO', 4)).toBe('SAND')
  })

  it('does not truncate when word length <= maxLength', () => {
    expect(getShortName('ALEX SANDRO', 10)).toBe('SANDRO')
  })

  it('returns the input unchanged for an empty string', () => {
    expect(getShortName('')).toBe('')
  })

  it('skips words with length <= 2', () => {
    expect(getShortName('DE LA PENA')).toBe('PENA')
  })

  it('skips words containing a dot (abbreviations)', () => {
    expect(getShortName('TOTTI F.')).toBe('TOTTI')
  })
})
