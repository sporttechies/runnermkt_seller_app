"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import { Download, Printer } from "lucide-react";
import { ghostBtn, primaryBtn } from "@/components/modal";
import { useSession } from "@/components/session";

const STORE_URL = (
  process.env.NEXT_PUBLIC_STORE_URL || "https://www.runnermkt.com"
).replace(/\/$/, "");
const RED = "#e4222a",
  GREEN = "#12a150",
  INK = "#0f1014";
const W = 900,
  H = 1200,
  SCALE = 1.5; // drawn at 1350 x 1800 px for sharp printing

function fit(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxW: number,
  size: number,
  weight = 900,
) {
  let s = size;
  do {
    ctx.font = `${weight} ${s}px Arial, Helvetica, sans-serif`;
    s -= 2;
  } while (ctx.measureText(text).width > maxW && s > 28);
}
const loadImg = (src: string) =>
  new Promise<HTMLImageElement>((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = rej;
    i.src = src;
  });
function pill(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  y: number,
  fill: string,
) {
  ctx.font = "800 28px Arial, Helvetica, sans-serif";
  const w = ctx.measureText(text).width + 56;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, y, w, 58, 29);
  ctx.fill();
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, cx, y + 30);
}

async function draw(canvas: HTMLCanvasElement, name: string, url: string) {
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(SCALE, SCALE);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  // Background: deep charcoal with a warm red glow
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#1b1b22");
  bg.addColorStop(0.55, "#101015");
  bg.addColorStop(1, "#0b1a12");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  const glow = ctx.createRadialGradient(W * 0.1, 80, 20, W * 0.1, 80, 700);
  glow.addColorStop(0, "rgba(228,34,42,0.55)");
  glow.addColorStop(1, "rgba(228,34,42,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);
  const glow2 = ctx.createRadialGradient(
    W * 0.95,
    H * 0.92,
    20,
    W * 0.95,
    H * 0.92,
    650,
  );
  glow2.addColorStop(0, "rgba(18,161,80,0.5)");
  glow2.addColorStop(1, "rgba(18,161,80,0)");
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // Speed-line pattern, slanted like the logo
  ctx.save();
  ctx.rotate(-0.38);
  for (let i = -20; i < 40; i++) {
    const y = i * 46,
      len = 260 + ((i * 97) % 5) * 90,
      x = ((i * 211) % 900) - 300;
    ctx.fillStyle =
      i % 3 === 0 ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.035)";
    ctx.fillRect(x, y, len, i % 3 === 0 ? 10 : 5);
  }
  ctx.restore();

  // Big slanted colour bands behind the content
  ctx.fillStyle = RED;
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.lineTo(W, 60);
  ctx.lineTo(W, 120);
  ctx.lineTo(0, 215);
  ctx.fill();
  ctx.fillStyle = GREEN;
  ctx.beginPath();
  ctx.moveTo(0, 225);
  ctx.lineTo(W, 130);
  ctx.lineTo(W, 160);
  ctx.lineTo(0, 255);
  ctx.fill();

  // Logo plate
  const logo = await loadImg("/logo.png");
  const lw = 560,
    lh = lw * (logo.height / logo.width),
    px = (W - lw) / 2 - 36,
    ph = lh + 56;
  ctx.shadowColor = "rgba(0,0,0,0.45)";
  ctx.shadowBlur = 30;
  ctx.shadowOffsetY = 12;
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(px, 46, lw + 72, ph, 36);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.drawImage(logo, (W - lw) / 2, 46 + 28, lw, lh);

  // Headline + shop name
  ctx.fillStyle = "#fff";
  ctx.font = "900 92px Arial, Helvetica, sans-serif";
  ctx.fillText("SCAN & SHOP", W / 2, 318);
  ctx.fillStyle = GREEN;
  ctx.beginPath();
  ctx.roundRect(W / 2 - 90, 368, 180, 10, 5);
  ctx.fill();
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "700 32px Arial, Helvetica, sans-serif";
  ctx.fillText("Sports apparel & equipment from", W / 2, 418);
  ctx.fillStyle = "#fff";
  fit(ctx, name.toUpperCase(), W - 120, 66);
  ctx.fillText(name.toUpperCase(), W / 2, 478);

  // QR card with flag-colour frame
  const qr = document.createElement("canvas");
  await QRCode.toCanvas(qr, url, {
    width: 440,
    margin: 0,
    errorCorrectionLevel: "M",
    color: { dark: INK, light: "#ffffff" },
  });
  const cx = (W - 520) / 2,
    cy = 524;
  const frame = ctx.createLinearGradient(cx, cy, cx + 520, cy + 520);
  frame.addColorStop(0, RED);
  frame.addColorStop(0.5, "#ffffff");
  frame.addColorStop(1, GREEN);
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 36;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = frame;
  ctx.beginPath();
  ctx.roundRect(cx - 12, cy - 12, 544, 544, 44);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.roundRect(cx, cy, 520, 520, 34);
  ctx.fill();
  ctx.drawImage(qr, cx + 40, cy + 40, 440, 440);

  // Footer chips and base stripe
  const chips: [string, string][] = [
    ["M-Pesa & Card", RED],
    ["Delivery in Iten", "#2b2b33"],
    ["Free pickup", GREEN],
  ];
  ctx.font = "800 28px Arial, Helvetica, sans-serif";
  const widths = chips.map(([t]) => ctx.measureText(t).width + 56),
    gap = 18;
  let x = (W - (widths.reduce((n, w) => n + w, 0) + gap * 2)) / 2;
  chips.forEach(([t, c], i) => {
    pill(ctx, t, x + widths[i] / 2, 1112, c);
    x += widths[i] + gap;
  });
  ctx.fillStyle = "#cbd5e1";
  ctx.font = "600 26px Arial, Helvetica, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("Point your phone camera at the code", W / 2, 1088);
  ctx.fillStyle = RED;
  ctx.fillRect(0, H - 22, W * 0.4, 22);
  ctx.fillStyle = "#fff";
  ctx.fillRect(W * 0.4, H - 22, W * 0.2, 22);
  ctx.fillStyle = GREEN;
  ctx.fillRect(W * 0.6, H - 22, W * 0.4, 22);
}

