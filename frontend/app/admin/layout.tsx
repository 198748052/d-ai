"use client";

import Link from "next/link";
import { useAuth } from "@/components/AuthContext";
import AdminSidebar from "@/components/AdminSidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-950 text-sm text-ink-300">
        加载中…
      </div>
    );
  }

  if (!user?.is_admin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-ink-950 px-4">
        <div className="w-full max-w-md rounded-xl border border-ink-800 bg-ink-900 p-6 text-center">
          <p className="text-sm text-ink-200">管理端仅管理员可访问。</p>
          <div className="mt-4 flex justify-center gap-3">
            <Link
              href="/login?next=%2Fadmin"
              className="rounded-lg bg-white px-4 py-2 text-sm font-medium text-ink-900 hover:bg-ink-100"
            >
              管理员登录
            </Link>
            <Link
              href="/"
              className="rounded-lg border border-ink-700 px-4 py-2 text-sm text-ink-200 hover:bg-ink-800"
            >
              返回用户端
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ink-50 md:flex">
      <AdminSidebar />
      <main className="min-w-0 flex-1 px-3 pb-16 pt-5 sm:px-6 md:pb-8 md:pt-8 lg:px-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
