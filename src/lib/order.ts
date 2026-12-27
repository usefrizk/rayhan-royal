import { price } from './money'
import type { Product } from '../data/products'

export type CartItem = { product: Product; qty: number }

/** طلب خاص كتبه العميل بنفسه، سعره بيتحدد من المتجر. */
export type CustomLine = { id: string; text: string; qty: number }

export type Customer = {
  name: string
  phone: string
  city: string
  address: string
  notes: string
}

export type Order = {
  items: CartItem[]
  subtotal: number
  customer: Customer
  /** طريقة الدفع اللي العميل قال إنه حوّل عليها. */
  paymentLabel?: string
  /** العميل اختار صورة إثبات تحويل؟ */
  hasProof?: boolean
  /** طلبات العميل الخاصة (من غير سعر). */
  customItems?: CustomLine[]
  /** رقم الطلب اللي ظهر للعميل. */
  orderNumber?: string
}

/**
 * نص الطلب بالكامل في رسالة واحدة.
 * بيستخدم في نسخة الطلب اللي العميل يقدر يحتفظ بيها أو يبعتها بنفسه لو الإرسال وقف.
 */
export function buildOrderText({
  items,
  subtotal,
  customer,
  paymentLabel,
  hasProof,
  customItems = [],
  orderNumber,
}: Order) {
  const lines: string[] = []
  lines.push(`طلب من موقع ريحان رويال${orderNumber ? ` · رقم الطلب ${orderNumber}` : ''}`)
  lines.push('')
  lines.push('المنتجات:')
  items.forEach(({ product, qty }) => {
    lines.push(
      `• ${product.name} (${product.size}) · ${qty} × ${price(product.price)} = ${price(
        product.price * qty,
      )}`,
    )
  })
  lines.push('')
  lines.push(`الإجمالي: ${price(subtotal)}${customItems.length > 0 ? ' (من غير الطلبات الخاصة)' : ''}`)
  if (customItems.length > 0) {
    lines.push('')
    lines.push('طلبات خاصة (السعر بالتنسيق):')
    customItems.forEach((item) => {
      lines.push(`• ${item.text} · الكمية: ${item.qty} · السعر بالتنسيق`)
    })
    lines.push('الأسعار دي بنحددها معاك بعد ما نشوف الطلب.')
  }
  lines.push('')
  lines.push('بيانات الطلب:')
  lines.push(`الاسم: ${customer.name}`)
  lines.push(`الهاتف: ${customer.phone}`)
  lines.push(`المحافظة: ${customer.city}`)
  lines.push(`العنوان: ${customer.address}`)
  if (customer.notes.trim()) lines.push(`ملاحظات: ${customer.notes.trim()}`)
  if (paymentLabel) lines.push(`طريقة الدفع: ${paymentLabel}`)
  if (hasProof) lines.push('إثبات التحويل: صورة مرفوعة مع الطلب')
  return lines.join('\n')
}
