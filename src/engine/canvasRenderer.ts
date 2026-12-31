import {
  Clip,
  MaskSettings,
  MediaAsset,
  StickerClip,
  TextClip,
  VideoClip,
} from '../types/editor';
import { clamp } from '../utils/format';
import { drawProceduralScene } from './demoMedia';
import {
  applyTransitionClipMask,
  computeTransitionTransform,
  drawTransitionPostFX,
  TransitionTransform,
} from './transitionRenderer';
import {
  computeTextAnimationState,
  drawStyledTextLine,
  drawTextBubble,
} from './textEffectsRenderer';
import {
  computeEffectTransform,
  drawEffectOverlayFX,
} from './effectRenderer';

// Reusable offscreen canvases for chroma key / effects
let fxCanvas: HTMLCanvasElement | null = null;
let fxCtx: CanvasRenderingContext2D | null = null;

function getFxCanvas(w: number, h: number): { canvas: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  if (!fxCanvas) {
    fxCanvas = document.createElement('canvas');
    fxCtx = fxCanvas.getContext('2d', { willReadFrequently: true });
  }
  if (fxCanvas.width !== w || fxCanvas.height !== h) {
    fxCanvas.width = w;
    fxCanvas.height = h;
  }
  return { canvas: fxCanvas, ctx: fxCtx! };
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  const num = parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function buildFilterString(clip: VideoClip, extraBlur = 0, extraFilter = ''): string {
  const a = clip.adjustments;
  const r = clip.retouch;
  const parts: string[] = [];

  const exposureBoost = (a.exposure ?? 0) * 0.8 + (r?.brighten ?? 0) * 0.28;
  const shadowLift = (a.shadows ?? 0) * 0.22;
  const brightness = clamp(a.brightness + exposureBoost + shadowLift, 20, 240);
  const contrastBoost = (a.highlights ?? 0) * 0.25 + (clip.enhanceQuality ? 12 : 0) + (r?.clarity ?? 0) * 0.25;
  const contrast = clamp(a.contrast + contrastBoost, 20, 240);
  const satBoost = clip.enhanceQuality ? 10 : 0;
  const saturation = clamp(a.saturation + satBoost, 0, 250);
  const hue = a.hue + (a.tint ?? 0) * 0.9;
  const warmSepia = Math.max(0, (a.temp ?? 0) * 0.65 + (r?.warmth ?? 0) * 0.55);
  const sepia = clamp(a.sepia + warmSepia, 0, 100);
  const denoiseBlur = (clip.reduceImageNoise ? 0.7 : 0) + (r?.smooth ?? 0) * 0.025;
  const totalBlur = a.blur + extraBlur + denoiseBlur;

  if (brightness !== 100) parts.push(`brightness(${brightness.toFixed(0)}%)`);
  if (contrast !== 100) parts.push(`contrast(${contrast.toFixed(0)}%)`);
  if (saturation !== 100) parts.push(`saturate(${saturation.toFixed(0)}%)`);
  if (Math.abs(hue) > 0.5) parts.push(`hue-rotate(${hue.toFixed(0)}deg)`);
  if (sepia > 0.5) parts.push(`sepia(${sepia.toFixed(0)}%)`);
  if (totalBlur > 0.1) parts.push(`blur(${totalBlur.toFixed(1)}px)`);
  if (extraFilter) parts.push(extraFilter);
  return parts.length > 0 ? parts.join(' ') : 'none';
}

function applyMaskClip(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  mask: MaskSettings
): void {
  if (!mask || mask.shape === 'none') return;
  const cx = w / 2;
  const cy = h / 2;
  const minDim = Math.min(w, h);
  const s = clamp(mask.size / 100, 0.15, 1.3);
  const rot = (mask.rotation * Math.PI) / 180;

  ctx.beginPath();
  if (mask.invert) {
    ctx.rect(0, 0, w, h);
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);

  switch (mask.shape) {
    case 'circle': {
      const rx = (w * 0.48) * s;
      const ry = (h * 0.48) * s;
      ctx.ellipse(0, 0, Math.max(4, rx), Math.max(4, ry), 0, 0, Math.PI * 2);
      break;
    }
    case 'rect': {
      const rw = w * 0.85 * s;
      const rh = h * 0.85 * s;
      ctx.rect(-rw / 2, -rh / 2, rw, rh);
      break;
    }
    case 'linear': {
      const cutoff = h * (s - 0.5);
      ctx.rect(-w, -h, w * 2, h + cutoff);
      break;
    }
    case 'mirror': {
      const bh = h * 0.5 * s;
      ctx.rect(-w, -bh, w * 2, bh * 2);
      break;
    }
    case 'heart': {
      const hs = minDim * 0.025 * s;
      for (let i = 0; i <= 60; i++) {
        const t = (i / 60) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3) * hs;
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * hs;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      break;
    }
    case 'star': {
      const outerR = minDim * 0.46 * s;
      const innerR = outerR * 0.45;
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? outerR : innerR;
        const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
        const sx = Math.cos(a) * r;
        const sy = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      break;
    }
  }
  ctx.restore();
  ctx.clip(mask.invert ? 'evenodd' : 'nonzero');
}

function computeComboAnim(comboId: string | undefined, localTime: number, duration: number, w: number, h: number) {
  if (!comboId || comboId === 'none' || duration <= 0) {
    return { tx: 0, ty: 0, scaleX: 1, scaleY: 1, rot: 0 };
  }
  const p = clamp(localTime / duration, 0, 1);
  const t = localTime;
  let tx = 0, ty = 0, scaleX = 1, scaleY = 1, rot = 0;

  switch (comboId) {
    case 'dynamic-shake-1':
    case 'dynamic-shake-2': {
      const amp = comboId === 'dynamic-shake-2' ? 0.032 : 0.018;
      tx = Math.sin(t * 28) * w * amp;
      ty = Math.cos(t * 23) * h * amp * 0.8;
      scaleX = scaleY = 1.07;
      break;
    }
    case 'pendulum-1':
    case 'pendulum-2': {
      rot = Math.sin(t * (comboId === 'pendulum-2' ? 4.2 : 2.6)) * (comboId === 'pendulum-2' ? 11 : 6);
      scaleX = scaleY = 1.08;
      break;
    }
    case 'sway-in':
      scaleX = scaleY = 1.05 + p * 0.14;
      rot = Math.sin(t * 2.2) * 4;
      break;
    case 'sway-out':
      scaleX = scaleY = 1.19 - p * 0.14;
      rot = Math.cos(t * 2.2) * 4;
      break;
    case 'zoom-1':
      scaleX = scaleY = 1.0 + p * 0.25;
      break;
    case 'zoom-2':
      scaleX = scaleY = 1.25 - p * 0.25;
      break;
    case 'smaller':
      scaleX = scaleY = 1.3 - p * 0.42;
      break;
    case 'wobble':
      rot = Math.sin(t * 7) * 5;
      scaleX = 1.04 + Math.sin(t * 9) * 0.05;
      scaleY = 1.04 - Math.sin(t * 9) * 0.05;
      break;
    case 'spin':
    case 'spinning-top-1':
      rot = p * (comboId === 'spinning-top-1' ? 720 : 360);
      scaleX = scaleY = 0.85 + Math.sin(p * Math.PI) * 0.25;
      break;
    case 'spin-rise':
      rot = Math.sin(p * Math.PI) * 180;
      ty = (0.5 - p) * h * 0.14;
      scaleX = scaleY = 1.1;
      break;
    case 'zoom-spin':
      rot = p * 360;
      scaleX = scaleY = 1 + Math.sin(p * Math.PI) * 0.35;
      break;
    case 'bounce-1':
    case 'bouncy-rush':
      ty = -Math.abs(Math.sin(t * (comboId === 'bouncy-rush' ? 7.5 : 4.8))) * h * 0.06;
      scaleX = scaleY = 1.06;
      break;
    case 'pan-right':
      tx = (p - 0.5) * w * 0.18;
      scaleX = scaleY = 1.18;
      break;
    case 'pan-left':
      tx = (0.5 - p) * w * 0.18;
      scaleX = scaleY = 1.18;
      break;
    case 'left-zoom':
      tx = (0.5 - p) * w * 0.12;
      scaleX = scaleY = 1.05 + p * 0.2;
      break;
    case 'roll-in-out-2':
      rot = Math.sin(p * Math.PI * 2) * 14;
      scaleX = scaleY = 1.12;
      break;
    case 'flip-4':
      scaleX = Math.max(0.08, Math.abs(Math.cos(p * Math.PI * 2)));
      break;
    case 'poppy-candy':
      scaleX = scaleY = 1 + Math.abs(Math.sin(t * 5.2)) * 0.14;
      break;
    case 'wave-option':
    case 'slide-wave':
      tx = Math.sin(t * 4.5) * w * 0.05;
      ty = Math.cos(t * 3.5) * h * 0.03;
      scaleX = scaleY = 1.1;
      break;
    case 'distort-left':
      scaleX = 1.14 + Math.sin(t * 5) * 0.08;
      scaleY = 1.02 - Math.sin(t * 5) * 0.05;
      tx = Math.sin(t * 3) * w * 0.04;
      break;
    case 'fall-right':
    case 'fall-bounce-right':
      rot = Math.sin(p * Math.PI) * 14;
      tx = Math.sin(p * Math.PI) * w * 0.08;
      ty = Math.abs(Math.sin(t * 5)) * h * 0.03;
      scaleX = scaleY = 1.12;
      break;
    case 'bend-zoom':
      scaleX = 1.0 + Math.sin(p * Math.PI) * 0.28;
      scaleY = 1.0 + Math.cos(p * Math.PI) * 0.14;
      break;
    case 'train-1':
      tx = ((t * 0.35) % 1 - 0.5) * w * 0.24;
      scaleX = scaleY = 1.15;
      break;
    case 'stirring':
      tx = Math.cos(t * 3.2) * w * 0.04;
      ty = Math.sin(t * 3.2) * h * 0.04;
      rot = Math.sin(t * 2) * 5;
      scaleX = scaleY = 1.12;
      break;
    case 'smartphone-1':
      scaleX = scaleY = 0.78 + Math.sin(p * Math.PI) * 0.16;
      rot = Math.sin(t * 2.5) * 8;
      break;
    case 'flash-movement-1':
      scaleX = scaleY = 1.06 + Math.abs(Math.sin(t * 9)) * 0.09;
      tx = Math.sin(t * 15) * w * 0.015;
      break;
  }
  return { tx, ty, scaleX, scaleY, rot };
}

function applyChromaKey(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  hexColor: string,
  tolerance: number,
  softness: number,
  spillSuppression = 0
): void {
  const imgData = ctx.getImageData(0, 0, width, height);
  const d = imgData.data;
  const [kr, kg, kb] = hexToRgb(hexColor);
  const tol = Math.max(5, tolerance);
  const soft = Math.max(1, softness);
  const spill = clamp(spillSuppression / 100, 0, 1);

  // Detect dominant key channel for spill suppression (green screen / blue screen)
  const keyIsGreen = kg > kr + 25 && kg > kb + 25;
  const keyIsBlue = kb > kr + 25 && kb > kg + 25;

  for (let i = 0; i < d.length; i += 4) {
    let r = d[i];
    let g = d[i + 1];
    let b = d[i + 2];

    const dr = r - kr;
    const dg = g - kg;
    const db = b - kb;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);

    if (dist < tol) {
      d[i + 3] = 0;
    } else {
      if (dist < tol + soft) {
        const alpha = (dist - tol) / soft;
        d[i + 3] = Math.round(d[i + 3] * alpha);
      }

      if (spill > 0) {
        if (keyIsGreen) {
          const avgRB = (r + b) * 0.5;
          if (g > avgRB) {
            g = Math.round(g - (g - avgRB) * spill);
            d[i + 1] = g;
          }
        } else if (keyIsBlue) {
          const avgRG = (r + g) * 0.5;
          if (b > avgRG) {
            b = Math.round(b - (b - avgRG) * spill);
            d[i + 2] = b;
          }
        }
      }
    }
  }
  ctx.putImageData(imgData, 0, 0);
}

