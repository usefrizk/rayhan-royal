import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useCart } from '../lib/cart'
import { IconBag, IconClose, IconMenu, IconSearch } from './icons'
import Marquee from './Marquee'

const links = [
  { to: '/', label: 'الرئيسية' },
  { to: '/shop', label: 'المتجر' },
  { to: '/shop?category=miswak', label: 'المساويك' },
  { to: '/reviews', label: 'آراء العملاء' },
]

export default function Header() {
  const { count, openCart } = useCart()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [term, setTerm] = useState('')
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setMenuOpen(false)
    setSearchOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    if (!menuOpen && !searchOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [menuOpen, searchOpen])

  const isActive = (to: string) => {
    const [path, query] = to.split('?')
    if (location.pathname !== path) return false
    if (!query) return !location.search.includes('category=')
    return location.search.includes(query)
  }

  const goToAbout = () => {
    setMenuOpen(false)
    if (location.pathname === '/') {
      document.getElementById('about')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } else {
      navigate('/')
      window.setTimeout(() => {
        document.getElementById('about')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }, 120)
    }
  }

  const submitSearch = (e: FormEvent) => {
    e.preventDefault()
    const q = term.trim()
    setSearchOpen(false)
    navigate(q ? `/shop?q=${encodeURIComponent(q)}` : '/shop')
  }

  return (
    <>
      <Marquee />

      <header
        className={`sticky top-0 z-40 transition-colors duration-300 ${
          scrolled ? 'border-b border-gold/15 bg-ink/95 backdrop-blur-md' : 'border-b border-transparent bg-ink/80 backdrop-blur-sm'
        }`}
      >
        <div className="container-x flex h-16 items-center justify-between gap-3 sm:h-20">
          <div className="flex items-center gap-1 md:hidden">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="flex h-10 w-10 items-center justify-center text-cream transition hover:text-gold"
              aria-label="فتح القائمة"
            >
              <IconMenu className="h-6 w-6" />
            </button>
          </div>

          <Link
            to="/"
            className="flex flex-col items-center leading-none md:items-start"
            aria-label="RAYHAN ROYAL، ريحان رويال، الرئيسية"
          >
            <span className="font-latin text-[15px] tracking-[0.24em] text-cream sm:text-[18px]">RAYHAN ROYAL</span>
            <span className="mt-1 font-display text-[10px] text-gold/90 sm:text-[11px]">ريحان رويال</span>
          </Link>

          <nav className="hidden items-center gap-9 md:flex" aria-label="التنقل الرئيسي">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`relative py-2 text-[13px] transition hover:text-gold ${
                  isActive(link.to) ? 'text-gold' : 'text-cream/85'
                }`}
              >
                {link.label}
                {isActive(link.to) && (
                  <span className="absolute inset-x-0 -bottom-0.5 h-px bg-gold/70" aria-hidden="true" />
                )}
              </Link>
            ))}
            <button type="button" onClick={goToAbout} className="py-2 text-[13px] text-cream/85 transition hover:text-gold">
              عن العلامة
            </button>
          </nav>

          <div className="flex items-center gap-1 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex h-10 w-10 items-center justify-center text-cream transition hover:text-gold"
              aria-label="بحث في المتجر"
            >
              <IconSearch />
            </button>
            <button
              type="button"
              onClick={openCart}
              className="relative flex h-10 w-10 items-center justify-center text-cream transition hover:text-gold"
              aria-label={`السلة، ${count} منتج`}
            >
              <IconBag />
              {count > 0 && (
                <span className="absolute -top-0.5 left-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-ink">
                  {count}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-ink/80 backdrop-blur-sm"
            onClick={() => setMenuOpen(false)}
            aria-label="إغلاق القائمة"
          />
          <div className="absolute inset-y-0 right-0 flex w-[82%] max-w-[340px] flex-col border-l border-gold/20 bg-ink p-6">
            <div className="flex items-center justify-between">
              <span className="font-latin text-sm tracking-brand text-cream">RAYHAN ROYAL</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="flex h-10 w-10 items-center justify-center text-taupe hover:text-gold"
                aria-label="إغلاق القائمة"
              >
                <IconClose className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-10 flex flex-col gap-1" aria-label="قائمة الموقع">
              {links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className="border-b border-gold/10 py-4 font-display text-xl text-cream transition hover:text-gold"
                >
                  {link.label}
                </Link>
              ))}
              <button
                type="button"
                onClick={goToAbout}
                className="border-b border-gold/10 py-4 text-right font-display text-xl text-cream transition hover:text-gold"
              >
                عن العلامة
              </button>
            </nav>
            <p className="mt-auto text-xs leading-relaxed text-taupe">
              عطور شرقية ومساويك مغلّفة.
              <br />
              الطلب والتأكيد على الموقع.
            </p>
          </div>
        </div>
      )}

      {searchOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-ink/92 px-5 pt-24 backdrop-blur-sm">
          <button
            type="button"
            className="absolute inset-0"
            onClick={() => setSearchOpen(false)}
            aria-label="إغلاق البحث"
          />
          <form onSubmit={submitSearch} className="relative w-full max-w-xl">
            <label htmlFor="site-search" className="eyebrow">
              ابحث في المتجر
            </label>
            <div className="mt-3 flex items-center gap-3 border-b border-gold/40 pb-3">
              <IconSearch className="h-5 w-5 text-gold" />
              <input
                id="site-search"
                autoFocus
                value={term}
                onChange={(e) => setTerm(e.target.value)}
                placeholder="اسم المنتج أو نوعه…"
                className="w-full bg-transparent font-display text-2xl text-cream placeholder:text-taupe/50 focus:outline-none"
              />
              <button type="submit" className="text-[13px] text-gold hover:text-cream">
                بحث
              </button>
            </div>
            <p className="mt-4 text-xs text-taupe">مثال: عود، مسواك، ياسمين</p>
          </form>
        </div>
      )}
    </>
  )
}
