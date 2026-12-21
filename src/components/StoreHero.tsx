import { FC, useCallback, useEffect, useRef, useState } from 'react'
import useEmblaCarousel from 'embla-carousel-react'
import Autoplay from 'embla-carousel-autoplay'

interface Slide {
  desktop: { src: string; width: number; height: number }
  mobile?: { src: string; width: number; height: number }
  alt: string
}

const slides: Slide[] = [
  {
    desktop: { src: '/store-images/store-hero.jpg', width: 2048, height: 768 },
    mobile: { src: '/store-images/store-hero-mobile.jpg', width: 1080, height: 1387 },
    alt: 'Ridera Store: Discover. Shop. Move. Everything you need for your home, business and next move.',
  },
  {
    desktop: { src: '/store-images/store-hero-2.jpg', width: 1672, height: 941 },
    alt: 'Ridera Store: Discover. Shop. Move. Moving supplies, furniture, electronics, home and business essentials.',
  },
]

const StoreHero: FC<{ onExplore: () => void }> = ({ onExplore }) => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true }, [Autoplay({ delay: 5000, stopOnInteraction: false, stopOnMouseEnter: true })])
  const [selected, setSelected] = useState(0)
  const [height, setHeight] = useState<number>()
  const slideRefs = useRef<(HTMLDivElement | null)[]>([])

  // Slides have different shapes, so the frame follows the slide on show.
  const measure = useCallback(() => {
    const el = slideRefs.current[selected]
    if (el) setHeight(el.offsetHeight)
  }, [selected])

  useEffect(() => {
    if (!emblaApi) return
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap())
    emblaApi.on('select', onSelect)
    return () => {
      emblaApi.off('select', onSelect)
    }
  }, [emblaApi])

  useEffect(() => {
    measure()
    const el = slideRefs.current[selected]
    if (!el) return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [measure, selected])

  return (
    <div className="mx-auto max-w-7xl px-4 pt-4 lg:px-8 lg:pt-6" role="region" aria-roledescription="carousel" aria-label="Ridera Store highlights">
      <div className="relative">
        <div
          ref={emblaRef}
          className="overflow-hidden rounded-2xl transition-[height] duration-300"
          style={height ? { height } : undefined}
        >
          <div className="flex items-start">
            {slides.map((slide, index) => (
              <div
                key={slide.desktop.src}
                ref={(el) => {
                  slideRefs.current[index] = el
                }}
                className="min-w-0 flex-[0_0_100%]"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${slides.length}`}
              >
                <button type="button" onClick={onExplore} aria-label="Explore the Store" className="block w-full">
                  <picture>
                    {slide.mobile && (
                      <source media="(max-width: 639px)" srcSet={slide.mobile.src} width={slide.mobile.width} height={slide.mobile.height} />
                    )}
                    <img
                      src={slide.desktop.src}
                      width={slide.desktop.width}
                      height={slide.desktop.height}
                      alt={slide.alt}
                      draggable={false}
                      className="h-auto w-full"
                      onLoad={measure}
                    />
                  </picture>
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-3 flex justify-center gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => emblaApi?.scrollTo(index)}
              aria-label={`Show banner ${index + 1}`}
              aria-current={index === selected}
              className={`h-2 rounded-full transition-all ${index === selected ? 'w-6 bg-primary-950 dark:bg-primary-400' : 'w-2 bg-gray-300 dark:bg-gray-600'}`}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

export default StoreHero
