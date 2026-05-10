import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import ProductCard from "../components/ProductCard";
import { ArrowRight, Sparkles, Leaf, Hammer, Heart } from "lucide-react";

const HERO_IMG = "https://images.pexels.com/photos/347140/pexels-photo-347140.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";
const CAT_KITCHEN = "https://images.unsplash.com/photo-1601628402957-1e6a77c55927?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA1NzV8MHwxfHNlYXJjaHwyfHxjb2NvbnV0JTIwYm93bHxlbnwwfHx8fDE3NzY5NDEyMDh8MA&ixlib=rb-4.1.0&q=85";
const CAT_DECOR = "https://images.unsplash.com/photo-1743669768648-0c810958fc84?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjAzMzN8MHwxfHNlYXJjaHwzfHxjb2NvbnV0JTIwc2hlbGwlMjBjcmFmdHxlbnwwfHx8fDE3NzY5NDExOTJ8MA&ixlib=rb-4.1.0&q=85";

const Home = () => {
  const [featured, setFeatured] = useState([]);

  useEffect(() => {
    api.get("/products", { params: { featured: true } }).then((r) => setFeatured(r.data)).catch(() => {});
  }, []);

  return (
    <div data-testid="home-page">
      {/* Hero */}
      <section className="relative" data-testid="hero-section">
        <div className="relative h-[70vh] md:h-[85vh] w-full overflow-hidden">
          <img src={HERO_IMG} alt="Handmade coconut products on wooden table" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 hero-overlay" />
          <div className="relative h-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center">
            <div className="max-w-xl text-white">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-emerald-300 mb-5 flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5" /> Handcrafted in Kerala
              </p>
              <h1 className="font-serif text-5xl md:text-7xl font-light tracking-tight leading-[1.05] mb-6">
                The quiet beauty<br />of coconut shell.
              </h1>
              <p className="text-base md:text-lg text-stone-100/90 mb-8 leading-relaxed max-w-md">
                Bowls, decor, and daily objects — carved by hand from nature's most sustainable shell.
              </p>
              <div className="flex gap-3">
                <Link
                  to="/products"
                  data-testid="hero-shop-btn"
                  className="inline-flex items-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white px-7 py-3.5 rounded-full text-sm font-semibold tracking-wide transition-all hover:-translate-y-0.5 hover:shadow-lg"
                >
                  Shop the collection <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/about"
                  data-testid="hero-story-btn"
                  className="inline-flex items-center gap-2 bg-white/10 backdrop-blur border border-white/30 text-white hover:bg-white/20 px-7 py-3.5 rounded-full text-sm font-semibold transition-all"
                >
                  Our story
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values bar */}
      <section className="border-b border-stone-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-10">
          {[
            { icon: Leaf, title: "100% Natural", text: "Zero plastic. Just polished coconut shell & food-safe oils." },
            { icon: Hammer, title: "Handmade", text: "Every piece shaped by skilled artisans — no two alike." },
            { icon: Heart, title: "Fair & slow", text: "Small-batch craft supporting coastal craftspeople." },
          ].map((v, i) => (
            <div key={i} className="flex items-start gap-4" data-testid={`value-${i}`}>
              <span className="shrink-0 w-11 h-11 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center">
                <v.icon className="w-5 h-5" />
              </span>
              <div>
                <p className="font-serif text-xl text-stone-900 mb-1">{v.title}</p>
                <p className="text-sm text-stone-600 leading-relaxed">{v.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section id="products" className="py-20 md:py-24 scroll-mt-24" data-testid="featured-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-12 gap-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800 mb-3">This week's picks</p>
              <h2 className="font-serif text-4xl md:text-5xl text-stone-900 tracking-tight">Featured pieces</h2>
            </div>
            <Link to="/products" data-testid="view-all-btn" className="hidden sm:inline-flex items-center gap-1 text-sm font-semibold text-emerald-800 hover:text-emerald-900 whitespace-nowrap">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
            {featured.slice(0, 8).map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          {featured.length === 0 && (
            <p className="text-center text-stone-500 py-20">No products yet. Add some in the admin panel.</p>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="pb-20 md:pb-28" data-testid="categories-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800 mb-3">Browse</p>
            <h2 className="font-serif text-4xl md:text-5xl text-stone-900 tracking-tight">Shop by category</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { name: "Kitchenware", img: CAT_KITCHEN, copy: "Bowls, cups, spoons & serveware" },
              { name: "Home Decor", img: CAT_DECOR, copy: "Figurines, lamps, wall pieces" },
            ].map((c) => (
              <Link
                key={c.name}
                to={`/products?category=${encodeURIComponent(c.name)}`}
                data-testid={`category-${c.name.toLowerCase().replace(" ", "-")}`}
                className="group relative h-[380px] rounded-2xl overflow-hidden"
              >
                <img
                  src={c.img}
                  alt={c.name}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-stone-900/80 via-stone-900/20 to-transparent" />
                <div className="absolute bottom-0 left-0 p-8">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300 mb-2">Collection</p>
                  <h3 className="font-serif text-3xl md:text-4xl text-white mb-2">{c.name}</h3>
                  <p className="text-sm text-stone-200/90 mb-4">{c.copy}</p>
                  <span className="inline-flex items-center gap-2 text-white text-sm font-semibold group-hover:gap-3 transition-all">
                    Explore <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-20 md:py-24 bg-white border-t border-stone-200 scroll-mt-24" data-testid="about-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800 mb-3">Our story</p>
            <h2 className="font-serif text-4xl md:text-5xl text-stone-900 tracking-tight mb-4">Rooted in craft, made for slow living.</h2>
            <p className="text-stone-600 leading-relaxed mb-6">
              CocoCraft turns discarded coconut shells into durable, food-safe pieces — hand-shaped, naturally finished, and built to last.
            </p>
            <Link
              to="/about"
              data-testid="about-more-btn"
              className="inline-flex items-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white px-6 py-3 rounded-full text-sm font-semibold"
            >
              Read the full story
            </Link>
          </div>
          <div className="rounded-2xl overflow-hidden">
            <img
              src="https://images.pexels.com/photos/3986709/pexels-photo-3986709.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
              alt="Coconut shell texture"
              loading="lazy"
              decoding="async"
              className="w-full h-[360px] md:h-[420px] object-cover"
            />
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="py-20 md:py-24 scroll-mt-24" data-testid="contact-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-emerald-50 border border-emerald-100 rounded-3xl p-10 md:p-14 text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800 mb-3">Contact</p>
            <h2 className="font-serif text-4xl md:text-5xl text-stone-900 mb-4">Need a custom order?</h2>
            <p className="text-stone-600 mb-6 max-w-2xl mx-auto">
              Weddings, gifting, and bulk orders — we can customize sizes, sets, and packaging.
            </p>
            <Link
              to="/contact"
              data-testid="contact-more-btn"
              className="inline-flex items-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white px-6 py-3 rounded-full text-sm font-semibold"
            >
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
