import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export const NotFoundPage: React.FC = () => {
  useEffect(() => {
    document.title = "الصفحة غير موجودة (404) | القائد ستور";
  }, []);

  return (
    <section className="py-20 text-center space-y-5 max-w-lg mx-auto">
      <p className="text-6xl font-extrabold font-mono text-[#f59e0b]">404</p>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
        الصفحة غير موجودة
      </h1>
      <p className="text-sm text-slate-300 leading-relaxed">
        الرابط الذي تحاول الوصول إليه غير متاح حالياً. يمكنك العودة إلى الصفحة الرئيسية وتصفح المنتجات.
      </p>
      <Link
        to="/"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#f59e0b] hover:bg-amber-400 text-[#070b12] text-sm font-bold transition"
      >
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
        <span>العودة للرئيسية</span>
      </Link>
    </section>
  );
};
