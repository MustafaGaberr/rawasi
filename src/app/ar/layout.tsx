import "../(site)/retal.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
export default function ArabicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <Header />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
    </>
  );
}
