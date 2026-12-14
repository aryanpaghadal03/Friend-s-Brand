import { LogOut } from "lucide-react";
import { Link } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export default function Account() {
  const { user, logout } = useAuth();
  return (
    <section className="mx-auto max-w-5xl px-5 py-14 lg:px-10 lg:py-20">
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">
        Your space
      </p>
      <div className="flex flex-col justify-between gap-6 border-b border-[#d6d0c6] pb-8 sm:flex-row sm:items-end">
        <h1 className="font-serif text-5xl tracking-[-0.04em]">
          Hello, {user?.name?.split(" ")[0]}.
        </h1>
        <button
          onClick={logout}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em]"
        >
          <LogOut size={15} /> Sign out
        </button>
      </div>
      <div className="grid gap-4 py-10 sm:grid-cols-3">
        <Link to="/account/orders" className="border border-[#d6d0c6] p-6">
          <span className="text-xs font-bold uppercase tracking-[0.15em]">
            Orders
          </span>
          <p className="mt-3 font-serif text-2xl">Your history</p>
        </Link>
        <Link to="/account/profile" className="border border-[#d6d0c6] p-6">
          <span className="text-xs font-bold uppercase tracking-[0.15em]">
            Profile
          </span>
          <p className="mt-3 font-serif text-2xl">Your details</p>
        </Link>
        <Link to="/wishlist" className="border border-[#d6d0c6] p-6">
          <span className="text-xs font-bold uppercase tracking-[0.15em]">
            Wishlist
          </span>
          <p className="mt-3 font-serif text-2xl">Saved pieces</p>
        </Link>
      </div>
    </section>
  );
}
