import type { Metadata } from "next";
import { DEFAULT_BRANDING } from "@/lib/constants";
import { COLOR_SCHEME_INIT_SCRIPT } from "@/lib/theme";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: DEFAULT_BRANDING.labName,
    template: `%s | ${DEFAULT_BRANDING.labName}`,
  },
  description:
    "College robotics club inventory, storage box, equipment borrowing, and project allocation management system.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="color-scheme" content="dark" />
        <script
          dangerouslySetInnerHTML={{ __html: COLOR_SCHEME_INIT_SCRIPT }}
        />
      </head>
      <body className="font-sans antialiased bg-canvas text-foreground selection:bg-accent/25 selection:text-foreground">
        {children}
      </body>
    </html>
  );
}
