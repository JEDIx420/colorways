import { afterEach, expect, test, vi } from 'vitest'
import { query, readPrefs, readRoute, writePrefs } from '../src/lib/state'

test('detail links round-trip and padded IDs normalize', () => {
  const route = readRoute('?palette=006&view=detail&color=132&unknown=1')
  expect(route).toEqual({ id: 6, view: 'detail', color: 132 })
  expect(query(route)).toBe('?palette=6&view=detail&color=132')
  expect(readRoute(query(route))).toEqual(route)
  expect(readRoute('?view=index')).toEqual({ id: 176, view: 'index', color: 0 })
})

test('bad links cannot select a nonmember or leak a colour into another view', () => {
  for (const id of ['0', '349', '-1', '1e2', '1.5', '6invalid']) {
    expect(readRoute('?palette=' + id + '&view=detail&color=1')).toEqual({
      id: 176,
      view: 'detail',
      color: 0,
    })
  }
  expect(readRoute('?palette=6&view=detail&color=1').color).toBe(0)
  expect(readRoute('?palette=6&view=other&color=8')).toEqual({ id: 6, view: '', color: 0 })
  expect(query({ id: 6, view: '', color: 8 })).toBe('?palette=6')
})

afterEach(() => vi.unstubAllGlobals())

test('versioned preferences persist without overwriting older storage', () => {
  const storage = new Map([['colorways.preferences.v0', 'legacy']])
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => storage.get(k) ?? null,
    setItem: (k: string, value: string) => storage.set(k, value),
  })
  const saved = new Set([6, 176, 348])
  expect(readPrefs().warning).toBe('')
  expect(writePrefs(saved, 'night')).toBe('')
  expect(readPrefs()).toEqual({ saved, appearance: 'night', warning: '' })
  expect(storage.get('colorways.preferences.v0')).toBe('legacy')
})

test('corrupt and denied storage produce honest warnings, retaining valid IDs', () => {
  const getItem = vi.fn()
  vi.stubGlobal('localStorage', { getItem })
  for (const raw of ['{', 'null', '"invalid"']) {
    getItem.mockReturnValue(raw)
    expect(readPrefs()).toEqual({ saved: new Set(), appearance: 'system', warning: expect.any(String) })
    expect(readPrefs().warning).toBeTruthy()
  }
  getItem.mockReturnValue('{"saved":[1,1,"6",176,349,1.2],"appearance":"invalid"}')
  const prefs = readPrefs()
  expect(prefs.saved).toEqual(new Set([1, 176]))
  expect(prefs.appearance).toBe('system')
  expect(prefs.warning).toBeTruthy()

  const denied = () => {
    throw new Error('Access denied')
  }
  vi.stubGlobal('localStorage', { getItem: denied, setItem: denied })
  expect(readPrefs().warning).toMatch(/unavailable/)
  expect(writePrefs(new Set([6]), 'paper')).toMatch(/reload/)
})

test('links retain valid remixes, including in detail, and ignore unknown designs', () => {
  const link = '?palette=176&art=4&view=detail&color=1'
  expect(query(readRoute(link))).toBe(link)
  const gallery = '?palette=344&art=23&view=motions'
  expect(query(readRoute(gallery + '&color=159'))).toBe(gallery)
  expect(readRoute('?palette=349&art=23&view=motions')).toEqual({ id: 176, view: 'motions', color: 0 })
  expect(readRoute('?palette=344')).toEqual({ id: 344, view: '', color: 0 })
  for (const value of ['0', '24', '-1', 'Infinity', '2.7', 'none']) {
    expect(query(readRoute('?palette=176&art=' + value))).toBe('?palette=176')
  }
})
