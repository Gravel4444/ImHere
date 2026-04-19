"use client";
import React from "react";
import { useT, Logo, Button, TextField, Icon, AppCtx } from "./shared";

// host-settings.jsx — settings overlay

export default function HostSettings({ settings, onChange, onClose, onExport, attendees, onRemove }) {
  const t = useT();
  const [local, setLocal] = React.useState(settings);
  const [regexError, setRegexError] = React.useState(null);

  const update = (k, v) => setLocal(s => ({ ...s, [k]: v }));

  // Validate regex as they type
  React.useEffect(() => {
    if (!local.nameFormat) { setRegexError(null); return; }
    try { new RegExp(local.nameFormat); setRegexError(null); }
    catch (e) { setRegexError(e.message); }
  }, [local.nameFormat]);

  const save = () => {
    onChange(local);
    onClose();
  };

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 100,
      background: "rgba(8,10,14,0.38)",
      backdropFilter: "blur(4px)",
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 40,
    }} onClick={onClose}>
      <div onClick={e => e.stopPropagation()}
           style={{
             width: "min(720px, 100%)", maxHeight: "86vh",
             background: "var(--bg-elev)",
             border: "1px solid var(--rule-strong)",
             borderRadius: 20, overflow: "hidden",
             display: "flex", flexDirection: "column",
             boxShadow: "0 40px 100px rgba(0,0,0,0.18)",
           }}
           className="fade-in">
        {/* Header */}
        <header style={{
          padding: "20px 24px", borderBottom: "1px solid var(--rule)",
          display: "flex", justifyContent: "space-between", alignItems: "center",
        }}>
          <h2 style={{
            fontSize: 17, fontWeight: 600, letterSpacing: -0.3, color: "var(--ink)",
          }}>{t("settingsTitle")}</h2>
          <button onClick={onClose}
                  style={{ border: "none", background: "transparent", padding: 6, display: "flex", color: "var(--ink-dim)" }}>
            <Icon name="x" size={18}/>
          </button>
        </header>

        {/* Body */}
        <div style={{ flex: 1, overflow: "auto", padding: "8px 0" }}>
          {/* QR interval */}
          <Row label={t("qrInterval")} hint={`${local.qrInterval}${t("seconds")}`}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, width: "100%" }}>
              <input
                type="range" min={3} max={60} step={1}
                value={local.qrInterval}
                onChange={e => update("qrInterval", Number(e.target.value))}
                style={{ flex: 1, accentColor: "var(--accent)" }}
              />
              <span className="mono" style={{
                minWidth: 56, textAlign: "right",
                fontSize: 14, color: "var(--ink)",
                fontVariantNumeric: "tabular-nums",
              }}>{local.qrInterval}{t("seconds")}</span>
            </div>
          </Row>

          {/* PIN visibility */}
          <Row label={t("pinVisibility")}>
            <Switch value={local.showPin} onChange={v => update("showPin", v)}/>
          </Row>

          {/* Name format */}
          <Row label={t("nameFormat")} hint={t("nameFormatHint")} stack>
            <TextField
              size="md"
              value={local.nameFormat}
              onChange={v => update("nameFormat", v)}
              placeholder={t("nameFormatPh")}
              style={{
                fontFamily: "var(--font-mono)", fontSize: 13,
                borderColor: regexError ? "var(--err)" : undefined,
              }}
            />
            {regexError && (
              <div style={{ marginTop: 6, fontSize: 12, color: "var(--err)" }}>
                {regexError}
              </div>
            )}
            {/* Presets */}
            <div style={{ marginTop: 10, display: "flex", gap: 6, flexWrap: "wrap" }}>
              {PRESETS.map(p => (
                <button key={p.label} onClick={() => update("nameFormat", p.re)}
                        style={presetBtn}>{p.label}</button>
              ))}
              <button onClick={() => update("nameFormat", "")} style={presetBtn}>None</button>
            </div>
          </Row>

          {/* Attendees */}
          <Row label={t("manage")} hint={`${attendees.length} ${t("people") || ""}`.trim()} stack>
            <div style={{
              border: "1px solid var(--rule)", borderRadius: 12,
              maxHeight: 200, overflow: "auto", background: "var(--bg)",
            }}>
              {attendees.length === 0 ? (
                <div style={{ padding: 18, fontSize: 13, color: "var(--ink-faint)" }}>
                  {t("noAttendeesYet")}
                </div>
              ) : (
                attendees.map((a, i) => (
                  <div key={a.id} style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: "10px 14px",
                    borderBottom: i === attendees.length - 1 ? "none" : "1px solid var(--rule)",
                  }}>
                    <span style={{ flex: 1, fontSize: 14, color: "var(--ink)" }}>{a.name}</span>
                    {a.manual && <Badge2>manual</Badge2>}
                    <button onClick={() => onRemove(a.id)}
                            style={{ border: "none", background: "transparent", color: "var(--ink-faint)", padding: 4 }}>
                      <Icon name="x" size={14}/>
                    </button>
                  </div>
                ))
              )}
            </div>
          </Row>
        </div>

        {/* Footer */}
        <footer style={{
          padding: "16px 20px", borderTop: "1px solid var(--rule)",
          display: "flex", justifyContent: "space-between", gap: 10,
        }}>
          <Button variant="secondary" size="md" icon={<Icon name="arrow" />}
                  onClick={onExport}>
            {t("exportCsv")}
          </Button>
          <div style={{ display: "flex", gap: 8 }}>
            <Button variant="ghost" size="md" onClick={onClose}>{t("cancel")}</Button>
            <Button variant="primary" size="md" onClick={save}>{t("save")}</Button>
          </div>
        </footer>
      </div>
    </div>
  );
}

