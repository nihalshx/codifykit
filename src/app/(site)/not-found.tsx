import Link from "next/link";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <section style={{ minHeight: "calc(100vh / var(--z, 1))", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, padding: "0 var(--pad) 120px", textAlign: "center" }}>
      <h1 style={{ margin: 0, font: "600 clamp(64px,12vw,180px)/0.9 var(--font-grotesk), sans-serif", letterSpacing: "-0.04em" }}>
        Not <span style={{ fontFamily: "var(--font-serif), serif", fontStyle: "italic", fontWeight: 400 }}>here.</span>
      </h1>
      <p style={{ margin: 0, maxWidth: 420, fontSize: 18, lineHeight: 1.6, color: "#3f3f3f" }}>That page does not exist. Kitto the cat can take you back.</p>
      <Link href="/" style={{ background: "#141414", color: "#fff", textDecoration: "none", borderRadius: 999, padding: "0 24px", minHeight: 50, display: "inline-flex", alignItems: "center", fontWeight: 600 }}>Back to home</Link>
    </section>
  );
}
