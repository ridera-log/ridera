import { FC, useState } from 'react'
import { Link } from 'react-router-dom'
import { categories, products, formatNaira, CategoryId, Product } from '../data/products'
import { useCart } from '../hooks/useCart'
import CartIcon from './CartIcon'

const steps = [
  { title: 'Pick your supplies', text: 'Choose single items or a ready-made kit.' },
  { title: 'Add to cart', text: 'Set how many you need and see your subtotal.' },
  { title: 'Place your order', text: 'Enter your delivery details at checkout.' },
]

const ProductCard: FC<{ product: Product }> = ({ product }) => {
  const { lines, addItem } = useCart()
  const quantity = lines.find((line) => line.product.id === product.id)?.quantity ?? 0

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition-all duration-300 hover:border-primary-200 hover:shadow-xl hover:shadow-primary-500/10 dark:border-gray-800 dark:bg-gray-900 dark:hover:border-primary-800">
      <div className="relative">
        <img src={product.image} alt={product.name} loading="lazy" className="aspect-[4/3] w-full object-cover" />
        <span aria-live="polite">
          {quantity > 0 && (
            <span className="absolute right-2 top-2 rounded-full bg-green-700 px-2 py-0.5 text-xs font-semibold text-white">
              {quantity} in cart
            </span>
          )}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-3 sm:p-5">
        {/* Two lines are reserved on small screens so prices and buttons line up across a row. */}
        <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-5 text-gray-900 dark:text-white sm:min-h-[3.5rem] sm:text-lg sm:leading-7">
          {product.name}
        </h3>
        <p className="mt-1 hidden text-sm text-gray-600 dark:text-gray-400 sm:block">{product.description}</p>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-1.5 pt-2 sm:pt-3">
          <p className="text-lg font-bold text-primary-900 dark:text-primary-400 sm:text-2xl">{formatNaira(product.price)}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 sm:text-sm">{product.unit}</p>
        </div>
        <button
          type="button"
          onClick={() => addItem(product.id)}
          aria-label={`Add ${product.name} to cart`}
          className="mt-3 inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-primary-950 px-2 py-2 text-xs font-semibold text-white transition-colors hover:bg-primary-900 sm:py-2.5 sm:text-sm"
        >
          <span aria-hidden="true">+</span> Add to cart
        </button>
      </div>
    </article>
  )
}

const Store: FC = () => {
  const [activeCategory, setActiveCategory] = useState<CategoryId>('moving-packaging')
  const { count, total } = useCart()
  const category = categories.find((item) => item.id === activeCategory)!
  const visibleProducts = products.filter((product) => product.category === activeCategory)

  return (
    <section className="bg-gray-50 py-12 dark:bg-gray-950 lg:py-20">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white sm:text-4xl lg:text-5xl">
            Ridera <span className="text-gradient">Store</span>
          </h1>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">Everything you need to pack, move and settle in.</p>
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 sm:text-base">
            The Ridera Store is where you shop for your move. Start with cartons, wraps, tapes and ready-made moving
            kits. Furniture, appliances, lifestyle and office products are coming soon.
          </p>
        </div>

        <ol className="mt-8 grid grid-cols-3 gap-2 sm:gap-6">
          {steps.map((step, index) => (
            <li key={step.title} className="flex flex-col items-center gap-2 rounded-2xl border border-gray-200 bg-white p-3 text-center dark:border-gray-800 dark:bg-gray-900 sm:flex-row sm:items-start sm:gap-3 sm:p-5 sm:text-left">
              <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary-950 text-sm font-bold text-white">
                {index + 1}
              </span>
              <div>
                <h2 className="text-xs font-semibold text-gray-900 dark:text-white sm:text-base">{step.title}</h2>
                <p className="mt-1 hidden text-sm text-gray-600 dark:text-gray-400 sm:block">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-10 flex flex-wrap justify-center gap-3" role="group" aria-label="Product categories">
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={item.id === activeCategory}
              onClick={() => setActiveCategory(item.id)}
              className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                item.id === activeCategory
                  ? 'border-primary-950 bg-primary-950 text-white'
                  : 'border-gray-300 bg-white text-gray-700 hover:border-primary-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-300'
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>

        <h2 className="mt-12 text-2xl font-bold text-gray-900 dark:text-white">{category.name}</h2>

        {visibleProducts.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
            {visibleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center dark:border-gray-700 dark:bg-gray-900">
            <p className="text-2xl font-bold text-gray-900 dark:text-white">Coming soon</p>
            <p className="mt-2 text-gray-600 dark:text-gray-400">We're stocking this category. Check back shortly.</p>
          </div>
        )}

        {count > 0 && (
          <Link
            to="/cart"
            className="mt-8 flex items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition-colors hover:border-primary-500 dark:border-gray-800 dark:bg-gray-900"
          >
            <span className="flex items-center gap-3 font-semibold text-gray-900 dark:text-white">
              <CartIcon /> View cart ({count})
            </span>
            <span className="font-bold text-primary-900 dark:text-primary-400">{formatNaira(total)}</span>
          </Link>
        )}

        <div className="mt-10 rounded-2xl bg-primary-950 p-6 text-white sm:p-10">
          <h2 className="text-2xl font-bold sm:text-3xl">Planning a move?</h2>
          <p className="mt-3 max-w-2xl text-white">
            Get your packing materials and professional moving services from one trusted brand.
          </p>
          <Link
            to="/#services"
            className="mt-6 flex w-full justify-center rounded-full bg-accent-500 px-8 py-4 font-semibold text-white shadow-lg transition-colors hover:bg-accent-600 sm:inline-flex sm:w-auto"
          >
            Explore Ridera services
          </Link>
        </div>
      </div>
    </section>
  )
}

export default Store
