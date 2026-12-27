import { useEffect, useState } from 'react'
import { asset } from '../lib/asset'

/**
 * شاشة البداية: الشعار مع خط ذهبي بيتحرك، وبعدها الصفحة بتظهر.
 * مالهاش أي تأثير على المحتوى، وبتتشال بعد أقصى مدة حتى لو التحميل اتأخر.
 */
export default function Intro() {
  const [phase, setPhase] = useState<'show' | 'hide' | 'gone'>('show')

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const minimum = reduce ? 150 : 800
    const started = Date.now()
    let timer = 0

    const finish = () => {
      const wait = Math.max(0, minimum - (Date.now() - started))
      timer = window.setTimeout(() => setPhase('hide'), wait)
    }

    if (document.readyState === 'complete') finish()
    else window.addEventListener('load', finish, { once: true })

    const cap = window.setTimeout(() => setPhase('hide'), 2000)

    return () => {
      window.clearTimeout(timer)
      window.clearTimeout(cap)
    }
  }, [])

  useEffect(() => {
    if (phase !== 'hide') return
    const timer = window.setTimeout(() => setPhase('gone'), 650)
    return () => window.clearTimeout(timer)
  }, [phase])

  if (phase === 'gone') return null

  return (
    <div
      id="intro"
      aria-hidden="true"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-ink transition-opacity duration-700 ${
        phase === 'hide' ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <img src={asset('monogram-512.png')} alt="" width={96} height={96} className="h-24 w-24 animate-fade-in" />
      <p className="mt-5 animate-fade-in font-latin text-[13px] tracking-[0.26em] text-cream/90">RAYHAN ROYAL</p>
      <p className="mt-1.5 animate-fade-in font-display text-[11px] text-gold/80">ريحان رويال</p>
      <div className="mt-7 h-px w-44 overflow-hidden bg-gold/20">
        <span className="block h-full w-1/3 animate-slide bg-gold" />
      </div>
    </div>
  )
}