export default function StickerPage() {
  const { summary } = useSession();
  const seller = summary.seller;
  const url = useMemo(
    () => `${STORE_URL}/sellers/${seller.slug}`,
    [seller.slug],
  );
  const ref = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (ref.current)
      draw(ref.current, seller.name, url).catch(() =>
        setError("Could not draw the sticker. Try again."),
      );
  }, [seller.name, url]);

  const download = () => {
    ref.current?.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `runnermkt-sticker-${seller.slug}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    }, "image/png");
  };
  const print = () => {
    const src = ref.current?.toDataURL("image/png");
    if (!src) return;
    const w = window.open("", "_blank");
    if (!w) {
      setError(
        "Your browser blocked the print window. Download the sticker instead.",
      );
      return;
    }
    w.document.write(
      `<!doctype html><title>Sticker</title><style>@page{margin:10mm}body{margin:0;display:grid;place-items:center}img{width:100%;max-width:150mm}</style><img src="${src}" onload="setTimeout(()=>{print()},200)">`,
    );
    w.document.close();
  };

  return (
    <div className="space-y-5">
      <p className="max-w-2xl text-sm text-slate-600">
        Your shop sticker has a QR code. Customers scan it with their phone
        camera and land on all your products in RunnerMKT. Print it and put it
        on your bags, packages, shop window or business card.
      </p>
      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <canvas
            ref={ref}
            className="h-auto w-full rounded-lg border border-slate-100"
            aria-label={`Sticker for ${seller.name}`}
          />
        </div>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={download}
              className={`${primaryBtn} inline-flex items-center gap-2`}
            >
              <Download className="size-4" />
              Download sticker (PNG)
            </button>
            <button
              onClick={print}
              className={`${ghostBtn} inline-flex items-center gap-2`}
            >
              <Printer className="size-4" />
              Print
            </button>
          </div>
          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 text-sm">
            <p className="font-semibold">The QR code opens</p>
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="break-all text-[#007cc2] hover:underline"
            >
              {url}
            </a>
            <p className="mt-3 text-slate-600">
              Tips: print at least 5 cm wide, on a plain light background, and
              test it by scanning before you print many copies. If your shop
              name changes, download a fresh sticker. The link stays the same.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
