import { ArrowRight, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function About() {
  return (
    <section className="mx-auto max-w-5xl px-5 py-12 lg:px-10 lg:py-20">
      <div className="border-b border-[#d6d0c6] pb-8">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">The Philosophy</p>
        <h1 className="font-serif text-5xl sm:text-6xl tracking-[-0.04em]">Clothing that leaves room for living.</h1>
      </div>

      <div className="mt-12 grid gap-12 lg:grid-cols-2 items-center">
        <div>
          <p className="text-base leading-8 text-[#48635b]">
            Friend's Brand began with an intentional premise: that everyday clothing should carry the same devotion to craft, fabric, and hand-feel as the most cherished celebratory wear.
          </p>
          <p className="mt-6 text-sm leading-7 text-[#6d7d75]">
            We collaborate with indigenous artisans and weaving clusters across Gujarat, Rajasthan, and Madhya Pradesh. Every textile is selected for its breathability, natural hand-feel, and longevity.
          </p>
        </div>

        <div className="overflow-hidden bg-[#d5c8b4]">
          <img
            src="https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=1000&q=85"
            alt="Artisanal studio with textiles"
            className="aspect-[4/3] w-full object-cover"
          />
        </div>
      </div>

      <div className="mt-20 border-t border-[#d6d0c6] pt-12 grid gap-8 sm:grid-cols-3">
        <div className="border-t border-[#19332c] pt-4">
          <p className="text-xs font-bold uppercase tracking-[0.16em]">01. Pure Textiles</p>
          <p className="mt-3 text-xs leading-6 text-[#6d7d75]">
            Breathable mulmul, fine Chanderi silk blends, and organic khadi that soften with age.
          </p>
        </div>

        <div className="border-t border-[#19332c] pt-4">
          <p className="text-xs font-bold uppercase tracking-[0.16em]">02. Mindful Proportions</p>
          <p className="mt-3 text-xs leading-6 text-[#6d7d75]">
            Silhouettes designed with real pockets, deep seams, and room to breathe and move freely.
          </p>
        </div>

        <div className="border-t border-[#19332c] pt-4">
          <p className="text-xs font-bold uppercase tracking-[0.16em]">03. Honest Quality</p>
          <p className="mt-3 text-xs leading-6 text-[#6d7d75]">
            Small-batch production, minimal waste, and fair wages for the hands that sew every seam.
          </p>
        </div>
      </div>

      <div className="mt-16 bg-[#19332c] p-8 sm:p-12 text-[#f6f2eb] flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h2 className="font-serif text-3xl">Explore the current edit</h2>
          <p className="mt-2 text-xs text-[#d6e0d8]">Discover our latest seasonal pieces handcrafted for you.</p>
        </div>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 bg-[#c96e4b] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-white hover:bg-[#b05c3b] transition"
        >
          View Collection <ArrowRight size={14} />
        </Link>
      </div>
    </section>
  )
}
