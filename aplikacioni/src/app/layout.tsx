import "./globals.css";
import type { Metadata } from "next";
import AuthProvider from "@/components/AuthProvider";
import CartLink from "@/components/CartLink";
import CartProvider from "@/components/CartProvider";

export const metadata: Metadata = { title: "TORX" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sq">
      <body>
        <AuthProvider>
          <CartProvider>
            <CartLink />
            {children}
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
