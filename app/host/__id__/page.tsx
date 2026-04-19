"use client";
import { useParams, useRouter } from "next/navigation";
import HostLive from "@/components/host-live";
import { useSessionStore } from "@/lib/session-store";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const session = useSessionStore((s) => s.sessions[id]);

  if (!session) {
    return <div style={{ padding: 40 }}>세션을 찾을 수 없습니다. <a href="/">새로 만들기</a></div>;
  }

  return (
    <HostLive
      session={session}
      onOpenSettings={() => router.push(`/host/${id}/settings`)}
      onEndEvent={() => router.push("/")}
    />
  );
}
