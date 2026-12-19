"use client";

import { useCallback, useRef, useState } from "react";
import { FileText, UploadCloud, Sparkles, ShieldCheck, Clock3, FileCheck2, X, Loader2, Check, MessageCircle, Send, Download, RotateCcw, ChevronRight, Zap, BookOpen, ListChecks, Lightbulb } from "lucide-react";
import ReactMarkdown from "react-markdown";

type Summary = { summary: string; fileId: string; fileName: string; pages?: number | null };
type Message = { role: "user" | "assistant"; content: string };

const formatSize = (bytes: number) => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

export default function Home() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<Summary | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);

  const acceptFile = (candidate?: File) => {
    setError("");
    if (!candidate) return;
    if (candidate.type !== "application/pdf" && !candidate.name.toLowerCase().endsWith(".pdf")) {
      setError("Please select a PDF file.");
      return;
    }
    if (candidate.size > 4 * 1024 * 1024) {
      setError("This starter is configured for PDFs up to 4 MB to work reliably on serverless hosting. Increase the limit when deploying on infrastructure that supports larger uploads.");
      return;
    }
    setFile(candidate);
    setResult(null);
    setMessages([]);
  };

  const summarize = async () => {
    if (!file) return;
    setLoading(true); setError(""); setProgress("Uploading your PDF securely…");
    try {
      const body = new FormData(); body.append("file", file);
      const response = await fetch("/api/summarize", { method: "POST", body });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not summarize this PDF.");
      setProgress("Preparing your document insights…");
      setResult({ summary: data.summary, fileId: data.fileId, fileName: file.name, pages: data.pages ?? null });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
    } finally { setLoading(false); setProgress(""); }
  };

  const ask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!result || !question.trim() || asking) return;
    const prompt = question.trim();
    setQuestion("");
    setMessages(m => [...m, { role: "user", content: prompt }]);
    setAsking(true);
    try {
      const response = await fetch("/api/ask", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fileId: result.fileId, question: prompt }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Unable to answer that question.");
      setMessages(m => [...m, { role: "assistant", content: data.answer }]);
    } catch (e) {
      setMessages(m => [...m, { role: "assistant", content: e instanceof Error ? e.message : "Something went wrong." }]);
    } finally { setAsking(false); }
  };

  const reset = () => { setFile(null); setResult(null); setMessages([]); setQuestion(""); setError(""); if (inputRef.current) inputRef.current.value = ""; };

  const downloadSummary = () => {
    if (!result) return;
    const blob = new Blob([`# ${result.fileName}\n\n${result.summary}`], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = `${result.fileName.replace(/\.pdf$/i, "")}-summary.md`; a.click(); URL.revokeObjectURL(url);
  };

  const onDrop = useCallback((e: React.DragEvent) => { e.preventDefault(); setDragging(false); acceptFile(e.dataTransfer.files?.[0]); }, []);

  return (
    <main className="min-h-screen">
      <header className="border-b border-slate-200/80 bg-white/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="#" className="flex items-center gap-3 no-underline">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#6257E8] text-white shadow-lg shadow-violet-200"><FileText size={21}/></span>
            <span><span className="block text-[17px] font-extrabold tracking-tight text-ink">PDFPilot<span className="text-brand"> AI</span></span><span className="block text-[10px] font-semibold uppercase tracking-[.18em] text-slate-400">Document intelligence</span></span>
          </a>
          <div className="hidden items-center gap-6 text-sm font-medium text-slate-500 sm:flex"><a href="#how" className="hover:text-brand">How it works</a><a href="#privacy" className="hover:text-brand">Privacy</a><span className="rounded-full border border-violet-100 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">AI-powered workspace</span></div>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-5 pb-12 pt-12 lg:px-8 lg:pt-16">
        {!result ? (
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-100 bg-white px-4 py-2 text-xs font-bold text-violet-700 shadow-sm"><Sparkles size={14}/> YOUR DOCUMENTS, UNDERSTOOD</div>
            <h1 className="text-4xl font-black leading-[1.12] tracking-tight text-ink sm:text-6xl">Turn lengthy PDFs into <span className="bg-gradient-to-r from-[#6257E8] to-[#9A68E8] bg-clip-text text-transparent">clear insights.</span></h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-500 sm:text-lg">Upload a document. Get an executive summary, key takeaways and actionable insights — in seconds.</p>

            <div className={`drop-zone mt-10 rounded-[28px] border-2 border-dashed bg-white p-7 shadow-soft sm:p-11 ${dragging ? "dragging border-brand" : "border-slate-200"}`} onDragOver={e => {e.preventDefault(); setDragging(true);}} onDragLeave={() => setDragging(false)} onDrop={onDrop}>
              <input ref={inputRef} type="file" accept="application/pdf,.pdf" className="hidden" onChange={e => acceptFile(e.target.files?.[0])}/>
              {!file ? <>
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-brand"><UploadCloud size={30}/></div>
                <h2 className="mt-5 text-xl font-bold text-ink">Drop your PDF here</h2>
                <p className="mt-2 text-sm text-slate-400">or choose a file from your device</p>
                <button onClick={() => inputRef.current?.click()} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-[#5146d4]"> <UploadCloud size={17}/> Choose PDF</button>
                <p className="mt-5 text-xs text-slate-400">PDF only · Up to 4 MB · Your file is processed securely</p>
              </> : <>
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600"><FileCheck2 size={29}/></div>
                <h2 className="mt-4 text-lg font-bold text-ink">Your document is ready</h2>
                <div className="mx-auto mt-4 flex max-w-md items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 text-left">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-rose-500"><FileText size={21}/></span>
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-slate-700">{file.name}</span><span className="text-xs text-slate-400">{formatSize(file.size)} · PDF document</span></span>
                  <button onClick={reset} aria-label="Remove file" className="rounded-lg p-2 text-slate-400 hover:bg-white hover:text-rose-500"><X size={17}/></button>
                </div>
                <button disabled={loading} onClick={summarize} className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-brand px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-[#5146d4] disabled:cursor-not-allowed disabled:opacity-70">{loading ? <><Loader2 size={17} className="animate-spin"/> {progress || "Analyzing…"}</> : <><Sparkles size={17}/> Generate AI summary</>}</button>
              </>}
              {loading && <div className="mx-auto mt-5 h-1.5 max-w-xs overflow-hidden rounded-full bg-violet-100"><div className="h-full w-2/3 animate-pulse rounded-full bg-brand"/></div>}
              {error && <p role="alert" className="mx-auto mt-5 max-w-lg rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</p>}
            </div>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 text-xs font-medium text-slate-400"><span className="flex items-center gap-2"><ShieldCheck size={15} className="text-emerald-500"/> Private by design</span><span className="flex items-center gap-2"><Zap size={15} className="text-amber-500"/> Fast AI analysis</span><span className="flex items-center gap-2"><Clock3 size={15}/> Save hours of reading</span></div>
          </div>
        ) : (
          <div className="mx-auto max-w-6xl">
            <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
              <div><div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-600"><span className="h-2 w-2 rounded-full bg-emerald-500"/> Analysis complete</div><h1 className="mt-2 text-3xl font-black tracking-tight text-ink">Your document brief</h1><p className="mt-1 text-sm text-slate-500">{result.fileName}{result.pages ? ` · ${result.pages} pages` : ""}</p></div>
              <div className="flex gap-2"><button onClick={downloadSummary} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:border-brand hover:text-brand"><Download size={16}/> Export summary</button><button onClick={reset} className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5146d4]"><RotateCcw size={16}/> New PDF</button></div>
            </div>
            <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
              <section className="rounded-2xl border border-slate-100 bg-white p-6 shadow-soft sm:p-8">
                <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-5"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-brand"><BookOpen size={20}/></span><div><h2 className="font-bold text-ink">AI executive summary</h2><p className="text-xs text-slate-400">A structured overview of your PDF</p></div></div>
                <article className="markdown"><ReactMarkdown>{result.summary}</ReactMarkdown></article>
                <div className="mt-7 rounded-xl border border-amber-100 bg-amber-50/70 p-4 text-xs leading-5 text-amber-800"><strong>Review note:</strong> AI-generated summaries can miss context. Verify important figures, dates and decisions against the original document.</div>
              </section>
              <aside className="space-y-5">
                <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-soft"><div className="flex items-center gap-2 font-bold text-ink"><MessageCircle size={18} className="text-brand"/> Ask this document</div><p className="mt-2 text-sm leading-6 text-slate-500">Have a question? Get an answer grounded in the uploaded PDF.</p>
                  <div className="mt-4 space-y-3">{messages.map((m,i)=><div key={i} className={`rounded-xl p-3 text-sm leading-6 ${m.role === "user" ? "ml-5 bg-violet-50 text-violet-900" : "mr-3 bg-slate-50 text-slate-600"}`}><div className="mb-1 text-[10px] font-bold uppercase tracking-wider opacity-60">{m.role === "user" ? "You" : "PDFPilot AI"}</div>{m.content}</div>)}{asking && <div className="flex items-center gap-2 text-xs text-slate-400"><Loader2 size={14} className="animate-spin"/> Searching your document…</div>}</div>
                  <form onSubmit={ask} className="mt-4 flex gap-2"><input value={question} onChange={e=>setQuestion(e.target.value)} placeholder="Ask anything…" className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-violet-100" /><button disabled={!question.trim() || asking} aria-label="Send question" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand text-white hover:bg-[#5146d4] disabled:opacity-40"><Send size={16}/></button></form>
                  <div className="mt-3 flex flex-wrap gap-2">{["What are the key risks?","List the action items","Explain the conclusion"].map(q=><button key={q} onClick={()=>setQuestion(q)} className="rounded-full border border-slate-200 px-3 py-1.5 text-[11px] font-medium text-slate-500 hover:border-brand hover:text-brand">{q}</button>)}</div>
                </div>
                <div className="rounded-2xl bg-[#211D49] p-5 text-white"><div className="flex items-center gap-2 text-sm font-bold"><Lightbulb size={17} className="text-amber-300"/> Pro tip</div><p className="mt-2 text-sm leading-6 text-violet-100/80">Ask specific questions such as “What are the payment terms?” or “Summarise the recommendations for leadership.”</p></div>
              </aside>
            </div>
          </div>
        )}
      </section>

      {!result && <section id="how" className="mx-auto max-w-7xl px-5 pb-16 pt-4 lg:px-8"><div className="mb-8 text-center"><p className="text-xs font-bold uppercase tracking-[.2em] text-brand">Simple by design</p><h2 className="mt-2 text-2xl font-black tracking-tight text-ink">From PDF to clarity in three steps</h2></div><div className="grid gap-4 md:grid-cols-3">{[{icon:UploadCloud,title:"Upload your PDF",desc:"Drag and drop a report, contract, paper or presentation saved as PDF."},{icon:Sparkles,title:"AI reads and analyses",desc:"The AI reviews the document and identifies its central ideas and details."},{icon:ListChecks,title:"Get useful answers",desc:"Read a structured brief, export it, or ask follow-up questions."}].map((s,i)=><div key={s.title} className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"><div className="flex items-center justify-between"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-brand"><s.icon size={21}/></span><span className="text-sm font-bold text-slate-300">0{i+1}</span></div><h3 className="mt-5 font-bold text-ink">{s.title}</h3><p className="mt-2 text-sm leading-6 text-slate-500">{s.desc}</p></div>)}</div></section>}

      <footer id="privacy" className="border-t border-slate-200 bg-white"><div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-7 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between lg:px-8"><span>© {new Date().getFullYear()} PDFPilot AI. Built for smarter document workflows.</span><span className="flex items-center gap-2"><ShieldCheck size={14}/> Files are processed by the configured AI provider. Review your data-retention policy before commercial launch.</span></div></footer>
    </main>
  );
}
