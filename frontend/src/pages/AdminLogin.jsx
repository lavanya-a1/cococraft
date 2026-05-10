import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { Lock, User } from "lucide-react";
import { toast } from "sonner";

const AdminLogin = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post("/admin/login", form);
      localStorage.setItem("cc_admin_token", data.token);
      toast.success("Welcome back, admin");
      navigate("/admin");
    } catch (err) {
      toast.error("Invalid credentials");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12" data-testid="admin-login-page">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800 mb-3">CocoCraft</p>
          <h1 className="font-serif text-4xl text-stone-900 tracking-tight">Admin access</h1>
          <p className="text-sm text-stone-500 mt-2">Sign in to manage your store</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-stone-200 p-8 space-y-5" data-testid="admin-login-form">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Username</label>
            <div className="relative">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="text"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                data-testid="input-username"
                required
                className="w-full pl-11 pr-4 py-3 rounded-lg bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
                placeholder="admin"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-2">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                data-testid="input-password"
                required
                className="w-full pl-11 pr-4 py-3 rounded-lg bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
                placeholder="••••••••"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            data-testid="admin-login-btn"
            className="w-full bg-emerald-800 hover:bg-emerald-900 text-white py-3.5 rounded-full text-sm font-semibold transition-all hover:-translate-y-0.5 disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default AdminLogin;
