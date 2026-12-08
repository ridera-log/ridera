import { createContext, useContext, useState, useEffect, ReactNode, FC } from 'react'
import { products, Product } from '../data/products'

const STORAGE_KEY = 'ridera-cart'
const MAX_QUANTITY = 999

// Only ids and quantities are stored, so a price change applies to saved carts too.
type Quantities = Record<string, number>

export interface CartLine {
  product: Product
  quantity: number
}

interface CartContextType {
  lines: CartLine[]
  count: number
  total: number
  addItem: (id: string) => void
  setQuantity: (id: string, quantity: number) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextType | undefined>(undefined)

function readStoredCart(): Quantities {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
    if (!parsed || typeof parsed !== 'object') return {}

    return Object.fromEntries(
      Object.entries(parsed).filter(
        ([id, quantity]) =>
          products.some((product) => product.id === id) &&
          Number.isInteger(quantity) &&
          quantity > 0 &&
          quantity <= MAX_QUANTITY,
      ),
    ) as Quantities
  } catch {
    return {}
  }
}

export const CartProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const [quantities, setQuantities] = useState<Quantities>(readStoredCart)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(quantities))
    } catch {
      // Storage can be unavailable (e.g. private mode); the cart still works for this visit.
    }
  }, [quantities])

  // Keep the cart in step across open tabs.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) setQuantities(readStoredCart())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const addItem = (id: string) =>
    setQuantities((prev) => ({ ...prev, [id]: Math.min((prev[id] ?? 0) + 1, MAX_QUANTITY) }))

  const setQuantity = (id: string, quantity: number) =>
    setQuantities((prev) => {
      const next = { ...prev }
      if (quantity <= 0) delete next[id]
      else next[id] = Math.min(Math.floor(quantity), MAX_QUANTITY)
      return next
    })

  const clearCart = () => setQuantities({})

  const lines = products
    .filter((product) => quantities[product.id])
    .map((product) => ({ product, quantity: quantities[product.id] }))
  const count = lines.reduce((sum, line) => sum + line.quantity, 0)
  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0)

  return (
    <CartContext.Provider value={{ lines, count, total, addItem, setQuantity, clearCart }}>
      {children}
    </CartContext.Provider>
  )
}

export function useCart(): CartContextType {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart must be used within CartProvider')
  }
  return context
}
