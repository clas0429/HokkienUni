"use client";

import { useState } from "react";

type ReportType = "wording" | "translation" | "pronunciation" | "explanation";

export function ReportDialog({ context, onClose }: {
  context: { storyId: string; episodeId: string; lineId: string; explanation?: boolean };
  onClose: () => void;
}) {
  const [issueType, setIssueType] = useState<ReportType>(context.explanation ? "explanation" : "wording");
  const [details, setDetails] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...context, issueType, details }),
      });
      if (!response.ok) {
        const result = await response.json().catch(() => null) as { message?: string } | null;
        throw new Error(result?.message ?? "回報未能送出，請重試。");
      }
      setSent(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "回報未能送出，請重試。");
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="pause-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget && !pending) onClose(); }}>
      <section className="pause-dialog report-dialog" role="dialog" aria-modal="true" aria-labelledby="report-title">
        <h2 id="report-title">回報台詞問題</h2>
        {sent ? <><p role="status">感謝回報，我們已收到這則台詞問題。</p><button className="primary-action" type="button" onClick={onClose}>關閉</button></> : (
          <form onSubmit={submit}>
            <label>問題類型
              <select value={issueType} onChange={(event) => setIssueType(event.target.value as ReportType)}>
                <option value="wording">用字</option><option value="translation">翻譯</option><option value="pronunciation">發音</option>
                {context.explanation && <option value="explanation">說明</option>}
              </select>
            </label>
            <label>補充說明（選填）<textarea value={details} maxLength={2000} onChange={(event) => setDetails(event.target.value)} /></label>
            <p className="setup-note">將匿名附上此台詞的識別資料，不會附上帳號或聯絡方式。</p>
            {error && <p className="error-message" role="alert">{error}</p>}
            <div className="entry-actions"><button className="primary-action" type="submit" disabled={pending}>{pending ? "正在送出…" : "匿名送出"}</button><button className="secondary-action" type="button" onClick={onClose} disabled={pending}>取消</button></div>
          </form>
        )}
      </section>
    </div>
  );
}
