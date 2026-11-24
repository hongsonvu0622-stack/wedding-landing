import { wedding, type WeddingEvent } from '../config/wedding.config'
import { useCountdown } from '../hooks/useCountdown'
import { googleCalendarUrl, icsPath, isAppleMobile } from '../lib/ics'
import { formatEventDate } from '../lib/time'

const pad = (n: number) => String(n).padStart(2, '0')
const newTab = { target: '_blank', rel: 'noopener noreferrer' } as const

function EventCard({ ev }: { ev: WeddingEvent }) {
  const d = formatEventDate(ev.startsAt)
  const mapsHref = ev.mapsUrl
    ?? (ev.mapsQuery && `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ev.mapsQuery)}`)
  // iPhone mở thẳng file .ics (bảng "Thêm vào Lịch"); máy khác mở Google Calendar đã điền sẵn sự kiện.
  const apple = isAppleMobile()
  const ics = icsPath(ev.id)
  const google = googleCalendarUrl(ev)
  return (
    <article>
      <div className="k">{ev.title} · {ev.side}</div>
      <div className="dt">{d.day}<small>{d.weekday} · {d.monthYear}</small></div>
      <div className="v">{d.time} trưa</div>
      <div className="s">
        {ev.venue}
        {ev.address && <><br />{ev.address}</>}
      </div>
      <div className="ctas">
        {mapsHref && (
          <a className="btn" target="_blank" rel="noopener noreferrer" href={mapsHref}>Chỉ đường</a>
        )}
        <a className="btn" {...(apple ? { href: ics } : { href: google, ...newTab })}>Thêm vào lịch</a>
      </div>
      {/* Dự phòng: trình duyệt trong Zalo/Messenger trên iPhone có thể không mở được file lịch; máy khác dùng Lịch Apple/Outlook thì cần file .ics. */}
      <a className="cal-alt" {...(apple ? { href: google, ...newTab } : { href: ics, download: `${ev.id}.ics` })}>
        {apple ? 'Dùng Google Calendar' : 'Lịch Apple / Outlook (.ics)'}
      </a>
    </article>
  )
}

export function Events() {
  const r = useCountdown(wedding.events[0].startsAt)
  return (
    <section className="event" id="event">
      <div className="wrap">
        <div className="eyebrow rv">Lễ cưới</div>
        <h2 className="h2 c rv d1" style={{ marginTop: 14, color: 'var(--bg)' }}>
          <span className="s1">Hai Ngày</span><span className="s2">Trọn Niềm Vui</span>
        </h2>
        <div className="cd rv d2" id="cd" role="timer" aria-label="Đếm ngược đến lễ vu quy">
          <div><strong>{pad(r.days)}</strong><span>Ngày</span></div>
          <div><strong>{pad(r.hours)}</strong><span>Giờ</span></div>
          <div><strong>{pad(r.minutes)}</strong><span>Phút</span></div>
          <div><strong>{pad(r.seconds)}</strong><span>Giây</span></div>
        </div>
        <div className="two rv d2">
          {wedding.events.map((ev) => <EventCard key={ev.id} ev={ev} />)}
        </div>
      </div>
    </section>
  )
}
