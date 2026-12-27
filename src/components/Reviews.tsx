import { Link } from 'react-router-dom'
import Reveal from './Reveal'
import { useReviews, type Review } from '../lib/reviews'

function Stars({ rating }: { rating: number }) {
  return (
    <span className="flex items-center gap-1" aria-label={`${rating} من 5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <svg
          key={star}
          viewBox="0 0 24 24"
          className={`h-3 w-3 ${star <= rating ? 'text-gold' : 'text-taupe/25'}`}
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 2.6l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.4 6.2 20.5l1.1-6.5L2.6 9.4l6.5-.9L12 2.6z" />
        </svg>
      ))}
    </span>
  )
}

export function ReviewCard({ review }: { review: Review }) {
  return (
    <figure className="flex h-full flex-col justify-between border border-gold/15 bg-royal/25 p-5 sm:p-6">
      <div>
        {typeof review.rating === 'number' && <Stars rating={review.rating} />}
        <blockquote className="mt-3 text-sm leading-relaxed text-cream/90">«{review.text}»</blockquote>
      </div>
      <figcaption className="mt-4 border-t border-gold/10 pt-3 text-[11px] text-taupe">
        <span className="text-gold">{review.name || 'عميل'}</span>
        {review.city && <span className="text-taupe/70"> · {review.city}</span>}
      </figcaption>
    </figure>
  )
}

/** بلوك الآراء في الصفحة الرئيسية. بيتشال خالص لو مفيش آراء منشورة. */
export default function ReviewsSection() {
  const { reviews, loading } = useReviews()

  if (loading) return null
  if (reviews.length === 0) return null

  const shown = reviews.slice(0, 3)

  return (
    <section className="relative border-y border-gold/10 bg-royal/20 py-16 sm:py-20">
      <div className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">آراء العملاء</p>
            <h2 className="mt-3 font-display text-3xl text-cream sm:text-4xl">اللي قالوه عننا</h2>
          </div>
          <Link to="/reviews" className="text-[13px] text-gold transition hover:text-cream">
            كل الآراء ←
          </Link>
        </div>
        <div className="mt-8 grid gap-[3px] sm:grid-cols-3">
          {shown.map((review, index) => (
            <Reveal key={`${review.name}-${index}`} delay={index * 80}>
              <ReviewCard review={review} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
