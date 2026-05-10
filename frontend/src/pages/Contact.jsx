import { MapPin, Mail, Phone, MessageCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { api } from "../lib/api";

const Contact = () => {
  const [whatsapp, setWhatsapp] = useState("9542288472");
  useEffect(() => {
    api.get("/config").then((r) => setWhatsapp(r.data.whatsapp_number)).catch(() => {});
  }, []);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24" data-testid="contact-page">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-800 mb-4">Say hello</p>
      <h1 className="font-serif text-5xl md:text-6xl text-stone-900 tracking-tight mb-10">Contact us</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {[
          { icon: Phone, label: "Phone", value: "+91 95422 88472" },
          { icon: Mail, label: "Email", value: "hello@cococraft.shop" },
          { icon: MapPin, label: "Workshop", value: "Konaseema, India" },
          { icon: MessageCircle, label: "WhatsApp", value: `+${whatsapp.slice(0, 2)} ${whatsapp.slice(2)}` },
        ].map((c, i) => (
          <div key={i} className="bg-white rounded-2xl border border-stone-200 p-6 flex items-start gap-4">
            <span className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
              <c.icon className="w-5 h-5" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-stone-500 mb-1">{c.label}</p>
              <p className="font-serif text-xl text-stone-900">{c.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 bg-emerald-50 border border-emerald-100 rounded-2xl p-8 text-center">
        <h3 className="font-serif text-3xl text-stone-900 mb-3">Have a custom request?</h3>
        <p className="text-stone-600 mb-6 max-w-xl mx-auto">
          Weddings, gifting, bulk orders — reach out on WhatsApp for a faster reply.
        </p>
        <a
          href={`https://wa.me/${whatsapp.replace(/[^0-9]/g, "")}`}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="whatsapp-btn"
          className="inline-flex items-center gap-2 bg-emerald-800 hover:bg-emerald-900 text-white px-6 py-3 rounded-full text-sm font-semibold"
        >
          <MessageCircle className="w-4 h-4" /> Chat on WhatsApp
        </a>
      </div>
    </div>
  );
};

export default Contact;
