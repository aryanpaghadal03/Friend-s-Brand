import { Heart, Menu, Search, ShoppingBag, ShieldAlert, UserRound, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'

import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'

const navItems = [
  { label: 'Shop', to: '/products' },
  { label: 'Collections', to: '/collections' },
  { label: 'Our story', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

export default function SiteLayout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user } = useAuth()
  const { cart } = useCart()
  const isAdmin = user && (user.role === 'admin' || user.role === 'staff')

  return (
    <div className="min-h-screen bg-[#f6f2eb] text-[#19332c] flex flex-col">
      <div className="bg-[#19332c] px-5 py-2 text-center text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f6f2eb]">
        Complimentary shipping on orders over Rs. 2,500 · Code FIRSTLIGHT for 15% off
      </div>
      <header className="sticky top-0 z-30 border-b border-[#d6d0c6]/70 bg-[#f6f2eb]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 lg:px-10">
          <button className="lg:hidden" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
            {menuOpen ? <X size={21} strokeWidth={1.5} /> : <Menu size={21} strokeWidth={1.5} />}
          </button>
          
          <Link to="/" className="font-serif text-2xl tracking-[-0.04em]">
            FRIEND'S BRAND<span className="text-[#c96e4b]">.</span>
          </Link>
          
          <nav className="hidden items-center gap-8 text-xs font-semibold uppercase tracking-[0.16em] lg:flex">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'text-[#c96e4b] border-b border-[#c96e4b] pb-1' : 'hover:text-[#c96e4b] transition-colors')}>
                {item.label}
              </NavLink>
            ))}
            {isAdmin && (
              <NavLink to="/admin" className="flex items-center gap-1 rounded bg-[#eee8dd] px-2.5 py-1 text-[11px] font-bold text-[#c96e4b] tracking-wider hover:bg-[#19332c] hover:text-[#f6f2eb] transition-all">
                <ShieldAlert size={13} /> ADMIN
              </NavLink>
            )}
          </nav>
          
          <div className="flex items-center gap-4">
            <Link to="/search" aria-label="Search" className="hover:text-[#c96e4b] transition-colors">
              <Search size={19} strokeWidth={1.5} />
            </Link>
            
            <Link to="/wishlist" aria-label="Wishlist" className="hover:text-[#c96e4b] transition-colors">
              <Heart size={19} strokeWidth={1.5} />
            </Link>

            <Link to={user ? '/account' : '/login'} aria-label="Account" className="hover:text-[#c96e4b] transition-colors">
              <UserRound size={19} strokeWidth={1.5} />
            </Link>

            <Link to="/cart" aria-label="Shopping bag" className="relative hover:text-[#c96e4b] transition-colors">
              <ShoppingBag size={20} strokeWidth={1.5} />
              {cart?.item_count > 0 && (
                <span className="absolute -top-1.5 -right-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#c96e4b] px-1 text-[10px] font-bold text-white shadow">
                  {cart.item_count}
                </span>
              )}
            </Link>
          </div>
        </div>
        
        {menuOpen && (
          <nav className="border-t border-[#d6d0c6] px-5 py-5 lg:hidden bg-[#f6f2eb]">
            {navItems.map((item) => (
              <NavLink key={item.to} onClick={() => setMenuOpen(false)} to={item.to} className="block border-b border-[#d6d0c6] py-3 text-xs font-bold uppercase tracking-[0.16em]">
                {item.label}
              </NavLink>
            ))}
            <NavLink onClick={() => setMenuOpen(false)} to="/wishlist" className="block border-b border-[#d6d0c6] py-3 text-xs font-bold uppercase tracking-[0.16em]">
              Wishlist
            </NavLink>
            <NavLink onClick={() => setMenuOpen(false)} to={user ? '/account' : '/login'} className="block border-b border-[#d6d0c6] py-3 text-xs font-bold uppercase tracking-[0.16em]">
              {user ? 'My Account' : 'Sign in / Register'}
            </NavLink>
            {isAdmin && (
              <NavLink onClick={() => setMenuOpen(false)} to="/admin" className="block py-3 text-xs font-bold uppercase tracking-[0.16em] text-[#c96e4b]">
                Admin Operations
              </NavLink>
            )}
          </nav>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-auto border-t border-[#d6d0c6] bg-[#eee8dd]/60">
        <div className="mx-auto max-w-7xl px-5 py-12 lg:px-10">
          <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4">
            <div>
              <p className="font-serif text-xl">FRIEND'S BRAND<span className="text-[#c96e4b]">.</span></p>
              <p className="mt-3 text-xs leading-5 text-[#6d7d75]">
                Considered clothing crafted with mindful attention, natural materials, and quiet modern design.
              </p>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em]">Shop</p>
              <ul className="mt-3 space-y-2 text-xs text-[#6d7d75]">
                <li><Link to="/products" className="hover:text-[#19332c]">All Clothing</Link></li>
                <li><Link to="/collections" className="hover:text-[#19332c]">Collections</Link></li>
                <li><Link to="/products?gender=women" className="hover:text-[#19332c]">Women's Edit</Link></li>
                <li><Link to="/products?sort=newest" className="hover:text-[#19332c]">New Arrivals</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em]">Support & Care</p>
              <ul className="mt-3 space-y-2 text-xs text-[#6d7d75]">
                <li><Link to="/contact" className="hover:text-[#19332c]">Contact Us</Link></li>
                <li><Link to="/account/orders" className="hover:text-[#19332c]">Track Orders</Link></li>
                <li><Link to="/about" className="hover:text-[#19332c]">Shipping & Returns</Link></li>
                <li><Link to="/about" className="hover:text-[#19332c]">Our Atelier</Link></li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em]">Join the Circle</p>
              <p className="mt-3 text-xs text-[#6d7d75]">
                Get 15% off your first order with code <strong>FIRSTLIGHT</strong>.
              </p>
            </div>
          </div>
          <div className="mt-10 flex flex-col gap-4 border-t border-[#d6d0c6] pt-6 text-[11px] uppercase tracking-[0.16em] text-[#6d7d75] sm:flex-row sm:items-center sm:justify-between">
            <span>© 2026 Friend's Brand. All rights reserved.</span>
            <span>Handcrafted in India</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
