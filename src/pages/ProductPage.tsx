import { useEffect, useState, type ReactNode } from 'react'
import { Link, useParams } from 'react-router-dom'
import Ornament from '../components/Ornament'
import ProductCard from '../components/ProductCard'
import QtyStepper from '../components/QtyStepper'
import { isAvailable } from '../data/products'
import { useCart } from '../lib/cart'
import { useCatalog } from '../lib/catalog'
import { price } from '../lib/money'
import { usePageMeta } from '../lib/seo'
import { isWhatsAppReady, waLink } from '../lib/whatsapp'
import { IconArrow, IconWhatsApp } from '../components/icons'

function Accordion({
  title,
  children,
  defaultOpen = false,
}: {
  title: string
  children: ReactNode
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border-b border-gold/15">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-4 py-4 text-right"
      >
        <span className="font-display text-lg text-cream">{title}</span>
        <span className="text-gold" aria-hidden="true">
          {open ? '−' : '+'}
        </span>
      </button>
      {open && <div className="pb-5 text-sm leading-[1.95] text-taupe">{children}</div>}
    </div>
  )
}

export default function ProductPage() {
  const { id } = useParams()
  const { products, loading } = useCatalog()
  const { add, openCart } = useCart()
  const [qty, setQty] = useState(1)

  const product = products.find((item) => item.id === id)

  useEffect(() => {
    setQty(1)
  }, [id])

  usePageMeta(
    product ? `${product.name} | RAYHAN ROYAL` : 'المنتج غير موجود | RAYHAN ROYAL',
    product?.short,
  )

  if (loading) {
    return (
      <div className="container-x grid animate-pulse gap-10 py-12 lg:grid-cols-2 lg:gap-16">
        <div className="aspect-[4/5] w-full border border-gold/10 bg-royal/40" />
        <div className="space-y-4">
          <div className="h-4 w-24 bg-royal/60" />
          <div className="h-10 w-2/3 bg-royal/60" />
          <div className="h-4 w-32 bg-royal/40" />
          <div className="h-24 w-full bg-royal/30" />
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="container-x flex flex-col items-center gap-5 py-28 text-center">
        <p className="eyebrow">٤٠٤</p>
        <h1 className="font-display text-3xl text-cream">المنتج ده مش موجود</h1>
        <p className="text-sm text-taupe">يمكن الرابط قديم أو المنتج اتشال من المتجر.</p>
        <Link to="/shop" className="btn-gold">
          رجّع للمتجر
        </Link>
      </div>
    )
  }

  const available = isAvailable(product)
  const related = products
    .filter((item) => item.id !== product.id && item.category === product.category)
    .slice(0, 3)
  const reviews = product.reviews

  return (
    <div className="container-x py-8 sm:py-12">
      <nav className="flex flex-wrap items-center gap-2 text-[11px] text-taupe/70" aria-label="مسار التنقل">
        <Link to="/" className="transition hover:text-gold">
          الرئيسية
        </Link>
        <span aria-hidden="true">/</span>
        <Link to="/shop" className="transition hover:text-gold">
          المتجر
        </Link>
        <span aria-hidden="true">/</span>
        <Link to={`/shop?category=${product.category}`} className="transition hover:text-gold">
          {product.categoryLabel}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-cream/80">{product.name}</span>
      </nav>

      <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="relative">
          <div className="absolute -inset-2 border border-gold/20" aria-hidden="true" />
          <img
            src={product.image}
            alt={product.alt}
            width={820}
            height={1024}
            className="relative aspect-[4/5] w-full object-cover"
          />
        </div>

        <div>
          <p className="eyebrow">{product.categoryLabel}</p>
          <h1 className="mt-3 font-display text-4xl text-cream sm:text-5xl">{product.name}</h1>
          {product.nameLatin && (
            <p className="mt-3 font-latin text-[11px] tracking-brand text-gold/80">{product.nameLatin}</p>
          )}

          <div className="mt-5 flex items-baseline gap-4">
            <span className="font-display text-2xl text-gold">{price(product.price)}</span>
            {product.size && <span className="text-xs text-taupe">{product.size}</span>}
            {!available && (
              <span className="border border-taupe/40 px-2 py-1 text-[10px] text-taupe">غير متوفر</span>
            )}
          </div>

          <p className="mt-5 text-[15px] leading-[1.95] text-taupe">{product.short}</p>

          <Ornament align="start" className="mt-7" />

          <div className="mt-7 flex flex-wrap items-center gap-4">
            {available ? (
              <>
                <QtyStepper value={qty} onChange={(next) => setQty(Math.max(1, next))} />
                <button
                  type="button"
                  onClick={() => add(product.id, qty)}
                  className="btn-gold flex-1 sm:flex-none"
                >
                  أضف للسلة · {price(product.price * qty)}
                </button>
              </>
            ) : (
              <div className="w-full border border-gold/25 bg-royal/30 px-4 py-3 text-sm text-taupe">
                المنتج ده غير متوفر حاليًا. تقدر تسأل عنه على واتساب ونقولك أول ما يرجع.
              </div>
            )}
          </div>

          {isWhatsAppReady && (
            <a
              href={waLink(
                available
                  ? `مرحبًا، عايز أعرف أكتر عن ${product.name} (${product.size})`
                  : `مرحبًا، ${product.name} مش متوفر في الموقع، عايز أعرف إمتى يرجع.`,
              )}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-[13px] text-gold transition hover:text-cream"
            >
              <IconWhatsApp className="h-4 w-4" />
              {available ? 'اسأل عنه على واتساب' : 'اسأل إمتى يرجع'}
            </a>
          )}

          <div className="mt-9">
            <Accordion title="الوصف" defaultOpen>
              <p>{product.description}</p>
            </Accordion>

            {product.notes && (
              <Accordion title="الملاحظات العطرية">
                <dl className="grid gap-3">
                  {[
                    { key: 'البداية', value: product.notes.top },
                    { key: 'القلب', value: product.notes.heart },
                    { key: 'القاعدة', value: product.notes.base },
                  ]
                    .filter((row) => row.value.length > 0)
                    .map((row) => (
                      <div key={row.key} className="flex gap-4">
                        <dt className="w-16 shrink-0 text-[11px] text-gold/80">{row.key}</dt>
                        <dd className="text-sm text-cream/90">{row.value.join(' · ')}</dd>
                      </div>
                    ))}
                </dl>
              </Accordion>
            )}

            <Accordion title="كيف تطلب؟">
              <ol className="space-y-2">
                <li>1. ضيف المنتج للسلة، واختار الكمية.</li>
                <li>2. اكتب اسمك ورقمك وعنوانك في صفحة الطلب.</li>
                <li>3. حوّل على انستاباي أو المحفظة، وارفع صورة التحويل.</li>
                <li>4. اضغط «أرسل الطلب»، هيظهرلك رقم طلبك والتأكيد على الموقع.</li>
                <li>5. نراجع التحويل ونتواصل معاك على الرقم اللي كتبته عشان التوصيل.</li>
              </ol>
            </Accordion>

            <Accordion title="التقييمات">
              {reviews.length === 0 ? (
                <div className="border border-dashed border-gold/20 px-4 py-6 text-center">
                  <p className="text-sm text-cream/90">لسه مفيش تقييمات على المنتج ده.</p>
                  <p className="mt-2 text-xs text-taupe/80">
                    بنعرض التقييمات الحقيقية بس، أول تقييم هيظهر هنا بعد أول طلب.
                  </p>
                </div>
              ) : (
                <ul className="space-y-4">
                  {reviews.map((review) => (
                    <li key={`${review.name}-${review.date}`} className="border-b border-gold/10 pb-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-cream">{review.name}</span>
                        <span className="text-xs text-gold">{'★'.repeat(review.rating)}</span>
                      </div>
                      <p className="mt-1 text-xs text-taupe">{review.text}</p>
                    </li>
                  ))}
                </ul>
              )}
            </Accordion>
          </div>

          <button
            type="button"
            onClick={openCart}
            className="mt-8 inline-flex items-center gap-2 text-[13px] text-taupe transition hover:text-gold"
          >
            <IconArrow className="h-4 w-4" />
            شوف السلة
          </button>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-20 border-t border-gold/15 pt-12">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl text-cream sm:text-3xl">ممكن يعجبك كمان</h2>
            <Link to="/shop" className="text-[13px] text-gold transition hover:text-cream">
              كل المنتجات ←
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
