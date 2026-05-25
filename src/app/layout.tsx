import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "2W WashPro",
  description: "The best two-wheeler washing service in town.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
