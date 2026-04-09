import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { StreamProvider } from "@/context/StreamContext";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Secure Exam Portal",
  description: "Proctored online exam system",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <StreamProvider>{children}</StreamProvider>
      </body>
    </html>
  );
}