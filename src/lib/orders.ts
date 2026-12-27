import { site } from '../data/site'
import type { CartItem, CustomLine, Customer } from './order'

/** صورة إثبات التحويل بعد التصغير، جاهزة للإرسال. */
export type ProofPayload = {
  name: string
  type: string
  data: string
}

export type OrderPayload = {
  orderNumber: string
  createdAt: string
  items: { name: string; size: string; price: number; qty: number }[]
  customItems: { text: string; qty: number }[]
  subtotal: number
  customer: Customer
  payment: string
  proof: ProofPayload | null
  pageUrl: string
}

export type SubmitResult =
  | { ok: true; orderNumber: string }
  | { ok: false; reason: 'not-configured' | 'network' | 'rejected'; message: string }

/** رابط استقبال الطلبات متظبط ولا لأ. */
export const orderingConfigured = () => site.orders.endpoint.trim().length > 0

/** رقم الطلب: RR-YYMMDD-HHMM-1234، بيظهر للعميل وبيتسجل في الشيت بنفس الشكل. */
export function makeOrderNumber(date = new Date()) {
  const pad = (value: number) => String(value).padStart(2, '0')
  const stamp =
    String(date.getFullYear()).slice(2) +
    pad(date.getMonth() + 1) +
    pad(date.getDate()) +
    '-' +
    pad(date.getHours()) +
    pad(date.getMinutes())
  const random = Math.floor(1000 + Math.random() * 9000)
  return `RR-${stamp}-${random}`
}

export function buildOrderPayload({
  items,
  customItems,
  subtotal,
  customer,
  payment,
  proof,
  orderNumber,
}: {
  items: CartItem[]
  customItems: CustomLine[]
  subtotal: number
  customer: Customer
  payment: string
  proof: ProofPayload | null
  orderNumber: string
}): OrderPayload {
  return {
    orderNumber,
    createdAt: new Date().toISOString(),
    items: items.map(({ product, qty }) => ({
      name: product.name,
      size: product.size,
      price: product.price,
      qty,
    })),
    customItems: customItems.map((item) => ({ text: item.text, qty: item.qty })),
    subtotal,
    customer,
    payment,
    proof,
    pageUrl: typeof window === 'undefined' ? '' : window.location.href,
  }
}

const MAX_EDGE = 1400
const JPEG_QUALITY = 0.82

/**
 * بتصغّر صورة التحويل قبل ما تتبعت، عشان الطلب يفضل خفيف والرفع ينجح من الموبايل.
 * لو المتصفح مش قادر يقرا الصورة، بترجع الصورة الأصلية.
 */
export async function compressProof(file: File): Promise<ProofPayload | null> {
  const asDataUrl = () =>
    new Promise<string>((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = () => resolve(String(reader.result))
      reader.onerror = () => reject(new Error('read-failed'))
      reader.readAsDataURL(file)
    })

  try {
    const original = await asDataUrl()
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image()
      element.onload = () => resolve(element)
      element.onerror = () => reject(new Error('decode-failed'))
      element.src = original
    })

    const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height))
    const width = Math.max(1, Math.round(image.width * scale))
    const height = Math.max(1, Math.round(image.height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('no-canvas')
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, width, height)
    context.drawImage(image, 0, 0, width, height)

    const data = canvas.toDataURL('image/jpeg', JPEG_QUALITY).split(',')[1]
    return { name: `${file.name.replace(/\.[^.]+$/, '')}.jpg`, type: 'image/jpeg', data }
  } catch {
    try {
      const original = await asDataUrl()
      const data = original.split(',')[1]
      return { name: file.name, type: file.type || 'image/jpeg', data }
    } catch {
      return null
    }
  }
}

/**
 * بيبعت الطلب للسكريبت اللي بيسجله في الشيت ويبعت إيميل للمتجر.
 * مش بنقول "تم" غير لما السيرفر يرد بنجاح.
 */
export async function submitOrder(payload: OrderPayload): Promise<SubmitResult> {
  const endpoint = site.orders.endpoint.trim()
  if (!endpoint) {
    return {
      ok: false,
      reason: 'not-configured',
      message: 'استقبال الطلبات على الموقع لسه مش متظبط.',
    }
  }

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), 40000)

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      // text/plain عشان الطلب يبقى simple request من غير preflight، والسكريبت بيقرا النص JSON.
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: controller.signal,
    })

    if (!response.ok) {
      return { ok: false, reason: 'rejected', message: `السيرفر رد بـ ${response.status}` }
    }

    const data = (await response.json().catch(() => null)) as
      | { ok?: boolean; orderNumber?: string; error?: string }
      | null

    if (data && data.ok) {
      return { ok: true, orderNumber: data.orderNumber || payload.orderNumber }
    }

    return {
      ok: false,
      reason: 'rejected',
      message: data?.error || 'السيرفر ما أكدش استلام الطلب.',
    }
  } catch {
    return {
      ok: false,
      reason: 'network',
      message: 'الاتصال بالسيرفر وقف قبل ما الطلب يوصل.',
    }
  } finally {
    window.clearTimeout(timer)
  }
}
