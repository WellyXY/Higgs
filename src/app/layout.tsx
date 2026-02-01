import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "File Upload",
  description: "上傳文件到數據庫",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-TW">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
