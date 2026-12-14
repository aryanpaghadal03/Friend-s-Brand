import { Heart, ShoppingBag } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import api from "../services/api";

function formatPrice(value) {
  return `Rs. ${Number(value).toLocaleString("en-IN")}`;
}

export default function ProductCard({ product, initialWishlisted = false, onWishlistChange }) {
  const { user } = useAuth();
  const { addItem } = useCart();
  const navigate = useNavigate();
  const [status, setStatus] = useState("");
  const [isWishlisted, setIsWishlisted] = useState(initialWishlisted);
  const [savingWishlist, setSavingWishlist] = useState(false);

  useEffect(() => {
    setIsWishlisted(initialWishlisted);
  }, [initialWishlisted]);

  const primaryImage =
    product.images?.find((image) => image.is_primary) || product.images?.[0];
  const salePrice = product.sale_price || product.base_price;

  async function toggleWishlist(event) {
    event.preventDefault();
    event.stopPropagation();
    if (!user) {
      navigate("/login");
      return;
    }
    if (savingWishlist) return;
    setSavingWishlist(true);
    try {
      if (isWishlisted) {
        await api.delete(`/wishlist/${product.id}`);
        setIsWishlisted(false);
        if (onWishlistChange) onWishlistChange(product.id, false);
      } else {
        await api.post(`/wishlist/${product.id}`);
        setIsWishlisted(true);
        if (onWishlistChange) onWishlistChange(product.id, true);
      }
    } catch (_) {
    } finally {
      setSavingWishlist(false);
    }
  }

  async function handleQuickAdd() {
    const variant = product.variants?.find((item) => item.is_active && item.stock_quantity > 0);
    if (!variant) return setStatus("Sold out");
    try {
      await addItem(variant.id);
      setStatus("Added to bag!");
      setTimeout(() => setStatus(""), 2500);
    } catch (err) {
      setStatus(err.response?.data?.detail || "Unavailable");
      setTimeout(() => setStatus(""), 2500);
    }
  }

  return (
    <article className="group flex flex-col justify-between">
      <div>
        <Link
          to={`/products/${product.id}`}
          className="group relative block overflow-hidden bg-[#d5c8b4]"
        >
          {primaryImage ? (
            <img
              src={primaryImage.image_url}
              alt={primaryImage.alt_text || product.name}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = "/images/marigold-kurta.jpg";
              }}
              className="aspect-[0.78] w-full object-cover transition duration-700 group-hover:scale-105"
            />
          ) : (
            <div className="aspect-[0.78] bg-[#d5c8b4] flex items-center justify-center text-xs text-[#6d7d75]">
              No image
            </div>
          )}
          
          <button
            type="button"
            className="absolute right-3 top-3 rounded-full bg-[#f6f2eb]/90 p-2 shadow-sm transition hover:bg-[#f6f2eb]"
            aria-label={`Save ${product.name}`}
            onClick={toggleWishlist}
          >
            <Heart
              size={16}
              strokeWidth={1.5}
              className={isWishlisted ? "fill-[#c96e4b] text-[#c96e4b]" : "text-[#19332c]"}
            />
          </button>
          
          {product.sale_price && (
            <span className="absolute bottom-3 left-3 bg-[#c96e4b] px-2 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-white">
              Sale
            </span>
          )}
        </Link>
        <div className="flex items-start justify-between gap-3 pt-4">
          <div>
            <h2 className="font-serif text-xl group-hover:text-[#c96e4b] transition-colors">{product.name}</h2>
            <p className="mt-1 text-xs uppercase tracking-[0.13em] text-[#6d7d75]">
              {product.brand}
            </p>
            <p className="mt-2 text-sm font-medium">
              {formatPrice(salePrice)}
              {product.sale_price && (
                <span className="ml-2 text-xs text-[#8b918b] line-through font-normal">
                  {formatPrice(product.base_price)}
                </span>
              )}
            </p>
          </div>
          <button
            type="button"
            className="mt-1 border border-[#19332c] p-2 hover:bg-[#19332c] hover:text-[#f6f2eb] transition-all"
            aria-label={`Quick add ${product.name}`}
            onClick={handleQuickAdd}
          >
            <ShoppingBag size={16} strokeWidth={1.5} />
          </button>
        </div>
      </div>
      {status && <p className="mt-2 text-xs font-semibold text-[#c96e4b]">{status}</p>}
    </article>
  );
}
