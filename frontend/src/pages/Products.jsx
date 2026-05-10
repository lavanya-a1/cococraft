import { useEffect, useState, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../lib/api";
import ProductCard from "../components/ProductCard";
import { Search } from "lucide-react";

const Products = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState(searchParams.get("q") || "");

  const selectedCategory = searchParams.get("category") || "all";

  useEffect(() => {
    api.get("/products/categories").then((r) => setCategories(r.data.categories || [])).catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (selectedCategory && selectedCategory !== "all") params.category = selectedCategory;
    const qVal = searchParams.get("q");
    if (qVal) params.q = qVal;
    api.get("/products", { params })
      .then((r) => setProducts(r.data))
      .finally(() => setLoading(false));
  }, [selectedCategory, searchParams]);

  const applySearch = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (q) next.set("q", q);
    else next.delete("q");
    setSearchParams(next);
  };

  const setCategory = (cat) => {
    const next = new URLSearchParams(searchParams);
    if (cat === "all") next.delete("category");
    else next.set("category", cat);
    setSearchParams(next);
  };

  const allCats = useMemo(() => ["all", ...categories], [categories]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-20" data-testid="products-page">
      <div className="mb-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800 mb-3">The full collection</p>
        <h1 className="font-serif text-5xl md:text-6xl text-stone-900 tracking-tight">All products</h1>
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-10">
        <div className="flex flex-wrap gap-2" data-testid="category-filters">
          {allCats.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              data-testid={`category-btn-${c.toLowerCase().replace(" ", "-")}`}
              className={`px-5 py-2 rounded-full text-sm font-medium border transition-all ${
                selectedCategory === c
                  ? "bg-emerald-800 text-white border-emerald-800"
                  : "bg-white border-stone-300 text-stone-700 hover:bg-stone-100"
              }`}
            >
              {c === "all" ? "All" : c}
            </button>
          ))}
        </div>
        <form onSubmit={applySearch} className="relative w-full lg:w-80" data-testid="search-form">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search products..."
            data-testid="search-input"
            className="w-full pl-11 pr-4 py-3 rounded-full bg-stone-100 border border-stone-200 text-sm focus:outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
          />
        </form>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-stone-200 aspect-[4/5] rounded-lg" />
              <div className="h-4 bg-stone-200 rounded mt-4 w-2/3" />
              <div className="h-4 bg-stone-200 rounded mt-2 w-1/3" />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 text-stone-500" data-testid="no-products">
          No products found. Try a different search or category.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Products;
