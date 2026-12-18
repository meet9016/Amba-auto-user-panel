import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { DealerAuthProvider } from "@/context/DealerAuthContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "AutoVault | Certified Used Cars & Bikes Marketplace",
  description:
    "Browse certified used cars and bikes with verified documents and free booking requests.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="flex min-h-screen flex-col font-sans text-[15px] text-slate-900 antialiased">
        <LanguageProvider>
          <AuthProvider>
            <DealerAuthProvider>
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </DealerAuthProvider>
          </AuthProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
