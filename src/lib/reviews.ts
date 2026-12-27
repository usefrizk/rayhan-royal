import { useEffect, useState } from 'react'
import { site } from '../data/site'
import { parseCsv } from './csv'

/** رأي عميل واحد، جاي من تاب «الآراء» في Google Sheet. */
export type Review = {
  name: string
  city: string
  /** من 1 لـ 5. لو الخانة فاضية أو مش رقم، بنعرض الرأي من غير نجوم. */
  rating?: number
  text: string
}

const norm = (value: string) => value.trim().toLowerCase().replace(/[\s\-_()\\.]+/g, '')

const HEADER_ALIASES: Record<string, string> = {
  name: 'name',
  الاسم: 'name',
  اسمالعميل: 'name',
  العميل: 'name',
  city: 'city',
  المدينة: 'city',
  المحافظة: 'city',
  البلد: 'city',
  rating: 'rating',
  التقييم: 'rating',
  النجوم: 'rating',
  تقييم: 'rating',
  text: 'text',
  الرأي: 'text',
  رأي: 'text',
  التعليق: 'text',
  المراجعة: 'text',
  الكلام: 'text',
}

const toRating = (value: string) => {
  const digits = value.replace(/[^\d.]/g, '')
  if (!digits) return undefined
  const parsed = Number(digits)
  if (!Number.isFinite(parsed) || parsed <= 0) return undefined
  return Math.min(5, Math.max(1, Math.round(parsed)))
}

/** بيحوّل صفوف الشيت لآراء. أي صف من غير كلام بيتشال. */
export function parseReviews(rows: string[][]): Review[] {
  if (rows.length < 2) return []

  const header = rows[0].map((cell) => HEADER_ALIASES[norm(cell)] ?? '')
  const indexOf = (key: string) => header.indexOf(key)
  const cell = (row: string[], key: string) => {
    const index = indexOf(key)
    return index >= 0 ? (row[index] ?? '').trim() : ''
  }

  return rows
    .slice(1)
    .map((row) => ({
      name: cell(row, 'name'),
      city: cell(row, 'city'),
      rating: toRating(cell(row, 'rating')),
      text: cell(row, 'text'),
    }))
    .filter((review) => review.text.length > 0)
}

type ReviewsState = {
  reviews: Review[]
  loading: boolean
  /** true لو الآراء جاية من الشيت فعلًا. */
  fromSheet: boolean
  error: string | null
}

/**
 * آراء العملاء من الشيت المنشور.
 * لو الرابط فاضي أو التحميل فشل، بترجع قائمة فاضية والموقع بيعرض رسالة صريحة،
 * ما بنخترعش آراء ولا بنعرض آراء قديمة مخزنة في الكود.
 */
export function useReviews(): ReviewsState {
  const [state, setState] = useState<ReviewsState>({
    reviews: [],
    loading: Boolean(site.reviewsUrl),
    fromSheet: false,
    error: null,
  })

  useEffect(() => {
    if (!site.reviewsUrl) {
      setState({ reviews: [], loading: false, fromSheet: false, error: null })
      return
    }

    let cancelled = false
    setState((current) => ({ ...current, loading: true }))

    const url = new URL(site.reviewsUrl, window.location.href)
    url.searchParams.set('_', String(Date.now()))

    fetch(url.toString(), { cache: 'no-store' })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`)
        return response.text()
      })
      .then((text) => {
        if (cancelled) return
        setState({ reviews: parseReviews(parseCsv(text)), loading: false, fromSheet: true, error: null })
      })
      .catch((cause: unknown) => {
        if (cancelled) return
        setState({
          reviews: [],
          loading: false,
          fromSheet: false,
          error: cause instanceof Error ? cause.message : 'فشل تحميل الآراء',
        })
      })

    return () => {
      cancelled = true
    }
  }, [])

  return state
}
