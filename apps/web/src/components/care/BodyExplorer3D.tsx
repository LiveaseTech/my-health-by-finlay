'use client';

import Image from 'next/image';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
} from 'react';
import {
  Droplets,
  MousePointerClick,
  Pause,
  Pencil,
  Play,
  RotateCw,
  Trash2,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  getAngleForSide,
  getSideFromAngle,
  type BodyGender,
  type BodySide,
  type PainPin,
  type PainStroke,
  type PainStrokePoint,
} from '@/lib/care-loop';
import { useI18n, type MessageKey } from '@/lib/i18n';

export type StageMode = 'navigate' | 'draw_pain' | 'draw_swelling';

interface BodyExplorer3DProps {
  gender: BodyGender;
  onChangeGender: (gender: BodyGender) => void;
  angle: number;
  onChangeAngle: (angle: number) => void;
  pins: PainPin[];
  onAddPin: (pin: Omit<PainPin, 'id'>) => void;
  onUndoPin: () => void;
  onClearPins: () => void;
  strokes?: PainStroke[];
  onAddStroke?: (stroke: Omit<PainStroke, 'id'>) => void;
  onUndoMark?: () => void;
  onClearMarks?: () => void;
}

interface TurntableFrame {
  angle: number;
  src: string;
  flipX: boolean;
}

const TURNTABLE_FRAMES: Record<BodyGender, TurntableFrame[]> = {
  male: [
    { angle: 0, src: '/anatomy/male-organs-xray.jpg', flipX: false },
    { angle: 45, src: '/anatomy/male-quarter-front.jpg', flipX: false },
    { angle: 90, src: '/anatomy/male-side-right.jpg', flipX: false },
    { angle: 135, src: '/anatomy/male-quarter-back.jpg', flipX: false },
    { angle: 180, src: '/anatomy/male-back.jpg', flipX: false },
    { angle: 225, src: '/anatomy/male-quarter-back.jpg', flipX: true },
    { angle: 270, src: '/anatomy/male-side-right.jpg', flipX: true },
    { angle: 315, src: '/anatomy/male-quarter-front.jpg', flipX: true },
  ],
  female: [
    { angle: 0, src: '/anatomy/female-xray-full.jpg', flipX: false },
    { angle: 45, src: '/anatomy/female-quarter-front.jpg', flipX: false },
    { angle: 90, src: '/anatomy/female-side-right.jpg', flipX: false },
    { angle: 135, src: '/anatomy/female-quarter-back.jpg', flipX: false },
    { angle: 180, src: '/anatomy/female-back.jpg', flipX: false },
    { angle: 225, src: '/anatomy/female-quarter-back.jpg', flipX: true },
    { angle: 270, src: '/anatomy/female-side-right.jpg', flipX: true },
    { angle: 315, src: '/anatomy/female-quarter-front.jpg', flipX: true },
  ],
};

const SIDE_BUTTONS: Array<{ side: BodySide; key: MessageKey }> = [
  { side: 'front', key: 'front' },
  { side: 'right', key: 'right' },
  { side: 'back', key: 'back' },
  { side: 'left', key: 'left' },
];

const DRAG_THRESHOLD_PX = 6;
const DEGREES_PER_PX = 0.7;
const MIN_ZOOM = 1;
const MAX_ZOOM = 7.5;
const ZOOM_STEP = 1.0;

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function toPolylinePoints(points: PainStrokePoint[]): string {
  return points.map((p) => `${p.xPercent.toFixed(1)},${p.yPercent.toFixed(1)}`).join(' ');
}

