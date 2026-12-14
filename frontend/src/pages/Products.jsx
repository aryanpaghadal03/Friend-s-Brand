import { ChevronLeft, ChevronRight, SlidersHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import ProductCard from "../components/ProductCard";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

export default function Products() {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, pages: 0 });
  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [filters, setFilters] = useState({
    category_id: searchParams.get("category_id") || "",
    collection_id: searchParams.get("collection_id") || "",
    gender: searchParams.get("gender") || "",
    size: searchParams.get("size") || "",
    color: searchParams.get("color") || "",
    min_price: searchParams.get("min_price") || "",
    max_price: searchParams.get("max_price") || "",
    available_only: false,
    sort: searchParams.get("sort") || "newest",
  });
  const [categories, setCategories] = useState([]);
  const [wishlistedIds, setWishlistedIds] = useState(new Set());
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setFilters((current) => ({
      ...current,
      category_id: searchParams.get("category_id") || "",
      collection_id: searchParams.get("collection_id") || "",
      sort: searchParams.get("sort") || current.sort || "newest",
    }));
    setPage(1);
  }, [searchParams]);

  useEffect(() => {
    api.get("/categories").then(({ data }) => setCategories(data)).catch(() => {});
  }, []);

  useEffect(() => {
    if (!user) {
      setWishlistedIds(new Set());
      return;
    }
    api.get("/wishlist")
      .then(({ data }) => setWishlistedIds(new Set(data.map((w) => String(w.product_id)))))
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    api
      .get("/products", {
        params: {
          page,
          page_size: 24,
          search: search || undefined,
          ...filters,
          category_id: filters.category_id || undefined,
          collection_id: filters.collection_id || undefined,
          gender: filters.gender || undefined,
          size: filters.size || undefined,
          color: filters.color || undefined,
          min_price: filters.min_price || undefined,
          max_price: filters.max_price || undefined,
        },
        signal: controller.signal,
      })
      .then(({ data }) => {
        setProducts(data.items);
        setMeta(data);
      })
      .catch((requestError) => {
        if (requestError.name !== "CanceledError")
          setError("The edit could not be loaded right now.");
      })
      .finally(() => setLoading(false));
    return () => controller.abort();
  }, [search, filters, page]);

  function changeFilter(key, value) {
    setPage(1);
    setFilters((current) => ({ ...current, [key]: value }));
  }

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 lg:px-10 lg:py-20">
      <div className="flex flex-col justify-between gap-6 border-b border-[#d6d0c6] pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#c96e4b]">
            The complete edit
          </p>
          <h1 className="font-serif text-5xl tracking-[-0.04em]">
            Shop all pieces
          </h1>
          <p className="mt-3 text-sm text-[#6d7d75]">
            {meta.total} considered pieces
          </p>
        </div>
        <div className="flex items-center gap-3 border-b border-[#19332c] pb-2">
          <SlidersHorizontal size={16} strokeWidth={1.5} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-44 bg-transparent text-sm outline-none placeholder:text-[#6d7d75]"
            placeholder="Search the edit"
            aria-label="Search products"
          />
        </div>
      </div>
      <div className="grid gap-3 border-b border-[#d6d0c6] py-6 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-xs font-bold uppercase tracking-[0.14em]">Category<select value={filters.category_id} onChange={(event) => changeFilter("category_id", event.target.value)} className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2 text-sm font-normal normal-case tracking-normal outline-none"><option value="">All categories</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select></label>
        <label className="text-xs font-bold uppercase tracking-[0.14em]">Size<select value={filters.size} onChange={(event) => changeFilter("size", event.target.value)} className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2 text-sm font-normal normal-case tracking-normal outline-none"><option value="">All sizes</option>{["XS", "S", "M", "L", "XL"].map((size) => <option key={size} value={size}>{size}</option>)}</select></label>
        <label className="text-xs font-bold uppercase tracking-[0.14em]">Gender<select value={filters.gender} onChange={(event) => changeFilter("gender", event.target.value)} className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2 text-sm font-normal normal-case tracking-normal outline-none"><option value="">All fits</option><option value="women">Women</option><option value="men">Men</option><option value="unisex">Unisex</option></select></label>
        <label className="text-xs font-bold uppercase tracking-[0.14em]">Sort<select value={filters.sort} onChange={(event) => changeFilter("sort", event.target.value)} className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2 text-sm font-normal normal-case tracking-normal outline-none"><option value="newest">Newest</option><option value="price_asc">Price: low to high</option><option value="price_desc">Price: high to low</option><option value="name">Name</option></select></label>
        <label className="text-xs font-bold uppercase tracking-[0.14em]">Color<input value={filters.color} onChange={(event) => changeFilter("color", event.target.value)} className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2 text-sm font-normal normal-case tracking-normal outline-none" placeholder="Any color" /></label>
        <label className="text-xs font-bold uppercase tracking-[0.14em]">Min price<input type="number" min="0" value={filters.min_price} onChange={(event) => changeFilter("min_price", event.target.value)} className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2 text-sm font-normal normal-case tracking-normal outline-none" placeholder="Rs. 0" /></label>
        <label className="text-xs font-bold uppercase tracking-[0.14em]">Max price<input type="number" min="0" value={filters.max_price} onChange={(event) => changeFilter("max_price", event.target.value)} className="mt-2 block w-full border-b border-[#bdb7ad] bg-transparent py-2 text-sm font-normal normal-case tracking-normal outline-none" placeholder="No limit" /></label>
        <label className="flex items-center gap-3 self-end pb-2 text-xs font-bold uppercase tracking-[0.14em]"><input type="checkbox" checked={filters.available_only} onChange={(event) => changeFilter("available_only", event.target.checked)} className="h-4 w-4 accent-[#19332c]" /> In stock only</label>
      </div>
      {loading && (
        <div className="grid gap-x-5 gap-y-12 py-10 sm:grid-cols-2 lg:grid-cols-3">
          <div className="aspect-[0.78] animate-pulse bg-[#e5ded2]" />
          <div className="aspect-[0.78] animate-pulse bg-[#e5ded2]" />
          <div className="aspect-[0.78] animate-pulse bg-[#e5ded2]" />
        </div>
      )}
      {error && (
        <p className="py-16 text-center text-sm text-[#c96e4b]">{error}</p>
      )}
      {!loading && !error && products.length === 0 && (
        <p className="py-16 text-center font-serif text-2xl">
          Nothing here yet.
        </p>
      )}
      {!loading && !error && products.length > 0 && (
        <div className="grid gap-x-5 gap-y-12 py-10 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              initialWishlisted={wishlistedIds.has(String(product.id))}
            />
          ))}
        </div>
      )}
      {!loading && !error && meta.pages > 1 && <div className="flex items-center justify-center gap-6 border-t border-[#d6d0c6] pt-8"><button type="button" disabled={page === 1} onClick={() => setPage((current) => current - 1)} className="disabled:opacity-30" aria-label="Previous page"><ChevronLeft size={18} /></button><span className="text-xs font-bold uppercase tracking-[0.16em]">{page} / {meta.pages}</span><button type="button" disabled={page === meta.pages} onClick={() => setPage((current) => current + 1)} className="disabled:opacity-30" aria-label="Next page"><ChevronRight size={18} /></button></div>}
    </section>
  );
}
