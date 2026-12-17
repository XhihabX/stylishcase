"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  Crop,
  Loader2,
  Maximize2,
  Minimize2,
  Move,
  RotateCw,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

interface ProductImageCropperModalProps {
  file: File | null;
  onCancel: () => void;
  onApply: (croppedFile: File) => void;
  onUseOriginal?: (originalFile: File) => void;
  title?: string;
  previewName?: string;
  previewPrice?: string;
}

const PREVIEW_SIZE = 320;
const EXPORT_SIZE = 1200;

export default function ProductImageCropperModal({
  file,
  onCancel,
  onApply,
  onUseOriginal,
  title = "Crop & Resize Product Image (1:1)",
  previewName = "Product Title Preview",
  previewPrice = "৳850",
}: ProductImageCropperModalProps) {
  const [imgEl, setImgEl] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [rotation, setRotation] = useState<number>(0);
  const [bgColor, setBgColor] = useState<string>("#F7F6F2");
  const [isExporting, setIsExporting] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const miniCanvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
  }>({ active: false, startX: 0, startY: 0, origX: 0, origY: 0 });

  // Load image from File safely and revoke object URL on cleanup
  useEffect(() => {
    if (!file) {
      setImgEl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setImgEl(img);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setRotation(0);
    };
    img.src = url;
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [file]);

  // Helper: draw the transformed image onto any square canvas of given size
  const renderToCanvas = (
    canvas: HTMLCanvasElement,
    size: number,
    img: HTMLImageElement,
    currentZoom: number,
    currentOffset: { x: number; y: number },
    currentRotation: number,
    background: string
  ) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = size;
    canvas.height = size;

    ctx.fillStyle = background;
    ctx.fillRect(0, 0, size, size);

    const rad = (currentRotation * Math.PI) / 180;
    const isRotated90 = Math.abs(currentRotation % 180) === 90;
    const effW = isRotated90 ? img.height : img.width;
    const effH = isRotated90 ? img.width : img.height;

    // Base scale = "Fit Whole Image" inside square (1.0x shows 100% of image cleanly)
    const fitScale = Math.min(size / effW, size / effH);
    const drawScale = fitScale * currentZoom;

    const scaleRatio = size / PREVIEW_SIZE;

    ctx.save();
    ctx.translate(size / 2 + currentOffset.x * scaleRatio, size / 2 + currentOffset.y * scaleRatio);
    ctx.rotate(rad);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      img,
      (-img.width * drawScale) / 2,
      (-img.height * drawScale) / 2,
      img.width * drawScale,
      img.height * drawScale
    );
    ctx.restore();
  };

  // Re-render live preview + live miniature card preview whenever state changes
  useEffect(() => {
    if (!imgEl) return;
    if (canvasRef.current) {
      renderToCanvas(canvasRef.current, PREVIEW_SIZE, imgEl, zoom, offset, rotation, bgColor);
    }
    if (miniCanvasRef.current) {
      renderToCanvas(miniCanvasRef.current, 180, imgEl, zoom, offset, rotation, bgColor);
    }
  }, [imgEl, zoom, offset, rotation, bgColor]);

  if (!file) return null;

  const handleFitWhole = () => {
    setZoom(0.94);
    setOffset({ x: 0, y: 0 });
  };

  const handleFillFrame = () => {
    if (!imgEl) return;
    const isRotated90 = Math.abs(rotation % 180) === 90;
    const effW = isRotated90 ? imgEl.height : imgEl.width;
    const effH = isRotated90 ? imgEl.width : imgEl.height;
    const fitScale = Math.min(PREVIEW_SIZE / effW, PREVIEW_SIZE / effH);
    const coverScale = Math.max(PREVIEW_SIZE / effW, PREVIEW_SIZE / effH);
    const neededZoom = Math.min(3, Math.max(1, Number((coverScale / fitScale).toFixed(2))));
    setZoom(neededZoom);
    setOffset({ x: 0, y: 0 });
  };

  const handleReset = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setRotation(0);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setOffset({
      x: Math.max(-260, Math.min(260, dragRef.current.origX + dx)),
      y: Math.max(-260, Math.min(260, dragRef.current.origY + dy)),
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current.active) {
      dragRef.current.active = false;
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {}
    }
  };

  const handleExport = () => {
    if (!imgEl || isExporting) return;
    setIsExporting(true);

    const exportCanvas = document.createElement("canvas");
    renderToCanvas(exportCanvas, EXPORT_SIZE, imgEl, zoom, offset, rotation, bgColor);

    const outputMime = exportCanvas.toDataURL("image/webp").startsWith("data:image/webp")
      ? "image/webp"
      : "image/jpeg";

    exportCanvas.toBlob(
      (blob) => {
        setIsExporting(false);
        if (!blob) {
          onApply(file);
          return;
        }
        const ext = outputMime === "image/webp" ? ".webp" : ".jpg";
        const baseName = file.name.replace(/\.[^/.]+$/, "");
        const croppedFile = new File([blob], `${baseName}-1x1${ext}`, {
          type: outputMime,
          lastModified: Date.now(),
        });
        onApply(croppedFile);
      },
      outputMime,
      0.9
    );
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden rounded-2xl bg-card border border-border text-foreground shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border shrink-0">
          <div className="flex items-center gap-2">
            <Crop className="h-4 w-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-foreground">{title}</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 rounded-lg text-muted-foreground hover:bg-accent transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-5 space-y-4 overflow-y-auto flex-1">
          {/* Interactive 1:1 Stage + Side-by-Side Live Card Preview */}
          <div className="flex flex-col md:flex-row items-center md:items-start justify-center gap-4">
            <div className="flex flex-col items-center gap-2">
              <div className="relative rounded-2xl overflow-hidden border-2 border-cyan-500/50 shadow-lg bg-[#F7F6F2]">
                <canvas
                  ref={canvasRef}
                  width={PREVIEW_SIZE}
                  height={PREVIEW_SIZE}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="w-[260px] h-[260px] sm:w-[300px] sm:h-[300px] block cursor-grab active:cursor-grabbing touch-none select-none"
                />
                {/* Subtle Rule-of-Thirds Overlay */}
                <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-35">
                  <div className="border-r border-b border-black/25" />
                  <div className="border-r border-b border-black/25" />
                  <div className="border-b border-black/25" />
                  <div className="border-r border-b border-black/25" />
                  <div className="border-r border-b border-black/25" />
                  <div className="border-b border-black/25" />
                  <div className="border-r border-black/25" />
                  <div className="border-r border-black/25" />
                  <div />
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground flex items-center gap-1.5 text-center">
                <Move className="h-3 w-3 text-cyan-400 shrink-0" />
                মাউস/আঙুল দিয়ে টেনে পজিশন ঠিক করুন এবং জুম ছোট-বড় করুন
              </p>
            </div>

            {/* Live Miniature Storefront Card Preview */}
            <div className="w-[180px] shrink-0 hidden md:flex flex-col items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                Live Card Preview
              </span>
              <div className="w-full rounded-xl bg-white border border-[#E8E5DD] overflow-hidden shadow-md">
                <div className="aspect-square w-full bg-[#F7F6F2] p-1.5">
                  <canvas
                    ref={miniCanvasRef}
                    width={180}
                    height={180}
                    className="w-full h-full object-contain rounded-lg block"
                  />
                </div>
                <div className="p-2.5 space-y-1.5">
                  <p className="text-[11px] font-semibold text-[#12231E] line-clamp-2 leading-tight">
                    {previewName || "Product Title Preview"}
                  </p>
                  <p className="text-xs font-extrabold text-[#12231E]">{previewPrice}</p>
                  <div className="h-6 rounded-full bg-[#0E3A2F] text-white text-[9px] font-bold flex items-center justify-center">
                    Order Now
                  </div>
                </div>
              </div>
              <p className="text-[10px] text-muted-foreground text-center">
                ওয়েবসাইটে ঠিক এভাবে দেখাবে
              </p>
            </div>
          </div>

          {/* Zoom Slider */}
          <div className="space-y-1.5 bg-accent/25 border border-border rounded-xl p-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-muted-foreground">Zoom / Size (ছোট ↔ বড়)</span>
              <span className="font-mono text-cyan-400">{Math.round(zoom * 100)}%</span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.1).toFixed(2))))}
                className="p-1.5 rounded-lg bg-card border border-border hover:bg-accent cursor-pointer"
                title="Zoom Out (ছোট করুন)"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <input
                type="range"
                min="0.5"
                max="3"
                step="0.02"
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="flex-1 accent-cyan-500 cursor-pointer"
              />
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(3, Number((z + 0.1).toFixed(2))))}
                className="p-1.5 rounded-lg bg-card border border-border hover:bg-accent cursor-pointer"
                title="Zoom In (বড় করুন)"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Quick Actions & Background Tone */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={handleFitWhole}
                className="px-2.5 py-1.5 rounded-lg bg-accent/40 hover:bg-accent border border-border text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Minimize2 className="h-3 w-3 text-emerald-400" /> Fit Full Image
              </button>
              <button
                type="button"
                onClick={handleFillFrame}
                className="px-2.5 py-1.5 rounded-lg bg-accent/40 hover:bg-accent border border-border text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Maximize2 className="h-3 w-3 text-cyan-400" /> Fill Frame
              </button>
              <button
                type="button"
                onClick={() => setRotation((r) => (r + 90) % 360)}
                className="px-2.5 py-1.5 rounded-lg bg-accent/40 hover:bg-accent border border-border text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <RotateCw className="h-3 w-3" /> 90°
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="px-2.5 py-1.5 rounded-lg bg-accent/40 hover:bg-accent border border-border text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Undo2 className="h-3 w-3" /> Reset
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <span>BG:</span>
              {[
                { label: "Studio", hex: "#F7F6F2" },
                { label: "White", hex: "#FFFFFF" },
              ].map((b) => (
                <button
                  key={b.hex}
                  type="button"
                  onClick={() => setBgColor(b.hex)}
                  className={`px-2 py-1 rounded-md border text-[10px] font-semibold flex items-center gap-1 cursor-pointer ${
                    bgColor === b.hex
                      ? "border-cyan-500 bg-cyan-500/15 text-foreground"
                      : "border-border text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/20"
                    style={{ backgroundColor: b.hex }}
                  />
                  {b.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-t border-border bg-card shrink-0">
          {onUseOriginal ? (
            <button
              type="button"
              onClick={() => onUseOriginal(file)}
              className="text-xs font-semibold text-muted-foreground hover:text-foreground underline cursor-pointer"
            >
              Skip Crop (Upload Original)
            </button>
          ) : (
            <span className="text-[11px] text-muted-foreground">Output: 1200×1200 WebP</span>
          )}

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 rounded-xl border border-border text-xs font-semibold hover:bg-accent transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!imgEl || isExporting}
              onClick={handleExport}
              className="px-5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50 cursor-pointer"
            >
              {isExporting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Check className="h-3.5 w-3.5" />
              )}
              Apply & Use Image
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
