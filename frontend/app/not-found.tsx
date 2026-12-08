import Link from "next/link";
import { Home, ShoppingBag, Truck, Smartphone } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#12231E] flex items-center justify-center px-4 py-16">
      <div className="max-w-lg w-full bg-white rounded-3xl border border-[#EAE8E2] shadow-[0_8px_36px_rgba(14,58,47,0.06)] p-8 sm:p-12 text-center space-y-6">
        <div className="mx-auto w-16 h-16 rounded-2xl bg-[#E6F1ED] text-[#0E3A2F] flex items-center justify-center">
          <Smartphone className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <span className="inline-block px-3.5 py-1 rounded-full bg-[#EFE8DC] text-[#0E3A2F] text-[11px] font-bold uppercase tracking-widest">
            Error 404
          </span>
          <h1 className="text-3xl sm:text-4xl font-serif font-bold text-[#12231E] tracking-tight">
            Page Not Found
          </h1>
          <p className="text-sm text-[#5A6B65] leading-relaxed max-w-sm mx-auto">
            The case, accessory, or page you&apos;re looking for may have moved or is no longer available.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#0E3A2F] hover:bg-[#0A2B23] text-white text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
          <Link
            href="/products"
            className="w-full sm:w-auto px-6 py-3 rounded-full bg-[#F8F7F4] hover:bg-[#E6F1ED] text-[#0E3A2F] border border-[#E0DDD5] text-xs font-bold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Browse Shop</span>
          </Link>
        </div>

        <div className="pt-4 border-t border-[#ECEAE4]">
          <Link
            href="/track-order"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A6B65] hover:text-[#0E3A2F] transition-colors"
          >
            <Truck className="w-3.5 h-3.5" />
            <span>Looking for an order? Track Order Status</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
