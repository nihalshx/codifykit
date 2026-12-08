import { redirect } from "next/navigation";
import AdminView from "@/views/AdminView";
import { adminConfigured, isAdmin, login } from "@/lib/auth";

async function signIn(form: FormData) {
  "use server";
  const ok = await login(String(form.get("password") || ""));
  redirect(ok ? "/admin" : "/admin?error=1");
}

const box = { width: "100%", boxSizing: "border-box", minHeight: 52, border: "1.5px solid #e6e6e6", borderRadius: 14, padding: "11px 14px", font: "400 16px var(--font-inter), sans-serif" } as const;

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await isAdmin()) return <AdminView />;
  const configured = await adminConfigured();
  const { error } = await searchParams;
  return (
    <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <form action={signIn} style={{ width: "min(420px, 100%)", background: "#fff", border: "1px solid #efefef", borderRadius: 30, padding: 32, display: "flex", flexDirection: "column", gap: 16 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/brand/codifykit-logo-black.svg" alt="Codifykit" width={113} height={26} style={{ height: 26, width: "auto", alignSelf: "flex-start" }} />
        <h1 style={{ margin: "10px 0 0", font: "700 34px/1 var(--font-grotesk), sans-serif", letterSpacing: "-0.04em" }}>Admin</h1>
        {configured ? (
          <>
            <label style={{ display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 600 }}>Password<input type="password" name="password" required autoFocus autoComplete="current-password" style={box} /></label>
            {error && <p role="alert" style={{ margin: 0, fontSize: 14, color: "#b3261e", fontWeight: 600 }}>That password is not right.</p>}
            <button type="submit" style={{ minHeight: 52, borderRadius: 999, border: 0, background: "#141414", color: "#fff", font: "600 15px var(--font-inter), sans-serif", cursor: "pointer" }}>Sign in</button>
          </>
        ) : (
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: "#5f5f5f" }}>Admin is locked. Set the <b>ADMIN_PASSWORD</b> and <b>ADMIN_SESSION_SECRET</b> secrets (see the README), or put this page behind Cloudflare Access.</p>
        )}
      </form>
    </main>
  );
}
