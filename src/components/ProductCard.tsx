import { Link } from 'react-router-dom'
import { isAvailable, type Product } from '../data/products'
import { useCart } from '../lib/cart'
import { price } from '../lib/money'

type Props = {
  product: Product
  priority?: boolean
}

export default function ProductCard({ product, priority = false }: Props) {
  const { add } = useCart()
  const available = isAvailable(product)

  return (
    <article className="group relative overflow-hidden bg-royal/25">
      <Link to={`/product/${product.id}`} className="block">
        <div className="relative aspect-square overflow-hidden">
          <img
            src={product.image}
            alt={product.alt}
            width={1024}
            height={1024}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className={`h-full w-full object-cover transition duration-[900ms] ease-out group-hover:scale-[1.06] ${
              available ? '' : 'opacity-50 grayscale'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/25 to-transparent opacity-90" />

          <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4">
            <h3 className="font-display text-base leading-tight text-cream sm:text-lg">{product.name}</h3>
            <div className="mt-1.5 flex items-baseline justify-between gap-2">
              <span className={`text-xs sm:text-sm ${available ? 'text-gold' : 'text-taupe line-through'}`}>
                {price(product.price)}
              </span>
              <span className="truncate text-[10px] text-taupe/80 sm:text-[11px]">
                {available ? product.size : 'غير متوفر'}
              </span>
            </div>
          </div>

          {!available && (
            <span className="absolute right-2 top-2 border border-taupe/40 bg-ink/80 px-2 py-1 text-[10px] text-taupe">
              غير متوفر
            </span>
          )}
        </div>
      </Link>

      {available && (
        <button
          type="button"
          onClick={() => add(product.id)}
          className="absolute left-2 top-2 flex h-9 w-9 items-center justify-center border border-gold/40 bg-ink/70 text-lg leading-none text-gold backdrop-blur transition hover:bg-gold hover:text-ink sm:left-3 sm:top-3"
          aria-label={`أضف ${product.name} إلى السلة`}
        >
          +
        </button>
      )}
    </article>
  )
}
