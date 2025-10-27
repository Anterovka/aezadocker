import type { Metadata } from "next";
import '@/lib/konva-fix';
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebarWrapper } from "@/components/AppSidebarWrapper"
import { SiteHeader } from "@/components/site-header"
import { ThemeProvider } from "@/components/theme-provider"
import {SidebarInset} from "@/components/ui/sidebar"
import { AuthProvider } from "@/contexts/AuthContext"
import { LanguageProvider } from "@/contexts/LanguageContext"
import { TemplateProvider } from "@/contexts/TemplateContext"
import { NotificationProvider } from "@/components/NotificationProvider"
import { ErrorBoundary } from "@/components/ErrorBoundary"

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "аéза architect - Docker Architecture Designer",
  description: "Создавайте архитектурные диаграммы Docker с помощью интуитивного интерфейса",
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem
        disableTransitionOnChange
      >
        <ErrorBoundary>
          <AuthProvider>
            <LanguageProvider>
              <TemplateProvider>
                <NotificationProvider>
                  <main>
                  <div className="[--header-height:calc(--spacing(14))]">
                    <SidebarProvider className="flex flex-col">

                    <SiteHeader />

                    <div className="flex flex-1">
                        <AppSidebarWrapper />

                      <SidebarInset>
                        {children}
                      </SidebarInset>
                    </div>

                    </SidebarProvider>
                  </div>
                </main>
                </NotificationProvider>
              </TemplateProvider>
            </LanguageProvider>
          </AuthProvider>
        </ErrorBoundary>
      </ThemeProvider>
      </body>
    </html>
  );
}