export interface MediaCacheEntry {
  video?: HTMLVideoElement;
  image?: HTMLImageElement;
  url: string;
}

export interface RenderContextOptions {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  time: number;
  backgroundColor: string;
  clips: Clip[];
  assets: Map<string, MediaAsset>;
  mediaCache: Map<string, MediaCacheEntry>;
  isPlaying: boolean;
  selectedClipId?: string | null;
  showSafeGuides?: boolean;
  trackOrder?: string[]; // ordered top-to-bottom (index 0 renders on top)
}

function drawVideoFrame(
  ctx: CanvasRenderingContext2D,
  clip: VideoClip,
  asset: MediaAsset,
  mediaCache: Map<string, MediaCacheEntry>,
  canvasW: number,
  canvasH: number,
  timelineTime: number
): void {
  const localTime = Math.max(0, timelineTime - clip.start);
  const effectiveLocal = clip.reversed ? Math.max(0, clip.duration - localTime) : localTime;
  const sourceTime = clip.mediaStart + effectiveLocal * (clip.speed || 1);

  // Transition math (procedural 125+ CapCut-style catalog)
  const td = Math.min(clip.transitionDuration || 0.6, clip.duration * 0.48);
  let tr: TransitionTransform | null = null;

  if (clip.transitionIn && clip.transitionIn !== 'none' && localTime < td && td > 0.01) {
    const p = clamp(localTime / td, 0, 1);
    tr = computeTransitionTransform(canvasW, canvasH, clip.transitionIn, p, false);
  } else if (clip.transitionOut && clip.transitionOut !== 'none' && localTime > clip.duration - td && td > 0.01) {
    const p = clamp((localTime - (clip.duration - td)) / td, 0, 1);
    tr = computeTransitionTransform(canvasW, canvasH, clip.transitionOut, p, true);
  }

  const tTx = tr?.tx ?? 0;
  const tTy = tr?.ty ?? 0;
  const tScaleX = tr?.scaleX ?? 1;
  const tScaleY = tr?.scaleY ?? 1;
  const tRot = tr?.rot ?? 0;
  const tAlpha = tr?.alpha ?? 1;
  const tBlurPx = tr?.blurPx ?? 0;
  const transitionPixelate = Boolean(tr && tr.def.archetype === 'pixelate' && tr.p < 0.98);

  // Real-time procedural effect math (115+ CapCut-style categorized catalog)
  const ef = computeEffectTransform(canvasW, canvasH, clip.effect, clip.effectIntensity, timelineTime);

  // Prepare source draw into fxCanvas if chroma key, pixelate, rgb-split, or mirror is enabled
  const needOffscreen =
    clip.chromaKey.enabled ||
    ef.usePixelate ||
    transitionPixelate ||
    ef.rgbShift > 0.2 ||
    ef.useMirror;

  const drawSourceTo = (targetCtx: CanvasRenderingContext2D, tw: number, th: number) => {
    if (asset.kind === 'procedural' && asset.proceduralScene) {
      drawProceduralScene(targetCtx, asset.proceduralScene, tw, th, sourceTime);
      return true;
    }

    const cached = mediaCache.get(asset.id);
    if (asset.kind === 'image' && cached?.image && cached.image.complete && cached.image.naturalWidth > 0) {
      const iw = cached.image.naturalWidth;
      const ih = cached.image.naturalHeight;
      const fit = Math.max(tw / iw, th / ih);
      const dw = iw * fit;
      const dh = ih * fit;
      targetCtx.drawImage(cached.image, (tw - dw) / 2, (th - dh) / 2, dw, dh);
      return true;
    }

    if (asset.kind === 'video' && cached?.video && cached.video.readyState >= 2) {
      const vw = cached.video.videoWidth || tw;
      const vh = cached.video.videoHeight || th;
      const fit = Math.max(tw / vw, th / vh);
      const dw = vw * fit;
      const dh = vh * fit;
      targetCtx.drawImage(cached.video, (tw - dw) / 2, (th - dh) / 2, dw, dh);
      return true;
    }
    return false;
  };

  // Continuous combo clip animation
  const combo = computeComboAnim(clip.comboAnimation, localTime, clip.duration, canvasW, canvasH);

  // Subtle crop-in stabilization lock
  const stabBoost = clip.stabilize ? 1.06 : 1;

  // Apply non-uniform scale when uniformScale is explicitly false
  const baseScaleX = clip.uniformScale === false ? (clip.scaleX ?? clip.scale) : clip.scale;
  const baseScaleY = clip.uniformScale === false ? (clip.scaleY ?? clip.scale) : clip.scale;

  ctx.save();
  ctx.globalAlpha = clamp(clip.opacity * tAlpha, 0, 1);

  if (clip.blendEnabled !== false && clip.blendMode && clip.blendMode !== 'source-over') {
    ctx.globalCompositeOperation = clip.blendMode;
  }

  // Apply screen-space transition clip mask before translating/scaling the clip
  if (tr) {
    applyTransitionClipMask(ctx, canvasW, canvasH, tr);
  }
  if (clip.mask && clip.mask.shape !== 'none') {
    applyMaskClip(ctx, canvasW, canvasH, clip.mask);
  }

  // Transform center
  const centerX = canvasW / 2 + (clip.x / 100) * canvasW + tTx + ef.tx + combo.tx;
  const centerY = canvasH / 2 + (clip.y / 100) * canvasH + tTy + ef.ty + combo.ty;
  ctx.translate(centerX, centerY);
  ctx.rotate(((clip.rotation + tRot + ef.rot + combo.rot) * Math.PI) / 180);
  const scaleX = baseScaleX * tScaleX * ef.scaleX * combo.scaleX * stabBoost * (clip.flipH ? -1 : 1);
  const scaleY = baseScaleY * tScaleY * ef.scaleY * combo.scaleY * stabBoost * (clip.flipV ? -1 : 1);
  ctx.scale(scaleX, scaleY);

  ctx.filter = buildFilterString(clip, tBlurPx + ef.blurPx, ef.filterExtra);

  if (needOffscreen) {
    const usePixelate = ef.usePixelate || transitionPixelate;
    const pixelFactor = transitionPixelate && tr
      ? Math.max(2, (1 - tr.p) * 32)
      : ef.pixelFactor;
    const rw = usePixelate ? Math.max(16, Math.floor(canvasW / pixelFactor)) : Math.min(640, canvasW);
    const rh = usePixelate ? Math.max(12, Math.floor(canvasH / pixelFactor)) : Math.min(640, canvasH);
    const { canvas: off, ctx: offCtx } = getFxCanvas(rw, rh);
    offCtx.clearRect(0, 0, rw, rh);
    const ok = drawSourceTo(offCtx, rw, rh);
    if (ok) {
      if (clip.chromaKey.enabled) {
        applyChromaKey(
          offCtx,
          rw,
          rh,
          clip.chromaKey.color,
          clip.chromaKey.tolerance,
          clip.chromaKey.softness,
          clip.chromaKey.spillSuppression ?? 0
        );
      }

      if (usePixelate) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(off, -canvasW / 2, -canvasH / 2, canvasW, canvasH);
        ctx.imageSmoothingEnabled = true;
      } else if (ef.useMirror) {
        ctx.drawImage(off, 0, 0, rw / 2, rh, -canvasW / 2, -canvasH / 2, canvasW / 2, canvasH);
        ctx.save();
        ctx.scale(-1, 1);
        ctx.drawImage(off, 0, 0, rw / 2, rh, -canvasW / 2, -canvasH / 2, canvasW / 2, canvasH);
        ctx.restore();
      } else if (ef.rgbShift > 0.2) {
        const shift = ef.rgbShift;
        ctx.drawImage(off, -canvasW / 2, -canvasH / 2, canvasW, canvasH);
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = 0.45;
        ctx.drawImage(off, -canvasW / 2 - shift, -canvasH / 2, canvasW, canvasH);
        ctx.drawImage(off, -canvasW / 2 + shift, -canvasH / 2 + shift * 0.25, canvasW, canvasH);
        ctx.restore();
      } else {
        ctx.drawImage(off, -canvasW / 2, -canvasH / 2, canvasW, canvasH);
      }
    }
  } else {
    ctx.translate(-canvasW / 2, -canvasH / 2);
    drawSourceTo(ctx, canvasW, canvasH);
  }

  ctx.restore();

  // Screen-space post effects (VHS, vignette, film grain, temp/tint wash, and full procedural catalog overlays)
  const tempVal = clip.adjustments.temp ?? 0;
  const tintVal = clip.adjustments.tint ?? 0;
  if (Math.abs(tempVal) > 1 || Math.abs(tintVal) > 1) {
    ctx.save();
    ctx.globalCompositeOperation = 'color';
    if (tempVal > 1) {
      ctx.fillStyle = `rgba(251, 146, 60, ${clamp(tempVal / 160, 0, 0.35)})`;
      ctx.fillRect(0, 0, canvasW, canvasH);
    } else if (tempVal < -1) {
      ctx.fillStyle = `rgba(56, 189, 248, ${clamp(-tempVal / 160, 0, 0.35)})`;
      ctx.fillRect(0, 0, canvasW, canvasH);
    }
    if (tintVal > 1) {
      ctx.fillStyle = `rgba(232, 121, 249, ${clamp(tintVal / 180, 0, 0.28)})`;
      ctx.fillRect(0, 0, canvasW, canvasH);
    } else if (tintVal < -1) {
      ctx.fillStyle = `rgba(52, 211, 153, ${clamp(-tintVal / 180, 0, 0.28)})`;
      ctx.fillRect(0, 0, canvasW, canvasH);
    }
    ctx.restore();
  }

  const vigAmount = Math.max(clip.adjustments.vignette, ef.def.archetype === 'vignette' ? clip.effectIntensity : 0);
  if (vigAmount > 0) {
    ctx.save();
    const grad = ctx.createRadialGradient(
      canvasW / 2,
      canvasH / 2,
      Math.min(canvasW, canvasH) * 0.25,
      canvasW / 2,
      canvasH / 2,
      Math.max(canvasW, canvasH) * 0.72
    );
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, `rgba(0,0,0,${clamp((vigAmount / 100) * 0.85, 0, 0.9)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasW, canvasH);
    ctx.restore();
  }

  if (ef.def.archetype === 'vhs') {
    ctx.save();
    const alpha = (clip.effectIntensity / 100) * 0.24;
    ctx.fillStyle = `rgba(0,0,0,${alpha})`;
    for (let y = 0; y < canvasH; y += 4) {
      ctx.fillRect(0, y, canvasW, 2);
    }
    const barY = ((timelineTime * 90) % (canvasH + 60)) - 30;
    ctx.fillStyle = `rgba(255,255,255,${alpha * 0.6})`;
    ctx.fillRect(0, barY, canvasW, 18);
    if (ef.def.id === 'vhs-color-split') {
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = 'rgba(34,211,238,0.16)';
      ctx.fillRect(0, barY - 6, canvasW, 8);
      ctx.fillStyle = 'rgba(236,72,153,0.16)';
      ctx.fillRect(0, barY + 14, canvasW, 8);
    }
    ctx.restore();
  }

  const grainAmount = Math.max(clip.adjustments.grain, ef.def.archetype === 'grain' ? clip.effectIntensity : 0);
  if (grainAmount > 0) {
    ctx.save();
    const count = Math.floor((grainAmount / 100) * 900);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = 0; i < count; i++) {
      const gx = ((Math.sin(i * 12.9898 + timelineTime * 19) * 43758.5453) % 1 + 1) % 1 * canvasW;
      const gy = ((Math.sin(i * 78.233 + timelineTime * 23) * 19582.1132) % 1 + 1) % 1 * canvasH;
      ctx.fillRect(gx, gy, 2, 2);
    }
    ctx.restore();
  }

  // Procedural animated video effect overlays (bokeh, neon, HUD, film collage, snow, confetti, etc.)
  drawEffectOverlayFX(ctx, canvasW, canvasH, clip.effect, clip.effectIntensity, timelineTime);

  // Procedural transition overlay FX (flashes, prism strips, particles, snow, fireworks, rings, etc.)
  if (tr) {
    drawTransitionPostFX(ctx, canvasW, canvasH, tr, timelineTime);
  }
}

function wrapTextLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const paragraphs = text.split('\n');
  const lines: string[] = [];
  for (const para of paragraphs) {
    const words = para.split(' ');
    let current = '';
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth || !current) {
        current = candidate;
      } else {
        lines.push(current);
        current = word;
      }
    }
    if (current) lines.push(current);
  }
  return lines.length > 0 ? lines : [''];
}

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

function drawTextClip(
  ctx: CanvasRenderingContext2D,
  clip: TextClip,
  canvasW: number,
  canvasH: number,
  timelineTime: number,
  isSelected: boolean
): void {
  const localTime = Math.max(0, timelineTime - clip.start);
  const scaleRatio = canvasH / 720;
  const fontSize = Math.max(12, clip.fontSize * scaleRatio * 0.72);
  const rawText = (() => {
    const mode = clip.textCase ?? (clip.uppercase ? 'upper' : 'none');
    if (mode === 'upper') return clip.text.toUpperCase();
    if (mode === 'lower') return clip.text.toLowerCase();
    if (mode === 'title') {
      return clip.text.replace(/\w\S*/g, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase());
    }
    return clip.text;
  })();

  const anim = computeTextAnimationState(clip, localTime, rawText, scaleRatio);
  const displayText = clip.vertical
    ? anim.displayText.replace(/\n/g, ' ').split('').join('\n')
    : anim.displayText;

  ctx.save();
  ctx.globalAlpha = clamp(clip.opacity * anim.alpha, 0, 1);

  const userScale = clamp(clip.scale ?? 1, 0.25, 3);
  const cx = (clip.x / 100) * canvasW + anim.x;
  const cy = (clip.y / 100) * canvasH + anim.y;
  ctx.translate(cx, cy);
  ctx.rotate(((clip.rotation + anim.rotDeg) * Math.PI) / 180);
  ctx.scale(anim.scaleX * userScale, anim.scaleY * userScale);

  if (anim.blur > 0.2) {
    ctx.filter = `blur(${anim.blur.toFixed(1)}px)`;
  }

  const fontStyle = clip.italic ? 'italic ' : '';
  ctx.font = `${fontStyle}${clip.fontWeight} ${fontSize}px "${clip.fontFamily}", "Plus Jakarta Sans", sans-serif`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = clip.align;

  // Apply letterSpacing if supported by browser canvas context
  const spacingPx = (clip.letterSpacing ?? 0) * scaleRatio * 0.7;
  const ctxWithSpacing = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  if (typeof ctxWithSpacing.letterSpacing === 'string') {
    ctxWithSpacing.letterSpacing = `${spacingPx}px`;
  }

  const maxLineWidth = canvasW * 0.84;
  const lines = clip.vertical
    ? displayText.split('\n')
    : wrapTextLines(ctx, displayText, maxLineWidth);
  const lineMult = clamp(clip.lineHeight ?? (clip.vertical ? 1.05 : 1.24), 0.85, 2.2);
  const lineHeight = fontSize * lineMult;
  const totalHeight = lines.length * lineHeight;
  let maxMeasured = 0;
  for (const line of lines) {
    maxMeasured = Math.max(maxMeasured, ctx.measureText(line).width);
  }

  const pad = clip.backgroundPadding * scaleRatio * 0.7;
  const boxW = maxMeasured + pad * 2;
  const boxH = totalHeight + pad * 1.3;
  const boxX = clip.align === 'center' ? -boxW / 2 : clip.align === 'left' ? -pad : -boxW + pad;
  const boxY = -totalHeight / 2 - pad * 0.65;

  // Draw procedural CapCut bubble shape first if selected
  const drewBubble = drawTextBubble(ctx, clip.bubbleId, boxX, boxY, boxW, boxH, scaleRatio);

  if (!drewBubble && clip.backgroundOpacity > 0.01) {
    const [r, g, b] = hexToRgb(clip.backgroundColor || '#000000');
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${clip.backgroundOpacity})`;
    roundRectPath(ctx, boxX, boxY, boxW, boxH, clip.borderRadius * scaleRatio * 0.7);
    ctx.fill();
  }

  if (anim.glow > 0.5) {
    ctx.shadowColor = clip.color;
    ctx.shadowBlur = anim.glow;
    ctx.shadowOffsetY = 0;
  } else if (clip.shadow && (!clip.textEffectId || clip.textEffectId === 'none')) {
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 10 * scaleRatio;
    ctx.shadowOffsetY = 3 * scaleRatio;
  }

  lines.forEach((line, idx) => {
    const ly = -totalHeight / 2 + lineHeight * (idx + 0.5);

    if (anim.isWave) {
      // Draw per-character vertical wave motion
      const lineW = ctx.measureText(line).width;
      const startX = clip.align === 'center' ? -lineW / 2 : clip.align === 'left' ? 0 : -lineW;
      const prevAlign = ctx.textAlign;
      ctx.textAlign = 'left';
      let cursorX = startX;
      for (let ci = 0; ci < line.length; ci++) {
        const ch = line[ci];
        const chW = ctx.measureText(ch).width;
        const wy = Math.sin(localTime * 6.5 + ci * 0.55) * 6.5 * scaleRatio;
        drawStyledTextLine(
          ctx,
          clip.textEffectId,
          ch,
          cursorX,
          ly + wy,
          fontSize,
          scaleRatio,
          clip.color,
          clip.strokeColor,
          clip.strokeWidth
        );
        cursorX += chW;
      }
      ctx.textAlign = prevAlign;
    } else {
      drawStyledTextLine(
        ctx,
        clip.textEffectId,
        line,
        0,
        ly,
        fontSize,
        scaleRatio,
        clip.color,
        clip.strokeColor,
        clip.strokeWidth
      );
    }

    if (clip.underline && line.trim().length > 0) {
      const lw = ctx.measureText(line).width;
      const ux = clip.align === 'center' ? -lw / 2 : clip.align === 'left' ? 0 : -lw;
      const uy = ly + fontSize * 0.44;
      ctx.save();
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = clip.color;
      ctx.fillRect(ux, uy, lw, Math.max(2, fontSize * 0.075));
      ctx.restore();
    }
  });

  if (typeof ctxWithSpacing.letterSpacing === 'string') {
    ctxWithSpacing.letterSpacing = '0px';
  }
  ctx.filter = 'none';

  if (isSelected) {
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = '#14B8A6';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(boxX - 4, boxY - 4, boxW + 8, boxH + 8);
  }

  ctx.restore();
}

