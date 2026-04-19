"use client";
import React from "react";
import { useT, Logo, Button, TextField, Icon, AppCtx, fmtTime } from "./shared";
import { QR } from "@/lib/qr";

// host-live.jsx — main host screen with rotating QR + attendee sidebar

export default function HostLive({ session, onEndEvent, onOpenSettings, settings }) {
  const t = useT();
  const ctx = React.useContext(AppCtx);
  const { feedStyle, layout } = ctx;
  const [addingName, setAddingName] = React.useState(false);
  const [manualName, setManualName] = React.useState("");

  // Token rotation — changes every `qrInterval` sec
  const [qrTick, setQrTick] = React.useState(0);
  React.useEffect(() => {
    const ms = (settings.qrInterval ?? 8) * 1000;
    const id = setInterval(() => setQrTick(t => t + 1), ms);
    return () => clearInterval(id);
  }, [settings.qrInterval]);

  const qrToken = `${session.id}:${Math.floor(Date.now() / ((settings.qrInterval ?? 8) * 1000))}`;
  const joinUrl = `${t("joinUrl")}/${session.id}?t=${qrTick}`;

  const onAdd = (name) => {
    const n = (name || "").trim();
    if (!n) return;
    session.addAttendee(n, "manual");
    setManualName("");
    setAddingName(false);
  };

  return (
    <div style={{
      height: "100%", width: "100%", display: "flex", flexDirection: "column",
      background: "var(--bg)",
    }}>
      {/* Top bar */}
      <header style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "22px 36px", borderBottom: "1px solid var(--rule)",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <Logo size={16} />
          <span style={{ width: 1, height: 18, background: "var(--rule-strong)" }} />
          <span style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            fontSize: 13, color: "var(--ink-dim)",
          }}>
            <span className="live-dot" style={{
              width: 7, height: 7, borderRadius: "50%", background: "var(--err)",
            }} />
            LIVE · {fmtTime(new Date())}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <Button variant="ghost" size="sm" icon={<Icon name="scan" />} onClick={onOpenSettings}>
            {t("settings")}
          </Button>
          <Button variant="secondary" size="sm" onClick={onEndEvent}>
            {t("endEvent")}
          </Button>
        </div>
      </header>

      {/* Body */}
      <div style={{
        flex: 1, display: "grid",
        gridTemplateColumns: layout === "split" ? "1fr 1fr" : "1fr 360px",
        minHeight: 0,
      }}>
        {/* Center stage — event title + QR + PIN */}
        <main style={{
          display: "flex", flexDirection: "column", alignItems: "center",
          justifyContent: "center", padding: "40px", gap: 28, position: "relative",
          borderRight: "1px solid var(--rule)",
          overflow: "hidden",
        }}>
          {/* Event title */}
          <div style={{ textAlign: "center", maxWidth: 760 }}>
            <div style={{
              fontSize: 11, letterSpacing: 2, textTransform: "uppercase",
              color: "var(--ink-faint)", marginBottom: 10,
            }}>
              {t("scanToCheckIn")}
            </div>
            <h1 style={{
              fontFamily: "var(--font-display)",
              fontWeight: 600, letterSpacing: -1.5,
              fontSize: "clamp(36px, 4.5vw, 68px)",
              lineHeight: 1.02,
              textWrap: "balance",
              color: "var(--ink)",
            }}>
              {session.name}
            </h1>
          </div>

          {/* QR with URL + PIN */}
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: 20,
          }}>
            <div style={{
              padding: 24, background: "#fff", borderRadius: 24,
              border: "1px solid var(--rule-strong)",
              boxShadow: "0 1px 0 var(--rule)",
            }}>
              <QR value={qrToken} size={layout === "split" ? 300 : 360} fg="#0a0a0a" bg="#fff" />
            </div>

            {/* URL + PIN row */}
            <div style={{
              display: "flex", alignItems: "stretch", gap: 10,
              background: "var(--bg-elev)",
              border: "1px solid var(--rule)",
              borderRadius: 14, padding: 6, minWidth: 420,
            }}>
              <div style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "8px 14px", flex: 1,
              }}>
                <Icon name="qr" size={16} color="var(--ink-faint)"/>
                <div style={{ fontSize: 13, color: "var(--ink-dim)" }}>
                  <span className="mono">{t("joinUrl")}/{session.id}</span>
                </div>
              </div>
              <div style={{ width: 1, background: "var(--rule)", margin: "4px 0" }} />
              <PinBlock pin={session.pin} show={settings.showPin} t={t} />
            </div>
          </div>

          {/* watermark corner */}
          <div style={{
            position: "absolute", left: 36, bottom: 28, display: "flex", alignItems: "center", gap: 8,
            fontSize: 11, color: "var(--ink-faint)", letterSpacing: 0.3,
          }}>
            <svg width="12" height="12" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="1.5" y="1.5" width="17" height="17" rx="3"/>
              <circle cx="10" cy="10" r="2.2" fill="currentColor"/>
            </svg>
            i'm here · {t("tagline")}
          </div>
        </main>

        {/* Sidebar */}
        <aside style={{
          display: "flex", flexDirection: "column", background: "var(--bg-elev)",
          minHeight: 0,
        }}>
          <SidebarHeader
            count={session.attendees.length}
            t={t}
            onAdd={() => setAddingName(true)}
          />

          {/* Add manually */}
          {addingName && (
            <div style={{
              padding: "10px 20px 16px", borderBottom: "1px solid var(--rule)",
              display: "flex", gap: 8,
            }}>
              <TextField
                autoFocus
                value={manualName}
                onChange={setManualName}
                placeholder={t("enterName")}
                onKeyDown={(e) => {
                  if (e.key === "Enter") onAdd(manualName);
                  if (e.key === "Escape") { setAddingName(false); setManualName(""); }
                }}
              />
              <Button variant="primary" size="md" onClick={() => onAdd(manualName)}>
                <Icon name="check" />
              </Button>
              <Button variant="ghost" size="md" onClick={() => { setAddingName(false); setManualName(""); }}>
                <Icon name="x" />
              </Button>
            </div>
          )}

          <AttendeeFeed
            attendees={session.attendees}
            feedStyle={feedStyle}
            onRemove={session.removeAttendee}
            t={t}
          />

          {/* Export bar */}
          <div style={{
            padding: 16, borderTop: "1px solid var(--rule)",
            display: "flex", gap: 10,
          }}>
            <Button variant="secondary" size="sm" icon={<Icon name="arrow"/>}
                    style={{ flex: 1 }}
                    onClick={() => session.exportCsv()}>
              {t("exportCsv")}
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}

