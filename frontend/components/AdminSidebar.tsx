"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/components/AuthContext";
import { Icon, type IconName } from "@/components/Sidebar";

type AdminItem = { href: string; label: string; icon: IconName };

const ADMIN_ITEMS: AdminItem[] = [
  { href: "/admin", label: "运营后台", icon: "shield" },
  { href: "/admin/users", label: "用户管理", icon: "wallet" },
  { href: "/admin/features", label: "规则库", icon: "list" },
  { href: "/admin/mining", label: "规则挖掘", icon: "list" },
  { href: "/admin/lessons", label: "避雷库", icon: "list" },
  { href: "/admin/llm", label: "LLM 设置", icon: "gear" },
];

function isActive(href: string, pathname: string): boolean {
  if (href === "/admin") return pathname === "/admin";
  return pathname.startsWith(href);
}

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setCollapsed(localStorage.getItem("admin-sidebar-collapsed") === "1");
  }, []);

  const toggle = () => {
    setCollapsed((prev) => {
      localStorage.setItem("admin-sidebar-collapsed", prev ? "0" : "1");
      return !prev;
    });
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-ink-800 bg-ink-950 px-3 text-white md:hidden">
        <Link href="/admin" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-semibold text-ink-900">
            管
          </span>
          <span className="text-sm font-semibold tracking-tight">管理端</span>
        </Link>
        <Link
          href="/"
          className="ml-auto rounded-md border border-ink-700 px-2 py-1 text-xs text-ink-200 hover:bg-ink-800"
        >
          用户端
        </Link>
      </header>

      <nav className="sticky top-14 z-20 flex gap-1 overflow-x-auto border-b border-ink-800 bg-ink-950 px-2 py-2 text-xs md:hidden">
        {ADMIN_ITEMS.map((item) => {
          const active = isActive(item.href, pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={
                active
                  ? "shrink-0 rounded-md bg-white px-2.5 py-1.5 font-medium text-ink-900"
                  : "shrink-0 rounded-md px-2.5 py-1.5 text-ink-300 hover:bg-ink-800"
              }
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <aside
        className={
          "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-ink-800 bg-ink-950 p-3 text-ink-200 md:flex " +
          (collapsed ? "w-[76px]" : "w-60")
        }
      >
        <div className="flex items-center justify-between gap-2">
          <Link href="/admin" className="flex items-center gap-2 px-1">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-semibold text-ink-900">
              管
            </span>
            {!collapsed && (
              <span className="truncate text-sm font-semibold tracking-tight text-white">
                管理端
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={toggle}
            className="rounded-md p-1.5 text-ink-400 hover:bg-ink-800 hover:text-white"
            aria-label={collapsed ? "展开菜单" : "收起菜单"}
            title={collapsed ? "展开菜单" : "收起菜单"}
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2}>
              <path
                d={collapsed ? "M9 6l6 6-6 6" : "M15 6l-6 6 6 6"}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>

        <nav className="mt-5 flex-1 space-y-1 overflow-y-auto">
          {ADMIN_ITEMS.map((item) => {
            const active = isActive(item.href, pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={
                  active
                    ? "flex items-center gap-3 rounded-lg bg-white px-3 py-2 text-sm font-medium text-ink-900"
                    : "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-300 hover:bg-ink-800 hover:text-white"
                }
              >
                <Icon name={item.icon} />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-ink-800 pt-3">
          {user && !collapsed && (
            <div className="rounded-lg bg-ink-900 px-3 py-2 text-xs text-ink-300">
              <div className="truncate text-ink-100">{user.nickname || user.email}</div>
              <div className="mt-1 text-ink-400">管理员</div>
            </div>
          )}
          <Link
            href="/"
            title="返回用户端"
            className={
              collapsed
                ? "flex items-center justify-center rounded-lg px-2 py-2 text-ink-400 hover:bg-ink-800 hover:text-white"
                : "flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-ink-300 hover:bg-ink-800 hover:text-white"
            }
          >
            <Icon name="home" />
            {!collapsed && <span>返回用户端</span>}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            title="退出登录"
            className={
              collapsed
                ? "flex w-full items-center justify-center rounded-lg px-2 py-2 text-ink-400 hover:bg-ink-800 hover:text-white"
                : "w-full rounded-lg px-3 py-2 text-left text-sm text-ink-300 hover:bg-ink-800 hover:text-white"
            }
          >
            {collapsed ? <Icon name="shield" /> : "退出登录"}
          </button>
        </div>
      </aside>
    </>
  );
}
