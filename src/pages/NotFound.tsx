import { Link } from 'react-router-dom'
import { usePageMeta } from '../lib/seo'

export default function NotFound() {
  usePageMeta('الصفحة مش موجودة | RAYHAN ROYAL')

  return (
    <div className="container-x flex flex-col items-center gap-5 py-28 text-center">
      <p className="eyebrow">٤٠٤</p>
      <h1 className="font-display text-3xl text-cream sm:text-4xl">الصفحة دي مش موجودة</h1>
      <p className="max-w-sm text-sm leading-relaxed text-taupe">
        يمكن الرابط قديم أو فيه غلطة. تقدر ترجع للرئيسية أو تكمل من المتجر.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link to="/" className="btn-gold">
          الرئيسية
        </Link>
        <Link to="/shop" className="btn-outline">
          المتجر
        </Link>
      </div>
    </div>
  )
}
