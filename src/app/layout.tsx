import type { Metadata } from "next";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "SkinMatch L'Oréal — Rekomendasi Skincare Personal",
  description:
    "Prototipe akademik: jawab 7 pertanyaan tentang kulitmu dan dapatkan 3 rekomendasi produk perawatan kulit beserta alasannya. Data dummy, bukan diagnosis medis.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen">
        <Navbar />
        <main className="min-h-[68vh]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
