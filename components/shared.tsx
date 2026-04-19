"use client";
import React from "react";

// shared.jsx — i18n, QR pseudo-generator, small primitives
// Globals: T, useT, QR, Button, TextField, Icon, Logo, fmtTime

export const I18N = {
  ko: {
    appName: "I'm here",
    tagline: "실시간 QR 출석",
    // host setup
    newEvent: "새 행사 만들기",
    eventName: "행사명",
    eventNamePh: "예: 디자인 리뷰 #4",
    start: "시작하기",
    // host live
    scanToCheckIn: "QR을 스캔하여 출석",
    pin: "PIN",
    pinHide: "숨기기",
    pinShow: "표시",
    attending: "출석",
    people: "명",
    addManually: "수동 추가",
    enterName: "이름 입력",
    settings: "설정",
    newest: "최신순",
    noAttendeesYet: "아직 출석한 참석자가 없습니다",
    remove: "제거",
    copyJoinLink: "참여 링크 복사",
    endEvent: "행사 종료",
    exportCsv: "CSV 내보내기",
    // participant
    checkingQr: "QR 확인 중",
    yourName: "이름을 입력하세요",
    submit: "출석",
    checkedIn: "출석 완료",
    welcomeTo: (n) => [null, <span key="e" style={{color:'var(--ink)',fontWeight:500}}>{n}</span>, "에 오신 것을 환영합니다"],
    checkingInTo: "다음 행사에 출석합니다",
    nameFormatError: "이름 형식이 올바르지 않습니다",
    expiredTitle: "이미 만료된 QR입니다",
    expiredBody: "새로운 QR을 다시 스캔해 주세요.",
    tryAgain: "다시 시도",
    already: "이미 출석한 이름입니다",
    // settings
    settingsTitle: "행사 설정",
    qrInterval: "QR 갱신 간격",
    seconds: "초",
    pinVisibility: "PIN 번호 표시",
    nameFormat: "이름 형식 (정규식)",
    nameFormatPh: "예: ^[가-힣]{2,4}$",
    nameFormatHint: "비워두면 형식 검사 안 함",
    save: "저장",
    cancel: "취소",
    manage: "참석자 관리",
    tapToJoin: "참여 방법",
    scanPrompt: "휴대폰 카메라로 스캔하거나",
    orPin: "또는 PIN 입력:",
    joinUrl: "imhere.app/j",
  },
  en: {
    appName: "I'm here",
    tagline: "Live QR attendance",
    newEvent: "Create event",
    eventName: "Event name",
    eventNamePh: "e.g. Design review #4",
    start: "Start",
    scanToCheckIn: "Scan to check in",
    pin: "PIN",
    pinHide: "Hide",
    pinShow: "Show",
    attending: "Attending",
    people: "",
    addManually: "Add manually",
    enterName: "Enter name",
    settings: "Settings",
    newest: "Newest first",
    noAttendeesYet: "No one has checked in yet",
    remove: "Remove",
    copyJoinLink: "Copy join link",
    endEvent: "End event",
    exportCsv: "Export CSV",
    checkingQr: "Verifying QR",
    yourName: "Enter your name",
    submit: "Check in",
    checkedIn: "Checked in",
    welcomeTo: (n) => ["Welcome to ", <span key="e" style={{color:'var(--ink)',fontWeight:500}}>{n}</span>, null],
    checkingInTo: "Checking in to",
    nameFormatError: "Name format doesn't match",
    expiredTitle: "This QR has expired",
    expiredBody: "Please scan the newest QR again.",
    tryAgain: "Try again",
    already: "Already checked in",
    settingsTitle: "Event settings",
    qrInterval: "QR rotation interval",
    seconds: "s",
    pinVisibility: "PIN visible",
    nameFormat: "Name format (regex)",
    nameFormatPh: "e.g. ^[A-Z][a-z]+ [A-Z][a-z]+$",
    nameFormatHint: "Leave empty for no format check",
    save: "Save",
    cancel: "Cancel",
    manage: "Manage attendees",
    tapToJoin: "How to join",
    scanPrompt: "Scan with your phone camera, or",
    orPin: "Enter PIN:",
    joinUrl: "imhere.app/j",
  },
};

export function useT() {
  const lang = React.useContext(AppCtx).lang;
  return React.useCallback((k) => {
    const v = I18N[lang][k];
    return v === undefined ? k : v;
  }, [lang]);
}