function PinBlock({ pin, show, t }) {
  const [revealed, setRevealed] = React.useState(show);
  React.useEffect(() => setRevealed(show), [show]);
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 12,
      padding: "8px 14px 8px 16px",
    }}>
      <span style={{
        fontSize: 10, letterSpacing: 1.5, textTransform: "uppercase",
        color: "var(--ink-faint)",
      }}>{t("pin")}</span>
      <span className="mono" style={{
        fontSize: 22, letterSpacing: 4, fontWeight: 500, color: "var(--ink)",
        fontVariantNumeric: "tabular-nums",
        filter: revealed ? "none" : "blur(6px)",
        transition: "filter .2s",
        minWidth: 92,
      }}>
        {pin}
      </span>
      <button
        onClick={() => setRevealed(r => !r)}
        style={{
          border: "none", background: "transparent", color: "var(--ink-faint)",
          padding: 4, display: "flex",
        }}
        aria-label={revealed ? t("pinHide") : t("pinShow")}
      >
        <Icon name={revealed ? "eye" : "eyeOff"} size={16} />
      </button>
    </div>
  );
}

function SidebarHeader({ count, t, onAdd }) {
  return (
    <div style={{
      padding: "22px 20px 16px", borderBottom: "1px solid var(--rule)",
      display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 12,
    }}>
      <div>
        <div style={{
          fontSize: 11, textTransform: "uppercase", letterSpacing: 1.5,
          color: "var(--ink-faint)", marginBottom: 4,
        }}>
          {t("attending")}
        </div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <span style={{
            fontFamily: "var(--font-display)",
            fontSize: 40, fontWeight: 600, letterSpacing: -1.5,
            color: "var(--ink)", fontVariantNumeric: "tabular-nums",
          }}>{count}</span>
          <span style={{ color: "var(--ink-dim)", fontSize: 14 }}>{t("people")}</span>
        </div>
      </div>
      <Button variant="secondary" size="sm" icon={<Icon name="plus" />} onClick={onAdd}>
        {t("addManually")}
      </Button>
    </div>
  );
}

