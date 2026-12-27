import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { site } from '../data/site'
import { useCart } from '../lib/cart'
import { price } from '../lib/money'
import { buildOrderText, type CustomLine, type Customer } from '../lib/order'
import {
  buildOrderPayload,
  compressProof,
  makeOrderNumber,
  orderingConfigured,
  submitOrder,
  type ProofPayload,
} from '../lib/orders'
import { usePageMeta } from '../lib/seo'
import { IconCheck, IconClose, IconCopy } from '../components/icons'

type Errors = Partial<Record<keyof Customer, string>>
type Stage = 'form' | 'sending' | 'done' | 'failed'

type PlacedOrder = {
  orderNumber: string
  items: { name: string; size: string; qty: number; line: string }[]
  customItems: CustomLine[]
  subtotal: number
  text: string
  payment: string
  hasProof: boolean
}

const emptyCustomer: Customer = { name: '', phone: '', city: '', address: '', notes: '' }
const MAX_PROOF_BYTES = 8 * 1024 * 1024

const normalizePhone = (value: string) => value.replace(/[^\d+]/g, '').replace(/^\+/, '')

function validate(customer: Customer): Errors {
  const errors: Errors = {}
  if (customer.name.trim().length < 2) errors.name = 'اكتب اسمك بالكامل.'
  if (normalizePhone(customer.phone).length < 10) errors.phone = 'اكتب رقم موبايل صحيح (مثال: 01012345678).'
  if (!customer.city) errors.city = 'اختار المحافظة.'
  if (customer.address.trim().length < 5) errors.address = 'اكتب العنوان بالتفصيل (الشارع والعمارة).'
  return errors
}

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value)
    return true
  } catch {
    return false
  }
}

