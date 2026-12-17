import { Suspense } from "react";
import Navbar, { NavbarFallback } from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import LostPage from "@/components/not-found/LostPage";

export default function NotFound() {
  return (
    <>
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-base-200 focus:p-3">Skip to content</a>
      <Suspense fallback={<NavbarFallback />}><Navbar /></Suspense>
      <main id="main-content" tabIndex={-1}><LostPage /></main>
      <Footer />
    </>
  );
}
