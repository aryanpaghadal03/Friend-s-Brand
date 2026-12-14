import { ArrowRight, Mail, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

const featuredPieces = [
  {
    name: "Dawn Pleat Set",
    detail: "Soft cotton silk · Sand",
    image:
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Marigold Studio Kurta",
    detail: "Hand-finished · Saffron",
    image:
      "/images/marigold-kurta.jpg",
  },
  {
    name: "Indigo Evening Shirt",
    detail: "Linen blend · Midnight",
    image:
      "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=85",
  },
];

const categories = [
  { name: "The kurta edit", label: "Easy, considered layers", image: "/images/marigold-kurta.jpg" },
  { name: "Soft tailoring", label: "For days with somewhere to be", image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=85" },
  { name: "Occasion pieces", label: "A little more glow", image: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=85" },
];

const testimonials = [
  { quote: "The kind of clothes that make getting dressed feel like a small ritual.", name: "Meera K.", city: "Bengaluru" },
  { quote: "Beautifully made, easy to wear, and somehow even better after a long day.", name: "Anika S.", city: "Pune" },
  { quote: "I wore the Dawn set to a wedding and then kept it in my weekly rotation.", name: "Rhea M.", city: "Mumbai" },
];

export default function Home() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function subscribe(event) {
    event.preventDefault();
    if (email.trim()) setSubscribed(true);
  }

  return (
    <>
      <section className="reveal mx-auto grid max-w-7xl gap-8 px-5 pb-16 lg:grid-cols-[0.85fr_1.15fr] lg:items-end lg:px-10 lg:pb-24">
        <div className="pt-8 lg:pb-12 lg:pt-20">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.24em] text-[#c96e4b]">
            The everyday edit / 01
          </p>
          <h1 className="max-w-xl font-serif text-6xl leading-[0.9] tracking-[-0.055em] sm:text-8xl">
            Made for your <em className="text-[#c96e4b]">moments.</em>
          </h1>
          <p className="mt-7 max-w-sm text-sm leading-6 text-[#48635b]">
            Thoughtful silhouettes, tactile fabrics, and a little more feeling
            in the things you wear.
          </p>
          <Link
            to="/products"
            className="mt-8 inline-flex items-center gap-3 border-b border-[#19332c] pb-2 text-xs font-bold uppercase tracking-[0.17em]"
          >
            Explore the edit <ArrowRight size={15} />
          </Link>
        </div>
        <div className="relative overflow-hidden bg-[#d5c8b4]">
          <img
            className="aspect-[4/5] w-full object-cover"
            src="https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=1400&q=85"
            alt="Model wearing an earthy toned contemporary outfit"
          />
          <span className="absolute bottom-5 left-5 bg-[#f6f2eb] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em]">
            New season / 2026
          </span>
        </div>
      </section>
      <section className="border-y border-[#d6d0c6] bg-[#eee8dd] px-5 py-14 lg:px-10 lg:py-20">
        <div className="mx-auto max-w-7xl">
          <div className="mb-9 flex items-end justify-between">
            <div>
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">
                Just in
              </p>
              <h2 className="font-serif text-4xl tracking-[-0.04em]">
                New arrivals
              </h2>
            </div>
            <Link
              to="/products"
              className="hidden text-xs font-bold uppercase tracking-[0.16em] sm:block"
            >
              View all <ArrowRight className="ml-2 inline" size={14} />
            </Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {featuredPieces.map((piece) => (
              <article key={piece.name}>
                <div className="group relative overflow-hidden bg-[#d5c8b4]">
                  <img
                    src={piece.image}
                    alt={piece.name}
                    loading="lazy"
                    className="aspect-[0.78] w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                  <button
                    className="absolute right-3 top-3 rounded-full bg-[#f6f2eb]/90 p-2"
                    aria-label={`Save ${piece.name}`}
                  >
                    <Sparkles size={15} />
                  </button>
                </div>
                <h3 className="mt-4 font-serif text-xl">{piece.name}</h3>
                <p className="mt-1 text-xs uppercase tracking-[0.13em] text-[#6d7d75]">
                  {piece.detail}
                </p>
                <p className="mt-3 text-sm">Rs. 2,850</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-16 lg:grid-cols-2 lg:items-center lg:px-10 lg:py-24">
        <div className="overflow-hidden bg-[#d5c8b4]"><img className="aspect-[1.1] w-full object-cover transition duration-700 hover:scale-105" src="https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=1200&q=85" alt="Textured ivory garment on a studio rack" loading="lazy" /></div>
        <div className="max-w-lg lg:px-8"><p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">A considered collection / 02</p><h2 className="font-serif text-5xl leading-[0.96] tracking-[-0.05em]">The quiet luxury of <em className="text-[#c96e4b]">ease.</em></h2><p className="mt-6 text-sm leading-7 text-[#48635b]">Our newest collection finds its rhythm in relaxed lines, sun-washed color, and fabrics that soften with every wear.</p><Link to="/collections" className="mt-8 inline-flex items-center gap-3 border-b border-[#19332c] pb-2 text-xs font-bold uppercase tracking-[0.17em]">See the collection <ArrowRight size={15} /></Link></div>
      </section>
      <section className="bg-[#19332c] px-5 py-16 text-[#f6f2eb] lg:px-10 lg:py-20"><div className="mx-auto max-w-7xl"><div className="mb-9 flex items-end justify-between"><div><p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#d99b80]">Find your feeling</p><h2 className="font-serif text-4xl tracking-[-0.04em]">Shop by mood</h2></div><Link to="/products" className="hidden text-xs font-bold uppercase tracking-[0.16em] sm:block">All categories <ArrowRight className="ml-2 inline" size={14} /></Link></div><div className="grid gap-4 md:grid-cols-3">{categories.map((category, index) => <Link to="/products" key={category.name} className="group relative overflow-hidden bg-[#48635b]"><img src={category.image} alt={category.name} loading="lazy" className="aspect-[0.9] w-full object-cover opacity-80 transition duration-700 group-hover:scale-105 group-hover:opacity-100" /><div className="absolute inset-x-0 bottom-0 p-5"><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#d99b80]">0{index + 1}</p><h3 className="mt-2 font-serif text-2xl">{category.name}</h3><p className="mt-1 text-xs text-[#d6e0d8]">{category.label}</p></div></Link>)}</div></div></section>
      <section className="border-b border-[#d6d0c6] bg-[#eee8dd] px-5 py-16 lg:px-10 lg:py-24"><div className="mx-auto max-w-7xl"><div className="mb-9 flex items-end justify-between"><div><p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">Most loved</p><h2 className="font-serif text-4xl tracking-[-0.04em]">Best sellers</h2></div><Link to="/products" className="hidden text-xs font-bold uppercase tracking-[0.16em] sm:block">View all <ArrowRight className="ml-2 inline" size={14} /></Link></div><div className="grid gap-5 md:grid-cols-3">{featuredPieces.map((piece, index) => <article key={`best-${piece.name}`} className="reveal" style={{ animationDelay: `${index * 90}ms` }}><div className="group relative overflow-hidden bg-[#d5c8b4]"><img src={piece.image} alt={piece.name} loading="lazy" className="aspect-[0.78] w-full object-cover transition duration-700 group-hover:scale-105" /><span className="absolute left-3 top-3 bg-[#f6f2eb] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.16em]">Best seller</span></div><h3 className="mt-4 font-serif text-xl">{piece.name}</h3><p className="mt-1 text-xs uppercase tracking-[0.13em] text-[#6d7d75]">{piece.detail}</p><p className="mt-3 text-sm">Rs. 2,850</p></article>)}</div></div></section>
      <section className="mx-5 my-16 overflow-hidden bg-[#c96e4b] text-[#f6f2eb] lg:mx-10 lg:my-24"><div className="mx-auto grid max-w-7xl lg:grid-cols-[1.2fr_0.8fr]"><div className="px-7 py-12 lg:px-16 lg:py-20"><p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#f3c4b0]">A little extra</p><h2 className="max-w-xl font-serif text-5xl leading-[0.96] tracking-[-0.05em]">The pieces you reach for, now with <em>15% off.</em></h2><p className="mt-6 max-w-sm text-sm leading-6 text-[#fde0d4]">Welcome to the circle with code FIRSTLIGHT. Valid on your first order over Rs. 2,500.</p><Link to="/products" className="mt-8 inline-flex items-center gap-3 border-b border-[#f6f2eb] pb-2 text-xs font-bold uppercase tracking-[0.17em]">Meet the edit <ArrowRight size={15} /></Link></div><img className="hidden h-full w-full object-cover lg:block" src="/images/khadi-textiles.jpg" alt="Warmly lit folded fashion pieces" loading="lazy" /></div></section>
      <section className="mx-auto grid max-w-7xl gap-10 px-5 py-16 lg:grid-cols-[0.8fr_1.2fr] lg:px-10 lg:py-24"><div><p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">Why we make</p><h2 className="max-w-md font-serif text-5xl leading-[0.96] tracking-[-0.05em]">Clothes with a little more <em className="text-[#c96e4b]">care.</em></h2></div><div className="grid gap-8 text-sm leading-7 text-[#48635b] sm:grid-cols-2"><p>Friend's Brand began with a simple thought: everyday clothing can hold the same attention as occasion wear. We work with small ateliers and natural materials to make pieces that stay close.</p><p>Nothing loud, nothing disposable. Just thoughtful proportions, useful pockets, and color that feels good in the morning light.</p><Link to="/about" className="inline-flex h-fit items-center gap-3 border-b border-[#19332c] pb-2 text-xs font-bold uppercase tracking-[0.17em] text-[#19332c]">Read our story <ArrowRight size={15} /></Link></div></section>
      <section className="border-y border-[#d6d0c6] bg-[#eee8dd] px-5 py-16 lg:px-10 lg:py-20"><div className="mx-auto max-w-7xl"><div className="mb-10"><p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">Notes from the circle</p><h2 className="font-serif text-4xl tracking-[-0.04em]">Worn and loved.</h2></div><div className="grid gap-8 md:grid-cols-3">{testimonials.map((testimonial) => <figure key={testimonial.name} className="border-t border-[#bdb7ad] pt-5"><div className="mb-5 flex gap-1 text-[#c96e4b]">{[1, 2, 3, 4, 5].map((star) => <Sparkles key={star} size={13} />)}</div><blockquote className="font-serif text-2xl leading-tight">“{testimonial.quote}”</blockquote><figcaption className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-[#6d7d75]">{testimonial.name} · {testimonial.city}</figcaption></figure>)}</div></div></section>
      <section className="mx-auto max-w-7xl px-5 py-16 lg:px-10 lg:py-24"><div className="grid gap-8 border-b border-[#19332c] pb-8 sm:grid-cols-[1fr_auto] sm:items-end"><div><p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">Stay close</p><h2 className="font-serif text-4xl tracking-[-0.04em]">A note in your inbox.</h2><p className="mt-3 max-w-md text-sm leading-6 text-[#6d7d75]">New drops, studio notes, and the occasional good reason to get dressed up.</p></div>{subscribed ? <p className="text-sm font-semibold">You're on the list. Thank you.</p> : <form onSubmit={subscribe} className="flex w-full items-center gap-3 border-b border-[#19332c] pb-3 sm:w-80"><Mail size={17} strokeWidth={1.5} /><input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" aria-label="Email address" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[#6d7d75]" /><button type="submit" aria-label="Subscribe"><ArrowRight size={17} /></button></form>}</div></section>
    </>
  );
}
