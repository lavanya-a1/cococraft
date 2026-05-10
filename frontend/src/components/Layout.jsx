import { Link, NavLink, useLocation } from "react-router-dom";
import { ShoppingBag, Menu, X, Leaf, Instagram, Facebook, Mail, MapPin, Phone } from "lucide-react";
import { useState } from "react";
import { useCart } from "../context/CartContext";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/#products", label: "Products" },
  { to: "/#about", label: "About" },
  { to: "/#contact", label: "Contact" },
];

export const Header = () => {
  const { count } = useCart();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <header
      className="sticky top-0 z-50 backdrop-blur-xl bg-white/75 border-b border-stone-200"
      data-testid="site-header"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <Link to="/" className="flex items-center gap-2 group" data-testid="brand-logo">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-emerald-800 text-white">
              <Leaf className="w-5 h-5" />
            </span>
            <span className="font-serif text-2xl tracking-tight text-stone-900">CocoCraft</span>
          </Link>

          <nav className="hidden md:flex items-center gap-10" aria-label="Primary">
            {navItems.map((n) => (
              n.to === "/" ? (
                <NavLink
                  key={n.to}
                  to={n.to}
                  data-testid={`nav-${n.label.toLowerCase()}`}
                  className={({ isActive }) =>
                    `text-sm tracking-wide transition-colors ${
                      isActive ? "text-emerald-800 font-semibold" : "text-stone-600 hover:text-stone-900"
                    }`
                  }
                >
                  {n.label}
                </NavLink>
              ) : (
                <Link
                  key={n.to}
                  to={n.to}
                  data-testid={`nav-${n.label.toLowerCase()}`}
                  className="text-sm tracking-wide text-stone-600 hover:text-stone-900 transition-colors"
                >
                  {n.label}
                </Link>
              )
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/cart"
              data-testid="nav-cart"
              className="relative inline-flex items-center gap-2 px-4 py-2 rounded-full bg-stone-900 text-white hover:bg-emerald-800 transition-colors duration-200"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline text-sm font-medium">Cart</span>
              {count > 0 && (
                <span
                  className="absolute -top-1 -right-1 min-w-[20px] h-[20px] flex items-center justify-center text-[11px] rounded-full bg-amber-500 text-white font-bold px-1"
                  data-testid="cart-count"
                >
                  {count}
                </span>
              )}
            </Link>
            <button
              className="md:hidden p-2 text-stone-700"
              onClick={() => setOpen((v) => !v)}
              aria-label="Toggle menu"
              data-testid="mobile-menu-toggle"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-stone-200 bg-white" data-testid="mobile-nav">
          <nav className="px-4 py-4 flex flex-col gap-2">
            {navItems.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                className={`py-3 px-3 rounded-lg text-base ${
                  pathname === n.to ? "bg-emerald-50 text-emerald-800 font-semibold" : "text-stone-700 hover:bg-stone-50"
                }`}
                data-testid={`mobile-nav-${n.label.toLowerCase()}`}
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
};

export const Footer = () => (
  <footer className="bg-stone-900 text-stone-300 mt-24" data-testid="site-footer">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20 grid grid-cols-1 md:grid-cols-4 gap-10">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-emerald-700 text-white">
            <Leaf className="w-5 h-5" />
          </span>
          <span className="font-serif text-2xl tracking-tight text-white">CocoCraft</span>
        </div>
        <p className="text-sm text-stone-400 leading-relaxed">
          Handmade coconut shell craft. Sustainable, sturdy, soulful — every piece carved with care.
        </p>
      </div>
      <div>
        <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300 mb-4">Shop</h4>
        <ul className="space-y-2 text-sm">
          <li><Link to="/#products" className="hover:text-white">Featured Products</Link></li>
          <li><Link to="/products?category=Kitchenware" className="hover:text-white">Kitchenware</Link></li>
          <li><Link to="/products?category=Home%20Decor" className="hover:text-white">Home Decor</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300 mb-4">Company</h4>
        <ul className="space-y-2 text-sm">
          <li><Link to="/#about" className="hover:text-white">About</Link></li>
          <li><Link to="/#contact" className="hover:text-white">Contact</Link></li>
          <li><Link to="/admin/login" className="hover:text-white">Admin</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300 mb-4">Reach us</h4>
        <ul className="space-y-2 text-sm">
          <li className="flex items-center gap-2"><Phone className="w-4 h-4" /> +91 12345 67890</li>
          <li className="flex items-center gap-2"><Mail className="w-4 h-4" /> hello@cococraft.shop</li>
          <li className="flex items-center gap-2"><MapPin className="w-4 h-4" /> Kerala, India</li>
        </ul>
        <div className="flex gap-3 mt-4">
          <a href="#" aria-label="Instagram" className="p-2 rounded-full bg-stone-800 hover:bg-emerald-700 transition-colors"><Instagram className="w-4 h-4" /></a>
          <a href="#" aria-label="Facebook" className="p-2 rounded-full bg-stone-800 hover:bg-emerald-700 transition-colors"><Facebook className="w-4 h-4" /></a>
        </div>
      </div>
    </div>
    <div className="border-t border-stone-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 text-xs text-stone-500 flex flex-col sm:flex-row justify-between gap-2">
        <p>© {new Date().getFullYear()} CocoCraft. Crafted with care.</p>
        <p>Every piece is unique — natural variations are a feature, not a flaw.</p>
      </div>
    </div>
  </footer>
);

const Layout = ({ children }) => (
  <div className="min-h-screen flex flex-col bg-stone-50">
    <Header />
    <main className="flex-1">{children}</main>
    <Footer />
  </div>
);

export default Layout;
