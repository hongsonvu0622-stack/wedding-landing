import { buildIcs, googleCalendarUrl, isAppleMobile } from './ics'

const ev = {
  id: 'vu-quy', title: 'Lễ Vu Quy', startsAt: '2026-12-19T11:00:00+07:00',
  venue: 'Sảnh Amber, Pavilion; Tân Sơn Nhất', address: '202 Hoàng Văn Thụ',
}

test('builds a valid calendar with UTC times and a 3 hour duration', () => {
  const ics = buildIcs(ev, new Date('2026-10-10T00:00:00Z'))
  expect(ics.startsWith('BEGIN:VCALENDAR\r\n')).toBe(true)
  expect(ics).toContain('DTSTART:20261219T040000Z')
  expect(ics).toContain('DTEND:20261219T070000Z')
  expect(ics).toContain('UID:vu-quy@son-lan-wedding')
  expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
})

test('escapes commas, semicolons and newlines in text fields', () => {
  const ics = buildIcs(ev)
  expect(ics).toContain('LOCATION:Sảnh Amber\\, Pavilion\\; Tân Sơn Nhất\\, 202 Hoàng Văn Thụ')
})

test('omits the address from LOCATION when there is none', () => {
  const ics = buildIcs({ ...ev, address: undefined, venue: 'Tư gia nhà trai' })
  expect(ics).toContain('LOCATION:Tư gia nhà trai\r\n')
})

test('Google Calendar link carries the same title, UTC times and location as the .ics', () => {
  const url = new URL(googleCalendarUrl(ev))
  expect(url.searchParams.get('dates')).toBe('20261219T040000Z/20261219T070000Z')
  expect(url.searchParams.get('text')).toBe('Lễ Vu Quy Hồng Sơn & Phương Lan')
  expect(url.searchParams.get('location')).toBe('Sảnh Amber, Pavilion; Tân Sơn Nhất, 202 Hoàng Văn Thụ')
})

test('recognises iPhone and iPad (including iPadOS that reports itself as a Mac)', () => {
  expect(isAppleMobile({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Zalo', maxTouchPoints: 5 })).toBe(true)
  expect(isAppleMobile({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', maxTouchPoints: 5 })).toBe(true)
  expect(isAppleMobile({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', maxTouchPoints: 0 })).toBe(false)
  expect(isAppleMobile({ userAgent: 'Mozilla/5.0 (Linux; Android 15)', maxTouchPoints: 5 })).toBe(false)
})

test('folds long lines at 75 bytes without splitting Vietnamese characters, and unfolds back to the original', () => {
  const long = { ...ev, venue: 'Sảnh Amber · Trung Tâm Hội Nghị & Tiệc Cưới Pavilion Tân Sơn Nhất', address: '202 Hoàng Văn Thụ, Phường Đức Nhuận, TP. Hồ Chí Minh' }
  const out = buildIcs(long)
  for (const l of out.split('\r\n')) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75)
  expect(out.replace(/\r\n /g, '')).toContain('LOCATION:Sảnh Amber · Trung Tâm Hội Nghị & Tiệc Cưới Pavilion Tân Sơn Nhất\\, 202 Hoàng Văn Thụ\\, Phường Đức Nhuận\\, TP. Hồ Chí Minh\r\n')
})
