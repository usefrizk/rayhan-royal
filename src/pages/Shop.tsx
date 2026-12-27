import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import { GridSkeleton } from '../components/Skeletons'
import { useCatalog } from '../lib/catalog'
import { usePageMeta } from '../lib/seo'
import { IconClose, IconSearch } from '../components/icons'

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name'

const sortOptions: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'الترتيب الافتراضي' },
  { value: 'price-asc', label: 'الأقل سعرًا' },
  { value: 'price-desc', label: 'الأعلى سعرًا' },
  { value: 'name', label: 'الاسم' },
]

const matches = (query: string, haystack: string) =>
  haystack.toLowerCase().includes(query.toLowerCase())

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const { products, categories, loading } = useCatalog()

  const category = params.get('category') ?? 'all'
  const queryParam = params.get('q') ?? ''
  const sort = (params.get('sort') ?? 'featured') as SortKey

  const [term, setTerm] = useState(queryParam)

  usePageMeta(
    'المتجر | RAYHAN ROYAL',
    'كل عطور ومساويك ريحان رويال في مكان واحد. فلتر بالفئة أو ابحث بالاسم.',
  )

  useEffect(() => {
    setTerm(queryParam)
  }, [queryParam])

  const setCategory = (next: string) => {
    const copy = new URLSearchParams(params)
    if (next === 'all') copy.delete('category')
    else copy.set('category', next)
    setParams(copy, { replace: true })
  }

  const setSort = (next: SortKey) => {
    const copy = new URLSearchParams(params)
    if (next === 'featured') copy.delete('sort')
    else copy.set('sort', next)
    setParams(copy, { replace: true })
  }

  const results = useMemo(() => {
    const query = term.trim()
    const filtered = products.filter((product) => {
      if (category !== 'all' && product.category !== category) return false
      if (!query) return true
      const notes = product.notes
        ? [...product.notes.top, ...product.notes.heart, ...product.notes.base].join(' ')
        : ''
      return (
        matches(query, product.name) ||
        matches(query, product.nameLatin ?? '') ||
        matches(query, product.short) ||
        matches(query, product.description) ||
        matches(query, notes) ||
        matches(query, product.categoryLabel)
      )
    })

    switch (sort) {
      case 'price-asc':
        return [...filtered].sort((a, b) => a.price - b.price)
      case 'price-desc':
        return [...filtered].sort((a, b) => b.price - a.price)
      case 'name':
        return [...filtered].sort((a, b) => a.name.localeCompare(b.name, 'ar'))
      default:
        return filtered
    }
  }, [products, category, term, sort])

  const activeFilters = (category !== 'all' ? 1 : 0) + (term.trim() ? 1 : 0)

  return (
    <div className="container-x py-12 sm:py-16">
      <header>
        <p className="eyebrow">المتجر</p>
        <h1 className="mt-3 font-display text-4xl text-cream sm:text-5xl">المجموعة كاملة</h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-taupe">
          {loading ? 'بنحمّل المنتجات…' : `${products.length} ${products.length === 1 ? 'منتج' : 'منتجات'}`}، عطور ومساويك معمول. كل منتج
          فيه وصف كامل عشان تختار وانت عارف بتشتري إيه.
        </p>
      </header>

      <div className="mt-10 border-y border-gold/15 py-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-sm">
            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-taupe">
              <IconSearch />
            </span>
            <input
              type="search"
              value={term}
              onChange={(event) => setTerm(event.target.value)}
              placeholder="ابحث بالاسم أو النوع…"
              aria-label="بحث في المنتجات"
              className="field pr-11"
            />
            {term && (
              <button
                type="button"
                onClick={() => setTerm('')}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-taupe transition hover:text-gold"
                aria-label="مسح البحث"
              >
                <IconClose className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCategory('all')}
              className={`border px-4 py-2 text-xs transition ${
                category === 'all'
                  ? 'border-gold bg-gold text-ink'
                  : 'border-gold/25 text-taupe hover:border-gold/60 hover:text-gold'
              }`}
            >
              الكل
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`border px-4 py-2 text-xs transition ${
                  category === cat.id
                    ? 'border-gold bg-gold text-ink'
                    : 'border-gold/25 text-taupe hover:border-gold/60 hover:text-gold'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="sort" className="text-[11px] text-taupe/70">
              ترتيب
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              className="border border-gold/25 bg-royal/30 px-3 py-2 text-xs text-cream focus:border-gold/70 focus:outline-none"
            >
              {sortOptions.map((option) => (
                <option key={option.value} value={option.value} className="bg-ink">
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="mt-8">
          <GridSkeleton count={6} />
        </div>
      ) : (
        <>
          <p className="mt-6 text-xs text-taupe/70" aria-live="polite">
            {results.length} {results.length === 1 ? 'منتج' : 'منتجات'}
            {activeFilters > 0 && ' بعد الفلترة'}
          </p>

          {results.length === 0 ? (
            <div className="panel mt-6 flex flex-col items-center gap-4 px-6 py-16 text-center">
              <p className="font-display text-2xl text-cream">مفيش نتائج للبحث ده</p>
              <p className="max-w-sm text-sm text-taupe">
                جرّب كلمة تانية زي «عود» أو «مسواك»، أو شيل الفلاتر وشوف المجموعة كلها.
              </p>
              <button
                type="button"
                onClick={() => {
                  setTerm('')
                  const copy = new URLSearchParams(params)
                  copy.delete('category')
                  setParams(copy, { replace: true })
                }}
                className="btn-outline"
              >
                شيل الفلاتر
              </button>
            </div>
          ) : (
            <div className="-mx-5 mt-6 grid grid-cols-2 gap-[3px] sm:-mx-8 sm:grid-cols-3 lg:grid-cols-4">
              {results.map((product, i) => (
                <ProductCard key={product.id} product={product} priority={i < 4} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  )
}
