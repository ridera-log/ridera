import { FC, FormEvent, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../hooks/useCart'
import { formatNaira, DELIVERY_FEE } from '../data/products'
import CartIcon from './CartIcon'
import { PENDING_ORDER_KEY } from './OrderConfirmation'

const inputClass =
  'w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 transition-all focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white'

const quantityButton =
  'flex h-9 w-9 items-center justify-center rounded-full border border-gray-300 text-lg font-semibold text-gray-700 hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800'

const fields = [
  { name: 'fullName', label: 'Full name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'tel' },
  { name: 'address', label: 'Delivery address', type: 'text', autoComplete: 'street-address' },
] as const

type Customer = Record<(typeof fields)[number]['name'], string>

const Cart: FC = () => {
  const { lines, count, total: subtotal, setQuantity, clearCart } = useCart()
  const total = subtotal + DELIVERY_FEE
  const [customer, setCustomer] = useState<Customer>({ fullName: '', email: '', phone: '', address: '' })
  const [notice, setNotice] = useState('')

  const [paying, setPaying] = useState(false)

  // Re-enable the button if the customer comes back from Paystack with the browser's Back button.
  useEffect(() => {
    const reset = () => setPaying(false)
    window.addEventListener('pageshow', reset)
    return () => window.removeEventListener('pageshow', reset)
  }, [])

  async function handleCheckout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('')
    setPaying(true)

    try {
      // Only ids and quantities are sent. The server works out the amount (see api/checkout.ts).
      const response = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer,
          items: lines.map(({ product, quantity }) => ({ id: product.id, quantity })),
        }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok || !data.url) throw new Error(data.error)

      try {
        localStorage.setItem(PENDING_ORDER_KEY, data.reference)
      } catch {
        // Without storage the cart simply isn't emptied automatically after payment.
      }
      window.location.assign(data.url)
    } catch (error) {
      setPaying(false)
      setNotice(
        (error instanceof Error && error.message) ||
          'We could not start your payment, so you have not been charged. Call 08136153906 to place your order.',
      )
    }
  }

  if (lines.length === 0) {
    return (
      <section className="bg-gray-50 py-20 dark:bg-gray-950 lg:py-28">
        <div className="mx-auto max-w-xl px-4 text-center">
          <CartIcon className="mx-auto h-14 w-14 text-gray-400" />
          <h1 className="mt-4 text-3xl font-bold text-gray-900 dark:text-white">Your shopping cart</h1>
          <p className="mt-3 text-gray-600 dark:text-gray-400">Your cart is empty. Add products to get started.</p>
          <Link to="/store" className="mt-8 inline-flex rounded-full bg-primary-950 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-900">
            Go to Ridera Store
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section className="bg-gray-50 py-12 dark:bg-gray-950 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl">Your shopping cart</h1>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <Link to="/store" className="text-sm font-medium text-primary-600 hover:text-primary-700 dark:text-primary-400">
            &larr; Continue shopping
          </Link>
          <button type="button" onClick={clearCart} className="text-sm font-medium text-red-600 hover:underline dark:text-red-400">
            Clear cart
          </button>
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_400px]">
          <ul className="space-y-4">
            {lines.map(({ product, quantity }) => (
              <li key={product.id} className="flex gap-4 rounded-2xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
                <img src={product.image} alt="" className="h-20 w-20 flex-shrink-0 rounded-xl bg-white object-contain sm:h-24 sm:w-24" />
                <div className="min-w-0 flex-1">
                  <h2 className="font-semibold text-gray-900 dark:text-white">{product.name}</h2>
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    {formatNaira(product.price)} · {product.unit}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button type="button" className={quantityButton} onClick={() => setQuantity(product.id, quantity - 1)} aria-label={`Decrease ${product.name} quantity`}>
                        −
                      </button>
                      <span className="w-8 text-center font-semibold text-gray-900 dark:text-white">{quantity}</span>
                      <button type="button" className={quantityButton} onClick={() => setQuantity(product.id, quantity + 1)} aria-label={`Increase ${product.name} quantity`}>
                        +
                      </button>
                    </div>
                    <p className="font-bold text-primary-900 dark:text-primary-400">{formatNaira(product.price * quantity)}</p>
                  </div>
                  <button type="button" onClick={() => setQuantity(product.id, 0)} className="mt-2 text-sm text-red-600 hover:underline dark:text-red-400">
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <form onSubmit={handleCheckout} className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Order summary</h2>
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>Items</span>
              <span>{count}</span>
            </div>
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>Subtotal</span>
              <span>{formatNaira(subtotal)}</span>
            </div>
            <div className="flex justify-between text-gray-600 dark:text-gray-400">
              <span>Delivery fee</span>
              <span>{formatNaira(DELIVERY_FEE)}</span>
            </div>
            <div className="flex justify-between border-t border-gray-200 pt-4 text-lg font-bold text-gray-900 dark:border-gray-800 dark:text-white">
              <span>Total</span>
              <span>{formatNaira(total)}</span>
            </div>

            {fields.map((field) => (
              <div key={field.name}>
                <label htmlFor={field.name} className="mb-1 block text-sm font-medium text-gray-900 dark:text-white">
                  {field.label}
                </label>
                <input
                  id={field.name}
                  name={field.name}
                  type={field.type}
                  autoComplete={field.autoComplete}
                  required
                  value={customer[field.name]}
                  onChange={(event) => setCustomer({ ...customer, [field.name]: event.target.value })}
                  className={inputClass}
                />
              </div>
            ))}

            <button type="submit" disabled={paying} className="w-full rounded-full bg-accent-500 px-6 py-4 font-semibold text-white shadow-lg transition-colors hover:bg-accent-600 disabled:cursor-wait disabled:opacity-60">
              {paying ? 'Opening Paystack…' : `Pay ${formatNaira(total)}`}
            </button>
            <p role="status" className="text-sm font-medium text-accent-700 dark:text-accent-400">{notice}</p>
          </form>
        </div>
      </div>
    </section>
  )
}

export default Cart
