import type { WeddingEvent } from './wedding.config'

// Tách riêng khỏi wedding.config.ts (file đó import ảnh) để vite.config.ts đọc được khi tạo file lịch .ics lúc build.
export const events = [
  {
    id: 'vu-quy', title: 'Lễ Vu Quy', side: 'Nhà gái', startsAt: '2026-12-19T11:00:00+07:00',
    venue: 'Sảnh Amber · Trung Tâm Hội Nghị & Tiệc Cưới Pavilion Tân Sơn Nhất',
    address: '202 Hoàng Văn Thụ, Phường Đức Nhuận, TP. Hồ Chí Minh',
    mapsQuery: 'Trung Tâm Hội Nghị & Tiệc Cưới Pavilion Tân Sơn Nhất 202 Hoàng Văn Thụ',
    mapsUrl: 'https://maps.app.goo.gl/z7U2qxAyy2FA7BeD9',
  },
  {
    id: 'thanh-hon', title: 'Lễ Thành Hôn', side: 'Nhà trai', startsAt: '2026-12-20T11:00:00+07:00', venue: 'Tư gia nhà trai',
    mapsUrl: 'https://maps.app.goo.gl/L7WrCQHRCs4nhmxz8',
  },
] satisfies WeddingEvent[]
