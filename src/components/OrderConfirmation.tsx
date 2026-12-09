import { FC, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useCart } from '../hooks/useCart'
import { formatNaira } from '../data/products'

export const PENDING_ORDER_KEY = 'ridera-pending-order'

type Result =
  | { state: 'checking' }
  | { state: 'paid'; amount: number; test: boolean }
  | { state: 'unpaid' }
  | { state: 'error' }

const buttonClass = 'inline-flex rounded-full bg-primary-950 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-900'

const OrderConfirmation: FC = () => {
  const [params] = useSearchParams()
  const reference = params.get('reference') ?? ''
  const { clearCart } = useCart()
  const [result, setResult] = useState<Result>({ state: 'checking' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false

    async function check() {
      setResult({ state: 'checking' })
      try {
        const response = await fetch(`/api/checkout?reference=${encodeURIComponent(reference)}`)
        const data = await response.json()
        if (!response.ok) throw new Error(data.error)
        if (cancelled) return

        if (!data.paid) {
          setResult({ state: 'unpaid' })
          return
        }
        setResult({ state: 'paid', amount: data.amount, test: data.test })

        // Empty the cart once, for the order started in this browser. Revisiting an old
        // confirmation link must not wipe a newer cart.
        if (localStorage.getItem(PENDING_ORDER_KEY) === reference) {
          clearCart()
          localStorage.removeItem(PENDING_ORDER_KEY)
        }
      } catch {
        if (!cancelled) setResult({ state: 'error' })
      }
    }

    check()
    return () => {
      cancelled = true
    }
    // clearCart is left out on purpose: it changes on every render and would restart the check.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reference, attempt])

  return (
    <section className="bg-gray-50 py-20 dark:bg-gray-950 lg:py-28">
      <div className="mx-auto max-w-xl px-4 text-center" aria-live="polite">
        {result.state === 'checking' && (
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Confirming your payment…</h1>
        )}

        {result.state === 'paid' && (
          <>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Payment received</h1>
            <p className="mt-3 text-gray-600 dark:text-gray-400">
              Thank you. We received {formatNaira(result.amount)} and will contact you about delivery.
            </p>
            <p className="mt-3 break-all text-sm text-gray-500 dark:text-gray-400">Reference: {reference}</p>
            {result.test && (
              <p className="mt-4 rounded-xl bg-accent-500/10 p-3 text-sm font-semibold text-accent-700 dark:text-accent-400">
                Test payment: no money was taken.
              </p>
            )}
            <Link to="/store" className={`mt-8 ${buttonClass}`}>Back to Ridera Store</Link>
          </>
        )}

        {(result.state === 'unpaid' || result.state === 'error') && (
          <>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {result.state === 'unpaid' ? 'Payment not completed' : 'We could not confirm your payment'}
            </h1>
            <p className="mt-3 text-gray-600 dark:text-gray-400">
              Your cart is still saved. If you were debited, do not pay again. Call 08136153906
              {reference && ` and quote reference ${reference}`}.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={() => setAttempt((n) => n + 1)} className={buttonClass}>Check again</button>
              <Link to="/cart" className="inline-flex rounded-full border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 dark:border-gray-700 dark:text-gray-200">
                Back to cart
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export default OrderConfirmation
