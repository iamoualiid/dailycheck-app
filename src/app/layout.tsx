import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: { default: "DailyCheck", template: "%s · DailyCheck" },
  description: "A daily check-in for habits, projects, meals and clothes.",
  applicationName: "DailyCheck",
  manifest: "/manifest.json",
  robots: { index: false, follow: false },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Edge-to-edge on Android. Fixed bars add the safe-area insets themselves.
  viewportFit: "cover",
  // The page shrinks above the keyboard, so inputs are never hidden behind it.
  interactiveWidget: "resizes-content",
  colorScheme: "dark",
  themeColor: "#09090b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${archivo.variable} antialiased`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
