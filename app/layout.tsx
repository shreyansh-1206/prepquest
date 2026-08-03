import type { Metadata } from "next";
import "./globals.css";
import { UserProvider } from "@/lib/context/UserContext";
import { GameProvider } from "@/lib/context/GameContext";

export const metadata: Metadata = {
  title: "PrepQuest — Master Verbal Ability for Placements",
  description: "Premium gamified verbal ability preparation platform. Practice Reading Comprehension, Sentence Correction, Vocabulary, and Grammar. Earn XP, take mock tests, and land your dream job.",
  keywords: ["verbal ability", "interview preparation", "placement papers", "TCS", "Amazon", "reading comprehension", "sentence correction", "vocabulary", "grammar", "quiz"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
        {/* Inline theme script — runs before React hydrates to prevent flash of wrong theme */}
        <script dangerouslySetInnerHTML={{ __html: `
          (function() {
            try {
              var stored = localStorage.getItem('theme');
              var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
              if (stored === 'dark' || (!stored && prefersDark)) {
                document.documentElement.classList.add('dark');
              } else {
                document.documentElement.classList.remove('dark');
              }
            } catch (e) {}
          })();
        ` }} />
      </head>
      <body className="min-h-full flex flex-col">
        <UserProvider>
          <GameProvider>
            {children}
          </GameProvider>
        </UserProvider>
      </body>
    </html>
  );
}