function drawStickerClip(
  ctx: CanvasRenderingContext2D,
  clip: StickerClip,
  canvasW: number,
  canvasH: number,
  timelineTime: number,
  isSelected: boolean
): void {
  const localTime = Math.max(0, timelineTime - clip.start);
  const scaleRatio = canvasH / 720;
  let animScale = 1;
  let animRot = 0;
  let animAlpha = 1;
  let animY = 0;

  if (clip.animation === 'fade') {
    animAlpha = Math.min(clamp(localTime / 0.3, 0, 1), clamp((clip.duration - localTime) / 0.25, 0, 1));
  } else if (clip.animation === 'pop') {
    const p = clamp(localTime / 0.25, 0, 1);
    animScale = p < 1 ? 0.2 + Math.sin(p * Math.PI * 0.7) * 0.95 : 1;
  } else if (clip.animation === 'pulse') {
    animScale = 1 + Math.sin(localTime * 6) * 0.1;
  } else if (clip.animation === 'bounce') {
    animY = -Math.abs(Math.sin(localTime * 5)) * 18 * scaleRatio;
  } else if (clip.animation === 'spin') {
    animRot = localTime * 110;
  }

  ctx.save();
  ctx.globalAlpha = clamp(clip.opacity * animAlpha, 0, 1);
  const cx = (clip.x / 100) * canvasW;
  const cy = (clip.y / 100) * canvasH + animY;
  ctx.translate(cx, cy);
  ctx.rotate(((clip.rotation + animRot) * Math.PI) / 180);
  ctx.scale(clip.scale * animScale, clip.scale * animScale);

  let bw = 80 * scaleRatio;
  let bh = 80 * scaleRatio;

  if (clip.badgeText) {
    const fs = 28 * scaleRatio;
    ctx.font = `800 ${fs}px "Plus Jakarta Sans", sans-serif`;
    const tw = ctx.measureText(clip.badgeText).width;
    bw = tw + 34 * scaleRatio;
    bh = fs + 20 * scaleRatio;
    ctx.fillStyle = clip.badgeBg || '#14B8A6';
    roundRectPath(ctx, -bw / 2, -bh / 2, bw, bh, 10 * scaleRatio);
    ctx.fill();
    ctx.fillStyle = clip.badgeColor || '#0B0D11';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(clip.badgeText, 0, 1);
  } else if (clip.emoji) {
    const fs = 78 * scaleRatio;
    ctx.font = `${fs}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(clip.emoji, 0, 4);
    bw = fs * 1.15;
    bh = fs * 1.15;
  }

  if (isSelected) {
    ctx.strokeStyle = '#14B8A6';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.strokeRect(-bw / 2 - 6, -bh / 2 - 6, bw + 12, bh + 12);
  }

  ctx.restore();
}

export function renderCompositionFrame(opts: RenderContextOptions): void {
  const { ctx, width, height, time, backgroundColor, clips, assets, mediaCache, selectedClipId, showSafeGuides, trackOrder } = opts;

  ctx.save();
  ctx.fillStyle = backgroundColor || '#000000';
  ctx.fillRect(0, 0, width, height);

  if (trackOrder && trackOrder.length > 0) {
    // Interleaved WYSIWYG stack: lower index in trackOrder = higher layer = drawn LAST (on top)
    const orderMap = new Map<string, number>();
    trackOrder.forEach((id, idx) => orderMap.set(id, idx));

    const typeFallbackRank = (t: Clip['track']) => (t === 'video' ? 2 : t === 'sticker' ? 1 : t === 'text' ? 0 : 3);
    const activeVisuals = clips
      .filter((c): c is VideoClip | StickerClip | TextClip => c.track !== 'audio' && time >= c.start && time < c.start + c.duration)
      .sort((a, b) => {
        const ra = a.trackId !== undefined && orderMap.has(a.trackId) ? orderMap.get(a.trackId)! : 1000 + typeFallbackRank(a.track);
        const rb = b.trackId !== undefined && orderMap.has(b.trackId) ? orderMap.get(b.trackId)! : 1000 + typeFallbackRank(b.track);
        // Draw higher index (bottom track) first, lower index (top track) last
        if (rb !== ra) return rb - ra;
        return (a.laneIndex ?? 0) - (b.laneIndex ?? 0) || a.start - b.start;
      });

    for (const clip of activeVisuals) {
      if (clip.track === 'video') {
        const asset = assets.get(clip.assetId);
        if (!asset) continue;
        drawVideoFrame(ctx, clip, asset, mediaCache, width, height, time);
      } else if (clip.track === 'sticker') {
        drawStickerClip(ctx, clip, width, height, time, selectedClipId === clip.id);
      } else if (clip.track === 'text') {
        drawTextClip(ctx, clip, width, height, time, selectedClipId === clip.id);
      }
    }
  } else {
    // Legacy fallback: video -> sticker -> text sorted by laneIndex
    const activeVideos = clips
      .filter((c): c is VideoClip => c.track === 'video' && time >= c.start && time < c.start + c.duration)
      .sort((a, b) => (a.laneIndex ?? 0) - (b.laneIndex ?? 0) || a.start - b.start);
    for (const vClip of activeVideos) {
      const asset = assets.get(vClip.assetId);
      if (!asset) continue;
      drawVideoFrame(ctx, vClip, asset, mediaCache, width, height, time);
    }

    const activeStickers = clips
      .filter((c): c is StickerClip => c.track === 'sticker' && time >= c.start && time < c.start + c.duration)
      .sort((a, b) => (a.laneIndex ?? 0) - (b.laneIndex ?? 0) || a.start - b.start);
    for (const sClip of activeStickers) {
      drawStickerClip(ctx, sClip, width, height, time, selectedClipId === sClip.id);
    }

    const activeTexts = clips
      .filter((c): c is TextClip => c.track === 'text' && time >= c.start && time < c.start + c.duration)
      .sort((a, b) => (a.laneIndex ?? 0) - (b.laneIndex ?? 0) || a.start - b.start);
    for (const tClip of activeTexts) {
      drawTextClip(ctx, tClip, width, height, time, selectedClipId === tClip.id);
    }
  }

  // Optional subtle safe area guide overlay (never drawn during export)
  if (showSafeGuides) {
    ctx.save();
    ctx.strokeStyle = 'rgba(20, 184, 166, 0.28)';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    const mx = width * 0.08;
    const my = height * 0.08;
    ctx.strokeRect(mx, my, width - mx * 2, height - my * 2);
    ctx.beginPath();
    ctx.moveTo(width / 2, 0);
    ctx.lineTo(width / 2, height);
    ctx.moveTo(0, height / 2);
    ctx.lineTo(width, height / 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}
