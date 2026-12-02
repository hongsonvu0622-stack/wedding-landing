import type { Wish } from '../lib/rsvp'

function List({ wishes, copy }: { wishes: Wish[]; copy?: boolean }) {
  return (
    <div className={copy ? 'list copy' : 'list'} aria-hidden={copy ? true : undefined}>
      {wishes.map((w, i) => (
        <blockquote key={`${w.at}-${i}`}>{w.message}<cite>{w.name}</cite></blockquote>
      ))}
    </div>
  )
}

function Column({ wishes, still, className }: { wishes: Wish[]; still: boolean; className: string }) {
  const seconds = Math.max(20, wishes.length * 6)
  return (
    <div className={`col ${className}`}>
      <div className="track" style={{ ['--dur' as string]: `${seconds}s` }}>
        <List wishes={wishes} />
        {!still && <List wishes={wishes} copy />}
      </div>
    </div>
  )
}

export function WishWall({ wishes }: { wishes: Wish[] }) {
  if (wishes.length === 0) return null
  const still = wishes.length < 3
  // Wide screens show two columns scrolling in opposite directions; narrow screens show the single "all" column (CSS toggles which).
  const split = wishes.length >= 4
  return (
    <div className={`wishwall${still ? ' still' : ''}${split ? ' split' : ''}`} aria-label="Lời chúc từ khách mời" role="group">
      <Column wishes={wishes} still={still} className="all" />
      {split && <Column wishes={wishes.filter((_, i) => i % 2 === 0)} still={false} className="left" />}
      {split && <Column wishes={wishes.filter((_, i) => i % 2 === 1)} still={false} className="right" />}
    </div>
  )
}
