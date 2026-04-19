"use client";
import React from "react";
import { useT, Logo, Button, TextField, Icon, AppCtx } from "./shared";

// participant.jsx — mobile-first check-in flow
// States: checking | entering | success | expired | already

export default function Participant({ session, settings, state = "entering", onStateChange }) {
  const t = useT();
  const [name, setName] = React.useState("");
  const [error, setError] = React.useState(null);

  const submit = () => {
    const n = (name || "").trim();
    if (!n) return;
    if (settings.nameFormat) {
      try {
        const re = new RegExp(settings.nameFormat);
        if (!re.test(n)) { setError(t("nameFormatError")); return; }
      } catch (_) { /* invalid regex — skip */ }
    }
    if (session.attendees.some(a => a.name === n)) {
      onStateChange("already", n);
      return;
    }
    session.addAttendee(n, "scan");
    onStateChange("success", n);
  };

  // Checking splash — auto-advance in real prototype (but here we let user-control)
  if (state === "checking") return <StateChecking t={t}/>;
  if (state === "expired") return <StateExpired t={t} onRetry={() => onStateChange("entering")}/>;
  if (state === "success") return <StateSuccess t={t} eventName={session.name} name={session.lastAddedName || name || "—"}/>;
  if (state === "already") return <StateAlready t={t} name={session.lastAddedName || name || "—"} onRetry={() => { setName(""); onStateChange("entering"); }}/>;

  // default: entering
  return (
    <ParticipantShell>
      <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: "36px 24px 24px" }}>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: 6, alignSelf: "flex-start",
          padding: "4px 10px", borderRadius: 999,
          background: "oklch(0.94 0.05 145)", color: "oklch(0.35 0.12 145)",
          fontSize: 11, fontWeight: 500, marginBottom: 18,
        }}>
          <span style={{ width: 6, height: 6, borderRadius: "50%", background: "oklch(0.55 0.16 145)" }}/>
          Valid QR
        </div>

        <div style={{
          fontSize: 11, letterSpacing: 2, textTransform: "uppercase",
          color: "var(--ink-faint)", marginBottom: 8,
        }}>{t("checkingInTo") || "Checking in to"}</div>
        <h1 style={{
          fontFamily: "var(--font-display)",
          fontSize: 30, fontWeight: 600, letterSpacing: -0.8,
          lineHeight: 1.1, color: "var(--ink)",
          marginBottom: 32, textWrap: "balance",
        }}>{session.name}</h1>

        <label style={{
          fontSize: 12, color: "var(--ink-dim)", marginBottom: 8,
        }}>{t("yourName")}</label>
        <TextField
          size="lg"
          value={name}
          autoFocus
          onChange={(v) => { setName(v); setError(null); }}
          placeholder="———"
          onKeyDown={e => { if (e.key === "Enter") submit(); }}
        />
        {settings.nameFormat && (
          <div style={{
            marginTop: 8, fontSize: 11, color: "var(--ink-faint)",
            fontFamily: "var(--font-mono)",
          }}>
            format: <span style={{ color: "var(--ink-dim)" }}>{settings.nameFormat}</span>
          </div>
        )}
        {error && (
          <div style={{ marginTop: 8, fontSize: 13, color: "var(--err)" }}>
            {error}
          </div>
        )}

        <div style={{ flex: 1 }}/>

        <Button variant="accent" size="lg" onClick={submit} style={{ width: "100%" }}>
          {t("submit")}
        </Button>
      </div>
    </ParticipantShell>
  );
}

function ParticipantShell({ children }) {
  return (
    <div style={{
      position: "relative", height: "100%", width: "100%",
      background: "var(--bg)",
      display: "flex", flexDirection: "column",
    }}>
      {/* top brand strip */}
      <div style={{
        padding: "16px 24px 0", display: "flex", alignItems: "center", justifyContent: "space-between",
      }}>
        <Logo size={14}/>
        <span style={{ fontSize: 11, color: "var(--ink-faint)", fontFamily: "var(--font-mono)" }}>
          imhere.app
        </span>
      </div>
      {children}
    </div>
  );
}

