import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { isAvailable } from '../data/products'
import { useCatalog } from './catalog'
import type { CartItem, CustomLine } from './order'

const STORAGE_KEY = 'rayhan-royal-cart-v1'

type StoredLine = { id: string; qty: number; custom?: string }

type CartContextValue = {
  items: CartItem[]
  customItems: CustomLine[]
  count: number
  subtotal: number
  add: (id: string, qty?: number) => void
  addCustom: (text: string, qty?: number) => void
  remove: (id: string) => void
  setQty: (id: string, qty: number) => void
  clear: () => void
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

function readStorage(): StoredLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((line): line is StoredLine => {
        if (!line || typeof line !== 'object') return false
        const { id, qty, custom } = line as StoredLine
        if (typeof id !== 'string' || typeof qty !== 'number' || qty <= 0) return false
        return custom === undefined || (typeof custom === 'string' && custom.trim() !== '')
      })
      .map((line) => ({ id: line.id, qty: Math.min(99, Math.floor(line.qty)), custom: line.custom }))
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { products } = useCatalog()
  const [lines, setLines] = useState<StoredLine[]>(() =>
    typeof window === 'undefined' ? [] : readStorage(),
  )
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines))
    } catch {
      /* التخزين مقفول في المتصفح، السلة بتفضل شغالة في الجلسة الحالية بس */
    }
  }, [lines])

  useEffect(() => {
    if (!isOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [isOpen])

  const add = useCallback(
    (id: string, qty = 1) => {
      const product = products.find((item) => item.id === id)
      if (!product || !isAvailable(product)) return
      setLines((current) => {
        const found = current.find((line) => line.id === id && !line.custom)
        if (found) {
          return current.map((line) =>
            line.id === id && !line.custom ? { ...line, qty: Math.min(99, line.qty + qty) } : line,
          )
        }
        return [...current, { id, qty: Math.min(99, qty) }]
      })
      setIsOpen(true)
    },
    [products],
  )

  const addCustom = useCallback((text: string, qty = 1) => {
    const clean = text.trim()
    if (!clean) return
    setLines((current) => [
      ...current,
      { id: `custom-${Date.now().toString(36)}-${current.length}`, qty: Math.min(99, Math.max(1, qty)), custom: clean },
    ])
    setIsOpen(true)
  }, [])

  const remove = useCallback((id: string) => {
    setLines((current) => current.filter((line) => line.id !== id))
  }, [])

  const setQty = useCallback((id: string, qty: number) => {
    if (qty <= 0) {
      setLines((current) => current.filter((line) => line.id !== id))
      return
    }
    setLines((current) =>
      current.map((line) => (line.id === id ? { ...line, qty: Math.min(99, qty) } : line)),
    )
  }, [])

  const clear = useCallback(() => setLines([]), [])
  const openCart = useCallback(() => setIsOpen(true), [])
  const closeCart = useCallback(() => setIsOpen(false), [])

  const value = useMemo<CartContextValue>(() => {
    const items: CartItem[] = []
    const customItems: CustomLine[] = []

    lines.forEach((line) => {
      if (line.custom) {
        customItems.push({ id: line.id, text: line.custom, qty: line.qty })
        return
      }
      const product = products.find((item) => item.id === line.id)
      if (product) items.push({ product, qty: line.qty })
    })

    return {
      items,
      customItems,
      count: items.reduce((sum, item) => sum + item.qty, 0) + customItems.reduce((sum, item) => sum + item.qty, 0),
      subtotal: items.reduce((sum, item) => sum + item.product.price * item.qty, 0),
      add,
      addCustom,
      remove,
      setQty,
      clear,
      isOpen,
      openCart,
      closeCart,
    }
  }, [lines, products, add, addCustom, remove, setQty, clear, isOpen, openCart, closeCart])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used inside CartProvider')
  return context
}
