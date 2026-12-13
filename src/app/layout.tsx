import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "next-auth/react";
import UserDataFetcher from "@/src/context/userDataFetcher";
import { ThemeProvider } from "@/src/context/themeContext";
import { LanguageProvider } from "@/src/context/languageContext";
import { GameStatusProvider } from "@/src/context/gameStatusContext";
import BannedUserMessage from "@/src/components/banned-user-message";

const inter = Inter({ subsets: ["latin"] });

export async function generateMetadata() {
  const baseUrl = process.env.NEXTAUTH_URL || "gamehub-project-navy.vercel.app";
  return {
    title: "GameHub - Your Ultimate Game Backlog Tracker",
    description: "GameHub Backlog is a game backlog tracker designed to help you keep track of your ever-growing library of video games. Track and manage your video game backlog with GameHub.",
    keywords: ["game backlog", "video games", "game tracker", "GameHub"],
    author: "Gonçalo Sousa",
    openGraph: {
      title: "GameHub - Your Ultimate Game Backlog Tracker",
      description: "GameHub Backlog is a game backlog tracker designed to help you keep track of your ever-growing library of video games. Track and manage your video game backlog with GameHub.",
      images: [
        {
          url: `${baseUrl}/url-image.webp`,
          width: 1200,
          height: 630,
          alt: "GameHub Logo",
        },
      ],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('darkMode') === 'true' ? 'dark' : 'light';
                  document.documentElement.setAttribute('data-theme', theme);
                } catch (e) {
                  document.documentElement.setAttribute('data-theme', 'light');
                }
              })();
            `,
          }}
        />
      </head>
      <body className={`${inter.className} bg-background text-color_text transition-colors duration-200`} suppressHydrationWarning>
        <LanguageProvider>
          <ThemeProvider>
          <SessionProvider refetchInterval={0} refetchOnWindowFocus={false}>
            <UserDataFetcher>
              <GameStatusProvider>
                <BannedUserMessage />
                {children}
              </GameStatusProvider>
            </UserDataFetcher>
          </SessionProvider>
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

