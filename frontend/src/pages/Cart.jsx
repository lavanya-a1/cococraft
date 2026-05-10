import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { formatINR } from "../lib/api";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";

const Cart = () => {
  const { items, updateQty, removeItem, subtotal } = useCart();
  const navigate = useNavigate();

  const empty = items.length === 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16" data-testid="cart-page">
      <div className="mb-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800 mb-3">Your bag</p>
        <h1 className="font-serif text-5xl md:text-6xl text-stone-900 tracking-tight">Cart</h1>
      </div>

      {empty ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-stone-200" data-testid="empty-cart">
          <ShoppingBag className="w-12 h-12 text-stone-300 mx-auto mb-4" />
          <p className="text-stone-600 mb-6">Your cart is empty — let's fix that.</p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white px-6 py-3 rounded-full text-sm font-semibold"
            data-testid="browse-products-btn"
          >
            Browse products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          <div className="lg:col-span-2 space-y-4" data-testid="cart-items-list">
            {items.map((item) => (
              <div
                key={item.product_id}
                className="flex gap-5 p-4 bg-white rounded-xl border border-stone-200"
                data-testid={`cart-item-${item.product_id}`}
              >
                <Link to={`/products/${item.product_id}`} className="w-24 h-24 rounded-lg overflow-hidden shrink-0 bg-stone-100">
                  <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 flex flex-col">
                  <Link to={`/products/${item.product_id}`} className="font-serif text-lg text-stone-900 hover:text-emerald-800">
                    {item.name}
                  </Link>
                  <p className="text-sm text-stone-500 mt-1">{formatINR(item.price)} each</p>
                  <div className="flex items-center justify-between mt-auto pt-3">
                    <div className="inline-flex items-center border border-stone-300 rounded-full">
                      <button
                        onClick={() => updateQty(item.product_id, item.quantity - 1)}
                        className="p-2 hover:bg-stone-100 rounded-l-full"
                        data-testid={`decrease-${item.product_id}`}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                      <button
                        onClick={() => updateQty(item.product_id, item.quantity + 1)}
                        className="p-2 hover:bg-stone-100 rounded-r-full"
                        data-testid={`increase-${item.product_id}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-stone-900">{formatINR(item.price * item.quantity)}</span>
                      <button
                        onClick={() => removeItem(item.product_id)}
                        className="p-2 text-stone-400 hover:text-red-600 transition-colors"
                        aria-label="Remove"
                        data-testid={`remove-${item.product_id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-stone-200 p-6 sticky top-24" data-testid="cart-summary">
              <h3 className="font-serif text-2xl text-stone-900 mb-6">Summary</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-stone-600">
                  <span>Subtotal</span>
                  <span data-testid="cart-subtotal">{formatINR(subtotal)}</span>
                </div>
                <div className="flex justify-between text-stone-600">
                  <span>Shipping</span>
                  <span className="text-emerald-800 font-medium">Calculated at checkout</span>
                </div>
                <div className="border-t border-stone-200 my-4" />
                <div className="flex justify-between text-lg font-semibold text-stone-900">
                  <span>Total</span>
                  <span>{formatINR(subtotal)}</span>
                </div>
              </div>
              <button
                onClick={() => navigate("/checkout")}
                data-testid="proceed-checkout-btn"
                className="w-full mt-6 inline-flex items-center justify-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white px-6 py-3.5 rounded-full text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                Proceed to checkout <ArrowRight className="w-4 h-4" />
              </button>
              <Link to="/products" className="block text-center mt-4 text-sm text-stone-600 hover:text-stone-900">
                Continue shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

export default Cart;
