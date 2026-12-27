import { useEffect, useRef, useState, type ReactNode } from 'react'

type Props = {
  children: ReactNode
  className?: string
  delay?: number
}

/**
 * ظهور ناعم عند الوصول للقسم.
 * المحتوى بيبقى ظاهر افتراضيًا لو المتصفح مش بيدعم المراقبة، أو لو القسم
 * ظاهر أصلًا، أو لو حصل أي تعطيل، عشان مفيش محتوى يفضل مخفي.
 */
export default function Reveal({ children, className = '', delay = 0 }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const inView = el.getBoundingClientRect().top < window.innerHeight * 0.92
    if (inView || typeof IntersectionObserver === 'undefined') {
      setShown(true)
      return
    }

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -5% 0px' },
    )
    io.observe(el)

    // شبكة أمان: لو المراقب ما اشتغلش لأي سبب، المحتوى يظهر بعد لحظة.
    const safety = window.setTimeout(() => setShown(true), 1600)

    return () => {
      io.disconnect()
      window.clearTimeout(safety)
    }
  }, [])

  return (
    <div
      ref={ref}
      style={{ transitionDelay: shown ? `${delay}ms` : '0ms' }}
      className={`transition-all duration-700 ease-out ${
        shown ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
      } ${className}`}
    >
      {children}
    </div>
  )
}
