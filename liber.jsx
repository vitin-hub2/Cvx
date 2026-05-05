import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";

// ─── ICONS (inline SVG components) ─────────────────────────────────────────
const Icon = ({ path, size = 18, strokeWidth = 1.5, className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round"
    strokeLinejoin="round" className={className}>
    <path d={path} />
  </svg>
);

const Icons = {
  book:     "M4 19.5A2.5 2.5 0 016.5 17H20M4 19.5A2.5 2.5 0 014 17V5a2 2 0 012-2h14a2 2 0 012 2v12M4 19.5V21m16-1.5V21",
  sparkle:  "M9.937 15.5A2 2 0 008.5 14.063l-6.135-1.582a.5.5 0 010-.962L8.5 9.936A2 2 0 009.937 8.5l1.582-6.135a.5.5 0 01.963 0L14.063 8.5A2 2 0 0115.5 9.937l6.135 1.581a.5.5 0 010 .964L15.5 14.063a2 2 0 00-1.437 1.437l-1.582 6.135a.5.5 0 01-.963 0z",
  chevron:  "M9 18l6-6-6-6",
  download: "M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3",
  edit:     "M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z",
  plus:     "M12 5v14M5 12h14",
  check:    "M20 6L9 17l-5-5",
  loader:   "M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83",
  close:    "M18 6L6 18M6 6l12 12",
  layout:   "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  list:     "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
  home:     "M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10",
  settings: "M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-2 2 2 2 0 01-2-2v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 01-2-2 2 2 0 012-2h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 010-2.83 2 2 0 012.83 0l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 012-2 2 2 0 012 2v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 0 2 2 0 010 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 012 2 2 2 0 01-2 2h-.09a1.65 1.65 0 00-1.51 1z",
  arrow:    "M5 12h14M12 5l7 7-7 7",
  eye:      "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 100 6 3 3 0 000-6z",
  trash:    "M3 6h18M8 6V4h8v2M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6",
};

// ─── TOAST SYSTEM ────────────────────────────────────────────────────────────
const ToastContext = { toasts: [], listeners: [] };
const toast = (msg, type = "success") => {
  const id = Date.now();
  ToastContext.toasts = [...ToastContext.toasts, { id, msg, type }];
  ToastContext.listeners.forEach(fn => fn(ToastContext.toasts));
  setTimeout(() => {
    ToastContext.toasts = ToastContext.toasts.filter(t => t.id !== id);
    ToastContext.listeners.forEach(fn => fn(ToastContext.toasts));
  }, 3500);
};

function ToastContainer() {
  const [toasts, setToasts] = useState([]);
  useEffect(() => {
    ToastContext.listeners.push(setToasts);
    return () => { ToastContext.listeners = ToastContext.listeners.filter(f => f !== setToasts); };
  }, []);
  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2 pointer-events-none">
      <AnimatePresence>
        {toasts.map(t => (
          <motion.div key={t.id}
            initial={{ opacity: 0, x: 60, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 60, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            style={{
              background: t.type === "error" ? "#0f172a" : "#ffffff",
              color: t.type === "error" ? "#ffffff" : "#0f172a",
              border: `1px solid ${t.type === "error" ? "#334155" : "#e2e8f0"}`,
              padding: "12px 18px", borderRadius: "12px",
              fontSize: "13px", fontWeight: 500,
              boxShadow: "0 8px 32px rgba(0,0,0,0.12)",
              display: "flex", alignItems: "center", gap: "8px",
              pointerEvents: "all", minWidth: "200px"
            }}>
            <Icon path={t.type === "error" ? Icons.close : Icons.check} size={14} />
            {t.msg}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

// ─── CLAUDE API ──────────────────────────────────────────────────────────────
async function callClaude(prompt, system = "") {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: system || "You are an expert e-book author and content strategist. Always respond in the same language the user writes in.",
      messages: [{ role: "user", content: prompt }]
    })
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || "API Error");
  return data.content.map(b => b.text || "").join("");
}

// ─── SKELETON ────────────────────────────────────────────────────────────────
function Skeleton({ w = "100%", h = 16, rounded = 8 }) {
  return (
    <motion.div
      style={{ width: w, height: h, borderRadius: rounded, background: "linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%)", backgroundSize: "200% 100%" }}
      animate={{ backgroundPosition: ["200% 0", "-200% 0"] }}
      transition={{ duration: 1.8, repeat: Infinity, ease: "linear" }}
    />
  );
}

// ─── PDF EXPORT ──────────────────────────────────────────────────────────────
function exportToPDF(title, chapters) {
  const content = `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8">
<title>${title}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700&family=EB+Garamond:ital,wght@0,400;0,500;1,400&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'EB Garamond', serif; background: #fff; color: #0f172a; }
  .cover { min-height: 100vh; display: flex; flex-direction: column; justify-content: center; align-items: center; text-align: center; padding: 60px; border-bottom: 1px solid #e2e8f0; page-break-after: always; }
  .cover h1 { font-family: 'Playfair Display', serif; font-size: 52px; font-weight: 700; letter-spacing: -1px; line-height: 1.1; margin-bottom: 24px; }
  .cover .subtitle { font-size: 16px; color: #64748b; letter-spacing: 2px; text-transform: uppercase; }
  .toc { padding: 60px; page-break-after: always; }
  .toc h2 { font-family: 'Playfair Display', serif; font-size: 28px; margin-bottom: 32px; padding-bottom: 16px; border-bottom: 1px solid #e2e8f0; }
  .toc-item { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px dotted #e2e8f0; font-size: 15px; }
  .chapter { padding: 60px; page-break-after: always; }
  .chapter-num { font-size: 11px; letter-spacing: 3px; text-transform: uppercase; color: #94a3b8; margin-bottom: 12px; }
  .chapter h2 { font-family: 'Playfair Display', serif; font-size: 36px; font-weight: 700; line-height: 1.2; margin-bottom: 32px; padding-bottom: 20px; border-bottom: 1px solid #e2e8f0; }
  .chapter-content { font-size: 16px; line-height: 1.9; color: #1e293b; white-space: pre-wrap; }
  .chapter-content p { margin-bottom: 1.2em; }
  @media print { body { -webkit-print-color-adjust: exact; } }
</style>
</head>
<body>
<div class="cover">
  <div class="subtitle">E-Book</div>
  <h1>${title}</h1>
  <div class="subtitle">Generated with LIBER · ${new Date().getFullYear()}</div>
</div>
<div class="toc">
  <h2>Contents</h2>
  ${chapters.map((c, i) => `<div class="toc-item"><span>${i + 1}. ${c.title}</span><span>${i + 1}</span></div>`).join("")}
</div>
${chapters.map((c, i) => `
<div class="chapter">
  <div class="chapter-num">Chapter ${i + 1}</div>
  <h2>${c.title}</h2>
  <div class="chapter-content">${(c.content || "").split("\n").filter(Boolean).map(p => `<p>${p}</p>`).join("")}</div>
</div>`).join("")}
</body>
</html>`;

  const win = window.open("", "_blank");
  win.document.write(content);
  win.document.close();
  setTimeout(() => { win.focus(); win.print(); }, 500);
}

// ─── LANDING PAGE ────────────────────────────────────────────────────────────
function LandingPage({ onEnter }) {
  const [inputVal, setInputVal] = useState("");

  return (
    <div style={{ minHeight: "100vh", background: "#ffffff", fontFamily: "'Playfair Display', 'Georgia', serif" }}>
      {/* Navbar */}
      <motion.nav initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
        style={{ padding: "24px 48px", display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid #f1f5f9", position: "sticky", top: 0, background: "rgba(255,255,255,0.92)", backdropFilter: "blur(16px)", zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 32, height: 32, background: "#0f172a", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Icon path={Icons.book} size={16} style={{ color: "#fff" }} className="text-white" />
          </div>
          <span style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.5px", color: "#0f172a" }}>LIBER</span>
        </div>
        <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <span style={{ fontSize: 13, color: "#64748b", cursor: "pointer", fontFamily: "system-ui" }}>Features</span>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            onClick={onEnter}
            style={{ padding: "10px 22px", background: "#0f172a", color: "#fff", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "system-ui" }}>
            Start Writing
          </motion.button>
        </div>
      </motion.nav>

      {/* Hero */}
      <div style={{ maxWidth: 900, margin: "0 auto", padding: "100px 24px 80px", textAlign: "center" }}>
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 14px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 100, marginBottom: 32, fontSize: 12, color: "#64748b", fontFamily: "system-ui" }}>
            <Icon path={Icons.sparkle} size={12} /> AI-Powered E-Book Generation
          </div>
        </motion.div>

        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          style={{ fontSize: "clamp(48px, 7vw, 88px)", fontWeight: 700, lineHeight: 1.05, letterSpacing: "-3px", color: "#0f172a", marginBottom: 28 }}>
          Your ideas,<br />
          <em style={{ fontStyle: "italic", color: "#475569" }}>bound forever.</em>
        </motion.h1>

        <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          style={{ fontSize: 18, color: "#64748b", lineHeight: 1.7, marginBottom: 48, maxWidth: 520, margin: "0 auto 48px", fontFamily: "system-ui", fontWeight: 400 }}>
          Transform any concept into a professionally structured e-book in minutes. 
          AI-crafted outlines, rich chapters, and publication-ready PDF export.
        </motion.p>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <motion.button whileHover={{ scale: 1.02, boxShadow: "0 12px 40px rgba(15,23,42,0.25)" }}
            whileTap={{ scale: 0.98 }} onClick={onEnter}
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "16px 32px", background: "#0f172a", color: "#fff", border: "none", borderRadius: 14, fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "system-ui" }}>
            <Icon path={Icons.sparkle} size={16} /> Generate My E-Book
          </motion.button>
          <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "16px 32px", background: "#fff", color: "#0f172a", border: "1.5px solid #e2e8f0", borderRadius: 14, fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "system-ui" }}>
            <Icon path={Icons.eye} size={16} /> See Demo
          </motion.button>
        </motion.div>

        {/* Preview mockup */}
        <motion.div initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6, type: "spring", stiffness: 80 }}
          style={{ marginTop: 80, background: "#0f172a", borderRadius: 20, padding: 2, boxShadow: "0 40px 100px rgba(15,23,42,0.3)", maxWidth: 780, margin: "80px auto 0" }}>
          <div style={{ background: "#1e293b", borderRadius: 18, overflow: "hidden" }}>
            {/* Mock toolbar */}
            <div style={{ padding: "14px 20px", borderBottom: "1px solid #334155", display: "flex", alignItems: "center", gap: 8 }}>
              {["#ef4444","#f59e0b","#22c55e"].map(c => <div key={c} style={{ width: 10, height: 10, borderRadius: "50%", background: c }} />)}
              <div style={{ flex: 1, background: "#0f172a", borderRadius: 6, height: 24, marginLeft: 8 }} />
            </div>
            {/* Mock content */}
            <div style={{ display: "flex", minHeight: 320 }}>
              <div style={{ width: 220, borderRight: "1px solid #334155", padding: 16 }}>
                <div style={{ fontSize: 10, letterSpacing: 2, color: "#475569", textTransform: "uppercase", marginBottom: 12, fontFamily: "system-ui" }}>Outline</div>
                {["Introduction","Chapter 1","Chapter 2","Chapter 3","Conclusion"].map((c, i) => (
                  <div key={i} style={{ padding: "8px 10px", marginBottom: 4, borderRadius: 6, background: i === 1 ? "#334155" : "transparent", fontSize: 12, color: i === 1 ? "#f1f5f9" : "#64748b", fontFamily: "system-ui" }}>{c}</div>
                ))}
              </div>
              <div style={{ flex: 1, padding: 24 }}>
                <div style={{ color: "#94a3b8", fontSize: 10, letterSpacing: 2, textTransform: "uppercase", marginBottom: 12, fontFamily: "system-ui" }}>Chapter 1</div>
                <div style={{ color: "#f1f5f9", fontSize: 22, fontWeight: 700, marginBottom: 16, lineHeight: 1.3 }}>The Foundation<br />of Everything</div>
                {[80, 100, 60, 90, 45].map((w, i) => (
                  <div key={i} style={{ height: 8, background: "#334155", borderRadius: 4, marginBottom: 8, width: `${w}%` }} />
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Features strip */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
        style={{ borderTop: "1px solid #f1f5f9", padding: "60px 48px", display: "flex", justifyContent: "center", gap: 48, flexWrap: "wrap" }}>
        {[
          { icon: Icons.sparkle, label: "AI Outline", desc: "Smart chapter structure" },
          { icon: Icons.edit, label: "Rich Editor", desc: "Inline editing & review" },
          { icon: Icons.download, label: "PDF Export", desc: "Print-ready formatting" },
        ].map((f, i) => (
          <motion.div key={i} whileHover={{ y: -4 }} style={{ textAlign: "center", maxWidth: 160 }}>
            <div style={{ width: 48, height: 48, background: "#f8fafc", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px", border: "1px solid #e2e8f0" }}>
              <Icon path={f.icon} size={20} />
            </div>
            <div style={{ fontSize: 14, fontWeight: 700, color: "#0f172a", marginBottom: 4, fontFamily: "system-ui" }}>{f.label}</div>
            <div style={{ fontSize: 13, color: "#94a3b8", fontFamily: "system-ui" }}>{f.desc}</div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}

// ─── DASHBOARD ───────────────────────────────────────────────────────────────
function Dashboard({ books, onNewBook, onOpenBook, onDeleteBook }) {
  return (
    <div style={{ flex: 1, padding: "40px 48px", overflowY: "auto" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 48 }}>
          <div>
            <h1 style={{ fontSize: 36, fontWeight: 700, letterSpacing: "-1.5px", color: "#0f172a", marginBottom: 8 }}>
              Your Library
            </h1>
            <p style={{ color: "#94a3b8", fontSize: 14, fontFamily: "system-ui" }}>
              {books.length} {books.length === 1 ? "e-book" : "e-books"} created
            </p>
          </div>
          <motion.button whileHover={{ scale: 1.02, boxShadow: "0 8px 28px rgba(15,23,42,0.2)" }}
            whileTap={{ scale: 0.98 }} onClick={onNewBook}
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "13px 24px", background: "#0f172a", color: "#fff", border: "none", borderRadius: 12, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "system-ui" }}>
            <Icon path={Icons.plus} size={16} /> New E-Book
          </motion.button>
        </div>

        {books.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: "center", padding: "100px 24px" }}>
            <div style={{ width: 72, height: 72, background: "#f8fafc", borderRadius: 20, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px", border: "1px solid #e2e8f0" }}>
              <Icon path={Icons.book} size={32} />
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 700, color: "#0f172a", marginBottom: 10 }}>No e-books yet</h2>
            <p style={{ color: "#94a3b8", fontSize: 14, marginBottom: 28, fontFamily: "system-ui" }}>Start by creating your first e-book with AI</p>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={onNewBook}
              style={{ padding: "12px 28px", background: "#0f172a", color: "#fff", border: "none", borderRadius: 10, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "system-ui" }}>
              Create First E-Book
            </motion.button>
          </motion.div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 20 }}>
            {books.map((book, i) => (
              <motion.div key={book.id}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                whileHover={{ y: -4, boxShadow: "0 16px 48px rgba(15,23,42,0.12)" }}
                style={{ background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 16, overflow: "hidden", cursor: "pointer" }}>
                {/* Book cover */}
                <div onClick={() => onOpenBook(book)} style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)", padding: "32px 24px 24px", minHeight: 140, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                  <div style={{ fontSize: 10, color: "#475569", letterSpacing: 2, textTransform: "uppercase", marginBottom: 8, fontFamily: "system-ui" }}>E-BOOK</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "#f8fafc", lineHeight: 1.3, letterSpacing: "-0.5px" }}>{book.title}</div>
                </div>
                {/* Meta */}
                <div style={{ padding: "16px 20px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
                    <span style={{ fontSize: 12, color: "#94a3b8", fontFamily: "system-ui" }}>
                      {book.chapters?.length || 0} chapters
                    </span>
                    <span style={{ fontSize: 11, color: "#cbd5e1", fontFamily: "system-ui" }}>
                      {new Date(book.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      onClick={() => onOpenBook(book)}
                      style={{ flex: 1, padding: "9px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer", color: "#0f172a", fontFamily: "system-ui" }}>
                      Open
                    </motion.button>
                    <motion.button whileHover={{ scale: 1.02, background: "#fef2f2" }} whileTap={{ scale: 0.98 }}
                      onClick={(e) => { e.stopPropagation(); onDeleteBook(book.id); }}
                      style={{ padding: "9px 12px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, cursor: "pointer", color: "#94a3b8" }}>
                      <Icon path={Icons.trash} size={14} />
                    </motion.button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── NEW BOOK MODAL ──────────────────────────────────────────────────────────
function NewBookModal({ onClose, onCreate }) {
  const [step, setStep] = useState("input"); // input | generating | outline
  const [topic, setTopic] = useState("");
  const [outline, setOutline] = useState([]);
  const [bookTitle, setBookTitle] = useState("");
  const [editingIdx, setEditingIdx] = useState(null);

  const generateOutline = async () => {
    if (!topic.trim()) return;
    setStep("generating");
    try {
      const result = await callClaude(
        `Create a professional e-book outline for the topic: "${topic}".
        
        Return ONLY a JSON object with this exact structure (no markdown, no explanation):
        {
          "title": "E-book title here",
          "chapters": [
            {"title": "Chapter title", "description": "Brief one-line description"},
            ...
          ]
        }
        
        Include 5-7 chapters. Make it compelling and well-structured.`,
        "You are an expert e-book author. Return ONLY valid JSON, no markdown backticks."
      );
      
      let parsed;
      try {
        const clean = result.replace(/```json|```/g, "").trim();
        parsed = JSON.parse(clean);
      } catch {
        const match = result.match(/\{[\s\S]*\}/);
        if (match) parsed = JSON.parse(match[0]);
        else throw new Error("Could not parse outline");
      }
      
      setBookTitle(parsed.title);
      setOutline(parsed.chapters || []);
      setStep("outline");
    } catch (e) {
      toast("Failed to generate outline. Try again.", "error");
      setStep("input");
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.5)", backdropFilter: "blur(8px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200, padding: 24 }}>
      <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
        style={{ background: "#fff", borderRadius: 20, width: "100%", maxWidth: 580, maxHeight: "85vh", overflow: "hidden", display: "flex", flexDirection: "column" }}>
        
        {/* Header */}
        <div style={{ padding: "24px 28px 20px", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2 style={{ fontSize: 20, fontWeight: 700, letterSpacing: "-0.5px", color: "#0f172a" }}>
              {step === "outline" ? "Review Outline" : "New E-Book"}
            </h2>
            <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 2, fontFamily: "system-ui" }}>
              {step === "outline" ? "Edit chapters before generating" : "Describe your e-book topic"}
            </p>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", padding: 6, color: "#94a3b8" }}>
            <Icon path={Icons.close} size={18} />
          </button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: "auto", padding: "24px 28px" }}>
          {step === "input" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: "#0f172a", display: "block", marginBottom: 8, fontFamily: "system-ui" }}>
                What's your e-book about?
              </label>
              <textarea
                value={topic}
                onChange={e => setTopic(e.target.value)}
                placeholder="e.g. A practical guide to building healthy morning habits for busy professionals..."
                rows={4}
                style={{ width: "100%", padding: "14px 16px", border: "1.5px solid #e2e8f0", borderRadius: 12, fontSize: 14, fontFamily: "system-ui", color: "#0f172a", resize: "vertical", outline: "none", lineHeight: 1.6, boxSizing: "border-box" }}
                onFocus={e => e.target.style.borderColor = "#0f172a"}
                onBlur={e => e.target.style.borderColor = "#e2e8f0"}
              />
              <p style={{ fontSize: 12, color: "#94a3b8", marginTop: 8, fontFamily: "system-ui" }}>
                Be specific — the more context you give, the better the outline.
              </p>
            </motion.div>
          )}

          {step === "generating" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ padding: "20px 0" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
                <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}>
                  <Icon path={Icons.loader} size={20} />
                </motion.div>
                <span style={{ fontSize: 14, color: "#475569", fontFamily: "system-ui" }}>Crafting your outline…</span>
              </div>
              {[...Array(6)].map((_, i) => (
                <div key={i} style={{ marginBottom: 16 }}>
                  <Skeleton w={`${40 + Math.random() * 40}%`} h={14} rounded={6} />
                  <div style={{ marginTop: 6 }}>
                    <Skeleton w="100%" h={10} rounded={4} />
                  </div>
                </div>
              ))}
            </motion.div>
          )}

          {step === "outline" && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 6, fontFamily: "system-ui", textTransform: "uppercase", letterSpacing: 1 }}>Title</label>
                <input value={bookTitle} onChange={e => setBookTitle(e.target.value)}
                  style={{ width: "100%", padding: "12px 14px", border: "1.5px solid #e2e8f0", borderRadius: 10, fontSize: 16, fontFamily: "Georgia, serif", fontWeight: 700, color: "#0f172a", outline: "none", boxSizing: "border-box" }} />
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 12, fontFamily: "system-ui", textTransform: "uppercase", letterSpacing: 1 }}>Chapters ({outline.length})</label>
                {outline.map((ch, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
                    style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "12px 14px", background: "#f8fafc", borderRadius: 10, marginBottom: 8, border: "1px solid #e2e8f0" }}>
                    <span style={{ fontSize: 11, color: "#94a3b8", fontFamily: "system-ui", paddingTop: 2, minWidth: 20, textAlign: "right" }}>{i + 1}.</span>
                    <div style={{ flex: 1 }}>
                      {editingIdx === i ? (
                        <input autoFocus value={ch.title}
                          onChange={e => { const n = [...outline]; n[i] = { ...n[i], title: e.target.value }; setOutline(n); }}
                          onBlur={() => setEditingIdx(null)} onKeyDown={e => e.key === "Enter" && setEditingIdx(null)}
                          style={{ width: "100%", border: "none", background: "none", fontSize: 14, fontWeight: 600, color: "#0f172a", outline: "none", fontFamily: "system-ui" }} />
                      ) : (
                        <div style={{ fontSize: 14, fontWeight: 600, color: "#0f172a", fontFamily: "system-ui", cursor: "text" }}
                          onClick={() => setEditingIdx(i)}>{ch.title}</div>
                      )}
                      <div style={{ fontSize: 12, color: "#94a3b8", marginTop: 2, fontFamily: "system-ui" }}>{ch.description}</div>
                    </div>
                    <button onClick={() => setEditingIdx(i)} style={{ background: "none", border: "none", cursor: "pointer", color: "#cbd5e1", padding: 2 }}>
                      <Icon path={Icons.edit} size={13} />
                    </button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: "16px 28px", borderTop: "1px solid #f1f5f9", display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button onClick={onClose}
            style={{ padding: "11px 20px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer", color: "#64748b", fontFamily: "system-ui" }}>
            Cancel
          </button>
          {step === "input" && (
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={generateOutline} disabled={!topic.trim()}
              style={{ display: "flex", alignItems: "center", gap: 8, padding: "11px 22px", background: topic.trim() ? "#0f172a" : "#e2e8f0", color: topic.trim() ? "#fff" : "#94a3b8", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: topic.trim() ? "pointer" : "not-allowed", fontFamily: "system-ui" }}>
              <Icon path={Icons.sparkle} size={14} /> Generate Outline
            </motion.button>
          )}
          {step === "outline" && (
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => { onCreate({ title: bookTitle, chapters: outline.map(c => ({ ...c, content: "" })) }); onClose(); }}
              style={{ display: "flex", alignItems: "center", gap: 8, padding: "11px 22px", background: "#0f172a", color: "#fff", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "system-ui" }}>
              <Icon path={Icons.arrow} size={14} /> Start Writing
            </motion.button>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── EDITOR ──────────────────────────────────────────────────────────────────
function Editor({ book, onUpdate, onBack }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [generating, setGenerating] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const [localBook, setLocalBook] = useState(book);

  const activeChapter = localBook.chapters[activeIdx];

  const generateChapter = async () => {
    if (!activeChapter || generating) return;
    setGenerating(true);
    try {
      const outline = localBook.chapters.map((c, i) => `${i + 1}. ${c.title}`).join("\n");
      const content = await callClaude(
        `Write the full content for Chapter ${activeIdx + 1}: "${activeChapter.title}" of the e-book titled "${localBook.title}".
        
        E-book outline for context:
        ${outline}
        
        Write 4-6 substantial paragraphs. Be informative, engaging, and professional. 
        Use natural paragraph breaks. Do NOT include the chapter title or number in the response.`
      );
      const updated = { ...localBook };
      updated.chapters[activeIdx] = { ...activeChapter, content };
      setLocalBook(updated);
      onUpdate(updated);
      toast("Chapter generated!");
    } catch {
      toast("Generation failed. Try again.", "error");
    }
    setGenerating(false);
  };

  const updateContent = (content) => {
    const updated = { ...localBook };
    updated.chapters[activeIdx] = { ...activeChapter, content };
    setLocalBook(updated);
    onUpdate(updated);
  };

  const allGenerated = localBook.chapters.every(c => c.content);
  const generatedCount = localBook.chapters.filter(c => c.content).length;

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Editor header */}
      <div style={{ padding: "16px 24px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between", background: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <button onClick={onBack} style={{ display: "flex", alignItems: "center", gap: 6, background: "none", border: "none", cursor: "pointer", color: "#64748b", fontSize: 13, fontFamily: "system-ui" }}>
            ← Back
          </button>
          <div style={{ width: 1, height: 20, background: "#e2e8f0" }} />
          {editingTitle ? (
            <input autoFocus value={localBook.title}
              onChange={e => setLocalBook({ ...localBook, title: e.target.value })}
              onBlur={() => { setEditingTitle(false); onUpdate(localBook); }}
              onKeyDown={e => e.key === "Enter" && setEditingTitle(false)}
              style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.5px", border: "none", outline: "none", color: "#0f172a" }} />
          ) : (
            <h2 onClick={() => setEditingTitle(true)} style={{ fontSize: 16, fontWeight: 700, letterSpacing: "-0.5px", color: "#0f172a", cursor: "text" }}>
              {localBook.title}
            </h2>
          )}
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          <span style={{ fontSize: 12, color: "#94a3b8", fontFamily: "system-ui" }}>
            {generatedCount}/{localBook.chapters.length} chapters
          </span>
          {allGenerated && (
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => { exportToPDF(localBook.title, localBook.chapters); toast("PDF export opened!"); }}
              style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 18px", background: "#0f172a", color: "#fff", border: "none", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "system-ui" }}>
              <Icon path={Icons.download} size={14} /> Export PDF
            </motion.button>
          )}
        </div>
      </div>

      {/* Editor body */}
      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        {/* Sidebar - Outline */}
        <div style={{ width: 260, borderRight: "1px solid #f1f5f9", padding: "20px 16px", overflowY: "auto", background: "#fafafa" }}>
          <div style={{ fontSize: 10, color: "#94a3b8", letterSpacing: 2, textTransform: "uppercase", marginBottom: 16, paddingLeft: 8, fontFamily: "system-ui" }}>
            Outline
          </div>
          {localBook.chapters.map((ch, i) => (
            <motion.button key={i} whileHover={{ x: 2 }}
              onClick={() => setActiveIdx(i)}
              style={{
                width: "100%", textAlign: "left", padding: "10px 12px", borderRadius: 10, marginBottom: 4,
                background: i === activeIdx ? "#0f172a" : "transparent",
                color: i === activeIdx ? "#fff" : "#475569",
                border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 10
              }}>
              <div style={{ width: 6, height: 6, borderRadius: "50%", background: ch.content ? (i === activeIdx ? "#fff" : "#22c55e") : (i === activeIdx ? "#475569" : "#cbd5e1"), flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 600, fontFamily: "system-ui", lineHeight: 1.3 }}>{ch.title}</div>
                <div style={{ fontSize: 11, opacity: 0.6, marginTop: 2, fontFamily: "system-ui" }}>
                  {ch.content ? `${ch.content.split(" ").length} words` : "Not written"}
                </div>
              </div>
            </motion.button>
          ))}

          {/* Progress */}
          <div style={{ marginTop: 24, padding: "14px 12px", background: "#f1f5f9", borderRadius: 10 }}>
            <div style={{ fontSize: 11, color: "#64748b", marginBottom: 8, fontFamily: "system-ui" }}>Progress</div>
            <div style={{ background: "#e2e8f0", borderRadius: 100, height: 6, overflow: "hidden" }}>
              <motion.div
                animate={{ width: `${(generatedCount / localBook.chapters.length) * 100}%` }}
                style={{ height: "100%", background: "#0f172a", borderRadius: 100 }}
                transition={{ type: "spring", stiffness: 100 }}
              />
            </div>
            <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 6, fontFamily: "system-ui" }}>
              {generatedCount} of {localBook.chapters.length} complete
            </div>
          </div>
        </div>

        {/* Content area */}
        <div style={{ flex: 1, overflowY: "auto", padding: "40px 48px", background: "#fff" }}>
          <div style={{ maxWidth: 680, margin: "0 auto" }}>
            <div style={{ fontSize: 11, color: "#94a3b8", letterSpacing: 2, textTransform: "uppercase", marginBottom: 8, fontFamily: "system-ui" }}>
              Chapter {activeIdx + 1}
            </div>
            <h2 style={{ fontSize: 36, fontWeight: 700, letterSpacing: "-1px", color: "#0f172a", marginBottom: 32, lineHeight: 1.2 }}>
              {activeChapter?.title}
            </h2>
            <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: 32 }}>
              {generating ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24, color: "#64748b", fontFamily: "system-ui", fontSize: 13 }}>
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}>
                      <Icon path={Icons.loader} size={16} />
                    </motion.div>
                    Writing chapter…
                  </div>
                  {[...Array(5)].map((_, i) => (
                    <div key={i} style={{ marginBottom: 20 }}>
                      <Skeleton w="100%" h={12} rounded={4} />
                      <div style={{ height: 6 }} />
                      <Skeleton w="95%" h={12} rounded={4} />
                      <div style={{ height: 6 }} />
                      <Skeleton w={`${70 + Math.random() * 25}%`} h={12} rounded={4} />
                    </div>
                  ))}
                </motion.div>
              ) : activeChapter?.content ? (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                  <textarea
                    value={activeChapter.content}
                    onChange={e => updateContent(e.target.value)}
                    style={{ width: "100%", minHeight: 400, border: "none", outline: "none", fontSize: 16, lineHeight: 1.85, color: "#334155", fontFamily: "'EB Garamond', Georgia, serif", resize: "none", background: "transparent", boxSizing: "border-box" }}
                  />
                </motion.div>
              ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  style={{ textAlign: "center", padding: "60px 0" }}>
                  <div style={{ width: 56, height: 56, background: "#f8fafc", borderRadius: 16, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", border: "1px solid #e2e8f0" }}>
                    <Icon path={Icons.sparkle} size={24} />
                  </div>
                  <p style={{ color: "#64748b", marginBottom: 20, fontSize: 15, fontFamily: "system-ui" }}>
                    Ready to write this chapter with AI
                  </p>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={generateChapter}
                    style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "13px 26px", background: "#0f172a", color: "#fff", border: "none", borderRadius: 12, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "system-ui" }}>
                    <Icon path={Icons.sparkle} size={15} /> Generate Chapter
                  </motion.button>
                </motion.div>
              )}

              {activeChapter?.content && !generating && (
                <div style={{ marginTop: 32, paddingTop: 24, borderTop: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={generateChapter}
                    style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 16px", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer", color: "#0f172a", fontFamily: "system-ui" }}>
                    <Icon path={Icons.sparkle} size={13} /> Regenerate
                  </motion.button>
                  {activeIdx < localBook.chapters.length - 1 && (
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      onClick={() => setActiveIdx(activeIdx + 1)}
                      style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 16px", background: "#0f172a", color: "#fff", border: "none", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "system-ui" }}>
                      Next Chapter <Icon path={Icons.chevron} size={13} />
                    </motion.button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── SIDEBAR ─────────────────────────────────────────────────────────────────
function Sidebar({ view, onNav }) {
  const navItems = [
    { id: "dashboard", icon: Icons.home, label: "Library" },
    { id: "settings", icon: Icons.settings, label: "Settings" },
  ];
  return (
    <div style={{ width: 60, background: "#0f172a", display: "flex", flexDirection: "column", alignItems: "center", padding: "20px 0", gap: 4, flexShrink: 0 }}>
      <div style={{ marginBottom: 24, cursor: "pointer" }} onClick={() => onNav("dashboard")}>
        <div style={{ width: 32, height: 32, background: "#1e293b", borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon path={Icons.book} size={16} className="text-slate-400" style={{ color: "#94a3b8" }} />
        </div>
      </div>
      {navItems.map(item => (
        <motion.button key={item.id} whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
          onClick={() => onNav(item.id)}
          title={item.label}
          style={{ width: 40, height: 40, borderRadius: 10, background: view === item.id ? "#1e293b" : "transparent", border: "none", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: view === item.id ? "#f1f5f9" : "#475569" }}>
          <Icon path={item.icon} size={18} />
        </motion.button>
      ))}
    </div>
  );
}

// ─── SETTINGS VIEW ───────────────────────────────────────────────────────────
function SettingsView() {
  return (
    <div style={{ flex: 1, padding: "40px 48px" }}>
      <div style={{ maxWidth: 520 }}>
        <h1 style={{ fontSize: 32, fontWeight: 700, letterSpacing: "-1px", color: "#0f172a", marginBottom: 8 }}>Settings</h1>
        <p style={{ color: "#94a3b8", fontSize: 14, marginBottom: 40, fontFamily: "system-ui" }}>Configure your LIBER workspace</p>
        {[
          { title: "AI Model", desc: "claude-sonnet-4-20250514", badge: "Active" },
          { title: "Export Format", desc: "PDF (Print-ready)", badge: "Default" },
          { title: "Auto-save", desc: "Saves every 30 seconds", badge: "On" },
        ].map((s, i) => (
          <div key={i} style={{ padding: "20px 0", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 14, fontWeight: 600, color: "#0f172a", marginBottom: 4, fontFamily: "system-ui" }}>{s.title}</div>
              <div style={{ fontSize: 13, color: "#94a3b8", fontFamily: "system-ui" }}>{s.desc}</div>
            </div>
            <span style={{ fontSize: 11, background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 100, padding: "4px 10px", color: "#64748b", fontFamily: "system-ui" }}>{s.badge}</span>
          </div>
        ))}
        <div style={{ marginTop: 40, padding: "20px", background: "#f8fafc", borderRadius: 14, border: "1px solid #e2e8f0" }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a", marginBottom: 4, fontFamily: "system-ui" }}>About LIBER</div>
          <div style={{ fontSize: 13, color: "#94a3b8", fontFamily: "system-ui", lineHeight: 1.6 }}>
            Professional AI-powered e-book generation platform. Transform ideas into publish-ready books.
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── APP ROOT ────────────────────────────────────────────────────────────────
export default function App() {
  const [appView, setAppView] = useState("landing"); // landing | app
  const [sideView, setSideView] = useState("dashboard"); // dashboard | settings
  const [books, setBooks] = useState(() => {
    try { return JSON.parse(localStorage.getItem("liber_books") || "[]"); } catch { return []; }
  });
  const [activeBook, setActiveBook] = useState(null);
  const [showNewModal, setShowNewModal] = useState(false);

  const saveBooks = (updated) => {
    setBooks(updated);
    localStorage.setItem("liber_books", JSON.stringify(updated));
  };

  const handleCreate = (bookData) => {
    const newBook = { id: Date.now().toString(), createdAt: new Date().toISOString(), ...bookData };
    saveBooks([...books, newBook]);
    setActiveBook(newBook);
    setSideView("editor");
    toast("E-book created!");
  };

  const handleDelete = (id) => {
    saveBooks(books.filter(b => b.id !== id));
    toast("E-book deleted");
  };

  const handleUpdate = (updated) => {
    const newBooks = books.map(b => b.id === updated.id ? updated : b);
    saveBooks(newBooks);
    setActiveBook(updated);
  };

  if (appView === "landing") {
    return (
      <>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=EB+Garamond:ital,wght@0,400;0,500;1,400&display=swap'); * { box-sizing: border-box; } body { margin: 0; }`}</style>
        <LandingPage onEnter={() => setAppView("app")} />
        <ToastContainer />
      </>
    );
  }

  return (
    <>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=EB+Garamond:ital,wght@0,400;0,500;1,400&display=swap'); * { box-sizing: border-box; } body { margin: 0; }`}</style>
      <div style={{ display: "flex", height: "100vh", overflow: "hidden", background: "#ffffff", fontFamily: "'Playfair Display', Georgia, serif" }}>
        <Sidebar view={sideView === "editor" ? "dashboard" : sideView} onNav={(v) => { setSideView(v); setActiveBook(null); }} />
        <AnimatePresence mode="wait">
          {sideView === "editor" && activeBook ? (
            <motion.div key="editor" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
              <Editor book={activeBook} onUpdate={handleUpdate} onBack={() => { setSideView("dashboard"); setActiveBook(null); }} />
            </motion.div>
          ) : sideView === "settings" ? (
            <motion.div key="settings" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ flex: 1, overflowY: "auto" }}>
              <SettingsView />
            </motion.div>
          ) : (
            <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ flex: 1, overflowY: "auto" }}>
              <Dashboard books={books} onNewBook={() => setShowNewModal(true)}
                onOpenBook={(b) => { setActiveBook(b); setSideView("editor"); }}
                onDeleteBook={handleDelete} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showNewModal && (
          <NewBookModal onClose={() => setShowNewModal(false)} onCreate={handleCreate} />
        )}
      </AnimatePresence>

      <ToastContainer />
    </>
  );
}