function StateChecking({ t }) {
  return (
    <ParticipantShell>
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", gap: 18,
      }}>
        <div style={{
          width: 60, height: 60, borderRadius: "50%",
          border: "2px solid var(--rule-strong)",
          borderTopColor: "var(--accent)",
          animation: "spin 0.9s linear infinite",
        }}/>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={{ color: "var(--ink-dim)", fontSize: 14 }}>{t("checkingQr")}…</div>
      </div>
    </ParticipantShell>
  );
}

function StateSuccess({ t, eventName, name }) {
  return (
    <ParticipantShell>
      <div className="fade-in" style={{
        flex: 1, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", padding: 32, textAlign: "center",
      }}>
        <div style={{
          width: 88, height: 88, borderRadius: "50%",
          background: "var(--accent)",
          display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: 26,
        }}>
          <svg width="44" height="44" viewBox="0 0 20 20" fill="none"
               stroke="var(--accent-fg)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 10.5l4 4 8-9"/>
          </svg>
        </div>
        <div style={{
          fontSize: 11, letterSpacing: 2, textTransform: "uppercase",
          color: "var(--ink-faint)", marginBottom: 10,
        }}>{t("checkedIn")}</div>
        <div style={{
          fontFamily: "var(--font-display)",
          fontSize: 26, fontWeight: 600, letterSpacing: -0.6,
          color: "var(--ink)", marginBottom: 14,
          textWrap: "balance", maxWidth: 280,
        }}>
          {eventName}
        </div>
        <div style={{
          fontSize: 15, color: "var(--ink-dim)",
          marginBottom: 18,
        }}>
          <span style={{ color: "var(--ink)", fontWeight: 500 }}>{name}</span>
        </div>
        <div style={{
          fontSize: 13, color: "var(--ink-faint)",
          textWrap: "balance", maxWidth: 260,
        }}>
          {typeof t("welcomeTo") === "function" ? t("welcomeTo")(eventName) : t("welcomeTo")}
        </div>
      </div>
    </ParticipantShell>
  );
}

function StateExpired({ t, onRetry }) {
  return (
    <ParticipantShell>
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", padding: 32, textAlign: "center",
      }}>
        <div style={{
          width: 72, height: 72, borderRadius: 18,
          background: "oklch(0.96 0.04 25)",
          color: "var(--err)",
          display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: 26,
        }}>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1"/>
            <rect x="14" y="3" width="7" height="7" rx="1"/>
            <rect x="3" y="14" width="7" height="7" rx="1"/>
            <path d="M14 14v2m0 2v3m3-7h2m2 0h0m-4 4h3m-3 3h4"/>
            <circle cx="12" cy="12" r="11" strokeDasharray="1.5 3" opacity="0.35"/>
          </svg>
        </div>
        <div style={{
          fontFamily: "var(--font-display)",
          fontSize: 22, fontWeight: 600, letterSpacing: -0.4,
          color: "var(--ink)", marginBottom: 8,
        }}>
          {t("expiredTitle")}
        </div>
        <div style={{
          fontSize: 14, color: "var(--ink-dim)", maxWidth: 260,
          marginBottom: 24, textWrap: "balance",
        }}>
          {t("expiredBody")}
        </div>
        <Button variant="primary" size="md" onClick={onRetry}>{t("tryAgain")}</Button>
      </div>
    </ParticipantShell>
  );
}

function StateAlready({ t, name, onRetry }) {
  return (
    <ParticipantShell>
      <div style={{
        flex: 1, display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center", padding: 32, textAlign: "center",
      }}>
        <div style={{
          width: 72, height: 72, borderRadius: 18,
          background: "oklch(0.96 0.04 60)",
          color: "oklch(0.5 0.16 60)",
          display: "flex", alignItems: "center", justifyContent: "center",
          marginBottom: 26,
        }}>
          <Icon name="flag" size={30}/>
        </div>
        <div style={{
          fontFamily: "var(--font-display)",
          fontSize: 22, fontWeight: 600, letterSpacing: -0.4,
          color: "var(--ink)", marginBottom: 8,
        }}>
          {t("already")}
        </div>
        <div style={{
          fontSize: 14, color: "var(--ink-dim)", marginBottom: 24,
        }}>
          <span className="mono">{name}</span>
        </div>
        <Button variant="secondary" size="md" onClick={onRetry}>{t("tryAgain")}</Button>
      </div>
    </ParticipantShell>
  );
}

