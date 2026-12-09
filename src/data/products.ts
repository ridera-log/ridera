export type CategoryId = 'moving-packaging' | 'furniture-home' | 'electronics-appliances' | 'home-lifestyle' | 'business-office' | 'declutter-items'

export interface Category {
  id: CategoryId
  name: string
}

export interface Product {
  id: string
  category: CategoryId
  name: string
  description: string
  /** Price in naira. Paystack expects kobo, so multiply by 100 at checkout. */
  price: number
  unit: string
  image: string
}

export const categories: Category[] = [
  { id: 'moving-packaging', name: 'Moving & Packaging Materials' },
  { id: 'furniture-home', name: 'Furniture & Home' },
  { id: 'electronics-appliances', name: 'Electronics & Appliances' },
  { id: 'home-lifestyle', name: 'Home & Lifestyle' },
  { id: 'business-office', name: 'Business & Office' },
  { id: 'declutter-items', name: 'Declutter Items' },
]

const image = (id: string) => `/store-images/${id}.jpg`

const item = (id: string, name: string, description: string, price: number, unit: string): Product => ({
  id,
  category: 'moving-packaging',
  name,
  description,
  price,
  unit,
  image: image(id),
})

// Prices are placeholders - confirm them before launch.
// A category shows "Coming soon" until it has at least one product here.
export const products: Product[] = [
  item('medium-carton-box', 'Medium Carton Box', 'Sturdy box for books, kitchenware and everyday items.', 3500, 'Per box'),
  item('shrink-wrap', 'Shrink Wrap', 'Holds drawers and doors shut and keeps dust off furniture.', 8500, 'Per roll'),
  item('bubble-wrap', 'Bubble Wrap', 'Cushions glassware, electronics and other fragile items.', 40000, 'Per roll'),
  item('foam-sheet', 'Foam Sheet', 'Soft layer that protects surfaces from scratches.', 8000, 'Per roll'),
  item('brown-packaging-tape', 'Brown Packaging Tape', 'Strong adhesive for sealing cartons.', 7000, 'Per roll'),
  item('transparent-packaging-tape', 'Transparent Packaging Tape', 'Clear tape that keeps box labels visible.', 7000, 'Per roll'),
  item('fragile-tape', 'Fragile Tape Roll', 'Printed warning tape so handlers take extra care.', 7000, 'Per roll'),
  item('packing-paper', 'Packing Paper', 'Wraps plates and fills empty space inside boxes.', 5000, 'Per pack'),
  item('home-moving-starter-kit', 'Home Moving Starter Kit', 'A convenient bundle of essential packing supplies for your home.', 80000, 'Per kit'),
  item('office-relocation-kit', 'Office Relocation Kit', 'Packing supplies bundled for moving desks, files and equipment.', 100000, 'Per kit'),
]

// Flat delivery fee in naira. Placeholder - confirm before launch.
export const DELIVERY_FEE = 3500

export const formatNaira = (amount: number) => `₦${amount.toLocaleString('en-NG')}`
