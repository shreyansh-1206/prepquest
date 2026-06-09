import type { Metadata } from "next";
import "./globals.css";
import { UserProvider } from "@/lib/context/UserContext";
import { GameProvider } from "@/lib/context/GameContext";

export const metadata: Metadata = {
  title: "Verbal Hub — Level Up Your Verbal Ability Game",
  description: "Gamified verbal ability preparation platform. Practice Reading Comprehension, Sentence Correction, Vocabulary, and Grammar, take quizzes, earn XP, and track your progress to land your dream job.",
  keywords: ["verbal ability", "interview preparation", "placement papers", "TCS", "Amazon", "reading comprehension", "sentence correction", "vocabulary", "grammar", "quiz"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&family=Space+Grotesk:wght@500;700;800&family=JetBrains+Mono:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="min-h-full flex flex-col text-black">
        <UserProvider>
          <GameProvider>
            {children}
          </GameProvider>
        </UserProvider>
      </body>
    </html>
  );
}
