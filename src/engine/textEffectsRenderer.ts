import { TEXT_EFFECT_PRESETS } from '../constants/textPresets';
import { TextClip } from '../types/editor';
import { clamp } from '../utils/format';

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function drawTextBubble(
  ctx: CanvasRenderingContext2D,
  bubbleId: string | undefined,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  scaleRatio: number
): boolean {
  if (!bubbleId || bubbleId === 'none') return false;

  const padX = Math.max(12, 16 * scaleRatio);
  const padY = Math.max(8, 10 * scaleRatio);
  const x = boxX - padX * 0.45;
  const y = boxY - padY * 0.35;
  const w = boxW + padX * 0.9;
  const h = boxH + padY * 0.7;
  const cx = x + w / 2;
  const cy = y + h / 2;

  ctx.save();

  switch (bubbleId) {
    case 'note-white': {
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(0,0,0,0.28)';
      ctx.shadowBlur = 10 * scaleRatio;
      ctx.shadowOffsetY = 4 * scaleRatio;
      roundedRect(ctx, x, y, w, h, 4 * scaleRatio);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = 'rgba(148,163,184,0.45)';
      ctx.fillRect(cx - 22 * scaleRatio, y - 5 * scaleRatio, 44 * scaleRatio, 9 * scaleRatio);
      break;
    }
    case 'dot-cloud':
    case 'speech-oval':
    case 'neon-hello': {
      const isNeon = bubbleId === 'neon-hello';
      const rx = w * 0.56;
      const ry = h * 0.62;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = isNeon ? 'rgba(26,12,32,0.88)' : '#FFFFFF';
      if (isNeon) {
        ctx.shadowColor = '#EC4899';
        ctx.shadowBlur = 18 * scaleRatio;
      }
      ctx.fill();
      ctx.lineWidth = (isNeon ? 3 : 2.5) * scaleRatio;
      ctx.strokeStyle = isNeon ? '#F472B6' : '#0F172A';
      if (bubbleId === 'dot-cloud') ctx.setLineDash([5 * scaleRatio, 4 * scaleRatio]);
      ctx.stroke();
      ctx.setLineDash([]);
      // Speech tail
      ctx.beginPath();
      ctx.moveTo(cx - 10 * scaleRatio, cy + ry * 0.78);
      ctx.lineTo(cx - 20 * scaleRatio, cy + ry + 11 * scaleRatio);
      ctx.lineTo(cx + 2 * scaleRatio, cy + ry * 0.88);
      ctx.closePath();
      ctx.fillStyle = isNeon ? 'rgba(26,12,32,0.88)' : '#FFFFFF';
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'cloud-thought':
    case 'cloud-blue':
    case 'dark-cloud': {
      const isBlue = bubbleId === 'cloud-blue';
      const isDark = bubbleId === 'dark-cloud';
      ctx.fillStyle = isBlue ? '#93C5FD' : isDark ? '#0F172A' : '#F8FAFC';
      ctx.strokeStyle = isBlue ? '#3B82F6' : isDark ? '#475569' : '#64748B';
      ctx.lineWidth = 2.5 * scaleRatio;
      roundedRect(ctx, x, y, w, h, h * 0.45);
      ctx.fill();
      ctx.stroke();
      // Thought bubbles
      const r1 = 6 * scaleRatio;
      const r2 = 3.5 * scaleRatio;
      ctx.beginPath();
      ctx.arc(x + w * 0.25, y + h + r1 * 1.1, r1, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x + w * 0.19, y + h + r1 * 2.5, r2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'starburst-bam':
    case 'star-wow': {
      const isWow = bubbleId === 'star-wow';
      const spikes = 16;
      const outerRx = w * 0.62;
      const outerRy = h * 0.78;
      const innerRx = w * 0.48;
      const innerRy = h * 0.56;
      ctx.beginPath();
      for (let i = 0; i < spikes * 2; i++) {
        const ang = (i * Math.PI) / spikes;
        const rx = i % 2 === 0 ? outerRx : innerRx;
        const ry = i % 2 === 0 ? outerRy : innerRy;
        const px = cx + Math.cos(ang) * rx;
        const py = cy + Math.sin(ang) * ry;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = isWow ? '#FACC15' : '#FFFFFF';
      ctx.fill();
      ctx.lineWidth = 2.5 * scaleRatio;
      ctx.strokeStyle = isWow ? '#2563EB' : '#0F172A';
      ctx.stroke();
      break;
    }
    case 'dark-speech':
    case 'dark-tag': {
      ctx.fillStyle = '#09090B';
      roundedRect(ctx, x, y, w, h, 8 * scaleRatio);
      ctx.fill();
      ctx.lineWidth = 1.8 * scaleRatio;
      ctx.strokeStyle = '#64748B';
      ctx.stroke();
      if (bubbleId === 'dark-tag') {
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        ctx.arc(x + 9 * scaleRatio, cy, 3 * scaleRatio, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'torn-paper': {
      ctx.beginPath();
      const teeth = 10;
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      for (let i = 0; i <= teeth; i++) {
        const py = y + (i / teeth) * h;
        const off = i % 2 === 0 ? 5 * scaleRatio : -2 * scaleRatio;
        ctx.lineTo(x + w + off, py);
      }
      ctx.lineTo(x, y + h);
      for (let i = teeth; i >= 0; i--) {
        const py = y + (i / teeth) * h;
        const off = i % 2 === 0 ? -5 * scaleRatio : 2 * scaleRatio;
        ctx.lineTo(x + off, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#E2E8F0';
      ctx.shadowColor = 'rgba(0,0,0,0.32)';
      ctx.shadowBlur = 8 * scaleRatio;
      ctx.fill();
      break;
    }
    case 'coupon-tag': {
      ctx.fillStyle = '#FFFFFF';
      roundedRect(ctx, x, y, w, h, 5 * scaleRatio);
      ctx.fill();
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 2 * scaleRatio;
      ctx.setLineDash([4 * scaleRatio, 3 * scaleRatio]);
      roundedRect(ctx, x + 4 * scaleRatio, y + 4 * scaleRatio, w - 8 * scaleRatio, h - 8 * scaleRatio, 3 * scaleRatio);
      ctx.stroke();
      ctx.setLineDash([]);
      break;
    }
    case 'yellow-bar':
    case 'pill-white':
    case 'dark-pill-heart': {
      ctx.fillStyle = bubbleId === 'yellow-bar' ? '#FDE047' : '#FFFFFF';
      roundedRect(ctx, x, y, w, h, h * 0.5);
      ctx.fill();
      if (bubbleId !== 'yellow-bar') {
        ctx.strokeStyle = bubbleId === 'dark-pill-heart' ? '#0F172A' : '#CBD5E1';
        ctx.lineWidth = 2.2 * scaleRatio;
        ctx.stroke();
      }
      break;
    }
    case 'cream-card': {
      ctx.fillStyle = '#FEF3C7';
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 2.5 * scaleRatio;
      roundedRect(ctx, x, y, w, h, 8 * scaleRatio);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'mint-box': {
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#14B8A6';
      ctx.lineWidth = 2.8 * scaleRatio;
      roundedRect(ctx, x, y, w, h, 6 * scaleRatio);
      ctx.fill();
      ctx.stroke();
      // Top mini header bar
      ctx.fillStyle = '#2DD4BF';
      ctx.fillRect(x, y, w, 6 * scaleRatio);
      break;
    }
    case 'ribbon-orange': {
      const notch = 12 * scaleRatio;
      ctx.beginPath();
      ctx.moveTo(x - notch, y + 4 * scaleRatio);
      ctx.lineTo(x + w + notch, y + 4 * scaleRatio);
      ctx.lineTo(x + w + notch - 8 * scaleRatio, cy);
      ctx.lineTo(x + w + notch, y + h - 4 * scaleRatio);
      ctx.lineTo(x - notch, y + h - 4 * scaleRatio);
      ctx.lineTo(x - notch + 8 * scaleRatio, cy);
      ctx.closePath();
      ctx.fillStyle = '#F97316';
      ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2 * scaleRatio;
      ctx.stroke();
      break;
    }
    case 'sticky-red':
    case 'sticky-yellow': {
      ctx.fillStyle = bubbleId === 'sticky-red' ? '#EF4444' : '#FACC15';
      ctx.strokeStyle = bubbleId === 'sticky-red' ? '#991B1B' : '#CA8A04';
      ctx.lineWidth = 3 * scaleRatio;
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 10 * scaleRatio;
      ctx.shadowOffsetY = 4 * scaleRatio;
      roundedRect(ctx, x, y, w, h, 10 * scaleRatio);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'retro-purple': {
      // 3D shadow plate
      ctx.fillStyle = '#6D28D9';
      roundedRect(ctx, x + 5 * scaleRatio, y + 5 * scaleRatio, w, h, 8 * scaleRatio);
      ctx.fill();
      ctx.fillStyle = '#DDD6FE';
      ctx.strokeStyle = '#5B21B6';
      ctx.lineWidth = 2.5 * scaleRatio;
      roundedRect(ctx, x, y, w, h, 8 * scaleRatio);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'arrow-gold': {
      const tip = 14 * scaleRatio;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w - tip * 0.3, y);
      ctx.lineTo(x + w + tip, cy);
      ctx.lineTo(x + w - tip * 0.3, y + h);
      ctx.lineTo(x, y + h);
      ctx.lineTo(x + tip * 0.5, cy);
      ctx.closePath();
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3 * scaleRatio;
      ctx.shadowColor = '#38BDF8';
      ctx.shadowBlur = 12 * scaleRatio;
      ctx.stroke();
      break;
    }
    case 'neon-oops': {
      ctx.fillStyle = 'rgba(30,27,75,0.9)';
      ctx.strokeStyle = '#A855F7';
      ctx.lineWidth = 3 * scaleRatio;
      ctx.shadowColor = '#A855F7';
      ctx.shadowBlur = 18 * scaleRatio;
      roundedRect(ctx, x, y, w, h, 10 * scaleRatio);
      ctx.fill();
      ctx.stroke();
      break;
    }
    default:
      ctx.restore();
      return false;
  }

  ctx.restore();
  return true;
}

export function drawStyledTextLine(
  ctx: CanvasRenderingContext2D,
  effectId: string | undefined,
  line: string,
  x: number,
  y: number,
  fontSize: number,
  scaleRatio: number,
  baseColor: string,
  baseStrokeColor: string,
  baseStrokeWidth: number
): void {
  const eff = effectId && effectId !== 'none' ? TEXT_EFFECT_PRESETS.find((e) => e.id === effectId) : undefined;

  if (!eff) {
    if (baseStrokeWidth > 0) {
      ctx.lineWidth = baseStrokeWidth * scaleRatio * 0.7;
      ctx.strokeStyle = baseStrokeColor;
      ctx.lineJoin = 'round';
      ctx.strokeText(line, x, y);
    }
    ctx.fillStyle = baseColor;
    ctx.fillText(line, x, y);
    return;
  }

  ctx.save();
  ctx.lineJoin = 'round';

  // Optional plate background behind effect
  if (eff.plateBg) {
    const w = ctx.measureText(line).width + 18 * scaleRatio;
    const h = fontSize * 1.15;
    ctx.fillStyle = eff.plateBg;
    roundedRect(ctx, x - w / 2, y - h / 2, w, h, 4 * scaleRatio);
    ctx.fill();
  }

  // Chromatic RGB split glitch
  if (eff.chromaticSplit) {
    const off = 3 * scaleRatio;
    ctx.fillStyle = 'rgba(239,68,68,0.85)';
    ctx.fillText(line, x - off, y);
    ctx.fillStyle = 'rgba(34,197,94,0.85)';
    ctx.fillText(line, x + off, y);
  }

  // 3D shadow offset
  if (eff.shadowColor && (eff.shadowOffsetX || eff.shadowOffsetY)) {
    ctx.fillStyle = eff.shadowColor;
    ctx.fillText(line, x + (eff.shadowOffsetX ?? 0) * scaleRatio * 0.75, y + (eff.shadowOffsetY ?? 0) * scaleRatio * 0.75);
  }

  // Outer stroke (double-outline sticker look)
  if (eff.outerStroke && eff.outerStrokeWidth) {
    ctx.lineWidth = ((eff.strokeWidth ?? 0) + eff.outerStrokeWidth * 2) * scaleRatio * 0.7;
    ctx.strokeStyle = eff.outerStroke;
    ctx.strokeText(line, x, y);
  }

  // Primary glow + stroke
  if (eff.glowColor && eff.glowBlur) {
    ctx.shadowColor = eff.glowColor;
    ctx.shadowBlur = eff.glowBlur * scaleRatio;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
  }

  if (eff.stroke && eff.strokeWidth) {
    ctx.lineWidth = eff.strokeWidth * scaleRatio * 0.7;
    ctx.strokeStyle = eff.stroke;
    ctx.strokeText(line, x, y);
  }

  // Fill (gradient or solid)
  if (eff.fillGrad) {
    const grad = ctx.createLinearGradient(x, y - fontSize * 0.55, x, y + fontSize * 0.55);
    grad.addColorStop(0, eff.fillGrad[0]);
    grad.addColorStop(1, eff.fillGrad[1]);
    ctx.fillStyle = grad;
  } else {
    ctx.fillStyle = eff.fill ?? baseColor;
  }
  ctx.fillText(line, x, y);

  ctx.restore();
}

export interface TextAnimState {
  alpha: number;
  scaleX: number;
  scaleY: number;
  x: number;
  y: number;
  rotDeg: number;
  blur: number;
  glow: number;
  isWave: boolean;
  displayText: string;
}

export function computeTextAnimationState(
  clip: TextClip,
  localTime: number,
  rawText: string,
  scaleRatio: number
): TextAnimState {
  const animDur = clamp(clip.animationDuration ?? 0.45, 0.15, Math.max(0.25, clip.duration * 0.9));
  const outDur = clamp(clip.animationOutDuration ?? 0.4, 0.15, Math.max(0.25, clip.duration * 0.6));
  const remaining = Math.max(0, clip.duration - localTime);

  let alpha = 1;
  let scaleX = 1;
  let scaleY = 1;
  let x = 0;
  let y = 0;
  let rotDeg = 0;
  let blur = 0;
  let glow = 0;
  let isWave = false;
  let displayText = rawText;

  // --- IN ANIMATION ---
  const inAnim = clip.animation || 'none';
  if (inAnim !== 'none') {
    const p = clamp(localTime / animDur, 0, 1);
    const e = 1 - Math.pow(1 - p, 3);
    switch (inAnim) {
      case 'fade':
        alpha *= p;
        break;
      case 'pop': {
        const s = p < 1 ? 0.35 + Math.sin(p * Math.PI * 0.65) * 0.78 : 1;
        scaleX *= s;
        scaleY *= s;
        alpha *= clamp(localTime / 0.1, 0, 1);
        break;
      }
      case 'slide-up':
        y += (1 - e) * 52 * scaleRatio;
        alpha *= e;
        break;
      case 'slide-down':
        y -= (1 - e) * 52 * scaleRatio;
        alpha *= e;
        break;
      case 'slide-left':
        x += (1 - e) * 90 * scaleRatio;
        alpha *= e;
        break;
      case 'slide-right':
        x -= (1 - e) * 90 * scaleRatio;
        alpha *= e;
        break;
      case 'zoom-in': {
        const s = 0.25 + e * 0.75;
        scaleX *= s;
        scaleY *= s;
        alpha *= e;
        break;
      }
      case 'zoom-out': {
        const s = 1.85 - e * 0.85;
        scaleX *= s;
        scaleY *= s;
        alpha *= clamp(p * 1.4, 0, 1);
        break;
      }
      case 'blur-in':
        blur = Math.max(blur, (1 - e) * 14 * scaleRatio);
        alpha *= e;
        break;
      case 'flip-in':
        scaleY *= Math.max(0.05, Math.abs(Math.cos((1 - e) * Math.PI * 0.5)));
        alpha *= clamp(p * 1.5, 0, 1);
        break;
      case 'typewriter':
      case 'neon-typing': {
        const tp = clamp(localTime / Math.min(clip.duration * 0.72, Math.max(0.45, rawText.length * 0.055)), 0, 1);
        displayText = rawText.slice(0, Math.max(1, Math.ceil(rawText.length * tp)));
        if (inAnim === 'neon-typing') glow = 18 * scaleRatio;
        break;
      }
      case 'bounce': {
        if (p < 1) y -= Math.abs(Math.sin(p * Math.PI * 2.5)) * (1 - p) * 42 * scaleRatio;
        alpha *= clamp(localTime / 0.12, 0, 1);
        break;
      }
      case 'elastic-unfold':
        scaleX *= 0.2 + e * 0.8;
        scaleY *= p < 1 ? 0.6 + Math.sin(p * Math.PI * 1.4) * 0.48 : 1;
        alpha *= e;
        break;
      case 'broaden':
        scaleX *= 0.15 + e * 0.85;
        alpha *= e;
        break;
      case 'arc-reveal':
        rotDeg += (1 - e) * -18;
        y += (1 - e) * 40 * scaleRatio;
        alpha *= e;
        break;
      case 'potion-float':
        y += (1 - e) * 32 * scaleRatio;
        blur = Math.max(blur, (1 - e) * 8 * scaleRatio);
        alpha *= e;
        break;
      case 'magnetic-in':
        x += (1 - e) * -70 * scaleRatio;
        scaleX *= 1 + (1 - e) * 0.4;
        alpha *= e;
        break;
      case 'reject-in':
        if (p < 1) {
          x += Math.sin(p * Math.PI * 5) * (1 - p) * 18 * scaleRatio;
          alpha *= e;
        }
        break;
      case 'glitch-echo':
      case 'cyber-cuts':
      case 'glitch-puzzle':
      case 'vhs-print':
      case 'micro-chroma':
        if (p < 1) {
          x += Math.sin(localTime * 65) * (1 - p) * 14 * scaleRatio;
          alpha *= p < 0.25 ? (Math.sin(localTime * 90) > 0 ? 1 : 0.35) : 1;
        }
        break;
      case 'beam-spike':
      case 'neon-rise':
      case 'aura-spread':
      case 'magenta-line':
      case 'cyber-frost':
      case 'hot-flicker':
      case 'offset-pulse':
      case 'text-fill':
        if (p < 1) {
          glow = Math.max(glow, (1 - p) * 28 * scaleRatio + 8 * scaleRatio);
          y += (1 - e) * 22 * scaleRatio;
          alpha *= e;
        }
        break;
      case 'shake': {
        const decay = localTime < 0.8 ? 1 : 0.35;
        x += Math.sin(localTime * 48) * 5 * scaleRatio * decay;
        y += Math.cos(localTime * 41) * 3 * scaleRatio * decay;
        break;
      }
      case 'glow-pulse':
        glow = Math.max(glow, (0.45 + 0.55 * Math.sin(localTime * 6)) * 22 * scaleRatio);
        break;
      case 'wave':
        isWave = true;
        break;
      default:
        break;
    }
  }

  // --- LOOP ANIMATION ---
  const loopAnim = clip.animationLoop || 'none';
  if (loopAnim !== 'none') {
    switch (loopAnim) {
      case 'pulse': {
        const s = 1 + Math.sin(localTime * 5) * 0.08;
        scaleX *= s;
        scaleY *= s;
        break;
      }
      case 'pulsing-sway':
        rotDeg += Math.sin(localTime * 3.8) * 4;
        scaleX *= 1 + Math.sin(localTime * 3.8) * 0.04;
        scaleY *= 1 + Math.sin(localTime * 3.8) * 0.04;
        break;
      case 'chroma-swing':
      case 'sun-float':
      case 'wraith-wave':
        y += Math.sin(localTime * 3.2) * 8 * scaleRatio;
        rotDeg += Math.cos(localTime * 2.4) * 2.5;
        break;
      case 'blue-spin':
      case 'gold-spin':
      case 'star-circle':
        rotDeg += Math.sin(localTime * 2.6) * 10;
        glow = Math.max(glow, 16 * scaleRatio);
        break;
      case 'font-shock':
      case 'shake':
      case 'panic-pov':
      case 'crackle-echo':
        x += Math.sin(localTime * 44) * 4 * scaleRatio;
        y += Math.cos(localTime * 37) * 2.5 * scaleRatio;
        break;
      case 'glow-pulse':
      case 'glitter-aura':
      case 'flip-neon':
      case 'jingle-glitter':
      case 'star-twinkle':
      case 'pink-sparkle':
      case 'rising-embers':
        glow = Math.max(glow, (0.4 + 0.6 * Math.abs(Math.sin(localTime * 5.2))) * 24 * scaleRatio);
        break;
      case 'spring-press':
      case 'twister-glob':
        scaleX *= 1 + Math.sin(localTime * 6) * 0.1;
        scaleY *= 1 - Math.sin(localTime * 6) * 0.08;
        break;
      case 'wiggle-lineup':
      case 'wave':
      case 'neon-warp':
      case 'letter-twirl':
      case 'text-reel':
      case 'split-relay':
      case 'flicker-mirror':
      case 'realization':
        isWave = true;
        break;
      default:
        break;
    }
  }

  // --- OUT ANIMATION ---
  const outAnim = clip.animationOut || 'none';
  if (outAnim !== 'none' && remaining < outDur) {
    const p = clamp(1 - remaining / outDur, 0, 1); // 0 -> 1 exiting
    const e = p * p;
    switch (outAnim) {
      case 'fade-out':
      case 'dissipate':
      case 'burn-off':
      case 'gold-dissolve':
      case 'scribble-erase':
        alpha *= 1 - p;
        blur = Math.max(blur, p * 8 * scaleRatio);
        break;
      case 'fly-out':
      case 'text-fly-out':
      case 'shine-push-out':
        x += e * 120 * scaleRatio;
        alpha *= 1 - p;
        break;
      case 'fall-off':
        y += e * 90 * scaleRatio;
        rotDeg += e * 12;
        alpha *= 1 - p;
        break;
      case 'glitter-shrink':
      case 'crystal-shrink':
      case 'funny-pop-out':
      case 'cyber-fold-out': {
        const s = Math.max(0.05, 1 - e);
        scaleX *= s;
        scaleY *= s;
        alpha *= 1 - p;
        break;
      }
      case 'split-zoom-out':
      case 'neon-blow-out':
      case 'firework-exit':
      case 'sparkle-out':
      case 'gold-out':
      case 'violet-flame-out': {
        const s = 1 + e * 0.85;
        scaleX *= s;
        scaleY *= s;
        glow = Math.max(glow, e * 24 * scaleRatio);
        alpha *= 1 - p;
        break;
      }
      case 'wiggle-out':
      case 'eject-scatter':
      case 'letter-scatter':
      case 'butterfly-out':
      case 'snow-out':
      case 'shiny-shell':
        x += Math.sin(localTime * 42) * p * 14 * scaleRatio;
        y -= e * 38 * scaleRatio;
        alpha *= 1 - p;
        break;
      default:
        break;
    }
  }

  // --- LOCAL MOTION TRACKING PATH ---
  if (clip.tracking?.enabled) {
    const tNorm = clamp(localTime / Math.max(0.1, clip.duration), 0, 1);
    const waveX = Math.sin(tNorm * Math.PI * 2) * 28 * scaleRatio;
    const waveY = Math.sin(tNorm * Math.PI * 1.5) * 16 * scaleRatio;
    if (clip.tracking.direction === 'both' || clip.tracking.direction === 'horizontal') {
      x += waveX;
    }
    if (clip.tracking.direction === 'both' || clip.tracking.direction === 'vertical') {
      y += waveY;
    }
    if (clip.tracking.followScale) {
      const s = 1 + Math.sin(tNorm * Math.PI) * 0.14;
      scaleX *= s;
      scaleY *= s;
    }
    if (clip.tracking.followDistance) {
      y -= Math.sin(tNorm * Math.PI) * 10 * scaleRatio;
    }
  }

  return { alpha, scaleX, scaleY, x, y, rotDeg, blur, glow, isWave, displayText };
}