export default function Checkout() {
  usePageMeta('إتمام الطلب | RAYHAN ROYAL', 'اكتب بياناتك، حوّل على المحفظة أو انستاباي، وارفع صورة التحويل. الطلب والتأكيد على الموقع.')

  const { items, customItems, subtotal, clear, closeCart } = useCart()
  const methods = useMemo(() => site.payments.filter((method) => method.value.trim() !== ''), [])

  const [customer, setCustomer] = useState<Customer>(emptyCustomer)
  const [errors, setErrors] = useState<Errors>({})
  const [methodId, setMethodId] = useState<string>(methods[0]?.id ?? '')
  const [proof, setProof] = useState<{ file: File; url: string } | null>(null)
  const [proofError, setProofError] = useState<string | null>(null)
  const [stage, setStage] = useState<Stage>('form')
  const [placed, setPlaced] = useState<PlacedOrder | null>(null)
  const [failure, setFailure] = useState<{ message: string; text: string } | null>(null)
  const [copied, setCopied] = useState<'order' | 'text' | null>(null)
  const [copiedMethod, setCopiedMethod] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  const selectedMethod = methods.find((method) => method.id === methodId)

  useEffect(() => {
    return () => {
      if (proof) URL.revokeObjectURL(proof.url)
    }
  }, [proof])

  const update =
    (key: keyof Customer) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      const { value } = event.target
      setCustomer((current) => ({ ...current, [key]: value }))
      setErrors((current) => ({ ...current, [key]: undefined }))
    }

  const onProofChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setProofError('ارفع صورة (JPG أو PNG).')
      return
    }
    if (file.size > MAX_PROOF_BYTES) {
      setProofError('الصورة كبيرة، أقصى حجم 8 ميجا.')
      return
    }
    if (proof) URL.revokeObjectURL(proof.url)
    setProof({ file, url: URL.createObjectURL(file) })
    setProofError(null)
  }

  const removeProof = () => {
    if (proof) URL.revokeObjectURL(proof.url)
    setProof(null)
    setProofError(null)
    if (fileInput.current) fileInput.current.value = ''
  }

  const copyMethodValue = async (id: string, value: string) => {
    const ok = await copyText(value)
    if (!ok) return
    setCopiedMethod(id)
    window.setTimeout(() => setCopiedMethod(null), 2000)
  }

  const submit = async (event?: FormEvent) => {
    event?.preventDefault()
    const nextErrors = validate(customer)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) {
      const firstKey = Object.keys(nextErrors)[0]
      document.getElementById(`field-${firstKey}`)?.focus()
      return
    }

    const orderNumber = placed?.orderNumber ?? makeOrderNumber()
    const text = buildOrderText({
      items,
      subtotal,
      customer,
      paymentLabel: selectedMethod?.label,
      hasProof: Boolean(proof),
      customItems,
      orderNumber,
    })

    setStage('sending')
    setFailure(null)

    let proofPayload: ProofPayload | null = null
    if (proof) proofPayload = await compressProof(proof.file)

    const result = await submitOrder(
      buildOrderPayload({
        items,
        customItems,
        subtotal,
        customer,
        payment: selectedMethod?.label ?? '',
        proof: proofPayload,
        orderNumber,
      }),
    )

    if (!result.ok) {
      setFailure({ message: result.message, text })
      setStage('failed')
      return
    }

    setPlaced({
      orderNumber: result.orderNumber,
      items: items.map(({ product, qty }) => ({
        name: product.name,
        size: product.size,
        qty,
        line: price(product.price * qty),
      })),
      customItems,
      subtotal,
      text,
      payment: selectedMethod?.label ?? '',
      hasProof: Boolean(proof),
    })
    setStage('done')
    closeCart()
    clear()
  }

  const startNewOrder = () => {
    removeProof()
    setCustomer(emptyCustomer)
    setPlaced(null)
    setFailure(null)
    setStage('form')
  }

  if (items.length === 0 && stage === 'form') {
    return (
      <div className="container-x flex flex-col items-center gap-5 py-24 text-center">
        <p className="eyebrow">السلة</p>
        <h1 className="font-display text-3xl text-cream">السلة فاضية</h1>
        <p className="max-w-sm text-sm leading-relaxed text-taupe">ضيف منتج واحد على الأقل عشان تكمل الطلب.</p>
        <Link to="/shop" className="btn-gold">
          تسوّق المجموعة
        </Link>
      </div>
    )
  }

  /* ----------------------------- تم استلام الطلب ----------------------------- */
  if (stage === 'done' && placed) {
    return (
      <div className="container-x py-16 sm:py-20">
        <div className="panel mx-auto max-w-2xl px-6 py-10 sm:px-10">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold/40 text-gold">
            <IconCheck className="h-5 w-5" />
          </span>

          <h1 className="mt-6 font-display text-3xl text-cream">وصلنا طلبك</h1>
          <p className="mt-3 text-sm leading-relaxed text-taupe">
            الطلب اتسجل في المتجر، وده رقمه. احتفظ بيه لو حبيت تسأل عنه.
          </p>

          <div className="mt-5 flex items-center justify-between gap-3 border border-gold/30 bg-royal/30 px-4 py-3">
            <span dir="ltr" className="font-latin text-lg tracking-[0.18em] text-gold">
              {placed.orderNumber}
            </span>
            <button
              type="button"
              onClick={async () => {
                const ok = await copyText(placed.orderNumber)
                if (ok) {
                  setCopied('order')
                  window.setTimeout(() => setCopied(null), 2000)
                }
              }}
              className="flex items-center gap-1.5 border border-gold/30 px-2.5 py-1 text-[11px] text-taupe transition hover:border-gold hover:text-gold"
            >
              <IconCopy className="h-3 w-3" />
              {copied === 'order' ? 'تم' : 'انسخ'}
            </button>
          </div>

          <ul className="mt-6 divide-y divide-gold/10 border-t border-gold/10">
            {placed.items.map((item) => (
              <li key={item.name + item.size} className="flex items-start justify-between gap-3 py-3 text-[13px]">
                <span className="min-w-0 flex-1 text-cream/90">
                  {item.name}
                  <span className="text-taupe"> · {item.size} · {item.qty}</span>
                </span>
                <span className="shrink-0 text-gold">{item.line}</span>
              </li>
            ))}
            {placed.customItems.map((item) => (
              <li key={item.id} className="flex items-start justify-between gap-3 py-3 text-[13px]">
                <span className="min-w-0 flex-1 text-cream/90">
                  {item.text}
                  <span className="text-taupe"> · {item.qty}</span>
                </span>
                <span className="shrink-0 text-gold/80">السعر بالتنسيق</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between border-t border-gold/15 pt-4">
            <span className="text-sm text-taupe">الإجمالي</span>
            <span className="font-display text-xl text-cream">{price(placed.subtotal)}</span>
          </div>

          <div className="mt-6 space-y-2 border border-gold/20 bg-royal/20 px-4 py-3 text-[12px] leading-relaxed text-cream/85">
            <p>
              إحنا بنراجع التحويل ونتواصل معاك على الرقم اللي كتبته للتوصيل.
              {placed.hasProof ? ' صورة التحويل وصلت مع الطلب.' : ' لو لسه ما حوّلتش، حوّل على ' + (placed.payment || 'الطريقة اللي اخترتها') + ' وابعت الصورة في المحادثة.'}
            </p>
            {placed.customItems.length > 0 && (
              <p className="text-taupe">
                الطلبات الخاصة سعرها بالتنسيق، فمش داخلة في الإجمالي فوق. بنحددها معاك قبل التنفيذ.
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={async () => {
                const ok = await copyText(placed.text)
                if (ok) {
                  setCopied('text')
                  window.setTimeout(() => setCopied(null), 2500)
                }
              }}
              className="btn-outline"
            >
              <IconCopy className="h-4 w-4" />
              {copied === 'text' ? 'تم النسخ' : 'انسخ تفاصيل الطلب'}
            </button>
            <button type="button" onClick={startNewOrder} className="btn-outline">
              ابدأ طلب جديد
            </button>
            <Link to="/shop" className="btn-gold">
              كمّل تسوّق
            </Link>
          </div>
        </div>
      </div>
    )
  }

  /* ------------------------------ الطلب ما اتبعتش ------------------------------ */
  if (stage === 'failed' && failure) {
    return (
      <div className="container-x py-16 sm:py-20">
        <div className="panel mx-auto max-w-2xl px-6 py-10 sm:px-10">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#d98b7a]/50 text-[#d98b7a]">
            <IconClose className="h-5 w-5" />
          </span>
          <h1 className="mt-6 font-display text-3xl text-cream">الطلب ما وصلش</h1>
          <p className="mt-3 text-sm leading-relaxed text-taupe">
            حصلت مشكلة قبل ما الطلب يوصل للمتجر: {failure.message} بياناتك لسه موجودة، فتقدر تحاول تاني.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" onClick={() => submit()} className="btn-gold">
              حاول تاني
            </button>
            <button
              type="button"
              onClick={async () => {
                const ok = await copyText(failure.text)
                if (ok) {
                  setCopied('text')
                  window.setTimeout(() => setCopied(null), 2500)
                }
              }}
              className="btn-outline"
            >
              <IconCopy className="h-4 w-4" />
              {copied === 'text' ? 'تم النسخ' : 'انسخ تفاصيل الطلب'}
            </button>
            {site.orders.email.trim() && (
              <a
                href={`mailto:${site.orders.email}?subject=${encodeURIComponent('طلب من الموقع')}&body=${encodeURIComponent(failure.text)}`}
                className="btn-outline"
              >
                ابعتها على إيميل المتجر
              </a>
            )}
          </div>

          <div className="mt-6 border border-gold/20 bg-ink/60 p-4">
            <p className="whitespace-pre-wrap font-body text-[13px] leading-[1.9] text-cream/90">{failure.text}</p>
          </div>
        </div>
      </div>
    )
  }

  /* -------------------------------- الفورم -------------------------------- */
  const sending = stage === 'sending'

  return (
    <div className="container-x py-12 sm:py-16">
      <header>
        <p className="eyebrow">إتمام الطلب</p>
        <h1 className="mt-3 font-display text-4xl text-cream sm:text-5xl">آخر خطوة</h1>
        <p className="mt-4 max-w-xl text-sm leading-relaxed text-taupe">
          اكتب بياناتك، حوّل على المحفظة أو انستاباي، وارفع صورة التحويل. الطلب بيتسجل على الموقع،
          وبيظهرلك رقم طلبك على طول.
        </p>
      </header>

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
        <form onSubmit={submit} noValidate className="order-2 lg:order-1">
          <div className="grid gap-5">
            <div>
              <label htmlFor="field-name" className="mb-2 block text-xs text-taupe">
                الاسم
              </label>
              <input
                id="field-name"
                value={customer.name}
                onChange={update('name')}
                className="field"
                placeholder="اسمك بالكامل"
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name && <p className="mt-1.5 text-[11px] text-[#d98b7a]">{errors.name}</p>}
            </div>

            <div>
              <label htmlFor="field-phone" className="mb-2 block text-xs text-taupe">
                رقم الموبايل
              </label>
              <input
                id="field-phone"
                value={customer.phone}
                onChange={update('phone')}
                className="field"
                placeholder="01xxxxxxxxx"
                inputMode="tel"
                autoComplete="tel"
                dir="ltr"
                aria-invalid={Boolean(errors.phone)}
              />
              {errors.phone && <p className="mt-1.5 text-[11px] text-[#d98b7a]">{errors.phone}</p>}
            </div>

            <div>
              <label htmlFor="field-city" className="mb-2 block text-xs text-taupe">
                المحافظة
              </label>
              <select
                id="field-city"
                value={customer.city}
                onChange={update('city')}
                className="field"
                aria-invalid={Boolean(errors.city)}
              >
                <option value="" className="bg-ink">
                  اختار المحافظة
                </option>
                {site.governorates.map((governorate) => (
                  <option key={governorate} value={governorate} className="bg-ink">
                    {governorate}
                  </option>
                ))}
              </select>
              {errors.city && <p className="mt-1.5 text-[11px] text-[#d98b7a]">{errors.city}</p>}
            </div>

            <div>
              <label htmlFor="field-address" className="mb-2 block text-xs text-taupe">
                العنوان
              </label>
              <textarea
                id="field-address"
                value={customer.address}
                onChange={update('address')}
                rows={3}
                className="field resize-none"
                placeholder="الشارع، رقم العمارة، الدور، علامة مميزة"
                aria-invalid={Boolean(errors.address)}
              />
              {errors.address && <p className="mt-1.5 text-[11px] text-[#d98b7a]">{errors.address}</p>}
            </div>

            <div>
              <label htmlFor="field-notes" className="mb-2 block text-xs text-taupe">
                ملاحظات <span className="text-taupe/50">(اختياري)</span>
              </label>
              <textarea
                id="field-notes"
                value={customer.notes}
                onChange={update('notes')}
                rows={2}
                className="field resize-none"
                placeholder="وقت مناسب للتوصيل، تغليف هدية…"
              />
            </div>
          </div>

          {methods.length > 0 && (
            <section className="mt-8 border border-gold/20 bg-royal/20 p-4 sm:p-5" aria-labelledby="payments-title">
              <h2 id="payments-title" className="font-display text-lg text-cream">
                طرق الدفع
              </h2>
              <p className="mt-1 text-[11px] leading-relaxed text-taupe">
                حوّل على أي رقم من دول، وبعدها اختار الطريقة اللي حوّلت عليها وارفع صورة التحويل.
              </p>
              <ul className="mt-4 divide-y divide-gold/10">
                {methods.map((method) => (
                  <li key={method.id} className="flex items-center justify-between gap-3 py-3">
                    <div>
                      <p className="text-sm text-cream">{method.label}</p>
                      {method.hint && <p className="mt-0.5 text-[10px] text-taupe/70">{method.hint}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <span dir="ltr" className="font-body text-[13px] tracking-wide text-gold">
                        {method.value}
                      </span>
                      <button
                        type="button"
                        onClick={() => copyMethodValue(method.id, method.value)}
                        className="border border-gold/30 px-2 py-1 text-[10px] text-taupe transition hover:border-gold hover:text-gold"
                      >
                        {copiedMethod === method.id ? 'تم' : 'نسخ'}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {methods.length > 0 && (
          <div className="mt-6">
            <label htmlFor="field-method" className="mb-2 block text-xs text-taupe">
              حوّلت على
            </label>
            <select id="field-method" value={methodId} onChange={(event) => setMethodId(event.target.value)} className="field">
              {methods.map((method) => (
                <option key={method.id} value={method.id} className="bg-ink">
                  {method.label}
                </option>
              ))}
            </select>
          </div>
          )}

          <div className="mt-5">
            <p className="mb-2 text-xs text-taupe">
              صورة إثبات التحويل <span className="text-taupe/50">(اختياري، بس بتسرّع التأكيد)</span>
            </p>
            <input
              ref={fileInput}
              id="proof-upload"
              type="file"
              accept="image/*"
              onChange={onProofChange}
              className="sr-only"
            />
            {proof ? (
              <div className="flex items-center gap-3 border border-gold/25 bg-royal/25 p-3">
                <img src={proof.url} alt="معاينة صورة إثبات التحويل" className="h-20 w-20 object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12px] text-cream/90">{proof.file.name}</p>
                  <p className="mt-1 text-[11px] text-taupe">هتتبعت مع الطلب وتتسجل معاه في المتجر.</p>
                  <div className="mt-2 flex gap-3">
                    <label
                      htmlFor="proof-upload"
                      className="cursor-pointer text-[11px] text-gold transition hover:text-cream"
                    >
                      تغيير الصورة
                    </label>
                    <button type="button" onClick={removeProof} className="text-[11px] text-taupe transition hover:text-gold">
                      شيلها
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <label
                htmlFor="proof-upload"
                className="flex cursor-pointer items-center justify-between gap-3 border border-dashed border-gold/30 bg-royal/15 px-4 py-4 text-[12px] text-taupe transition hover:border-gold/60 hover:text-gold"
              >
                <span>ارفع سكرين شوت التحويل من معرض الصور</span>
                <span className="border border-gold/30 px-3 py-1 text-[11px] text-gold">اختار صورة</span>
              </label>
            )}
            {proofError && <p className="mt-2 text-[11px] text-[#d98b7a]">{proofError}</p>}
          </div>

          {!orderingConfigured() && (
            <p className="mt-6 border border-gold/25 bg-royal/30 px-4 py-3 text-[11px] leading-relaxed text-taupe">
              استقبال الطلبات على الموقع لسه مش متظبط. الطلب مش هيتبعت لحد، وهيظهرلك نص الطلب تنسخه.
            </p>
          )}

          <button type="submit" disabled={sending} className="btn-gold mt-6 w-full disabled:opacity-60">
            {sending ? 'بنبعت الطلب…' : `أرسل الطلب · ${price(subtotal)}`}
          </button>

          <p className="mt-4 text-center text-[11px] leading-relaxed text-taupe/60">
            مفيش دفع أونلاين على الموقع. بتحوّل على المحفظة أو انستاباي، وترفع صورة التحويل مع الطلب.
          </p>
        </form>

        <aside className="order-1 lg:order-2">
          <div className="panel p-5 sm:p-6">
            <h2 className="font-display text-lg text-cream">ملخص الطلب</h2>
            <ul className="mt-5 divide-y divide-gold/10">
              {items.map(({ product, qty }) => (
                <li key={product.id} className="flex gap-3 py-4">
                  <div className="h-16 w-14 shrink-0 overflow-hidden border border-gold/15">
                    <img
                      src={product.image}
                      alt={product.alt}
                      width={56}
                      height={64}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-sm text-cream">{product.name}</p>
                    <p className="mt-0.5 text-[11px] text-taupe">
                      {qty} × {price(product.price)}
                    </p>
                  </div>
                  <span className="text-sm text-gold">{price(product.price * qty)}</span>
                </li>
              ))}
            </ul>

            {customItems.length > 0 && (
              <ul className="mt-3 space-y-2 border-t border-gold/10 pt-3">
                {customItems.map((item) => (
                  <li key={item.id} className="flex items-start justify-between gap-3 text-[12px]">
                    <span className="min-w-0 flex-1 text-cream/85">
                      {item.text}
                      <span className="text-taupe/70"> · {item.qty}</span>
                    </span>
                    <span className="shrink-0 text-gold/80">السعر بالتنسيق</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-4 flex items-center justify-between border-t border-gold/15 pt-4">
              <span className="text-sm text-taupe">الإجمالي</span>
              <span className="font-display text-xl text-cream">{price(subtotal)}</span>
            </div>

            <p className="mt-3 text-[11px] leading-relaxed text-taupe/70">
              مصاريف التوصيل بتتأكد معاك بعد الطلب.
              {customItems.length > 0 && ' الطلبات الخاصة مش داخلة في الإجمالي، سعرها بنحدده معاك.'}
            </p>

            <Link to="/shop" className="mt-5 inline-block text-[11px] text-gold transition hover:text-cream">
              + ضيف منتج تاني
            </Link>
          </div>

          {proof && (
            <div className="mt-4 border border-gold/15 p-4">
              <p className="text-[11px] text-taupe">إثبات التحويل</p>
              <div className="mt-2 flex items-center gap-3">
                <img src={proof.url} alt="" className="h-14 w-14 object-cover" />
                <button
                  type="button"
                  onClick={removeProof}
                  className="flex items-center gap-1 text-[11px] text-taupe transition hover:text-gold"
                >
                  <IconClose className="h-3 w-3" /> شيل الصورة
                </button>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
