import { Link } from 'react-router-dom'
import { ReviewCard } from '../components/Reviews'
import { useReviews } from '../lib/reviews'
import { usePageMeta } from '../lib/seo'

export default function Reviews() {
  const { reviews, loading, error } = useReviews()

  usePageMeta(
    'آراء العملاء | RAYHAN ROYAL',
    'آراء عملاء ريحان رويال زي ما كتبوها، من غير تعديل.',
  )

  return (
    <div className="container-x py-14 sm:py-20">
      <p className="eyebrow">آراء العملاء</p>
      <h1 className="mt-3 font-display text-4xl text-cream sm:text-5xl">اللي قالوه عننا</h1>
      <p className="mt-4 max-w-xl text-sm leading-relaxed text-taupe">
        الآراء اللي تحت منشورة زي ما العملاء كتبوها. مفيش رأي مكتوب هنا من عندنا.
      </p>

      {loading && (
        <div className="mt-10 grid gap-[3px] sm:grid-cols-2">
          {[0, 1].map((key) => (
            <div key={key} className="h-40 animate-pulse border border-gold/10 bg-royal/40" />
          ))}
        </div>
      )}

      {!loading && reviews.length === 0 && (
        <div className="mt-10 border border-gold/15 bg-royal/25 p-6 sm:p-8">
          <p className="font-display text-xl text-cream">لسه مفيش آراء منشورة.</p>
          <p className="mt-2 text-sm leading-relaxed text-taupe">
            {error
              ? 'الآراء مش راضية تتحمّل دلوقتي. جرّب تحدّث الصفحة بعد شوية.'
              : 'أول ما أول عميل يبعت رأيه، هننشره هنا زي ما هو.'}
          </p>
          <Link to="/shop" className="mt-5 inline-block border border-gold/40 px-5 py-2 text-[13px] text-gold transition hover:bg-gold hover:text-ink">
            شوف المنتجات
          </Link>
        </div>
      )}

      {reviews.length > 0 && (
        <div className="mt-10 grid gap-[3px] sm:grid-cols-2">
          {reviews.map((review, index) => (
            <ReviewCard key={`${review.name}-${index}`} review={review} />
          ))}
        </div>
      )}
    </div>
  )
}
