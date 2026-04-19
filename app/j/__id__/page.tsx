"use client";
import { useParams, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Participant from "@/components/participant";
import { useSessionStore } from "@/lib/session-store";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const sp = useSearchParams();
  const token = sp.get("t") ?? "";
  const session = useSessionStore((s) => s.sessions[id]);
  const [state, setState] = useState<"checking"|"entering"|"success"|"expired"|"already">("checking");

  useEffect(() => {
    if (!session) return;
    const now = Math.floor(Date.now() / (session.settings.qrInterval * 1000));
    const [sid, t] = token.split(":");
    if (sid === id && Math.abs(Number(t) - now) <= 1) setState("entering");
    else setState("expired");
  }, [session, token, id]);

  if (!session) return <div style={{ padding: 40 }}>세션을 찾을 수 없습니다.</div>;

  return (
    <Participant
      session={session}
      settings={session.settings}
      state={state}
      onStateChange={(s: string) => setState(s as any)}
    />
  );
}
