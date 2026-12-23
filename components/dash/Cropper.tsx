"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import s from "./dash.module.css";

const BOX = 280;
const OUT = 800;

export default function Cropper({
  file,
  onDone,
  onCancel,
}: {
  file: File;
  onDone: (b: Blob) => void;
  onCancel: () => void;
}) {
  const [url, setUrl] = useState("");
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [error, setError] = useState("");
  const drag = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const u = URL.createObjectURL(file);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  const base = size.w ? Math.max(BOX / size.w, BOX / size.h) : 1;
  const dw = size.w * base * zoom;
  const dh = size.h * base * zoom;

  function clamp(x: number, y: number) {
    const mx = Math.max(0, (dw - BOX) / 2);
    const my = Math.max(0, (dh - BOX) / 2);
    return {
      x: Math.min(mx, Math.max(-mx, x)),
      y: Math.min(my, Math.max(-my, y)),
    };
  }

  useEffect(() => {
    setPos((p) => clamp(p.x, p.y));
  }, [zoom, size.w]);

  function down(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current) return;
    setPos(clamp(e.clientX - drag.current.x, e.clientY - drag.current.y));
  }

  async function save() {
    try {
      const img = await createImageBitmap(file);
      const k = OUT / BOX;
      const left = BOX / 2 + pos.x - dw / 2;
      const top = BOX / 2 + pos.y - dh / 2;
      const canvas = document.createElement("canvas");
      canvas.width = OUT;
      canvas.height = OUT;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error();
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, left * k, top * k, dw * k, dh * k);
      canvas.toBlob(
        (b) => (b ? onDone(b) : setError("Could not save that picture.")),
        "image/jpeg",
        0.92,
      );
    } catch {
      setError("Could not read that picture. Try a JPG or PNG.");
    }
  }

  return (
    <div className={s.modal}>
      <div className={s.cropCard}>
        <h2 className={s.big}>Adjust your picture</h2>
        <p className={s.muted}>Drag to move it. Use the slider to zoom.</p>

        <div
          className={s.viewport}
          style={{ width: BOX, height: BOX }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={() => (drag.current = null)}
        >
          {url && (
            <img
              src={url}
              alt=""
              draggable={false}
              onLoad={(e) =>
                setSize({
                  w: e.currentTarget.naturalWidth,
                  h: e.currentTarget.naturalHeight,
                })
              }
              onError={() =>
                setError("Could not read that picture. Try a JPG or PNG.")
              }
              style={{
                width: dw || undefined,
                height: dh || undefined,
                left: BOX / 2 + pos.x - dw / 2,
                top: BOX / 2 + pos.y - dh / 2,
              }}
            />
          )}
          <span className={s.ring} />
        </div>

        <input
          className={s.zoom}
          type="range"
          min={1}
          max={3}
          step={0.01}
          value={zoom}
          onChange={(e) => setZoom(Number(e.target.value))}
          aria-label="Zoom"
        />

        {error && <p className={s.error}>{error}</p>}

        <div className={s.btns}>
          <button className={s.btn} onClick={save} disabled={!size.w}>
            Save picture
          </button>
          <button className={s.ghost} onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}