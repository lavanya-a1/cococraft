import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { api, formatINR } from "../lib/api";
import { useCart } from "../context/CartContext";
import { toast } from "sonner";
import { Minus, Plus, ShoppingBag, ArrowLeft, Check, Leaf, Truck, Shield } from "lucide-react";

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const { addItem } = useCart();

  useEffect(() => {
    setLoading(true);
    api.get(`/products/${id}`)
      .then((r) => setProduct(r.data))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="max-w-7xl mx-auto px-4 py-20 text-center text-stone-500">Loading...</div>;
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center" data-testid="product-not-found">
        <p className="text-stone-500 mb-6">Product not found.</p>
        <Link to="/products" className="text-emerald-800 font-semibold">Browse products →</Link>
      </div>
    );
  }

  const hasDiscount = product.discount_price != null && product.discount_price < product.price;
  const finalPrice = hasDiscount ? product.discount_price : product.price;

  const handleAdd = () => {
    addItem(product, qty);
    toast.success(`Added ${qty} × ${product.name}`, { description: "Item added to your cart" });
  };

  const handleBuyNow = () => {
    addItem(product, qty);
    navigate("/checkout");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-14" data-testid="product-detail-page">
      <Link to="/products" className="inline-flex items-center gap-2 text-sm text-stone-600 hover:text-stone-900 mb-8">
        <ArrowLeft className="w-4 h-4" /> Back to products
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
        <div className="product-image-wrap aspect-[4/5] rounded-2xl">
          <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
        </div>

        <div className="flex flex-col">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800 mb-4">{product.category}</p>
          <h1 className="font-serif text-4xl md:text-5xl text-stone-900 tracking-tight leading-tight mb-6" data-testid="product-name">
            {product.name}
          </h1>

          <div className="flex items-baseline gap-3 mb-6">
            <span className="text-3xl font-semibold text-stone-900" data-testid="product-price">{formatINR(finalPrice)}</span>
            {hasDiscount && (
              <>
                <span className="text-lg line-through text-stone-400">{formatINR(product.price)}</span>
                <span className="bg-amber-100 text-amber-900 text-xs font-bold px-2.5 py-1 rounded-full">
                  Save {formatINR(product.price - product.discount_price)}
                </span>
              </>
            )}
          </div>

          <p className="text-base text-stone-600 leading-relaxed mb-8" data-testid="product-description">
            {product.description}
          </p>

          <div className="flex items-center gap-2 text-sm text-emerald-800 mb-8">
            <Check className="w-4 h-4" />
            {product.stock > 0 ? `In stock — ${product.stock} available` : "Currently unavailable"}
          </div>

          <div className="flex items-center gap-6 mb-8">
            <span className="text-sm font-medium text-stone-700">Quantity</span>
            <div className="inline-flex items-center border border-stone-300 rounded-full" data-testid="qty-selector">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="p-3 hover:bg-stone-100 rounded-l-full transition-colors"
                data-testid="qty-decrease"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center font-semibold" data-testid="qty-value">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))}
                className="p-3 hover:bg-stone-100 rounded-r-full transition-colors"
                data-testid="qty-increase"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 mb-10">
            <button
              onClick={handleAdd}
              disabled={product.stock === 0}
              data-testid="detail-add-to-cart"
              className="flex-1 inline-flex items-center justify-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white px-8 py-4 rounded-full text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-md disabled:opacity-40"
            >
              <ShoppingBag className="w-4 h-4" /> Add to cart
            </button>
            <button
              onClick={handleBuyNow}
              disabled={product.stock === 0}
              data-testid="detail-buy-now"
              className="flex-1 inline-flex items-center justify-center gap-2 border-2 border-stone-900 text-stone-900 hover:bg-stone-900 hover:text-white px-8 py-4 rounded-full text-sm font-semibold transition-all"
            >
              Buy now
            </button>
          </div>

          <div className="border-t border-stone-200 pt-6 space-y-4 text-sm text-stone-600">
            {[
              { icon: Leaf, text: "Handcrafted from sustainably sourced coconut shells" },
              { icon: Truck, text: "Ships within 3–5 working days across India" },
              { icon: Shield, text: "Easy replacement for any damaged piece" },
            ].map((row, i) => (
              <div key={i} className="flex items-center gap-3">
                <row.icon className="w-4 h-4 text-emerald-800" /> {row.text}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetail;
