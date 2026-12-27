import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { site } from '../data/site'
import { CATEGORY_BLURBS, sampleProducts, type Category, type Product } from '../data/products'
import { parseCsv } from './csv'
import { asset } from './asset'

/* ----------------------------- تحويل الشيت ----------------------------- */

const norm = (value: string) => value.trim().toLowerCase().replace(/[\s\-_()\\.]+/g, '')

const HEADER_ALIASES: Record<string, string> = {
  id: 'id',
  المعرف: 'id',
  الكود: 'id',
  slug: 'id',
  name: 'name',
  الاسم: 'name',
  اسمالمنتج: 'name',
  nameen: 'nameLatin',
  الاسمبالانجليزي: 'nameLatin',
  الاسمبالانجليزى: 'nameLatin',
  category: 'category',
  الفئة: 'category',
  القسم: 'category',
  التصنيف: 'category',
  price: 'price',
  السعر: 'price',
  السعرجم: 'price',
  size: 'size',
  الحجم: 'size',
  الوزن: 'size',
  short: 'short',
  وصفقصير: 'short',
  الوصفالقصير: 'short',
  description: 'description',
  الوصف: 'description',
  التفاصيل: 'description',
  notestop: 'notesTop',
  ملاحظاتالبداية: 'notesTop',
  البداية: 'notesTop',
  notesheart: 'notesHeart',
  ملاحظاتالقلب: 'notesHeart',
  القلب: 'notesHeart',
  notesbase: 'notesBase',
  ملاحظاتالقاعدة: 'notesBase',
  القاعدة: 'notesBase',
  image: 'image',
  imageurl: 'image',
  الصورة: 'image',
  رابعالصورة: 'image',
  stock: 'stock',
  المخزون: 'stock',
  الكمية: 'stock',
  المتوفر: 'stock',
  featured: 'featured',
  مميز: 'featured',
  order: 'order',
  الترتيب: 'order',
}

const slugify = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '') || 'item'

const toNumber = (value: string) => {
  const cleaned = value.replace(/[^\d.\-]/g, '')
  if (!cleaned) return Number.NaN
  return Number(cleaned)
}

const splitList = (value: string) =>
  value
    .split(/[|،,؛;]/)
    .map((item) => item.trim())
    .filter(Boolean)

const isTruthy = (value: string) => /^(نعم|أيوه|ايوه|yes|true|1|y|✓)$/i.test(value.trim())

function mapCategory(raw: string): { id: string; label: string } {
  const label = raw.trim()
  if (!label) return { id: 'perfume', label: 'عطور' }
  const lower = label.toLowerCase()
  if (/مسواك|مساويك|سواك|miswak|siwak|sewak/.test(lower)) return { id: 'miswak', label }
  if (/عطر|عطور|perfume|parfum|fragrance/.test(lower)) return { id: 'perfume', label }
  return { id: slugify(label), label }
}

/** روابط Google Drive بتتحول لرابط صورة مباشر، عشان تقدر ترفع الصور على Drive وخلاص. */
const DRIVE_ID = /(?:drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)|docs\.google\.com\/uc\?(?:export=\w+&)?id=)([\w-]{20,})/