// App-wide context
export const AppCtx = React.createContext({
  lang: "ko",
  setLang: () => {},
  dark: false,
  accentHue: 240,
  layout: "centered",
  feedStyle: "list",
  qrInterval: 8,
});

) {
  const N = 25; // modules per side
  const seed = hash32(String(value));
  const modules = React.useMemo(() => {
    const rng = rand(seed);
    const m = [];
    for (let r = 0; r < N; r++) {
      m[r] = [];
      for (let c = 0; c < N; c++) {
        m[r][c] = rng() > 0.48 ? 1 : 0;
      }
    }
    // Finder patterns (3 corners)
    const finder = (r0, c0) => {
      for (let r = 0; r < 7; r++) for (let c = 0; c < 7; c++) {
        const edge = r === 0 || r === 6 || c === 0 || c === 6;
        const inner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
        m[r0 + r][c0 + c] = edge || inner ? 1 : 0;
      }
      // quiet ring inside
      for (let r = -1; r <= 7; r++) for (let c = -1; c <= 7; c++) {
        if ((r === -1 || r === 7 || c === -1 || c === 7) && r0+r>=0 && r0+r<N && c0+c>=0 && c0+c<N && !(r>=0&&r<=6&&c>=0&&c<=6)) {
          m[r0+r][c0+c] = 0;
        }
      }
    };
    finder(0, 0);
    finder(0, N - 7);
    finder(N - 7, 0);
    // Small alignment pattern bottom-right
    const ar = N - 9, ac = N - 9;
    for (let r = 0; r < 5; r++) for (let c = 0; c < 5; c++) {
      const edge = r === 0 || r === 4 || c === 0 || c === 4;
      const inner = r === 2 && c === 2;
      m[ar + r][ac + c] = edge || inner ? 1 : 0;
    }
    // Timing
    for (let i = 8; i < N - 8; i++) {
      m[6][i] = i % 2 === 0 ? 1 : 0;
      m[i][6] = i % 2 === 0 ? 1 : 0;
    }
    return m;
  }, [seed]);

  const cell = size / N;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${N} ${N}`} shapeRendering="crispEdges"
         style={{ display: "block", borderRadius: 8 }}>
      <rect width={N} height={N} fill={bg} />
      {modules.flatMap((row, r) =>
        row.map((v, c) => v ? <rect key={`${r}-${c}`} x={c} y={r} width={1} height={1} fill={fg} /> : null)
      )}
    </svg>
  );
}

// ─── Primitives ───
export function Button({ children, onClick, variant = "primary", size = "md", icon, style, ...rest }) {
  const base = {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 8,
    border: "1px solid transparent", borderRadius: 8,
    fontWeight: 500, letterSpacing: -0.1,
    transition: "all .15s ease",
    whiteSpace: "nowrap",
  };
  const sizes = {
    sm: { height: 30, padding: "0 12px", fontSize: 13 },
    md: { height: 38, padding: "0 16px", fontSize: 14 },
    lg: { height: 48, padding: "0 22px", fontSize: 15 },
  };
  const variants = {
    primary: { background: "var(--ink)", color: "var(--bg)", borderColor: "var(--ink)" },
    accent:  { background: "var(--accent)", color: "var(--accent-fg)", borderColor: "var(--accent)" },
    secondary: { background: "var(--bg-elev)", color: "var(--ink)", borderColor: "var(--rule-strong)" },
    ghost: { background: "transparent", color: "var(--ink)", borderColor: "transparent" },
    danger: { background: "transparent", color: "var(--err)", borderColor: "var(--rule-strong)" },
  };
  return (
    <button onClick={onClick} style={{ ...base, ...sizes[size], ...variants[variant], ...style }} {...rest}>
      {icon}{children}
    </button>
  );
}

export function TextField({ value, onChange, placeholder, size = "md", autoFocus, style, onKeyDown, ...rest }) {
  const sizes = {
    md: { height: 40, fontSize: 15, padding: "0 14px" },
    lg: { height: 54, fontSize: 18, padding: "0 18px" },
    xl: { height: 64, fontSize: 22, padding: "0 20px" },
  };
  return (
    <input
      value={value || ""}
      onChange={e => onChange?.(e.target.value)}
      placeholder={placeholder}
      autoFocus={autoFocus}
      onKeyDown={onKeyDown}
      style={{
        width: "100%", border: "1px solid var(--rule-strong)",
        background: "var(--bg-elev)", color: "var(--ink)",
        borderRadius: 10, outline: "none",
        ...sizes[size], ...style,
      }}
      {...rest}
    />
  );
}

// Minimal stroke icons (1.5px)
export function Icon({ name, size = 16, color = "currentColor" }) {
  const paths = {
    plus: "M10 4v12M4 10h12",
    x: "M5 5l10 10M15 5L5 15",
    chevronRight: "M8 4l6 6-6 6",
    chevronLeft: "M12 4l-6 6 6 6",
    check: "M4 10.5l4 4 8-9",
    dots: null, // use circles
    gear: "M10 13a3 3 0 100-6 3 3 0 000 6z M10 1.5v2 M10 16.5v2 M16.5 10h2 M1.5 10h2 M15 5l1.5-1.5 M3.5 16.5L5 15 M15 15l1.5 1.5 M3.5 3.5L5 5",
    qr: "M3 3h5v5H3zM12 3h5v5h-5zM3 12h5v5H3zM12 12v2m0 2v1m2-5h1m2 0h2m-5 3h2m2 0h1m-3-6v2",
    arrow: "M4 10h12m0 0l-4-4m4 4l-4 4",
    eye: "M2 10s3-6 8-6 8 6 8 6-3 6-8 6-8-6-8-6z M10 13a3 3 0 100-6 3 3 0 000 6z",
    eyeOff: "M4 4l12 12 M8.5 8.5a3 3 0 004 4 M3 10s3-6 7-6c1.5 0 2.8.4 4 1 M17 10s-1 2-3 3.8 M7 14.8c.9.4 1.9.7 3 .7 2 0 3.5-.6 4.8-1.5",
    copy: "M6 6V4a1 1 0 011-1h8a1 1 0 011 1v8a1 1 0 01-1 1h-2 M4 7h8a1 1 0 011 1v8a1 1 0 01-1 1H4a1 1 0 01-1-1V8a1 1 0 011-1z",
    list: "M5 5h10 M5 10h10 M5 15h10",
    grid: "M4 4h5v5H4z M11 4h5v5h-5z M4 11h5v5H4z M11 11h5v5h-5z",
    ticker: "M3 8h14M3 12h14 M14 5l3 3-3 3 M6 15l-3-3 3-3",
    sun: "M10 2v2 M10 16v2 M4 10H2 M18 10h-2 M15 5l1.5-1.5 M3.5 16.5L5 15 M15 15l1.5 1.5 M3.5 3.5L5 5 M10 6.5a3.5 3.5 0 100 7 3.5 3.5 0 000-7z",
    moon: "M15 11.5A6 6 0 118.5 5a5 5 0 006.5 6.5z",
    qrRefresh: "M10 5a5 5 0 11-5 5 M10 2v4h-4 M10 10v.01",
    shield: "M10 2l6 2v5c0 4-3 7-6 8-3-1-6-4-6-8V4l6-2z",
    scan: "M3 6V4a1 1 0 011-1h2 M14 3h2a1 1 0 011 1v2 M17 14v2a1 1 0 01-1 1h-2 M6 17H4a1 1 0 01-1-1v-2 M3 10h14",
    flag: "M5 2v16 M5 3h10l-2 3 2 3H5",
  };
  const p = paths[name];
  if (name === "dots") {
    return (
      <svg width={size} height={size} viewBox="0 0 20 20" fill={color}>
        <circle cx="4" cy="10" r="1.5" />
        <circle cx="10" cy="10" r="1.5" />
        <circle cx="16" cy="10" r="1.5" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {p && p.split(" M").map((d, i) => (
        <path key={i} d={i === 0 ? d : `M${d}`} />
      ))}
    </svg>
  );
}

// Wordmark — thin frame + dot + "i'm here"
export function Logo({ color = "var(--ink)", size = 18 }) {
  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: 8, color, whiteSpace: "nowrap" }}>
      <svg width={size + 4} height={size + 4} viewBox="0 0 22 22" fill="none">
        <rect x="1.5" y="1.5" width="19" height="19" rx="4" stroke={color} strokeWidth="1.5"/>
        <circle cx="11" cy="11" r="3" fill={color}/>
      </svg>
      <span style={{
        fontFamily: "var(--font-display)",
        fontWeight: 600, letterSpacing: -0.4, fontSize: size,
      }}>
        i'm here
      </span>
    </div>
  );
}

export function fmtTime(d) {
  const hh = String(d.getHours()).padStart(2, "0");
  const mm = String(d.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}

// Hook: 1Hz tick for relative times / countdowns
export function useTick(ms = 1000) {
  const [, setN] = React.useState(0);
  React.useEffect(() => {
    const id = setInterval(() => setN(n => n + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
}

