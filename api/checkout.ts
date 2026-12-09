// Paystack checkout. Runs on the server (Vercel Function), so the secret key never reaches the browser.
//   POST /api/checkout                  -> starts a payment and returns the Paystack checkout URL
//   GET  /api/checkout?reference=...    -> asks Paystack whether that payment succeeded
// Needs the PAYSTACK_SECRET_KEY environment variable.
import { products, DELIVERY_FEE } from '../src/data/products.js'

declare const process: { env: Record<string, string | undefined> }

const PAYSTACK_URL = 'https://api.paystack.co'
const SOURCE = 'ridera-store'
const UNAVAILABLE = 'Online payment is not available right now. Call 08136153906 to place your order.'

const reply = (status: number, body: object) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

const text = (value: unknown, max: number) => (typeof value === 'string' ? value.trim().slice(0, max) : '')

async function paystack(path: string, key: string, body?: object) {
  const response = await fetch(`${PAYSTACK_URL}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
  })
  const result = await response.json()
  if (!response.ok || !result.status) {
    console.error('Paystack error', response.status, result.message)
    throw new Error('Paystack request failed')
  }
  return result.data
}

async function startPayment(request: Request, key: string) {
  let input: any
  try {
    input = await request.json()
  } catch {
    return reply(400, { error: 'Invalid request.' })
  }

  const customer = {
    fullName: text(input?.customer?.fullName, 100),
    email: text(input?.customer?.email, 150),
    phone: text(input?.customer?.phone, 30),
    address: text(input?.customer?.address, 300),
  }
  if (!customer.fullName || !customer.phone || !customer.address || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
    return reply(400, { error: 'Please fill in your name, a valid email, phone number and delivery address.' })
  }

  // Prices come from our own product list. Anything price-related sent by the browser is ignored.
  const items = Array.isArray(input?.items) ? input.items : []
  if (items.length === 0 || items.length > products.length) {
    return reply(400, { error: 'Your cart is empty or invalid.' })
  }
  const seen = new Set<string>()
  const lines: string[] = []
  let subtotal = 0
  for (const item of items) {
    const product = products.find((entry) => entry.id === item?.id)
    const quantity = item?.quantity
    if (!product || seen.has(product.id) || !Number.isInteger(quantity) || quantity < 1 || quantity > 999) {
      return reply(400, { error: 'Your cart has an item we could not read. Please clear it and try again.' })
    }
    seen.add(product.id)
    subtotal += product.price * quantity
    lines.push(`${quantity} x ${product.name}`)
  }

  const amount = (subtotal + DELIVERY_FEE) * 100 // kobo
  const origin = new URL(request.url).origin
  const field = (display_name: string, variable_name: string, value: string) => ({ display_name, variable_name, value })

  const data = await paystack('/transaction/initialize', key, {
    email: customer.email,
    amount,
    currency: 'NGN',
    callback_url: `${origin}/order-confirmation`,
    // custom_fields show on the transaction in the Paystack dashboard.
    metadata: JSON.stringify({
      source: SOURCE,
      expected_amount: amount,
      cancel_action: `${origin}/cart`,
      custom_fields: [
        field('Name', 'name', customer.fullName),
        field('Phone', 'phone', customer.phone),
        field('Delivery address', 'address', customer.address),
        field('Items', 'items', lines.join(', ')),
        field('Delivery fee (NGN)', 'delivery_fee', String(DELIVERY_FEE)),
      ],
    }),
  })

  return reply(200, { url: data.authorization_url, reference: data.reference })
}

async function checkPayment(request: Request, key: string) {
  const reference = new URL(request.url).searchParams.get('reference') ?? ''
  if (!/^[A-Za-z0-9.=_-]{6,100}$/.test(reference)) {
    return reply(400, { error: 'Missing or invalid payment reference.' })
  }

  const data = await paystack(`/transaction/verify/${encodeURIComponent(reference)}`, key)
  const metadata = typeof data.metadata === 'string' ? JSON.parse(data.metadata || '{}') : data.metadata ?? {}
  const charged = Number(data.requested_amount ?? data.amount)

  const paid =
    data.status === 'success' &&
    data.currency === 'NGN' &&
    metadata.source === SOURCE &&
    charged >= Number(metadata.expected_amount)

  // Customer details are deliberately not returned.
  return reply(200, { paid, status: data.status, amount: charged / 100, test: data.domain === 'test' })
}

export default {
  async fetch(request: Request) {
    const key = process.env.PAYSTACK_SECRET_KEY
    if (!key) return reply(503, { error: UNAVAILABLE })

    try {
      if (request.method === 'POST') return await startPayment(request, key)
      if (request.method === 'GET') return await checkPayment(request, key)
      return reply(405, { error: 'Method not allowed.' })
    } catch (error) {
      console.error(error)
      return reply(502, { error: UNAVAILABLE })
    }
  },
}
