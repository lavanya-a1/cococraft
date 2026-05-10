import { useEffect, useState } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { api, formatINR } from "../lib/api";
import { Check, ArrowRight, MessageCircle } from "lucide-react";

const OrderSuccess = () => {
  const { id } = useParams();
  const location = useLocation();
  const [order, setOrder] = useState(location.state?.order || null);

  useEffect(() => {
    if (!order && id) {
      api.get(`/orders/${id}`).then((r) => setOrder(r.data)).catch(() => {});
    }
  }, [id, order]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-16" data-testid="order-success-page">
      <div className="text-center mb-10">
        <div className="w-20 h-20 mx-auto rounded-full bg-emerald-100 flex items-center justify-center mb-6">
          <Check className="w-10 h-10 text-emerald-800" strokeWidth={3} />
        </div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800 mb-3">Order received</p>
        <h1 className="font-serif text-5xl md:text-6xl text-stone-900 tracking-tight mb-4">Thank you!</h1>
        <p className="text-stone-600 max-w-xl mx-auto">
          Your order has been placed. We've opened WhatsApp so you can send us your order details — we'll confirm shortly.
        </p>
      </div>

      {order && (
        <div className="bg-white rounded-2xl border border-stone-200 p-6 md:p-8" data-testid="order-details">
          <div className="flex items-center justify-between pb-5 border-b border-stone-200 mb-5">
            <div>
              <p className="text-xs text-stone-500 uppercase tracking-wider">Order ID</p>
              <p className="font-mono text-sm font-semibold text-stone-900 mt-1" data-testid="order-id">
                #{order.id.slice(0, 8).toUpperCase()}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-stone-500 uppercase tracking-wider">Total</p>
              <p className="text-xl font-semibold text-stone-900 mt-1">{formatINR(order.total)}</p>
            </div>
          </div>

          <div className="mb-6">
            <p className="text-xs text-stone-500 uppercase tracking-wider mb-2">Shipping to</p>
            <p className="font-medium text-stone-900">{order.customer_name}</p>
            <p className="text-sm text-stone-600">{order.mobile}</p>
            <p className="text-sm text-stone-600 whitespace-pre-line">{order.address}</p>
          </div>

          <p className="text-xs text-stone-500 uppercase tracking-wider mb-3">Items</p>
          <div className="space-y-3">
            {order.items.map((i) => (
              <div key={i.product_id} className="flex items-center gap-3">
                {i.image_url && (
                  <div className="w-12 h-12 rounded-md overflow-hidden bg-stone-100 shrink-0">
                    <img src={i.image_url} alt={i.name} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="flex-1 text-sm">
                  <p className="font-medium text-stone-900">{i.name}</p>
                  <p className="text-stone-500 text-xs">Qty {i.quantity}</p>
                </div>
                <span className="text-sm font-semibold">{formatINR(i.price * i.quantity)}</span>
              </div>
            ))}
          </div>

          <div className="mt-8 rounded-xl bg-emerald-50 border border-emerald-100 p-5 flex items-start gap-3 text-sm text-emerald-900">
            <MessageCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p>
              Didn't see WhatsApp open? Please go back to checkout and try again, or call us directly to confirm.
            </p>
          </div>
        </div>
      )}

      <div className="text-center mt-10">
        <Link
          to="/products"
          data-testid="continue-shopping-btn"
          className="inline-flex items-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white px-6 py-3 rounded-full text-sm font-semibold"
        >
          Continue shopping <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default OrderSuccess;
