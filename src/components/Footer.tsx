import { Link } from 'react-router-dom'
import { site } from '../data/site'
import { isWhatsAppReady, waLink } from '../lib/whatsapp'
import { IconInstagram, IconWhatsApp } from './icons'
import Ornament from './Ornament'

export default function Footer() {
  const year = new Date().getFullYear()

  return (
    <footer className="relative mt-24 border-t border-gold/15 bg-royal/25">
      <div className="container-x py-14">
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <p className="font-latin text-base tracking-[0.22em] text-cream sm:text-lg">{site.brandLatin}</p>
            <p className="mt-1.5 font-display text-sm text-gold">{site.brandAr}</p>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-taupe">
              عطور شرقية ومساويك مغلّفة، مختارين واحدة واحدة. الطلب والتأكيد على الموقع، والتوصيل لكل
              المحافظات.
            </p>
            <div className="mt-6 flex items-center gap-3">
              {isWhatsAppReady && (
                <a
                  href={waLink('مرحبًا، عايز أستفسر عن منتجات ريحان رويال')}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-10 w-10 items-center justify-center border border-gold/30 text-gold transition hover:border-gold hover:bg-gold/10"
                  aria-label="تواصل على واتساب"
                >
                  <IconWhatsApp />
                </a>
              )}
              {site.instagram && (
                <a
                  href={site.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="flex h-10 w-10 items-center justify-center border border-gold/30 text-gold transition hover:border-gold hover:bg-gold/10"
                  aria-label="إنستجرام"
                >
                  <IconInstagram />
                </a>
              )}
              {site.email && (
                <a
                  href={`mailto:${site.email}`}
                  className="text-sm text-taupe underline decoration-gold/40 underline-offset-4 hover:text-gold"
                >
                  {site.email}
                </a>
              )}
            </div>
          </div>

          <div>
            <h3 className="eyebrow">المتجر</h3>
            <ul className="mt-5 space-y-3 text-sm">
              <li>
                <Link to="/shop" className="text-taupe transition hover:text-gold">
                  كل المنتجات
                </Link>
              </li>
              <li>
                <Link to="/shop?category=perfume" className="text-taupe transition hover:text-gold">
                  العطور
                </Link>
              </li>
              <li>
                <Link to="/shop?category=miswak" className="text-taupe transition hover:text-gold">
                  المساويك
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="text-taupe transition hover:text-gold">
                  إتمام الطلب
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="eyebrow">طريقة الطلب</h3>
            <ol className="mt-5 space-y-3 text-sm text-taupe">
              <li>
                <span className="ml-2 font-latin text-xs text-gold">01</span> اختار منتجاتك وضيفها للسلة.
              </li>
              <li>
                <span className="ml-2 font-latin text-xs text-gold">02</span> اكتب اسمك ورقمك وعنوانك.
              </li>
              <li>
                <span className="ml-2 font-latin text-xs text-gold">03</span> استلم رقم طلبك وتأكيده على الموقع، ونكمل
                معاك التفاصيل.
              </li>
            </ol>
          </div>
        </div>

        <Ornament className="mt-14" />

        <div className="mt-6 flex flex-col items-center justify-between gap-3 text-[11px] text-taupe/70 sm:flex-row">
          <p>
            © {year} {site.brandLatin}. كل الحقوق محفوظة.
          </p>
          <p className="font-latin tracking-[0.2em]">{site.brandLatin}</p>
        </div>
      </div>
    </footer>
  )
}
