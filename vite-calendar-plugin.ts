import type { Plugin } from 'vite'
import { events } from './src/config/events.ts'
import { buildIcs, icsPath } from './src/lib/ics.ts'

// Tạo /lich/<id>.ics cho từng sự kiện: ghi vào dist/ lúc build, và phục vụ trực tiếp khi chạy `npm run dev`.
export function calendarPlugin(): Plugin {
  const files = () => new Map(events.map((ev) => [icsPath(ev.id), buildIcs(ev)]))
  return {
    name: 'wedding-calendar',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const body = files().get(req.url?.split('?')[0] ?? '')
        if (!body) return next()
        res.setHeader('Content-Type', 'text/calendar; charset=utf-8')
        res.end(body)
      })
    },
    generateBundle() {
      for (const [p, source] of files()) this.emitFile({ type: 'asset', fileName: p.slice(1), source })
    },
  }
}
