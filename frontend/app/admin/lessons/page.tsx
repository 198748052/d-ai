"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiGet, apiSend } from "@/lib/api";
import { useAuth } from "@/components/AuthContext";
import type { LessonStats, RewriteLesson } from "@/lib/types";

const LESSON_CATEGORIES: Record<string, string> = {
  word: "词语",
  collocation: "搭配",
  connector: "连词",
  low_perplexity: "低困惑度",
  template: "模板句式",
  high_freq: "高频套话",
  hollow: "空洞升华",
  register: "语体错位",
  leakage: "过程痕迹",
  structure: "结构问题",
};

const LESSON_OUTCOMES: Record<string, string> = {
  survived: "仍不达标",
  fixed: "已修复",
  pending: "待定",
};

const LESSON_STATUSES: Record<string, string> = {
  active: "启用",
  candidate: "观察中",
  ignored: "已忽略",
  resolved: "已解决",
};

function outcomeClass(outcome: string): string {
  if (outcome === "survived") return "rounded bg-amber-50 px-1.5 py-0.5 text-amber-700";
  if (outcome === "fixed") return "rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-700";
  return "rounded bg-ink-100 px-1.5 py-0.5 text-ink-500";
}

export default function LessonsSettingsPage() {
  const { user, loading: authLoading } = useAuth();
  const [lessons, setLessons] = useState<RewriteLesson[]>([]);
  const [lessonStats, setLessonStats] = useState<LessonStats | null>(null);
  const [lessonStatus, setLessonStatus] = useState("");
  const [lessonOutcome, setLessonOutcome] = useState("");
  const [lessonCategory, setLessonCategory] = useState("");
  const [lessonQuery, setLessonQuery] = useState("");
  const [clearingLessons, setClearingLessons] = useState(false);
  const [lessonNotice, setLessonNotice] = useState("");
  const [error, setError] = useState("");

  const loadLessons = useCallback(async () => {
    try {
      const params = new URLSearchParams({ style: "academic", limit: "50" });
      if (lessonStatus) params.set("status", lessonStatus);
      if (lessonOutcome) params.set("outcome", lessonOutcome);
      if (lessonCategory) params.set("category", lessonCategory);
      if (lessonQuery.trim()) params.set("q", lessonQuery.trim());
      const data = await apiGet<RewriteLesson[]>(`/api/lessons?${params.toString()}`);
      setLessons(data);
    } catch {
      setLessons([]);
    }
  }, [lessonStatus, lessonOutcome, lessonCategory, lessonQuery]);

  const loadLessonStats = useCallback(async () => {
    try {
      const data = await apiGet<LessonStats>("/api/lessons/stats?style=academic");
      setLessonStats(data);
    } catch {
      setLessonStats(null);
    }
  }, []);

  useEffect(() => {
    if (!user?.is_admin) return;
    loadLessons();
    loadLessonStats();
  }, [user, loadLessons, loadLessonStats]);

  const handleDeleteLesson = async (id: number) => {
    try {
      await apiSend<{ ok: boolean }>(`/api/lessons/${id}`, "DELETE");
      await Promise.all([loadLessons(), loadLessonStats()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "删除失败");
    }
  };

  const handleClearLessons = async () => {
    const total = lessonStats?.total ?? lessons.length;
    if (total === 0) {
      setLessonNotice("避雷库已经是空的");
      return;
    }
    if (!window.confirm(`确定清空避雷库的全部 ${total} 条记录？该操作不可恢复。`)) {
      return;
    }
    setClearingLessons(true);
    setLessonNotice("");
    try {
      const result = await apiSend<{ ok: boolean; deleted: number }>("/api/lessons", "DELETE");
      await Promise.all([loadLessons(), loadLessonStats()]);
      setLessonNotice(`已清空 ${result.deleted} 条避雷记录`);
    } catch (err) {
      setLessonNotice(err instanceof Error ? err.message : "清空失败");
    } finally {
      setClearingLessons(false);
    }
  };

  const handleLessonStatus = async (id: number, status: string) => {
    try {
      await apiSend<RewriteLesson>(`/api/lessons/${id}`, "PUT", { status });
      await Promise.all([loadLessons(), loadLessonStats()]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "更新失败");
    }
  };

  if (authLoading) {
    return <div className="py-10 text-center text-sm text-ink-500">加载中…</div>;
  }

  if (!user?.is_admin) {
    return (
      <div className="mx-auto max-w-md rounded-xl border border-ink-200 bg-white p-6 text-center shadow-card">
        <p className="text-sm text-ink-600">避雷库仅管理员可访问。</p>
        <Link
          href="/"
          className="mt-4 inline-block rounded-lg bg-accent-600 px-4 py-2 text-sm font-medium text-white hover:bg-accent-700"
        >
          返回工作台
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-ink-200 bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-ink-900">避雷库</h1>
            <p className="mt-1 text-sm text-ink-500">
              每次改写用本地模型逐句算困惑度，从低困惑度句子里提取 AI 高频词语、固定搭配和连接词；同一表达重复出现后才启用，作为禁用词写入提示词（最多 50 条）。
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                loadLessons();
                loadLessonStats();
              }}
              className="rounded-lg border border-ink-200 px-3 py-1.5 text-sm text-ink-700 hover:bg-ink-50"
            >
              刷新
            </button>
            <button
              type="button"
              onClick={handleClearLessons}
              disabled={clearingLessons}
              className="rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
            >
              {clearingLessons ? "清空中…" : "清空避雷库"}
            </button>
          </div>
        </div>
        {lessonNotice && (
          <div className="mt-3 rounded-lg border border-ink-200 bg-ink-50 px-3 py-2 text-xs text-ink-600">
            {lessonNotice}
          </div>
        )}
        {error && (
          <div className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </div>
        )}
        <div className="mt-4 rounded-lg bg-ink-50 px-3 py-2 text-xs text-ink-500">
          阈值已固定：达标 45、重写 2 次、严重标记 20。同一词语、搭配或连词出现在 2 个以上低困惑度句子后才启用；只出现一次时先进入观察中。
        </div>
        {lessonStats && (
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-md bg-ink-100 px-2 py-1 text-ink-600">
              总条目 <strong className="text-ink-900">{lessonStats.total}</strong>
            </span>
            <span className="rounded-md bg-emerald-50 px-2 py-1 text-emerald-700">
              已启用 {lessonStats.active}
            </span>
            <span className="rounded-md bg-amber-50 px-2 py-1 text-amber-700">
              观察中 {lessonStats.candidate}
            </span>
            <span className="rounded-md bg-ink-100 px-2 py-1 text-ink-500">
              已忽略 {lessonStats.ignored}
            </span>
            <span className="rounded-md bg-sky-50 px-2 py-1 text-sky-700">
              词语 {lessonStats.words}
            </span>
            <span className="rounded-md bg-sky-50 px-2 py-1 text-sky-700">
              搭配 {lessonStats.collocations}
            </span>
            <span className="rounded-md bg-sky-50 px-2 py-1 text-sky-700">
              连词 {lessonStats.connectors}
            </span>
            {lessonStats.legacy > 0 && (
              <span className="rounded-md bg-amber-50 px-2 py-1 text-amber-700">
                旧模板 {lessonStats.legacy}
              </span>
            )}
          </div>
        )}
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            value={lessonQuery}
            onChange={(event) => setLessonQuery(event.target.value)}
            placeholder="搜索词语、搭配或连词…"
            className="min-w-[180px] flex-1 rounded-lg border border-ink-200 px-3 py-1.5 text-sm outline-none focus:border-accent-500"
          />
          <select
            value={lessonStatus}
            onChange={(event) => setLessonStatus(event.target.value)}
            className="rounded-lg border border-ink-200 bg-white px-2 py-1.5 text-sm"
          >
            <option value="">全部状态</option>
            {Object.entries(LESSON_STATUSES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <select
            value={lessonOutcome}
            onChange={(event) => setLessonOutcome(event.target.value)}
            className="rounded-lg border border-ink-200 bg-white px-2 py-1.5 text-sm"
          >
            <option value="">全部结果</option>
            {Object.entries(LESSON_OUTCOMES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <select
            value={lessonCategory}
            onChange={(event) => setLessonCategory(event.target.value)}
            className="rounded-lg border border-ink-200 bg-white px-2 py-1.5 text-sm"
          >
            <option value="">全部类型</option>
            {Object.entries(LESSON_CATEGORIES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
        <div className="mt-3 space-y-2">
          {lessons.length === 0 && (
            <div className="rounded-lg bg-ink-50 px-3 py-2 text-xs text-ink-500">
              暂无避雷记录
            </div>
          )}
          {lessons.map((item) => (
            <div key={item.id} className="rounded-lg border border-ink-100 px-3 py-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-400">
                    <span className="rounded bg-ink-100 px-1.5 py-0.5 text-ink-600">
                      {LESSON_CATEGORIES[item.category] ?? item.category}
                    </span>
                    {item.kind !== "lexical" && (
                      <span className="rounded bg-amber-50 px-1.5 py-0.5 text-amber-700">
                        旧模板
                      </span>
                    )}
                    <span>{LESSON_STATUSES[item.status] ?? item.status}</span>
                    {item.kind === "lexical" ? (
                      <span>出现 {item.hits} 次</span>
                    ) : (
                      <span className={outcomeClass(item.outcome)}>
                        {LESSON_OUTCOMES[item.outcome] ?? item.outcome}
                      </span>
                    )}
                    <span>困惑度 {item.perplexity}</span>
                    {item.last_seen_at && (
                      <span>最近 {new Date(item.last_seen_at).toLocaleString("zh-CN")}</span>
                    )}
                  </div>
                  <div className="mt-1 text-sm font-medium text-ink-800">
                    {item.kind === "lexical"
                      ? item.pattern
                      : item.template || item.pattern || item.sentence}
                  </div>
                  {item.kind === "lexical" && item.sentence && (
                    <div className="mt-1 line-clamp-2 text-xs text-ink-400">
                      例句：{item.sentence}
                    </div>
                  )}
                  {item.strategy && (
                    <div className="mt-1 text-xs text-accent-700">
                      策略：{item.strategy}
                    </div>
                  )}
                  {item.note && <div className="mt-1 text-xs text-ink-400">{item.note}</div>}
                </div>
                <div className="flex shrink-0 gap-2">
                  {item.status === "active" ? (
                    <button
                      type="button"
                      onClick={() => handleLessonStatus(item.id, "ignored")}
                      className="rounded-md border border-ink-200 px-2 py-1 text-xs text-ink-600 hover:bg-ink-50"
                    >
                      忽略
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleLessonStatus(item.id, "active")}
                      className="rounded-md border border-ink-200 px-2 py-1 text-xs text-ink-600 hover:bg-ink-50"
                    >
                      启用
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteLesson(item.id)}
                    className="rounded-md border border-ink-200 px-2 py-1 text-xs text-ink-600 hover:bg-ink-50"
                  >
                    删除
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