export function BodyExplorer3D({
  gender,
  onChangeGender,
  angle,
  onChangeAngle,
  pins,
  onAddPin,
  onUndoPin,
  onClearPins,
  strokes = [],
  onAddStroke,
  onUndoMark,
  onClearMarks,
}: BodyExplorer3DProps) {
  const { t } = useI18n();
  const [mode, setMode] = useState<StageMode>('navigate');
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [draftPoints, setDraftPoints] = useState<PainStrokePoint[]>([]);

  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const zoomSurfaceRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    moved: boolean;
  } | null>(null);
  const drawingRef = useRef<boolean>(false);
  const angleRef = useRef<number>(angle);
  const zoomRef = useRef<number>(zoom);
  const normalizedAngle = ((angle % 360) + 360) % 360;
  const currentSide = getSideFromAngle(normalizedAngle);

  useEffect(() => {
    angleRef.current = angle;
  }, [angle]);

  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  useEffect(() => {
    if (!autoRotate) {
      return;
    }
    const interval = window.setInterval(() => {
      onChangeAngle((angleRef.current + 3) % 360);
    }, 45);
    return () => window.clearInterval(interval);
  }, [autoRotate, onChangeAngle]);

  const updateZoom = useCallback((nextZoom: number) => {
    const clamped = clamp(Math.round(nextZoom * 10) / 10, MIN_ZOOM, MAX_ZOOM);
    zoomRef.current = clamped;
    setZoom(clamped);
    if (clamped === 1) {
      setPan({ x: 0, y: 0 });
    } else {
      const maxOffset = (clamped - 1) * 145;
      setPan((prev) => ({
        x: clamp(prev.x, -maxOffset, maxOffset),
        y: clamp(prev.y, -maxOffset * 1.35, maxOffset * 1.35),
      }));
    }
  }, []);

  // Non-passive native wheel listener locks page scroll whenever zooming over the 3D stage
  useEffect(() => {
    const el = stageContainerRef.current;
    if (!el) {
      return;
    }
    const handleNativeWheel = (event: WheelEvent) => {
      event.preventDefault();
      event.stopPropagation();
      const deltaStep = event.deltaY < 0 ? 0.45 : -0.45;
      updateZoom(zoomRef.current + deltaStep);
    };
    el.addEventListener('wheel', handleNativeWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleNativeWheel);
    };
  }, [updateZoom]);

  const frameWeights = useMemo(() => {
    const sector = normalizedAngle / 45;
    const idxA = Math.floor(sector) % 8;
    const idxB = (idxA + 1) % 8;
    const rawT = sector - Math.floor(sector);
    const smoothT = rawT * rawT * (3 - 2 * rawT);

    return TURNTABLE_FRAMES[gender].map((frame, index) => {
      let opacity = 0;
      if (index === idxA) {
        opacity = 1 - smoothT;
      } else if (index === idxB) {
        opacity = smoothT;
      }
      return { ...frame, opacity };
    });
  }, [gender, normalizedAngle]);

  function getPointPercent(clientX: number, clientY: number): PainStrokePoint | null {
    if (!zoomSurfaceRef.current) {
      return null;
    }
    const rect = zoomSurfaceRef.current.getBoundingClientRect();
    const xPercent = clamp(Math.round(((clientX - rect.left) / rect.width) * 1000) / 10, 0, 100);
    const yPercent = clamp(Math.round(((clientY - rect.top) / rect.height) * 1000) / 10, 0, 100);
    return { xPercent, yPercent };
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    setAutoRotate(false);
    event.currentTarget.setPointerCapture(event.pointerId);

    if (mode === 'draw_pain' || mode === 'draw_swelling') {
      const pt = getPointPercent(event.clientX, event.clientY);
      if (!pt) {
        return;
      }
      drawingRef.current = true;
      setDraftPoints([pt]);
      return;
    }

    dragRef.current = {
      startX: event.clientX,
      startY: event.clientY,
      lastX: event.clientX,
      lastY: event.clientY,
      moved: false,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (drawingRef.current) {
      const pt = getPointPercent(event.clientX, event.clientY);
      if (!pt) {
        return;
      }
      setDraftPoints((prev) => {
        const last = prev[prev.length - 1];
        if (last && Math.hypot(pt.xPercent - last.xPercent, pt.yPercent - last.yPercent) < 0.8) {
          return prev;
        }
        return [...prev, pt];
      });
      return;
    }

    const drag = dragRef.current;
    if (!drag) {
      return;
    }
    const totalDx = Math.abs(event.clientX - drag.startX);
    const totalDy = Math.abs(event.clientY - drag.startY);
    if (!drag.moved && Math.max(totalDx, totalDy) > DRAG_THRESHOLD_PX) {
      drag.moved = true;
    }
    if (!drag.moved) {
      return;
    }

    const deltaX = event.clientX - drag.lastX;
    const deltaY = event.clientY - drag.lastY;
    drag.lastX = event.clientX;
    drag.lastY = event.clientY;

    if (zoom > 1) {
      const maxOffset = (zoom - 1) * 145;
      setPan((prev) => ({
        x: clamp(prev.x + deltaX, -maxOffset, maxOffset),
        y: clamp(prev.y + deltaY, -maxOffset * 1.35, maxOffset * 1.35),
      }));
    } else {
      onChangeAngle(((angleRef.current + deltaX * DEGREES_PER_PX) % 360 + 360) % 360);
    }
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (drawingRef.current) {
      drawingRef.current = false;
      const side = getSideFromAngle(angleRef.current);
      const pts = draftPoints;
      setDraftPoints([]);
      if (pts.length >= 2 && onAddStroke) {
        onAddStroke({
          side,
          kind: mode === 'draw_swelling' ? 'swelling' : 'pain',
          points: pts,
        });
      } else {
        const pt = pts[0] ?? getPointPercent(event.clientX, event.clientY);
        if (pt) {
          onAddPin({ xPercent: pt.xPercent, yPercent: pt.yPercent, side });
        }
      }
      return;
    }

    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag || drag.moved) {
      return;
    }
    const pt = getPointPercent(event.clientX, event.clientY);
    if (!pt) {
      return;
    }
    onAddPin({
      xPercent: pt.xPercent,
      yPercent: pt.yPercent,
      side: getSideFromAngle(angleRef.current),
    });
  }

  const visiblePins = pins.filter((pin) => pin.side === currentSide);
  const visibleStrokes = strokes.filter((s) => s.side === currentSide);
  const roundedDegrees = Math.round(normalizedAngle);
  const totalMarks = pins.length + strokes.length;

  return (
    <div className="space-y-2.5">
      {/* Gender + High-Clarity Zoom (up to 7.5x) + Spin */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="grid grid-cols-2 gap-1.5">
          {(['male', 'female'] as const).map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => onChangeGender(value)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                gender === value
                  ? value === 'male'
                    ? 'bg-[#0D47A1] text-white shadow-sm'
                    : 'bg-[#F5654A] text-white shadow-sm'
                  : 'border border-brand-border bg-white text-brand-deep-blue hover:bg-brand-light-blue'
              }`}
            >
              {t(value)}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => updateZoom(zoom - ZOOM_STEP)}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out 3D mannequin"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-brand-border bg-white text-brand-deep-blue shadow-sm transition hover:bg-brand-light-blue disabled:opacity-40"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => updateZoom(1)}
            aria-label="Reset zoom"
            className="rounded-full border border-brand-border bg-[#EEF5FF] px-2.5 py-1 text-[11px] font-bold text-[#0D47A1]"
          >
            {zoom.toFixed(1)}x
          </button>
          <button
            type="button"
            onClick={() => updateZoom(zoom + ZOOM_STEP)}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in 3D mannequin"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-brand-border bg-white text-brand-deep-blue shadow-sm transition hover:bg-brand-light-blue disabled:opacity-40"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setAutoRotate((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-full border border-brand-border bg-white px-2.5 py-1.5 text-xs font-bold text-brand-deep-blue shadow-sm"
          >
            {autoRotate ? (
              <Pause className="h-3.5 w-3.5 text-[#F5654A]" />
            ) : (
              <Play className="h-3.5 w-3.5 text-[#10B981]" />
            )}
            <span>{t('spin')}</span>
          </button>
        </div>
      </div>

      {/* Mode Switch: Turn/Tap vs Draw Pain vs Draw Swelling */}
      <div className="grid grid-cols-3 gap-1.5">
        <button
          type="button"
          aria-label="Turn / Tap"
          onClick={() => setMode('navigate')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border-2 py-1.5 text-[11px] font-bold transition ${
            mode === 'navigate'
              ? 'border-[#0D47A1] bg-[#E8F3FF] text-[#0D47A1]'
              : 'border-brand-border bg-white text-brand-body'
          }`}
        >
          <MousePointerClick className="h-3.5 w-3.5" />
          <span>{t('turnTap')}</span>
        </button>
        <button
          type="button"
          aria-label="Draw Pain"
          onClick={() => setMode('draw_pain')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border-2 py-1.5 text-[11px] font-bold transition ${
            mode === 'draw_pain'
              ? 'border-[#F5654A] bg-[#FFEBE8] text-[#B8321B]'
              : 'border-brand-border bg-white text-brand-body'
          }`}
        >
          <Pencil className="h-3.5 w-3.5" />
          <span>{t('drawPain')}</span>
        </button>
        <button
          type="button"
          aria-label="Draw Swelling"
          onClick={() => setMode('draw_swelling')}
          className={`inline-flex items-center justify-center gap-1.5 rounded-xl border-2 py-1.5 text-[11px] font-bold transition ${
            mode === 'draw_swelling'
              ? 'border-[#00A8E8] bg-[#E8F8FE] text-[#0369A1]'
              : 'border-brand-border bg-white text-brand-body'
          }`}
        >
          <Droplets className="h-3.5 w-3.5" />
          <span>{t('drawSwelling')}</span>
        </button>
      </div>

      {/* Multi-angle 360 stage with page-scroll lock, translucent pins, and SVG drawing */}
      <div
        ref={stageContainerRef}
        className="overscroll-contain relative flex flex-col items-center justify-center overflow-hidden rounded-brand-xl border-2 border-[#C9DDF7] bg-white p-2.5"
      >
        <div
          role="application"
          aria-label={t('bodyTitle')}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            dragRef.current = null;
            drawingRef.current = false;
            setDraftPoints([]);
          }}
          style={{ touchAction: 'none' }}
          className={`relative h-[340px] w-[260px] select-none overflow-hidden ${
            mode === 'navigate'
              ? 'cursor-grab active:cursor-grabbing'
              : 'cursor-crosshair'
          }`}
        >
          <div
            ref={zoomSurfaceRef}
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
            }}
            className="relative h-full w-full transition-transform duration-100"
          >
            {frameWeights.map((frame) => (
              <div
                key={`${gender}-${frame.angle}`}
                className="pointer-events-none absolute inset-0"
                style={{
                  opacity: frame.opacity,
                  transform: frame.flipX ? 'scaleX(-1)' : undefined,
                }}
              >
                <Image
                  src={frame.src}
                  alt=""
                  fill
                  sizes="260px"
                  unoptimized
                  priority={frame.angle % 90 === 0}
                  draggable={false}
                  className="object-contain"
                />
              </div>
            ))}

            {/* Translucent Drawn Pain & Swelling Overlay (never obscures anatomy) */}
            <svg
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 z-10 h-full w-full"
            >
              {visibleStrokes.map((stroke) => (
                <polyline
                  key={stroke.id}
                  points={toPolylinePoints(stroke.points)}
                  fill="none"
                  stroke={
                    stroke.kind === 'swelling'
                      ? 'rgba(0, 168, 232, 0.72)'
                      : 'rgba(245, 101, 74, 0.72)'
                  }
                  strokeWidth={Math.max(0.7, 2.2 / zoom)}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ))}
              {draftPoints.length >= 2 ? (
                <polyline
                  points={toPolylinePoints(draftPoints)}
                  fill="none"
                  stroke={
                    mode === 'draw_swelling'
                      ? 'rgba(0, 168, 232, 0.85)'
                      : 'rgba(245, 101, 74, 0.85)'
                  }
                  strokeWidth={Math.max(0.7, 2.2 / zoom)}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              ) : null}
            </svg>

            {/* Translucent Precision Pin (subtle halo + small center dot) */}
            {visiblePins.map((pin) => (
              <span
                key={pin.id}
                style={{
                  left: `${pin.xPercent}%`,
                  top: `${pin.yPercent}%`,
                  transform: `translate(-50%, -50%) scale(${1 / zoom})`,
                }}
                className="pointer-events-none absolute z-20 inline-flex h-5 w-5 items-center justify-center rounded-full border border-[#F5654A] bg-[#F5654A]/20"
              >
                <span className="h-2 w-2 rounded-full bg-[#F5654A]" />
              </span>
            ))}
          </div>

          <div className="pointer-events-none absolute inset-x-6 bottom-1 h-3 rounded-full border border-[#B8D7FF] bg-gradient-to-b from-[#EEF5FF]/60 to-transparent" />
        </div>

        <div className="mt-1 inline-flex items-center gap-2 rounded-full border border-[#C9DDF7] bg-[#F4F9FF] px-3 py-1 text-[11px] font-bold text-[#0D47A1]">
          <RotateCw className="h-3 w-3 text-[#00A8E8]" />
          <span>{`${t(currentSide)} • ${roundedDegrees}° • ${zoom.toFixed(1)}x`}</span>
        </div>
      </div>

      {/* 4 View Angles */}
      <div className="grid grid-cols-4 gap-1.5">
        {SIDE_BUTTONS.map((btn) => {
          const active = currentSide === btn.side;
          return (
            <button
              key={btn.side}
              type="button"
              onClick={() => {
                setAutoRotate(false);
                onChangeAngle(getAngleForSide(btn.side));
              }}
              className={`rounded-full py-1.5 text-xs font-bold transition ${
                active
                  ? 'bg-[#0D47A1] text-white shadow-sm'
                  : 'border border-brand-border bg-white text-brand-deep-blue hover:bg-brand-light-blue'
              }`}
            >
              {t(btn.key)}
            </button>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 rounded-brand border border-brand-border bg-[#FFF7F5] px-3 py-1.5">
        <span className="text-xs font-bold text-[#B8321B]">
          {totalMarks > 0 ? `Marked / Drawn: ${totalMarks}` : t('noSpots')}
        </span>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={onUndoMark ?? onUndoPin}
            disabled={totalMarks === 0}
            aria-label={t('undo')}
            title={t('undo')}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-brand-border bg-white text-brand-deep-blue disabled:opacity-40"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onClearMarks ?? onClearPins}
            disabled={totalMarks === 0}
            aria-label={t('clear')}
            title={t('clear')}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-brand-border bg-white text-[#B8321B] disabled:opacity-40"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
