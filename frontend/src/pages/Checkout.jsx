import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { api, formatINR } from "../lib/api";
import { useCart } from "../context/CartContext";
import { toast } from "sonner";
import { ArrowLeft, MessageCircle } from "lucide-react";

const Checkout = () => {
  const { items, subtotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [form, setForm] = useState({ customer_name: "", mobile: "", address: "", notes: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get("/config").then((r) => setWhatsappNumber(r.data.whatsapp_number)).catch(() => {});
  }, []);

  useEffect(() => {
    if (items.length === 0) navigate("/cart");
  }, [items.length, navigate]);

  const validate = () => {
    const e = {};
    if (!form.customer_name.trim() || form.customer_name.trim().length < 2) e.customer_name = "Please enter your full name";
    if (!/^\+?[0-9\s-]{10,15}$/.test(form.mobile.trim())) e.mobile = "Enter a valid 10-15 digit phone number";
    if (!form.address.trim() || form.address.trim().length < 10) e.address = "Please enter a complete address";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const buildWhatsAppMessage = (order) => {
    const lines = [
      `*New order #${order.id.slice(0, 8).toUpperCase()}*`,
      `from CocoCraft storefront`,
      ``,
      `*Customer:* ${order.customer_name}`,
      `*Mobile:* ${order.mobile}`,
      `*Address:* ${order.address}`,
      ``,
      `*Items:*`,
      ...order.items.map((i) => `• ${i.name} × ${i.quantity} — ${formatINR(i.price * i.quantity)}`),
      ``,
      `*Total: ${formatINR(order.total)}*`,
    ];
    if (order.notes) lines.push(``, `*Notes:* ${order.notes}`);
      return encodeURIComponent(lines.join("\n"));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = {
        customer_name: form.customer_name.trim(),
        mobile: form.mobile.trim(),
        address: form.address.trim(),
        notes: form.notes.trim() || null,
        items: items.map((i) => ({
          product_id: i.product_id,
          name: i.name,
          price: i.price,
          quantity: i.quantity,
          image_url: i.image_url,
        })),
        total: subtotal,
      };
      const { data: order } = await api.post("/orders", payload);

      // Open WhatsApp in new tab
      const msg = buildWhatsAppMessage(order);
      const digits = (whatsappNumber || "911234567890").replace(/[^0-9]/g, "");
      const waUrl = `https://wa.me/${digits}?text=${msg}`;
      window.open(waUrl, "_blank", "noopener,noreferrer");

      clearCart();
      navigate(`/order-success/${order.id}`, { state: { order } });
    } catch (err) {
      console.error(err);
      toast.error("Couldn't place order. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" data-testid="checkout-page">
      <Link to="/cart" className="inline-flex items-center gap-2 text-sm text-stone-600 hover:text-stone-900 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to cart
      </Link>
      <div className="mb-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800 mb-3">Almost there</p>
        <h1 className="font-serif text-5xl md:text-6xl text-stone-900 tracking-tight">Checkout</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <form onSubmit={handleSubmit} className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 p-6 md:p-8 space-y-5" data-testid="checkout-form">
          <h3 className="font-serif text-2xl text-stone-900 mb-2">Delivery details</h3>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Full name</label>
            <input
              type="text"
              value={form.customer_name}
              onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
              data-testid="input-name"
              className="w-full px-4 py-3 rounded-lg bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
              placeholder="Jane Doe"
            />
            {errors.customer_name && <p className="text-xs text-red-600 mt-1" data-testid="error-name">{errors.customer_name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Mobile number</label>
            <input
              type="tel"
              value={form.mobile}
              onChange={(e) => setForm({ ...form, mobile: e.target.value })}
              data-testid="input-mobile"
              className="w-full px-4 py-3 rounded-lg bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
              placeholder="+91 98765 43210"
            />
            {errors.mobile && <p className="text-xs text-red-600 mt-1" data-testid="error-mobile">{errors.mobile}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Full shipping address</label>
            <textarea
              rows={4}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              data-testid="input-address"
              className="w-full px-4 py-3 rounded-lg bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
              placeholder="House / flat, street, city, state, pincode"
            />
            {errors.address && <p className="text-xs text-red-600 mt-1" data-testid="error-address">{errors.address}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Order notes (optional)</label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              data-testid="input-notes"
              className="w-full px-4 py-3 rounded-lg bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
              placeholder="Anything you want us to know?"
            />
          </div>

          <div className="rounded-xl bg-emerald-50 border border-emerald-100 p-5 flex items-start gap-3 text-sm text-emerald-900">
            <MessageCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p>
              On placing your order, a pre-filled WhatsApp message will open so you can send your details directly to us. We'll confirm the order & arrange payment on delivery.
            </p>
          </div>

          <button
            type="submit"
            disabled={submitting}
            data-testid="place-order-btn"
            className="w-full inline-flex items-center justify-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white px-6 py-4 rounded-full text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-md disabled:opacity-60"
          >
            {submitting ? "Placing order..." : "Place order & send on WhatsApp"}
          </button>
        </form>

        <aside className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 sticky top-24" data-testid="checkout-summary">
            <h3 className="font-serif text-2xl text-stone-900 mb-6">Your order</h3>
            <div className="space-y-4 mb-5 max-h-80 overflow-y-auto">
              {items.map((i) => (
                <div key={i.product_id} className="flex gap-3">
                  <div className="w-14 h-14 rounded-md overflow-hidden bg-stone-100 shrink-0">
                    <img src={i.image_url} alt={i.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 text-sm">
                    <p className="font-medium text-stone-900 line-clamp-1">{i.name}</p>
                    <p className="text-stone-500 text-xs">Qty {i.quantity} • {formatINR(i.price)}</p>
                  </div>
                  <span className="text-sm font-semibold">{formatINR(i.price * i.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="border-t border-stone-200 pt-4 space-y-2 text-sm">
              <div className="flex justify-between text-stone-600">
                <span>Subtotal</span>
                <span>{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Shipping</span>
                <span>TBD</span>
              </div>
              <div className="flex justify-between text-lg font-semibold text-stone-900 pt-2 border-t border-stone-200">
                <span>Total</span>
                <span>{formatINR(subtotal)}</span>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default Checkout;
