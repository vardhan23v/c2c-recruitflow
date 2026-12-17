import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";
const sans = { variable: GeistSans.variable };
const mono = { variable: GeistMono.variable };
export const metadata: Metadata = { title: "C2C RecruitFlow — Recruitment & Outreach Automation", description: "LinkedIn recruiter discovery, candidate matching, AI resume customization and approved email outreach for US C2C roles." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className="dark" suppressHydrationWarning><body className={`${sans.variable} ${mono.variable} antialiased`}>{children}</body></html>;
}
