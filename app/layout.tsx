import type { Metadata } from "next";
import "./globals.css";
import { UserProvider } from "@/lib/context/UserContext";
import { GameProvider } from "@/lib/context/GameContext";

export const metadata: Metadata = {
  title: "PrepQuest — Level Up Your Interview Game",
  description: "Gamified interview preparation platform. Practice company-specific papers, take quizzes, earn XP, and track your progress to land your dream job.",
  keywords: ["interview preparation", "placement papers", "TCS", "Amazon", "aptitude", "coding", "quiz"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@500;700&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-full flex flex-col bg-[#0a0b14] text-slate-100">
        <UserProvider>
          <GameProvider>
            {children}
          </GameProvider>
        </UserProvider>
      </body>
    </html>
  );
}
