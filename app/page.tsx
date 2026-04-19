"use client";
import { useRouter } from "next/navigation";
import HostSetup from "@/components/host-setup";
import { useSessionStore } from "@/lib/session-store";
import { nanoid } from "nanoid";

export default function Page() {
  const router = useRouter();
  const createSession = useSessionStore((s) => s.createSession);
  return (
    <HostSetup
      onStart={(name: string) => {
        const id = nanoid(4).toLowerCase();
        createSession(id, name);
        router.push(`/host/${id}`);
      }}
    />
  );
}
