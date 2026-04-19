"use client";
import React from "react";
import { useT, Logo, Button, TextField, Icon, AppCtx } from "./shared";

// host-setup.jsx — "Create event" screen

export default function HostSetup({ onStart }) {
  const t = useT();
  const [name, setName] = React.useState("");
  const go = () => {
    if (!name.trim()) return;
    onStart(name.trim());
  };
  return (
    <div style={{
      height: "100%", width: "100%",
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "var(--bg)", padding: 40,
    }}>
      <div style={{ width: "100%", maxWidth: 520 }}>
        <div style={{ marginBottom: 40 }}>
          <Logo size={22}/>
        </div>

        <div style={{ marginBottom: 28 }}>
          <div style={{
            fontSize: 11, letterSpacing: 2, textTransform: "uppercase",
            color: "var(--ink-faint)", marginBottom: 10,
          }}>
            {t("newEvent")}
          </div>
          <h1 style={{
            fontFamily: "var(--font-display)",
            fontSize: 44, fontWeight: 600, letterSpacing: -1.6,
            lineHeight: 1.05, color: "var(--ink)",
          }}>
            {t("tagline")}.
          </h1>
        </div>

        <label style={{
          display: "block", fontSize: 13, color: "var(--ink-dim)",
          marginBottom: 8,
        }}>{t("eventName")}</label>

        <TextField
          size="xl"
          value={name}
          onChange={setName}
          placeholder={t("eventNamePh")}
          autoFocus
          onKeyDown={(e) => { if (e.key === "Enter") go(); }}
        />

        <div style={{ marginTop: 18, display: "flex", justifyContent: "flex-end" }}>
          <Button variant="primary" size="lg" onClick={go}
                  icon={<Icon name="arrow"/>}
                  style={{ flexDirection: "row-reverse" }}>
            {t("start")}
          </Button>
        </div>

        <div style={{
          marginTop: 64, padding: 20, borderRadius: 16,
          border: "1px solid var(--rule)", background: "var(--bg-elev)",
          display: "grid", gridTemplateColumns: "auto 1fr", gap: 14,
          alignItems: "flex-start",
        }}>
          <div style={{
            width: 32, height: 32, borderRadius: 8,
            background: "var(--accent-soft)", color: "var(--accent-ink)",
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>
            <Icon name="shield" size={16}/>
          </div>
          <div style={{ fontSize: 13, color: "var(--ink-dim)", lineHeight: 1.55 }}>
            <strong style={{ color: "var(--ink)", fontWeight: 600 }}>
              Rotating QR.
            </strong>{" "}
            The on-screen code rotates every few seconds, so sharing a screenshot doesn't let anyone check in remotely.
          </div>
        </div>
      </div>
    </div>
  );
}

