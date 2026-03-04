import { isValidImdbId } from '../lib/validators'

describe('isValidImdbId', () => {
  test.each(['tt0133093', 'tt12345678', 'tt9999999'])('accepts valid id: %s', id => {
    expect(isValidImdbId(id)).toBe(true)
  })

  test.each([
    ['tt123',        'too short'],
    ['nm0000001',    'wrong prefix'],
    ['',             'empty string'],
    ['tt',           'prefix only'],
    ['TT0133093',    'uppercase'],
    ['tt123456789',  'too long'],
    ['0133093',      'missing prefix'],
    [' tt0133093',   'leading space'],
  ])('rejects invalid id "%s" (%s)', (id) => {
    expect(isValidImdbId(id)).toBe(false)
  })
})
