import type { WeddingEvent } from '../config/wedding.config'

type CalendarEvent = Pick<WeddingEvent, 'id' | 'title' | 'startsAt' | 'venue' | 'address'>

const pad = (n: number) => String(n).padStart(2, '0')
const utc = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

function details(ev: CalendarEvent) {
  const start = new Date(ev.startsAt)
  return {
    start,
    end: new Date(start.getTime() + 3 * 3600_000),
    summary: `${ev.title} Hồng Sơn & Phương Lan`,
    location: ev.address ? `${ev.venue}, ${ev.address}` : ev.venue,
  }
}

export function buildIcs(ev: CalendarEvent, now: Date = new Date()): string {
  const d = details(ev)
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Son Lan Wedding//VI', 'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:${ev.id}@son-lan-wedding`,
    `DTSTAMP:${utc(now)}`,
    `DTSTART:${utc(d.start)}`,
    `DTEND:${utc(d.end)}`,
    `SUMMARY:${esc(d.summary)}`,
    `LOCATION:${esc(d.location)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].map(fold).join('\r\n') + '\r\n'
}

// RFC 5545: mỗi dòng tối đa 75 byte, phần dư xuống dòng bắt đầu bằng một dấu cách. Không cắt giữa một ký tự tiếng Việt.
function fold(line: string): string {
  const out: string[] = []
  let cur = '', bytes = 0
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length
    if (bytes + n > (out.length ? 74 : 75)) { out.push(cur); cur = ''; bytes = 0 }
    cur += ch
    bytes += n
  }
  out.push(cur)
  return out.join('\r\n ')
}

// File .ics thật do lúc build tạo ra (vite-calendar-plugin.ts). Mở bằng link (không tải blob) thì iPhone hiện ngay bảng "Thêm vào Lịch".
export const icsPath = (id: string) => `/lich/${id}.ics`

// Link mở Google Calendar với sự kiện điền sẵn: khách chỉ cần bấm Lưu (Android mở thẳng ứng dụng Lịch Google).
export function googleCalendarUrl(ev: CalendarEvent): string {
  const d = details(ev)
  const q = new URLSearchParams({ action: 'TEMPLATE', text: d.summary, dates: `${utc(d.start)}/${utc(d.end)}`, location: d.location })
  return `https://calendar.google.com/calendar/render?${q}`
}

// iPhone/iPad (iPadOS báo là Mac nhưng có màn hình cảm ứng).
export function isAppleMobile(nav: Pick<Navigator, 'userAgent' | 'maxTouchPoints'> = navigator): boolean {
  return /iPhone|iPad|iPod/.test(nav.userAgent) || (/Macintosh/.test(nav.userAgent) && nav.maxTouchPoints > 1)
}