const PRESETS = [
  { label: "한글 2–4자", re: "^[가-힣]{2,4}$" },
  { label: "English name", re: "^[A-Z][a-z]+ [A-Z][a-z]+$" },
  { label: "학번 + 이름", re: "^\\d{8} [가-힣A-Za-z ]{2,}$" },
];

const presetBtn = {
  border: "1px solid var(--rule-strong)",
  background: "var(--bg)", color: "var(--ink-dim)",
  padding: "5px 10px", borderRadius: 6,
  fontSize: 12, fontFamily: "var(--font-mono)",
};

function Row({ label, hint, children, stack }) {
  return (
    <div style={{
      padding: "14px 24px",
      display: stack ? "block" : "grid",
      gridTemplateColumns: stack ? undefined : "1fr 1.2fr",
      gap: 16, alignItems: "center",
      borderBottom: "1px solid var(--rule)",
    }}>
      <div style={stack ? { marginBottom: 10 } : {}}>
        <div style={{ fontSize: 14, color: "var(--ink)", fontWeight: 500 }}>{label}</div>
        {hint && <div style={{ fontSize: 12, color: "var(--ink-faint)", marginTop: 2 }}>{hint}</div>}
      </div>
      <div>{children}</div>
    </div>
  );
}

function Switch({ value, onChange }) {
  return (
    <button onClick={() => onChange(!value)}
      role="switch" aria-checked={value}
      style={{
        width: 42, height: 24, borderRadius: 999,
        border: "1px solid var(--rule-strong)",
        background: value ? "var(--accent)" : "var(--n-200)",
        padding: 0, position: "relative", transition: "all .15s",
      }}>
      <span style={{
        position: "absolute", top: 2, left: value ? 20 : 2,
        width: 18, height: 18, borderRadius: "50%", background: "#fff",
        boxShadow: "0 1px 2px rgba(0,0,0,0.15)",
        transition: "all .15s",
      }}/>
    </button>
  );
}

function Badge2({ children }) {
  return (
    <span className="mono" style={{
      fontSize: 10, letterSpacing: 0.5,
      padding: "2px 6px", borderRadius: 4,
      background: "var(--n-150)", color: "var(--ink-dim)",
    }}>{children}</span>
  );
}

