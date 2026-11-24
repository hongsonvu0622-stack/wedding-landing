import { render, screen } from '@testing-library/react'
import { afterEach, beforeEach } from 'vitest'
import { Events } from './Events'
import * as ics from '../lib/ics'

// Fixed clock: 70 days 4 hours before the first event, so countdown cells (70/04/00/00) never collide with the dates 19 and 20.
beforeEach(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2026-10-10T00:00:00Z')) })
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks() })

test('shows both events with their dates and times', () => {
  render(<Events />)
  expect(screen.getByText('Lễ Vu Quy · Nhà gái')).toBeInTheDocument()
  expect(screen.getByText('Lễ Thành Hôn · Nhà trai')).toBeInTheDocument()
  expect(screen.getByText('19')).toBeInTheDocument()
  expect(screen.getByText('20')).toBeInTheDocument()
  expect(screen.getByText(/Sảnh Amber/)).toBeInTheDocument()
  expect(screen.getByText('Tư gia nhà trai')).toBeInTheDocument()
})

test('each event has a directions link using its explicit maps URL', () => {
  render(<Events />)
  const links = screen.getAllByRole('link', { name: 'Chỉ đường' })
  expect(links).toHaveLength(2)
  expect(links[0]).toHaveAttribute('href', 'https://maps.app.goo.gl/z7U2qxAyy2FA7BeD9')
  expect(links[1]).toHaveAttribute('href', 'https://maps.app.goo.gl/L7WrCQHRCs4nhmxz8')
  for (const l of links) expect(l).toHaveAttribute('rel', expect.stringContaining('noopener'))
})

test('off iPhone, "Thêm vào lịch" opens Google Calendar pre-filled, with the .ics file as a fallback', () => {
  vi.spyOn(ics, 'isAppleMobile').mockReturnValue(false)
  render(<Events />)
  const links = screen.getAllByRole('link', { name: 'Thêm vào lịch' })
  expect(links).toHaveLength(2)
  const url = new URL(links[1].getAttribute('href')!)
  expect(url.origin + url.pathname).toBe('https://calendar.google.com/calendar/render')
  expect(url.searchParams.get('action')).toBe('TEMPLATE')
  expect(url.searchParams.get('text')).toBe('Lễ Thành Hôn Hồng Sơn & Phương Lan')
  expect(url.searchParams.get('dates')).toBe('20261220T040000Z/20261220T070000Z')
  expect(links[1]).toHaveAttribute('target', '_blank')
  const alt = screen.getAllByRole('link', { name: 'Lịch Apple / Outlook (.ics)' })
  expect(alt[0]).toHaveAttribute('href', '/lich/vu-quy.ics')
})

test('on iPhone, "Thêm vào lịch" opens the real .ics file (no download step), with Google Calendar as a fallback', () => {
  vi.spyOn(ics, 'isAppleMobile').mockReturnValue(true)
  render(<Events />)
  const links = screen.getAllByRole('link', { name: 'Thêm vào lịch' })
  expect(links.map((l) => l.getAttribute('href'))).toEqual(['/lich/vu-quy.ics', '/lich/thanh-hon.ics'])
  for (const l of links) expect(l).not.toHaveAttribute('download')
  const alt = screen.getAllByRole('link', { name: 'Dùng Google Calendar' })
  expect(alt[0].getAttribute('href')).toMatch(/^https:\/\/calendar\.google\.com\//)
})

test('countdown renders four non-negative numeric cells', () => {
  render(<Events />)
  const nums = Array.from(document.querySelectorAll('#cd strong')).map((n) => Number(n.textContent))
  expect(nums).toHaveLength(4)
  expect(nums).toEqual([70, 4, 0, 0])
})
