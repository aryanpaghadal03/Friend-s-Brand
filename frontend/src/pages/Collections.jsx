import { ArrowRight, Sparkles } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import api from '../services/api'

export default function Collections() {
  const [collections, setCollections] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/collections')
      .then(({ data }) => setCollections(data))
      .catch(() => setCollections([]))
      .finally(() => setLoading(false))
  }, [])

  const defaultCollections = [
    {
      id: 1,
      name: 'New Arrivals / 2026',
      slug: 'new-arrivals',
      description: 'Contemporary festive silhouettes crafted in handwoven silks and breathable mulmul.',
      image_url: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1200&q=85',
    },
    {
      id: 2,
      name: 'The Everyday Edit',
      slug: 'everyday-edit',
      description: 'Mindful coordinates, airy cotton tunics, and relaxed straight pants for all-day living.',
      image_url: '/images/marigold-kurta.jpg',
    },
    {
      id: 3,
      name: 'Quiet Luxury & Soft Tailoring',
      slug: 'quiet-luxury',
      description: 'Unstructured jackets, textured overlayers, and timeless linen separates.',
      image_url: 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=1200&q=85',
    },
  ]

  const displayList = collections.length > 0 ? collections : defaultCollections

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 lg:px-10 lg:py-20">
      <div className="border-b border-[#d6d0c6] pb-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">Curated Expressions</p>
        <h1 className="font-serif text-5xl sm:text-6xl tracking-[-0.04em]">Collections with a point of view.</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-[#6d7d75]">
          Every collection is conceived around a rhythm of life — from morning ease to candlelit evenings.
        </p>
      </div>

      <div className="mt-12 space-y-16">
        {displayList.map((col, index) => (
          <article
            key={col.id || col.slug}
            className={`grid gap-8 items-center lg:grid-cols-2 ${index % 2 === 1 ? 'lg:grid-flow-dense' : ''}`}
          >
            <div className={`relative overflow-hidden bg-[#d5c8b4] ${index % 2 === 1 ? 'lg:col-start-2' : ''}`}>
              <img
                src={col.image_url || defaultCollections[index % defaultCollections.length].image_url}
                alt={col.name}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null
                  e.currentTarget.src = '/images/marigold-kurta.jpg'
                }}
                className="aspect-[1.1] w-full object-cover transition duration-700 hover:scale-105"
              />
              <span className="absolute bottom-4 left-4 bg-[#f6f2eb] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em]">
                Edition 0{index + 1}
              </span>
            </div>

            <div className="max-w-lg lg:px-6">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">Collection / 0{index + 1}</p>
              <h2 className="mt-3 font-serif text-4xl leading-[1.05] tracking-[-0.04em]">{col.name}</h2>
              <p className="mt-5 text-sm leading-7 text-[#48635b]">{col.description}</p>
              <Link
                to={`/products?collection_id=${col.id}`}
                className="mt-8 inline-flex items-center gap-3 border-b border-[#19332c] pb-2 text-xs font-bold uppercase tracking-[0.17em] hover:text-[#c96e4b] hover:border-[#c96e4b] transition-colors"
              >
                Shop this collection <ArrowRight size={15} />
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
