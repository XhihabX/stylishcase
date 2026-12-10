import { CartProvider } from "@/lib/context/CartContext";
import StorefrontNavbar from "@/components/storefront/StorefrontNavbar";
import CartDrawer from "@/components/storefront/CartDrawer";
import StorefrontFooter from "@/components/storefront/StorefrontFooter";
import StorefrontTracking from "@/components/storefront/StorefrontTracking";
import StorefrontSplashScreen from "@/components/storefront/StorefrontSplashScreen";

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  return (
    <CartProvider>
      <StorefrontTracking />
      <StorefrontSplashScreen />
      <div className="storefront min-h-screen flex flex-col bg-background text-foreground">
        <StorefrontNavbar />
        <main className="flex-1">
          {children}
        </main>
        <StorefrontFooter />
        <CartDrawer />
      </div>
    </CartProvider>
  );
}
