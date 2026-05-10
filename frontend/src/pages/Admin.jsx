import { useEffect, useState } from "react";
import { Navigate, Link } from "react-router-dom";
import { api, formatINR } from "../lib/api";
import { toast } from "sonner";
import { Plus, Edit2, Trash2, LogOut, Package, ShoppingCart, X } from "lucide-react";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  discount_price: "",
  image_url: "",
  category: "Kitchenware",
  stock: 10,
  featured: false,
};

const Admin = () => {
  const token = localStorage.getItem("cc_admin_token");
  const [tab, setTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(false);

  const loadProducts = () => api.get("/products").then((r) => setProducts(r.data));
  const loadOrders = () =>
    api.get("/orders").then((r) => setOrders(r.data)).catch((err) => {
      if (err.response?.status === 401) {
        localStorage.removeItem("cc_admin_token");
        window.location.href = "/admin/login";
      }
    });

  useEffect(() => {
    if (token) {
      loadProducts();
      loadOrders();
    }
  }, [token]);

  if (!token) return <Navigate to="/admin/login" replace />;

  const handleLogout = async () => {
    try { await api.post("/admin/logout"); } catch {}
    localStorage.removeItem("cc_admin_token");
    window.location.href = "/admin/login";
  };

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      description: p.description,
      price: p.price,
      discount_price: p.discount_price ?? "",
      image_url: p.image_url,
      category: p.category,
      stock: p.stock,
      featured: p.featured,
    });
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...form,
        price: parseFloat(form.price),
        stock: parseInt(form.stock || 0, 10),
        discount_price: form.discount_price === "" ? null : parseFloat(form.discount_price),
      };
      if (editingId) {
        await api.put(`/products/${editingId}`, payload);
        toast.success("Product updated");
      } else {
        await api.post("/products", payload);
        toast.success("Product created");
      }
      setShowForm(false);
      await loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to save");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product? This cannot be undone.")) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success("Product deleted");
      await loadProducts();
    } catch {
      toast.error("Failed to delete");
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12" data-testid="admin-page">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-10">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800 mb-3">CocoCraft</p>
          <h1 className="font-serif text-5xl text-stone-900 tracking-tight">Admin panel</h1>
        </div>
        <div className="flex gap-3">
          <Link to="/" className="px-4 py-2 text-sm text-stone-700 hover:text-stone-900">View store →</Link>
          <button
            onClick={handleLogout}
            data-testid="admin-logout-btn"
            className="inline-flex items-center gap-2 bg-stone-900 hover:bg-stone-800 text-white px-4 py-2 rounded-full text-sm font-medium"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      <div className="flex gap-2 mb-8 border-b border-stone-200">
        {[
          { id: "products", label: "Products", icon: Package, count: products.length },
          { id: "orders", label: "Orders", icon: ShoppingCart, count: orders.length },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            data-testid={`tab-${t.id}`}
            className={`inline-flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 -mb-px ${
              tab === t.id ? "border-emerald-800 text-emerald-800" : "border-transparent text-stone-500 hover:text-stone-900"
            }`}
          >
            <t.icon className="w-4 h-4" /> {t.label}
            <span className="text-xs bg-stone-100 text-stone-600 rounded-full px-2 py-0.5">{t.count}</span>
          </button>
        ))}
      </div>

      {tab === "products" && (
        <div data-testid="products-tab">
          <div className="flex justify-end mb-6">
            <button
              onClick={openCreate}
              data-testid="add-product-btn"
              className="inline-flex items-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white px-5 py-2.5 rounded-full text-sm font-semibold"
            >
              <Plus className="w-4 h-4" /> Add product
            </button>
          </div>

          <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-stone-50 text-left text-xs font-bold uppercase tracking-wider text-stone-500">
                  <tr>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Stock</th>
                    <th className="px-4 py-3">Featured</th>
                    <th className="px-4 py-3"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {products.map((p) => (
                    <tr key={p.id} data-testid={`product-row-${p.id}`}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-md overflow-hidden bg-stone-100 shrink-0">
                            <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                          </div>
                          <span className="font-medium text-stone-900">{p.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-stone-600">{p.category}</td>
                      <td className="px-4 py-3">
                        {p.discount_price ? (
                          <span>
                            <span className="font-semibold">{formatINR(p.discount_price)}</span>
                            <span className="text-xs text-stone-400 line-through ml-2">{formatINR(p.price)}</span>
                          </span>
                        ) : (
                          <span className="font-semibold">{formatINR(p.price)}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">{p.stock}</td>
                      <td className="px-4 py-3">{p.featured ? "⭐" : "—"}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            onClick={() => openEdit(p)}
                            data-testid={`edit-${p.id}`}
                            className="p-2 text-stone-600 hover:text-emerald-800"
                            aria-label="Edit"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(p.id)}
                            data-testid={`delete-${p.id}`}
                            className="p-2 text-stone-600 hover:text-red-600"
                            aria-label="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {products.length === 0 && (
                    <tr><td colSpan={6} className="px-4 py-16 text-center text-stone-500">No products yet</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden" data-testid="orders-tab">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-left text-xs font-bold uppercase tracking-wider text-stone-500">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Mobile</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200">
                {orders.map((o) => (
                  <tr key={o.id} data-testid={`order-row-${o.id}`}>
                    <td className="px-4 py-3 font-mono text-xs">#{o.id.slice(0, 8).toUpperCase()}</td>
                    <td className="px-4 py-3 font-medium">{o.customer_name}</td>
                    <td className="px-4 py-3 text-stone-600">{o.mobile}</td>
                    <td className="px-4 py-3">{o.items.reduce((s, i) => s + i.quantity, 0)}</td>
                    <td className="px-4 py-3 font-semibold">{formatINR(o.total)}</td>
                    <td className="px-4 py-3 text-stone-500 text-xs">{new Date(o.created_at).toLocaleString()}</td>
                  </tr>
                ))}
                {orders.length === 0 && (
                  <tr><td colSpan={6} className="px-4 py-16 text-center text-stone-500">No orders yet</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 z-50 bg-stone-900/50 flex items-center justify-center p-4" onClick={() => setShowForm(false)} data-testid="product-form-modal">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between p-6 border-b border-stone-200">
              <h3 className="font-serif text-2xl text-stone-900">{editingId ? "Edit product" : "Add product"}</h3>
              <button onClick={() => setShowForm(false)} className="p-2 text-stone-500 hover:text-stone-900" data-testid="close-form-btn">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Name</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} data-testid="form-name"
                  className="w-full px-4 py-3 rounded-lg bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-emerald-700" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Description</label>
                <textarea required rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} data-testid="form-description"
                  className="w-full px-4 py-3 rounded-lg bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-emerald-700" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Price (₹)</label>
                  <input required type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} data-testid="form-price"
                    className="w-full px-4 py-3 rounded-lg bg-stone-50 border border-stone-200 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Discount price (₹)</label>
                  <input type="number" step="0.01" value={form.discount_price} onChange={(e) => setForm({ ...form, discount_price: e.target.value })} data-testid="form-discount"
                    className="w-full px-4 py-3 rounded-lg bg-stone-50 border border-stone-200 text-sm" placeholder="optional" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Image URL</label>
                <input required value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} data-testid="form-image"
                  className="w-full px-4 py-3 rounded-lg bg-stone-50 border border-stone-200 text-sm" placeholder="https://..." />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Category</label>
                  <input required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} data-testid="form-category"
                    className="w-full px-4 py-3 rounded-lg bg-stone-50 border border-stone-200 text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Stock</label>
                  <input required type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} data-testid="form-stock"
                    className="w-full px-4 py-3 rounded-lg bg-stone-50 border border-stone-200 text-sm" />
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.featured} onChange={(e) => setForm({ ...form, featured: e.target.checked })} data-testid="form-featured" />
                <span className="text-sm">Featured on home page</span>
              </label>
              <div className="flex gap-3 pt-4 border-t border-stone-200">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 px-6 py-3 rounded-full border border-stone-300 text-sm font-semibold">
                  Cancel
                </button>
                <button type="submit" disabled={loading} data-testid="form-submit-btn"
                  className="flex-1 bg-emerald-800 hover:bg-emerald-900 text-white px-6 py-3 rounded-full text-sm font-semibold disabled:opacity-60">
                  {loading ? "Saving..." : editingId ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
