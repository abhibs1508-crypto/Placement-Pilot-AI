import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

import { AuthProvider } from "@/context/AuthContext";

export const metadata: Metadata = {
  title: "PlacementPilot AI | Your Personal AI Career Operating System",
  description: "Ultra-luxury AI career intelligence platform. Analyze resumes, discover career paths, prepare for interviews, build skill roadmaps, and reach your dream tech company.",
  keywords: ["AI Career Operating System", "Resume Intelligence", "Skill Roadmaps", "Mock Interview AI", "Placement Readiness"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${manrope.variable} dark h-full antialiased selection:bg-[#38BDF8] selection:text-[#050816]`}
    >
      <body className="min-h-full flex flex-col font-sans bg-[#050816] text-[#F8FAFC]">
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
