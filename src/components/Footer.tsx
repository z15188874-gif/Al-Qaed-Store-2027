import React from "react";
import { Link } from "react-router-dom";
import { Code2 } from "lucide-react";
import { CATEGORIES } from "../data/products";

export const Footer: React.FC = () => {
  return (
    <footer className="w-full mt-16 border-t border-slate-800 bg-[#070b12] relative">
      <div
        aria-hidden="true"
        className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#f59e0b]/45 to-transparent"
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-8 items-start text-right">
        {/* Brand */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-[#f59e0b] text-lg">
              القائد ستور
            </span>
            <span className="text-xs px-2.5 py-0.5 rounded-full bg-[#f59e0b]/12 text-[#f59e0b] border border-[#f59e0b]/30">
              المتجر الإلكتروني
            </span>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            إلكترونيات وساعات وإكسسوارات وأزياء مختارة بعناية. الدفع عند الاستلام.
          </p>
        </div>

        {/* Navigation Links */}
        <div className="space-y-2.5">
          <h2 className="text-sm font-bold text-white">روابط المتجر</h2>
          <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-slate-300">
            <li>
              <Link to="/" className="hover:text-[#f59e0b] transition">
                الرئيسية
              </Link>
            </li>
            {CATEGORIES.map((cat) => (
              <li key={cat.slug}>
                <Link
                  to={`/category/${cat.slug}`}
                  className="hover:text-[#f59e0b] transition"
                >
                  {cat.labelAr}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/cart" className="hover:text-[#f59e0b] transition">
                سلة التسوق
              </Link>
            </li>
          </ul>
        </div>

        {/* Developer Signature + Honest Stack */}
        <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-2">
          <div className="flex items-center gap-2 text-[#f59e0b] text-xs font-bold">
            <Code2 className="w-4 h-4" aria-hidden="true" />
            <span>تطوير المشروع</span>
          </div>
          <p className="text-sm font-semibold text-slate-100">
            م. زياد علي محمد محمد خزيم خاطر
          </p>
          <p className="text-xs text-slate-300 font-mono">
            React 19 · Vite · TypeScript · Tailwind CSS
          </p>
        </div>
      </div>

      <div className="w-full bg-[#05080c] py-4 px-4 text-center text-xs text-slate-300 border-t border-slate-800">
        © {new Date().getFullYear()} القائد ستور — جميع الحقوق محفوظة.
      </div>
    </footer>
  );
};
