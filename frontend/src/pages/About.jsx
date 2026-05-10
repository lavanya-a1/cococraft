import { Link } from "react-router-dom";
import { Leaf, Hammer, Heart } from "lucide-react";

const About = () => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24" data-testid="about-page">
    <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800 mb-4">Our story</p>
    <h1 className="font-serif text-5xl md:text-7xl text-stone-900 tracking-tight leading-[1.05] mb-8">
      Carved from the coast,<br />made to last.
    </h1>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
      <div className="space-y-5 text-stone-700 leading-relaxed">
        <p>
          CocoCraft started in a small workshop in Kerala, where coconut shells — long discarded as waste — are given a second life as bowls, cups, figurines, and decor.
        </p>
        <p>
          Every piece is shaped by hand using traditional tools. No plastic. No machine polishing. Only natural oils, patient craftsmanship, and deep respect for the material.
        </p>
        <p>
          When you buy from us, you're supporting artisans and replacing a disposable object with something that will outlive you.
        </p>
      </div>
      <img
        src="https://images.pexels.com/photos/3986709/pexels-photo-3986709.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940"
        alt="Coconut shell texture"
        loading="lazy"
        decoding="async"
        className="w-full h-[420px] object-cover rounded-2xl"
      />
    </div>

    <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-10">
      {[
        { icon: Leaf, title: "Sustainable", text: "Zero waste, zero plastic, 100% biodegradable material." },
        { icon: Hammer, title: "Handmade", text: "Shaped by artisans who've practiced this craft for generations." },
        { icon: Heart, title: "Soulful", text: "Imperfect by design — every piece carries the mark of its maker." },
      ].map((v, i) => (
        <div key={i} className="bg-white rounded-2xl border border-stone-200 p-8">
          <span className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center mb-5">
            <v.icon className="w-5 h-5" />
          </span>
          <h3 className="font-serif text-2xl text-stone-900 mb-2">{v.title}</h3>
          <p className="text-sm text-stone-600 leading-relaxed">{v.text}</p>
        </div>
      ))}
    </div>

    <div className="mt-20 text-center">
      <Link
        to="/products"
        data-testid="about-shop-btn"
        className="inline-flex items-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white px-7 py-3.5 rounded-full text-sm font-semibold"
      >
        Shop the collection
      </Link>
    </div>
  </div>
);

export default About;
