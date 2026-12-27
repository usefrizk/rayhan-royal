import { site } from '../data/site'

/** شريط إعلان متحرك، النص بيتعدل من src/data/site.ts */
export default function Marquee() {
  if (!site.announcement.trim()) return null
  const items = Array.from({ length: 4 })

  return (
    <div className="overflow-hidden border-b border-gold/15 bg-royal/50 py-2.5">
      <div className="flex w-max animate-marquee whitespace-nowrap will-change-transform motion-reduce:animate-none">
        {items.map((_, index) => (
          <span key={index} className="flex items-center text-[11px] tracking-[0.18em] text-gold/90 sm:text-xs">
            <span className="px-6">{site.announcement}</span>
            <span className="h-1 w-1 rotate-45 bg-gold/60" aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  )
}
