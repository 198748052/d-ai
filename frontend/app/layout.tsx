import type { Metadata } from "next";
import { AuthProvider } from "@/components/AuthContext";
import ErrorReporter from "@/components/ErrorReporter";
import "./globals.css";

export const metadata: Metadata = {
  title: "降 AI 味改写平台",
  description: "保持原意与段落结构的中文改写工具",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>
        <AuthProvider>
          <ErrorReporter />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
