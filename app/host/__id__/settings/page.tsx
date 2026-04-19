"use client";
import { useParams, useRouter } from "next/navigation";
import HostSettings from "@/components/host-settings";
import { useSessionStore } from "@/lib/session-store";

export default function Page() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const session = useSessionStore((s) => s.sessions[id]);
  const updateSettings = useSessionStore((s) => s.updateSettings);
  const removeAttendee = useSessionStore((s) => s.removeAttendee);

  if (!session) return null;

  return (
    <HostSettings
      settings={session.settings}
      attendees={session.attendees}
      onChange={(next: any) => updateSettings(id, next)}
      onRemove={(aid: number) => removeAttendee(id, aid)}
      onExport={() => session.exportCsv()}
      onClose={() => router.push(`/host/${id}`)}
    />
  );
}
