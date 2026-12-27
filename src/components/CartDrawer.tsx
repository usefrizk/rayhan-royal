import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../lib/cart'
import { price } from '../lib/money'
import { IconBag, IconClose } from './icons'
import QtyStepper from './QtyStepper'

export default function CartDrawer() {
  const { isOpen, closeCart, items, customItems, count, subtotal, setQty, remove, addCustom } = useCart()
  const [draft, setDraft] = useState('')
  const [draftQty, setDraftQty] = useState(1)
  const [showRequest, setShowRequest] = useState(false)

  if (!isOpen) return null

  const empty = items.length === 0 && customItems.length === 0

  const submitRequest = (event: FormEvent) => {
    event.preventDefault()
    if (!draft.trim()) return
    addCustom(draft, draftQty)
    setDraft('')
    setDraftQty(1)
  }

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="سلة المشتريات">
      <button
        type="button"
        className="absolute inset-0 bg-ink/75 backdrop-blur-sm"
        onClick={closeCart}
        aria-label="إغلاق السلة"
      />
      <aside className="absolute inset-y-0 left-0 flex w-full max-w-[430px] flex-col border-l border-gold/20 bg-ink shadow-2xl">
        <div className="flex items-center justify-between border-b border-gold/15 px-5 py-4">
          <h2 className="font-display text-lg text-cream">
            السلة {count > 0 && <span className="text-sm text-gold">({count})</span>}
          </h2>
          <button
            type="button"
            onClick={closeCart}
            className="flex h-9 w-9 items-center justify-center text-taupe transition hover:text-gold"
            aria-label="إغلاق السلة"
          >
            <IconClose className="h-5 w-5" />
          </button>
        </div>

        {empty ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-gold/25 text-gold">
              <IconBag className="h-7 w-7" />
            </span>
            <div>
              <p className="font-display text-xl text-cream">السلة فاضية</p>
              <p className="mt-2 text-sm text-taupe">ابدأ من المجموعة، أو اكتب اللي بتدور عليه.</p>
            </div>
            <Link to="/shop" onClick={closeCart} className="btn-gold">
              تسوّق المجموعة
            </Link>
          </div>
        ) : (
          <ul className="flex-1 divide-y divide-gold/10 overflow-y-auto px-5">
            {items.map(({ product, qty }) => (
              <li key={product.id} className="flex gap-4 py-5">
                <Link
                  to={`/product/${product.id}`}
                  onClick={closeCart}
                  className="h-24 w-20 shrink-0 overflow-hidden border border-gold/15"
                >
                  <img src={product.image} alt={product.alt} width={80} height={96} className="h-full w-full object-cover" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/product/${product.id}`}
                      onClick={closeCart}
                      className="font-display text-base text-cream transition hover:text-gold"
                    >
                      {product.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => remove(product.id)}
                      className="text-taupe transition hover:text-gold"
                      aria-label={`حذف ${product.name} من السلة`}
                    >
                      <IconClose className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] text-taupe">{product.size}</p>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <QtyStepper
                      compact
                      value={qty}
                      onChange={(next) => setQty(product.id, next)}
                      label={`كمية ${product.name}`}
                    />
                    <span className="text-sm text-gold">{price(product.price * qty)}</span>
                  </div>
                </div>
              </li>
            ))}

            {customItems.map((item) => (
              <li key={item.id} className="flex gap-4 py-5">
                <div className="flex h-24 w-20 shrink-0 items-center justify-center border border-dashed border-gold/30 bg-royal/20 text-center text-[10px] leading-tight text-gold/80">
                  طلب
                  <br />
                  خاص
                </div>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm leading-relaxed text-cream">{item.text}</p>
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      className="text-taupe transition hover:text-gold"
                      aria-label="حذف الطلب الخاص"
                    >
                      <IconClose className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-1 text-[11px] text-gold/80">السعر بالتنسيق</p>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <QtyStepper
                      compact
                      value={item.qty}
                      onChange={(next) => setQty(item.id, next)}
                      label="كمية الطلب الخاص"
                    />
                    <span className="text-[11px] text-taupe/70">مش داخل في الإجمالي</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

        <div className="border-t border-gold/15 px-5 py-4">
          {showRequest ? (
            <form onSubmit={submitRequest} className="mb-4">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[12px] text-cream">اكتب اللي بتدور عليه</p>
                <button
                  type="button"
                  onClick={() => setShowRequest(false)}
                  className="text-taupe transition hover:text-gold"
                  aria-label="إغلاق طلب خاص"
                >
                  <IconClose className="h-4 w-4" />
                </button>
              </div>
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="مثال: مسواك مغلّف، أو عطر ياسمين 50 مل"
                aria-label="الطلب الخاص"
                className="field mt-2 text-sm"
              />
              <div className="mt-2 flex items-center gap-2">
                <QtyStepper compact value={draftQty} onChange={(next) => setDraftQty(Math.max(1, next))} label="كمية الطلب الخاص" />
                <button type="submit" disabled={!draft.trim()} className="btn-gold h-10 flex-1 px-4 text-[12px]">
                  ضيف الطلب
                </button>
              </div>
              <p className="mt-2 text-[10px] leading-relaxed text-taupe/70">
                السعر بنحدده بعد ما نشوف الطلب، فمش بيتحسب في الإجمالي.
              </p>
            </form>
          ) : (
            <button
              type="button"
              onClick={() => setShowRequest(true)}
              className="mb-4 flex w-full items-center justify-between gap-2 border border-dashed border-gold/30 px-3 py-2.5 text-[12px] text-gold transition hover:border-gold/70 hover:bg-gold/5"
            >
              <span>عايز حاجة مش موجودة؟ اكتبها هنا</span>
              <span className="text-lg leading-none">+</span>
            </button>
          )}

          <div className="flex items-center justify-between text-sm">
            <span className="text-taupe">الإجمالي</span>
            <span className="font-display text-xl text-cream">{price(subtotal)}</span>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-taupe/80">
            مصاريف التوصيل بتتأكد معاك بعد الطلب.
            {customItems.length > 0 && ' الطلبات الخاصة مش داخلة في الإجمالي.'}
          </p>
          <Link
            to="/checkout"
            onClick={closeCart}
            className={`btn-gold mt-4 w-full ${empty ? 'pointer-events-none opacity-40' : ''}`}
          >
            إتمام الطلب
          </Link>
          <button
            type="button"
            onClick={closeCart}
            className="mt-3 w-full text-center text-xs text-taupe transition hover:text-gold"
          >
            متابعة التسوق
          </button>
        </div>
      </aside>
    </div>
  )
}
