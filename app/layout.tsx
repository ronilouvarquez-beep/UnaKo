import type { Metadata } from "next";
import { CalSansUI } from "@calcom/cal-sans-ui/ui";
import "./globals.css";
import { ThemeCustomizerProvider } from "@/components/theme-customizer";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "UnaKo",
  description: "Call numbers, manage windows, and serve students in order at Christ the King College de Maranding, Inc.",
  icons: {
    icon: "/logo.png",
    apple: "/logo.png",
    shortcut: "/logo.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("h-full antialiased font-sans font-normal", CalSansUI.variable)}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ThemeCustomizerProvider>
            {children}
            <Toaster />
          </ThemeCustomizerProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
