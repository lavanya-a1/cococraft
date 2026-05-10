import { Link } from "react-router-dom";
import { toast } from "sonner";
import { useCart } from "../context/CartContext";
import { formatINR } from "../lib/api";
import { ShoppingBag, Eye } from "lucide-react";

const ProductCard = ({ product }) => {
  const { addItem } = useCart();
  const hasDiscount = product.discount_price != null && product.discount_price < product.price;
  const finalPrice = hasDiscount ? product.discount_price : product.price;
  const discountPct = hasDiscount ? Math.round(((product.price - product.discount_price) / product.price) * 100) : 0;

  const handleAdd = (e) => {
    e.preventDefault();
    addItem(product, 1);
    toast.success(`Added to cart`, { description: product.name });
  };

  return (
    <div className="group flex flex-col" data-testid={`product-card-${product.id}`}>
      <Link to={`/products/${product.id}`} className="product-image-wrap relative block aspect-[4/5]">
        <img
          src={product.image_url}
          alt={product.name}
          className="w-full h-full object-cover"
          loading="lazy"
          decoding="async"
        />
        {hasDiscount && (
          <span className="absolute top-3 left-3 bg-amber-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
            {discountPct}% OFF
          </span>
        )}
        {product.stock === 0 && (
          <span className="absolute top-3 right-3 bg-stone-900 text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
            SOLD OUT
          </span>
        )}
      </Link>
      <div className="pt-4 flex flex-col gap-2">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-emerald-800">{product.category}</p>
        <Link to={`/products/${product.id}`} className="font-serif text-lg md:text-xl text-stone-900 leading-snug hover:text-emerald-800 transition-colors">
          {product.name}
        </Link>
        <div className="flex items-baseline gap-2 mt-1">
          <span className="text-lg font-semibold text-stone-900">{formatINR(finalPrice)}</span>
          {hasDiscount && (
            <span className="text-sm line-through text-stone-400">{formatINR(product.price)}</span>
          )}
        </div>
        <div className="flex gap-2 mt-3">
          <button
            onClick={handleAdd}
            disabled={product.stock === 0}
            data-testid={`add-to-cart-${product.id}`}
            className="flex-1 inline-flex items-center justify-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-medium px-4 py-2.5 rounded-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md disabled:opacity-40 disabled:hover:translate-y-0"
          >
            <ShoppingBag className="w-4 h-4" /> Add
          </button>
          <Link
            to={`/products/${product.id}`}
            data-testid={`view-details-${product.id}`}
            className="inline-flex items-center justify-center gap-2 border border-stone-300 text-stone-800 hover:bg-stone-100 text-sm font-medium px-4 py-2.5 rounded-full transition-colors"
          >
            <Eye className="w-4 h-4" /> View
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
