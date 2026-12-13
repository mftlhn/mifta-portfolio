import Link from "next/link";

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 18,
        padding: "48px 24px",
        textAlign: "center",
        background: "var(--pg-bg)",
        color: "var(--pg-text)",
        fontFamily: "'Segoe UI', system-ui, sans-serif",
      }}
    >
      <span style={{ fontSize: 72, fontWeight: 900, lineHeight: 1 }}>404</span>

      <h1 style={{ fontSize: 26, fontWeight: 900, margin: 0 }}>
        Halaman tidak ditemukan
      </h1>

      <p style={{ color: "var(--pg-muted)", maxWidth: 420, lineHeight: 1.7, margin: 0 }}>
        URL yang kamu buka tidak ada atau sudah dipindahkan.
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 12, justifyContent: "center" }}>
        <Link
          href="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "10px 22px",
            border: "2.5px solid var(--pg-line)",
            borderRadius: 12,
            background: "#F5A623",
            color: "#111",
            fontWeight: 800,
            textDecoration: "none",
            boxShadow: "3px 3px 0 var(--pg-shadow-btn)",
          }}
        >
          Kembali ke beranda
        </Link>

        <Link
          href="/blog"
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "10px 22px",
            border: "2.5px solid var(--pg-line)",
            borderRadius: 12,
            background: "var(--pg-surface)",
            color: "var(--pg-text)",
            fontWeight: 800,
            textDecoration: "none",
            boxShadow: "3px 3px 0 var(--pg-shadow-btn)",
          }}
        >
          Baca catatan
        </Link>
      </div>
    </main>
  );
}