// ─── Feed variants: list | grid | ticker ───
function AttendeeFeed({ attendees, feedStyle, onRemove, t }) {
  if (!attendees.length) {
    return (
      <div style={{
        flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
        color: "var(--ink-faint)", fontSize: 13, textAlign: "center", padding: 40,
      }}>
        {t("noAttendeesYet")}
      </div>
    );
  }

  if (feedStyle === "grid") {
    return (
      <div style={{ flex: 1, overflow: "auto", padding: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8 }}>
          {attendees.map((a, i) => (
            <div key={a.id} className={i === 0 ? "attendee-new" : ""}
                 style={{
                   padding: "14px 12px",
                   background: "var(--n-50)",
                   border: "1px solid var(--rule)",
                   borderRadius: 12,
                   display: "flex", flexDirection: "column", gap: 6,
                 }}>
              <div style={{
                width: 28, height: 28, borderRadius: 8,
                background: a.manual ? "var(--n-200)" : "var(--accent-soft)",
                color: a.manual ? "var(--ink-dim)" : "var(--accent-ink)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 12, fontWeight: 600,
              }}>{initial(a.name)}</div>
              <div style={{ fontSize: 13, fontWeight: 500, color: "var(--ink)",
                            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {a.name}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (feedStyle === "ticker") {
    return (
      <div style={{ flex: 1, overflow: "auto", padding: "8px 0" }}>
        {attendees.map((a, i) => (
          <div key={a.id} className={i === 0 ? "attendee-new fade-in" : ""}
               style={{
                 padding: "12px 20px",
                 borderBottom: i === attendees.length - 1 ? "none" : "1px dashed var(--rule)",
                 display: "flex", alignItems: "center", gap: 12,
               }}>
            <span className="mono" style={{
              fontSize: 11, color: "var(--ink-faint)",
              minWidth: 32, textAlign: "right", fontVariantNumeric: "tabular-nums",
            }}>
              #{String(Math.min(999, attendees.length - i)).padStart(3, "0")}
            </span>
            <span style={{
              flex: 1, fontSize: 15, color: "var(--ink)",
            }}>{a.name}</span>
            {a.manual && <Badge>M</Badge>}
            <button onClick={() => onRemove(a.id)}
                    style={{ border: "none", background: "transparent", color: "var(--ink-faint)", padding: 4, display: "flex" }}>
              <Icon name="x" size={14}/>
            </button>
          </div>
        ))}
      </div>
    );
  }

  // default: list
  return (
    <ul style={{ flex: 1, overflow: "auto", padding: "4px 0" }}>
      {attendees.map((a, i) => (
        <li key={a.id} className={i === 0 ? "attendee-new" : ""}
            style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "10px 20px",
            }}>
          <div style={{
            width: 30, height: 30, borderRadius: "50%",
            background: a.manual ? "var(--n-200)" : "var(--accent-soft)",
            color: a.manual ? "var(--ink-dim)" : "var(--accent-ink)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 12, fontWeight: 600, flexShrink: 0,
          }}>{initial(a.name)}</div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, color: "var(--ink)", fontWeight: 500,
                          overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {a.name}
            </div>
          </div>
          {a.manual && <Badge>M</Badge>}
          <button onClick={() => onRemove(a.id)}
                  style={{ border: "none", background: "transparent", color: "var(--ink-faint)", padding: 4, display: "flex" }}
                  aria-label={t("remove")}>
            <Icon name="x" size={14}/>
          </button>
        </li>
      ))}
    </ul>
  );
}

function Badge({ children }) {
  return (
    <span className="mono" style={{
      fontSize: 10, letterSpacing: 0.5,
      padding: "2px 5px", borderRadius: 4,
      background: "var(--n-150)", color: "var(--ink-dim)",
    }}>{children}</span>
  );
}

function initial(name) {
  if (!name) return "?";
  const s = name.trim();
  // Korean: last 1 char looks cleaner
  if (/[가-힣]/.test(s)) return s.slice(-1);
  return s[0]?.toUpperCase() || "?";
}

