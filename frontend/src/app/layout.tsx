import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/ui/navbar";
import { Footer } from "@/components/ui/footer";
import { HelplineBanner } from "@/components/ui/helpline-banner";
import { AuraBackground } from "@/components/ui/motion-primitives";
import { CursorGuardianFollower, ScrollSilkProgress } from "@/components/ui/cursor-guardian";

export const metadata: Metadata = {
  title: "TRACE HER AI — Digital Evidence Intelligence & Preservation Platform",
  description:
    "Find the fragments. Connect the evidence. Keep control. An AI-powered digital evidence intelligence and preservation platform for women.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen flex flex-col text-charcoal-900 font-sans antialiased relative">
        <ScrollSilkProgress />
        <AuraBackground />
        <CursorGuardianFollower />
        <Navbar />
        <main className="flex-1 relative z-10">{children}</main>
        <Footer />
        <HelplineBanner />
      </body>
    </html>
  );
}
