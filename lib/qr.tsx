"use client";
import { useEffect, useRef } from "react";
import QRCode from "qrcode";

export function QR({ value, size = 320, fg = "#000", bg = "#fff" }: {
  value: string; size?: number; fg?: string; bg?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    QRCode.toCanvas(ref.current, value, {
      width: size, margin: 0, color: { dark: fg, light: bg },
      errorCorrectionLevel: "M",
    }).catch(console.error);
  }, [value, size, fg, bg]);
  return <canvas ref={ref} width={size} height={size} style={{ display: "block", borderRadius: 8 }} />;
}
