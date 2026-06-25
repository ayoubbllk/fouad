"use client";

import BottomNav from "@/components/layout/BottomNav";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import PageTransition from "@/components/layout/PageTransition";
import SideDrawer from "@/components/layout/SideDrawer";
import ToastContainer from "@/components/ui/Toast";
import { ProductCategoriesProvider } from "@/context/ProductCategoriesContext";
import { stripLocale } from "@/i18n/paths";
import { usePathname } from "next/navigation";
import { ReactNode, useEffect, useState } from "react";
import { useCartStore } from "@/store/cartStore";

export default function AppShell({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    useCartStore.persist.rehydrate();
  }, []);
  const pathname = usePathname();
  const path = stripLocale(pathname);
  const isProductDetail =
    path.startsWith("/products/") && path !== "/products";
  const hideBottomNav = isProductDetail;

  return (
    <ProductCategoriesProvider>
      <div className="min-h-screen bg-paper flex flex-col">
        <Header onMenuOpen={() => setDrawerOpen(true)} />
        <SideDrawer isOpen={drawerOpen} onClose={() => setDrawerOpen(false)} />
        <main className={`flex-1 ${hideBottomNav ? "pb-0" : "safe-bottom md:pb-0"}`}>
          <PageTransition>{children}</PageTransition>
        </main>
        <Footer />
        {!hideBottomNav && <BottomNav />}
        <ToastContainer />
      </div>
    </ProductCategoriesProvider>
  );
}
