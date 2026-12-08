import { Cinzel, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const cinzel = Cinzel({
  weight: ["600", "700", "800"],
  variable: "--font-display",
  subsets: ["latin"],
});

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "PotionBrew — Arcane Alchemy Workshop",
  description:
    "An interactive arcane alchemy workshop for brewing mystical potions with 3D ambience and tactile crafting.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${cinzel.variable} ${plusJakartaSans.variable} ${jetbrainsMono.variable} bg-[#031014] text-[#edf7f6] font-sans antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
