import { Footer } from "@/components/Footer";
import { MotionProvider } from "@/components/motion/MotionProvider";
import { Navbar } from "@/components/Navbar";

// "(marketing)" is a route group: the folder shares this layout between pages
// but doesn't appear in the URL. The /app tool uses its own, more compact shell.
export default function MarketingLayout({ children }: LayoutProps<"/">) {
  return (
    <MotionProvider>
      {/* Scroll-reveal content starts hidden and is shown by JavaScript, so
          without JavaScript it has to be forced visible. */}
      <noscript>
        <style>{`[data-reveal]{opacity:1!important;transform:none!important}`}</style>
      </noscript>
      <Navbar />
      <main id="main" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer />
    </MotionProvider>
  );
}
