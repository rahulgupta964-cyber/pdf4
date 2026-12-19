import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PDFPilot AI — Understand every document",
  description: "Upload a PDF and get a clear, structured AI summary in seconds."
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