export function resolveImage(source: string, fallback: string) {
  const value = source.trim()
  if (!value) return asset(fallback)
  const drive = value.match(DRIVE_ID)
  if (drive) return `https://lh3.googleusercontent.com/d/${drive[1]}`
  if (/^(https?:)?\/\//i.test(value) || value.startsWith('data:')) return value
  return asset(value.replace(/^\.?\/*/, '').replace(/^public\//, '').replace(/^images\//, ''))
}

/** بيحوّل صفوف الشيت لمنتجات. الصفوف الناقصة (من غير اسم أو سعر) بتتخطى. */
export function parseProducts(rows: string[][]): Product[] {
  if (rows.length < 2) return []

  const header = rows[0].map((cell) => HEADER_ALIASES[norm(cell)] ?? '')
  const indexOf = (key: string) => header.indexOf(key)

  const cell = (row: string[], key: string) => {
    const index = indexOf(key)
    return index >= 0 ? (row[index] ?? '').trim() : ''
  }

  const seen = new Set<string>()
  const products: Product[] = []

  rows.slice(1).forEach((row, position) => {
    const name = cell(row, 'name')
    if (!name) return

    const price = toNumber(cell(row, 'price'))
    if (!Number.isFinite(price)) return

    const category = mapCategory(cell(row, 'category'))

    let id = cell(row, 'id') || slugify(name)
    if (seen.has(id)) id = `${id}-${position + 2}`
    seen.add(id)

    const stockRaw = cell(row, 'stock')
    let stock: number | undefined
    if (stockRaw) {
      if (/^(لا|غير متوفر|غير_متوفر|no|false|out)$/i.test(stockRaw)) stock = 0
      else {
        const parsed = toNumber(stockRaw)
        stock = Number.isFinite(parsed) ? parsed : undefined
      }
    }

    const orderRaw = toNumber(cell(row, 'order'))
    const short = cell(row, 'short')
    const description = cell(row, 'description') || short
    const top = splitList(cell(row, 'notesTop'))
    const heart = splitList(cell(row, 'notesHeart'))
    const base = splitList(cell(row, 'notesBase'))

    products.push({
      id,
      name,
      nameLatin: cell(row, 'nameLatin') || undefined,
      category: category.id,
      categoryLabel: category.label,
      price,
      size: cell(row, 'size'),
      short: short || description.slice(0, 110),
      description,
      notes: top.length || heart.length || base.length ? { top, heart, base } : undefined,
      image: resolveImage(cell(row, 'image'), 'hero-signature.jpg'),
      alt: `${name}، ${category.label}`,
      stock,
      featured: isTruthy(cell(row, 'featured')) || undefined,
      order: Number.isFinite(orderRaw) ? orderRaw : position + 1,
      reviews: [],
    })
  })

  return products.sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
}

/** المنتجات المدمجة بعد تظبيط مسارات صورها. */
const SAMPLE: Product[] = sampleProducts.map((product) => ({
  ...product,
  image: resolveImage(product.image, 'hero-signature.jpg'),
}))

export function buildCategories(products: Product[]): Category[] {
  const map = new Map<string, Category>()
  products.forEach((product) => {
    if (map.has(product.category)) return
    map.set(product.category, {
      id: product.category,
      label: product.categoryLabel,
      blurb: CATEGORY_BLURBS[product.category] ?? 'منتجات مختارة بعناية',
      image: product.image,
    })
  })
  return [...map.values()]
}

/* ------------------------------ الحالة ------------------------------ */

type CatalogState = {
  products: Product[]
  categories: Category[]
  loading: boolean
  /** true لو المنتجات المعروضة جاية من الشيت. */
  fromSheet: boolean
  error: string | null
  reload: () => void
}

const CatalogContext = createContext<CatalogState | null>(null)

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(site.catalogUrl ? [] : SAMPLE)
  const [loading, setLoading] = useState(Boolean(site.catalogUrl))
  const [fromSheet, setFromSheet] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [nonce, setNonce] = useState(0)

  const reload = useCallback(() => setNonce((value) => value + 1), [])

  useEffect(() => {
    if (!site.catalogUrl) {
      setProducts(SAMPLE)
      setLoading(false)
      setFromSheet(false)
      setError(null)
      return
    }

    let cancelled = false
    setLoading(true)

    const url = new URL(site.catalogUrl, window.location.href)
    url.searchParams.set('_', String(Date.now()))

    fetch(url.toString(), { cache: 'no-store' })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.text()
      })
      .then((text) => {
        if (cancelled) return
        const parsed = parseProducts(parseCsv(text))
        if (parsed.length === 0) throw new Error('الشيت فاضي أو الأعمدة مش متطابقة')
        setProducts(parsed)
        setFromSheet(true)
        setError(null)
      })
      .catch((cause: unknown) => {
        if (cancelled) return
        // لو الشيت فشل، بنرجع للمنتجات المدمجة، الموقع عمره ما يبقى فاضي.
        setProducts(SAMPLE)
        setFromSheet(false)
        setError(cause instanceof Error ? cause.message : 'فشل تحميل الشيت')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [nonce])

  const value = useMemo<CatalogState>(
    () => ({
      products,
      categories: buildCategories(products),
      loading,
      fromSheet,
      error,
      reload,
    }),
    [products, loading, fromSheet, error, reload],
  )

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
}

export function useCatalog() {
  const context = useContext(CatalogContext)
  if (!context) throw new Error('useCatalog must be used inside CatalogProvider')
  return context
}
