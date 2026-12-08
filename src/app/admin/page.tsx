import { redirect } from "next/navigation";
import { create } from "qrcode/lib/core/qrcode.js";
import AdminView from "@/views/AdminView";
import { adminConfigured, cancelSignIn, isAdmin, login, signInStep, verifyCode } from "@/lib/auth";
import { otpauthUrl } from "@/lib/totp";
import { SITE } from "@/lib/site";

async function signIn(form: FormData) {
  "use server";
  const ok = await login(String(form.get("password") || ""));
  redirect(ok ? "/admin" : "/admin?error=password");
}
async function checkCode(form: FormData) {
  "use server";
  const r = await verifyCode(String(form.get("code") || ""));
  redirect(r === "ok" || r === "expired" ? "/admin" : "/admin?error=" + r);
}
async function startOver() {
  "use server";
  await cancelSignIn();
  redirect("/admin");
}

/** The setup key as a QR code, drawn as one SVG path. */
function Qr({ text }: { text: string }) {
  const m = create(text, { errorCorrectionLevel: "M" }).modules, n = m.size, q = 2;
  let d = "";
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m.get(r, c)) d += `M${c + q} ${r + q}h1v1h-1z`;
  return (
    <svg viewBox={`0 0 ${n + q * 2} ${n + q * 2}`} width={196} height={196} role="img" aria-label="QR code to add Codifykit Website Admin to your authenticator app" shapeRendering="crispEdges" style={{ alignSelf: "center", background: "#fff", borderRadius: 14, border: "1px solid #efefef" }}>
      <path d={d} fill="#141414" />
    </svg>
  );
}

const box = { width: "100%", boxSizing: "border-box", minHeight: 52, border: "1.5px solid #e6e6e6", borderRadius: 14, padding: "11px 14px", font: "400 16px var(--font-inter), sans-serif" } as const;
const btn = { minHeight: 52, borderRadius: 999, border: 0, background: "#141414", color: "#fff", font: "600 15px var(--font-inter), sans-serif", cursor: "pointer" } as const;
const note = { margin: 0, fontSize: 15, lineHeight: 1.6, color: "#5f5f5f" } as const;
const alert = { margin: 0, fontSize: 14, color: "#b3261e", fontWeight: 600 } as const;
const label = { display: "flex", flexDirection: "column", gap: 6, fontSize: 14, fontWeight: 600 } as const;
const link = { border: 0, background: "transparent", padding: 0, alignSelf: "flex-start", font: "500 14px var(--font-inter), sans-serif", color: "#5f5f5f", textDecoration: "underline", cursor: "pointer" } as const;
const ERR: Record<string, string> = {
  password: "That password is not right.",
  bad: "That code is not right. Check the app and try the newest code.",
  locked: "Too many wrong codes. Wait 10 minutes, then try again.",
};

function CodeField() {
  return (
    <label style={label}>6-digit code
      <input name="code" required autoFocus inputMode="numeric" pattern="[0-9 ]{6,7}" maxLength={7} autoComplete="one-time-code" style={{ ...box, fontSize: 24, letterSpacing: "0.3em", fontVariantNumeric: "tabular-nums" }} />
    </label>
  );
}

export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (await isAdmin()) return <AdminView />;
  const configured = await adminConfigured();
  const at = await signInStep();
  const { error } = await searchParams;
  const msg = error ? ERR[error] : undefined;
  return (
    <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }}>
      <div style={{ width: "min(420px, 100%)", background: "#fff", border: "1px solid #efefef", borderRadius: 30, padding: 32, display: "flex", flexDirection: "column", gap: 16 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/assets/brand/codifykit-logo-black.svg" alt="Codifykit" width={113} height={26} style={{ height: 26, width: "auto", alignSelf: "flex-start" }} />
        <h1 style={{ margin: "10px 0 0", font: "700 34px/1 var(--font-grotesk), sans-serif", letterSpacing: "-0.04em" }}>Admin</h1>
        {!configured ? (
          <p style={note}>Admin is locked. Set the <b>ADMIN_PASSWORD</b> and <b>ADMIN_SESSION_SECRET</b> secrets (see the README), or put this page behind Cloudflare Access.</p>
        ) : at.step === "password" ? (
          <form action={signIn} style={{ display: "contents" }}>
            <label style={label}>Password<input type="password" name="password" required autoFocus autoComplete="current-password" style={box} /></label>
            {msg && <p role="alert" style={alert}>{msg}</p>}
            <button type="submit" style={btn}>Continue</button>
          </form>
        ) : (
          <>
            <form action={checkCode} style={{ display: "contents" }}>
              {at.step === "setup" ? (
                <>
                  <p style={note}><b style={{ color: "#141414" }}>Set up two-step sign-in.</b> Open Google Authenticator, Microsoft Authenticator or Authy on your phone, add an account and scan this code.</p>
                  <Qr text={otpauthUrl(at.key, SITE.email, "Codifykit Website Admin")} />
                  <p style={{ ...note, fontSize: 13 }}>Cannot scan? Enter this key by hand:<br /><code style={{ font: "600 14px ui-monospace, SFMono-Regular, Menlo, monospace", color: "#141414", wordBreak: "break-all" }}>{at.key.replace(/(.{4})/g, "$1 ").trim()}</code></p>
                  <p style={note}>Then type the 6-digit code the app shows.</p>
                </>
              ) : (
                <p style={note}>Enter the code from your authenticator app.</p>
              )}
              <CodeField />
              {msg && <p role="alert" style={alert}>{msg}</p>}
              <button type="submit" style={btn}>{at.step === "setup" ? "Turn on and sign in" : "Sign in"}</button>
            </form>
            <form action={startOver} style={{ display: "contents" }}><button type="submit" style={link}>Start over</button></form>
          </>
        )}
      </div>
    </main>
  );
}
