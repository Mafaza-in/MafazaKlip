import { EffectDef, getEffectDef } from '../constants/effects';
import { clamp } from '../utils/format';

export interface EffectTransform {
  tx: number;
  ty: number;
  scaleX: number;
  scaleY: number;
  rot: number;
  blurPx: number;
  filterExtra: string;
  usePixelate: boolean;
  pixelFactor: number;
  useMirror: boolean;
  rgbShift: number;
  def: EffectDef;
  intensity01: number;
}

export function computeEffectTransform(
  width: number,
  height: number,
  effectId: string,
  intensity: number,
  time: number
): EffectTransform {
  const def = getEffectDef(effectId);
  const k = clamp(intensity / 100, 0, 1);

  let tx = 0;
  let ty = 0;
  let scaleX = 1;
  let scaleY = 1;
  let rot = 0;
  let blurPx = 0;
  let filterExtra = '';
  let usePixelate = false;
  let pixelFactor = 1;
  let useMirror = false;
  let rgbShift = 0;

  switch (def.archetype) {
    case 'shake': {
      const amp = k * Math.max(8, width * 0.018);
      tx = Math.sin(time * 42) * amp;
      ty = Math.cos(time * 37) * amp * 0.7;
      break;
    }
    case 'soft-blur':
      blurPx = k * 12;
      break;
    case 'pixelate':
    case 'pixel-grid':
    case 'rgb-dissolve':
      usePixelate = def.archetype === 'pixelate' || def.id === 'rgb-pixel-dissolve';
      pixelFactor = Math.max(2, k * 22);
      break;
    case 'mirror':
      useMirror = true;
      break;
    case 'rgb-split':
      rgbShift = k * Math.max(8, width * 0.016);
      break;
    case 'cmyk-pump': {
      const beat = Math.abs(Math.sin(time * 5.2));
      scaleX = 1 + beat * 0.07 * k;
      scaleY = scaleX;
      rgbShift = beat * k * Math.max(6, width * 0.015);
      break;
    }
    case 'glitch-wave': {
      tx = Math.sin(time * 24) * k * width * 0.018;
      scaleX = 1 + Math.sin(time * 17) * 0.04 * k;
      rgbShift = k * Math.max(4, width * 0.009);
      break;
    }
    case 'glitch-bars':
      tx = (Math.sin(time * 36) > 0.72 ? Math.cos(time * 55) * width * 0.025 * k : 0);
      rgbShift = Math.abs(Math.sin(time * 14)) * k * Math.max(4, width * 0.01);
      break;
    case 'slice-offset':
      tx = Math.sin(time * 19) * k * width * 0.012;
      break;
    case 'duotone':
      filterExtra = `contrast(${100 + Math.round(k * 35)}%) saturate(${Math.round(45 + k * 60)}%)`;
      break;
    case 'thermal':
      filterExtra = `hue-rotate(${Math.round((time * 75) % 360)}deg) saturate(${Math.round(180 + k * 140)}%) contrast(${Math.round(125 + k * 45)}%)`;
      break;
    case 'ultra-glow':
      filterExtra = `brightness(${Math.round(108 + k * 25)}%) contrast(${Math.round(112 + k * 20)}%) saturate(${Math.round(125 + k * 40)}%)`;
      break;
    case 'sepia-rave': {
      const pulse = Math.abs(Math.sin(time * 4.8));
      filterExtra = `sepia(${Math.round(55 + k * 40)}%) contrast(${Math.round(105 + pulse * 30 * k)}%)`;
      scaleX = 1 + pulse * 0.04 * k;
      scaleY = scaleX;
      break;
    }
    case 'dark-fade':
      filterExtra = `brightness(${Math.round(100 - k * 35)}%) contrast(${Math.round(100 + k * 25)}%)`;
      break;
    case 'bounce': {
      const b = Math.abs(Math.sin(time * 5.2));
      scaleY = 1 + (b - 0.5) * 0.14 * k;
      scaleX = 1 - (b - 0.5) * 0.1 * k;
      ty = -b * height * 0.03 * k;
      break;
    }
    case 'stretch-warp': {
      const s = Math.sin(time * 6.5);
      scaleX = 1 + s * 0.14 * k;
      scaleY = 1 - s * 0.08 * k;
      break;
    }
    case 'zoom-pulse': {
      const p = 0.5 + 0.5 * Math.sin(time * 4.2);
      scaleX = 1 + p * 0.12 * k;
      scaleY = scaleX;
      break;
    }
    case 'spin-orbit': {
      rot = Math.sin(time * 1.9) * 14 * k;
      scaleX = 1 + 0.06 * k + Math.sin(time * 2.5) * 0.04 * k;
      scaleY = scaleX;
      break;
    }
    case 'wave-distort': {
      tx = Math.sin(time * 4.5) * k * width * 0.015;
      scaleX = 1.04 + Math.sin(time * 6) * 0.04 * k;
      scaleY = 1.04 + Math.cos(time * 5) * 0.04 * k;
      break;
    }
    case 'chrome-flow': {
      filterExtra = `grayscale(${Math.round(k * 65)}%) contrast(${Math.round(115 + k * 45)}%) brightness(${Math.round(104 + k * 15)}%)`;
      break;
    }
    case 'fire-wave': {
      filterExtra = `saturate(${Math.round(120 + k * 55)}%) contrast(${Math.round(108 + k * 24)}%)`;
      break;
    }
    case 'archival-damage': {
      filterExtra = `sepia(${Math.round(k * 45)}%) contrast(${Math.round(110 + k * 20)}%)`;
      tx = Math.sin(time * 18) > 0.88 ? Math.cos(time * 73) * 4 * k : 0;
      break;
    }
    default:
      break;
  }

  return {
    tx,
    ty,
    scaleX,
    scaleY,
    rot,
    blurPx,
    filterExtra,
    usePixelate,
    pixelFactor,
    useMirror,
    rgbShift,
    def,
    intensity01: k,
  };
}

export function drawEffectOverlayFX(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  effectId: string,
  intensity: number,
  time: number
): void {
  const def = getEffectDef(effectId);
  if (def.archetype === 'none' || def.archetype === 'vignette' || def.archetype === 'grain' || def.archetype === 'vhs') {
    return;
  }

  const k = clamp(intensity / 100, 0, 1);
  if (k <= 0.01) return;

  const cx = width / 2;
  const cy = height / 2;
  const minDim = Math.min(width, height);
  const accent = def.accent || '#14b8a6';
  const accent2 = def.accent2 || '#f8fafc';

  ctx.save();

  switch (def.archetype) {
    case 'bokeh': {
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 16; i++) {
        const bx = (((Math.sin(i * 19.7 + time * (0.28 + (i % 3) * 0.12)) * 0.5 + 0.5)) * width);
        const by = (((Math.cos(i * 13.3 + time * (0.22 + (i % 4) * 0.1)) * 0.5 + 0.5)) * height);
        const br = minDim * (0.045 + (i % 4) * 0.025);
        const g = ctx.createRadialGradient(bx, by, br * 0.1, bx, by, br);
        const col = i % 2 === 0 ? accent : accent2;
        g.addColorStop(0, col);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = k * (0.2 + 0.14 * Math.sin(time * 2 + i));
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'sparkle': {
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 24; i++) {
        const sx = (((Math.sin(i * 31.1 + 2.1) * 0.5 + 0.5) * width) + Math.sin(time * 0.8 + i) * 18);
        const sy = (((Math.cos(i * 27.3 + 1.3) * 0.5 + 0.5) * height) + Math.cos(time * 0.7 + i) * 16);
        const tw = Math.pow(Math.max(0, Math.sin(time * 3.8 + i * 1.4)), 2);
        if (tw < 0.08) continue;
        const r = minDim * (0.015 + (i % 3) * 0.01) * tw;
        ctx.globalAlpha = k * tw * 0.9;
        ctx.fillStyle = i % 2 === 0 ? accent : accent2;
        ctx.fillRect(sx - r, sy - 1.5, r * 2, 3);
        ctx.fillRect(sx - 1.5, sy - r, 3, r * 2);
        ctx.beginPath();
        ctx.arc(sx, sy, r * 0.28, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'ray-burst': {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(time * 0.45);
      ctx.globalCompositeOperation = 'screen';
      const rays = 14;
      const maxR = Math.hypot(cx, cy) * 1.15;
      for (let i = 0; i < rays; i++) {
        const a1 = (i / rays) * Math.PI * 2;
        const a2 = a1 + (Math.PI / rays) * 0.55;
        ctx.globalAlpha = k * (0.14 + 0.08 * Math.sin(time * 3 + i));
        ctx.fillStyle = i % 2 === 0 ? accent : accent2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, maxR, a1, a2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'prism-scan': {
      ctx.globalCompositeOperation = 'screen';
      const bandY = ((time * height * 0.35) % (height * 1.4)) - height * 0.2;
      const grad = ctx.createLinearGradient(0, bandY - height * 0.14, 0, bandY + height * 0.14);
      grad.addColorStop(0, 'rgba(0,0,0,0)');
      grad.addColorStop(0.35, accent);
      grad.addColorStop(0.65, accent2);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = k * 0.48;
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      ctx.globalAlpha = k * 0.15;
      ctx.fillStyle = '#000';
      for (let y = 0; y < height; y += 6) ctx.fillRect(0, y, width, 2);
      break;
    }

    case 'neon-border': {
      const m = Math.max(6, minDim * 0.02);
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(0, accent);
      grad.addColorStop(0.5 + 0.35 * Math.sin(time * 2.5), accent2);
      grad.addColorStop(1, accent);
      ctx.strokeStyle = grad;
      ctx.lineWidth = m * (0.6 + k * 0.8);
      ctx.shadowColor = accent;
      ctx.shadowBlur = 18 + k * 24;
      ctx.globalAlpha = 0.45 + k * 0.5;
      ctx.strokeRect(m, m, width - m * 2, height - m * 2);
      break;
    }

    case 'led-wave': {
      ctx.globalCompositeOperation = 'screen';
      ctx.lineWidth = Math.max(3, minDim * 0.012);
      for (let w = 0; w < 3; w++) {
        ctx.strokeStyle = w % 2 === 0 ? accent : accent2;
        ctx.globalAlpha = k * (0.35 + w * 0.14);
        ctx.beginPath();
        for (let x = 0; x <= width; x += 24) {
          const y = cy + Math.sin(x * 0.012 + time * 4 + w * 1.4) * height * (0.14 + w * 0.06);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      break;
    }

    case 'light-sweep': {
      ctx.globalCompositeOperation = 'screen';
      const sx = ((Math.sin(time * 1.5) * 0.5 + 0.5) * width * 1.4) - width * 0.2;
      const g = ctx.createRadialGradient(sx, cy, 4, sx, cy, minDim * 0.72);
      g.addColorStop(0, accent);
      g.addColorStop(0.45, accent2);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = k * 0.55;
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      break;
    }

    case 'duotone': {
      ctx.globalCompositeOperation = 'color';
      const g = ctx.createLinearGradient(0, 0, width, height);
      g.addColorStop(0, accent);
      g.addColorStop(1, accent2);
      ctx.globalAlpha = k * 0.58;
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      break;
    }

    case 'thermal': {
      ctx.globalCompositeOperation = 'screen';
      const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.hypot(cx, cy));
      g.addColorStop(0, 'rgba(250, 204, 21, 0.35)');
      g.addColorStop(0.5, 'rgba(244, 63, 94, 0.25)');
      g.addColorStop(1, 'rgba(59, 7, 100, 0.45)');
      ctx.globalAlpha = k * (0.45 + 0.25 * Math.sin(time * 5));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      break;
    }

    case 'ultra-glow': {
      ctx.globalCompositeOperation = 'screen';
      const g = ctx.createRadialGradient(cx, cy, minDim * 0.08, cx, cy, minDim * 0.75);
      g.addColorStop(0, accent);
      g.addColorStop(0.6, accent2);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = k * (0.3 + 0.14 * Math.sin(time * 3.5));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      break;
    }

    case 'fog-swirl': {
      for (let i = 0; i < 6; i++) {
        const fx = cx + Math.sin(time * 0.7 + i * 1.4) * width * 0.4;
        const fy = cy + Math.cos(time * 0.6 + i * 1.9) * height * 0.3;
        const fr = minDim * (0.38 + (i % 3) * 0.12);
        const g = ctx.createRadialGradient(fx, fy, 4, fx, fy, fr);
        g.addColorStop(0, i % 2 === 0 ? accent : accent2);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = k * 0.26;
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(fx, fy, fr, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'purple-streaks': {
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 10; i++) {
        const x = (((i * 97 + time * 140) % (width + 80)) - 40);
        const w = Math.max(4, minDim * (0.015 + (i % 3) * 0.012));
        ctx.globalAlpha = k * 0.28;
        ctx.fillStyle = i % 2 === 0 ? accent : accent2;
        ctx.fillRect(x, 0, w, height);
      }
      break;
    }

    case 'glitch-bars': {
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 7; i++) {
        const seed = Math.sin(i * 19.3 + Math.floor(time * 12) * 3.1);
        if (seed < -0.1) continue;
        const by = ((seed * 0.5 + 0.5) * height);
        const bh = Math.max(4, height * (0.018 + (i % 3) * 0.012));
        ctx.globalAlpha = k * 0.42;
        ctx.fillStyle = i % 2 === 0 ? accent : accent2;
        ctx.fillRect(0, by, width, bh);
      }
      break;
    }

    case 'scanline-static': {
      ctx.fillStyle = `rgba(0,0,0,${k * 0.26})`;
      for (let y = 0; y < height; y += 4) ctx.fillRect(0, y, width, 2);
      const barY = ((time * 140) % (height + 50)) - 25;
      ctx.fillStyle = accent;
      ctx.globalAlpha = k * 0.35;
      ctx.fillRect(0, barY, width, Math.max(6, height * 0.025));
      break;
    }

    case 'pixel-grid': {
      const step = Math.max(18, Math.round(minDim * 0.055));
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1;
      ctx.globalAlpha = k * 0.28;
      for (let x = 0; x < width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
      const highlight = Math.floor(time * 6) % 12;
      ctx.fillStyle = accent2;
      ctx.globalAlpha = k * 0.32;
      for (let i = 0; i < 6; i++) {
        const gx = ((i * 3 + highlight) % Math.max(1, Math.floor(width / step))) * step;
        const gy = ((i * 5 + highlight) % Math.max(1, Math.floor(height / step))) * step;
        ctx.fillRect(gx, gy, step, step);
      }
      break;
    }

    case 'cyber-hud': {
      const m = Math.max(12, minDim * 0.045);
      const corner = minDim * 0.08;
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(2, minDim * 0.006);
      ctx.globalAlpha = k * 0.85;
      // 4 corner brackets
      ctx.beginPath();
      ctx.moveTo(m, m + corner); ctx.lineTo(m, m); ctx.lineTo(m + corner, m);
      ctx.moveTo(width - m - corner, m); ctx.lineTo(width - m, m); ctx.lineTo(width - m, m + corner);
      ctx.moveTo(m, height - m - corner); ctx.lineTo(m, height - m); ctx.lineTo(m + corner, height - m);
      ctx.moveTo(width - m - corner, height - m); ctx.lineTo(width - m, height - m); ctx.lineTo(width - m, height - m - corner);
      ctx.stroke();
      // Moving scan bar
      const sy = m + ((time * 0.45) % 1) * (height - m * 2);
      ctx.fillStyle = accent;
      ctx.globalAlpha = k * 0.55;
      ctx.fillRect(m, sy, width - m * 2, 2);
      // Recording dot + label
      ctx.fillStyle = '#ef4444';
      ctx.globalAlpha = Math.sin(time * 5) > 0 ? k * 0.9 : k * 0.3;
      ctx.beginPath();
      ctx.arc(m + 14, m + 16, Math.max(4, minDim * 0.012), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.globalAlpha = k * 0.85;
      ctx.font = `600 ${Math.max(10, minDim * 0.028)}px "JetBrains Mono", monospace`;
      ctx.fillText('SCAN', m + 28, m + 20);
      break;
    }

    case 'analog-frame': {
      const bar = Math.max(12, width * 0.04);
      ctx.fillStyle = '#09090b';
      ctx.globalAlpha = k * 0.92;
      ctx.fillRect(0, 0, bar, height);
      ctx.fillRect(width - bar, 0, bar, height);
      ctx.fillStyle = accent;
      ctx.globalAlpha = k * 0.78;
      for (let y = 14; y < height - 14; y += 34) {
        ctx.fillRect(bar * 0.25, y, bar * 0.5, 16);
        ctx.fillRect(width - bar * 0.75, y, bar * 0.5, 16);
      }
      ctx.font = `700 ${Math.max(9, minDim * 0.024)}px "JetBrains Mono", monospace`;
      ctx.fillText('ROLL 07 · 35MM', bar + 10, height - 12);
      break;
    }

    case 'film-collage':
    case 'grid-tiles':
    case 'nine-grid': {
      const cols = def.archetype === 'nine-grid' ? 3 : 2;
      const rows = def.archetype === 'nine-grid' ? 3 : 2;
      const border = Math.max(3, minDim * 0.012);
      ctx.strokeStyle = accent;
      ctx.lineWidth = border;
      ctx.globalAlpha = k * 0.85;
      for (let c = 1; c < cols; c++) {
        ctx.beginPath();
        ctx.moveTo((width / cols) * c, 0);
        ctx.lineTo((width / cols) * c, height);
        ctx.stroke();
      }
      for (let r = 1; r < rows; r++) {
        ctx.beginPath();
        ctx.moveTo(0, (height / rows) * r);
        ctx.lineTo(width, (height / rows) * r);
        ctx.stroke();
      }
      ctx.strokeRect(border / 2, border / 2, width - border, height - border);
      break;
    }

    case 'archival-damage': {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = k * 0.38;
      for (let i = 0; i < 4; i++) {
        const lx = (((Math.sin(i * 14.3 + Math.floor(time * 9)) * 0.5 + 0.5)) * width);
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx + Math.sin(time * 5 + i) * 6, height);
        ctx.stroke();
      }
      for (let i = 0; i < 14; i++) {
        const dx = ((Math.sin(i * 41.1 + time * 17) * 0.5 + 0.5) * width);
        const dy = ((Math.cos(i * 23.7 + time * 19) * 0.5 + 0.5) * height);
        ctx.fillStyle = i % 2 === 0 ? '#000000' : accent;
        ctx.fillRect(dx, dy, 3, 3);
      }
      break;
    }

    case 'print-cam': {
      const pad = Math.max(12, minDim * 0.055) * k;
      ctx.strokeStyle = accent;
      ctx.lineWidth = pad;
      ctx.globalAlpha = k * 0.92;
      ctx.strokeRect(pad / 2, pad / 2, width - pad, height - pad * 1.4);
      ctx.fillStyle = '#09090b';
      ctx.globalAlpha = k * 0.55;
      ctx.font = `600 ${Math.max(10, minDim * 0.026)}px "JetBrains Mono", monospace`;
      ctx.fillText('INSTANT PRINT', pad * 1.1, height - pad * 0.4);
      break;
    }

    case 'confetti': {
      const colors = [accent, accent2, '#38bdf8', '#f43f5e', '#22c55e'];
      for (let i = 0; i < 36; i++) {
        const x = (((i * 63.7 + Math.sin(time * 1.6 + i) * 28) % width) + width) % width;
        const y = (((i * 47.1 + time * (75 + (i % 4) * 28)) % height) + height) % height;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(time * 3.5 + i);
        ctx.globalAlpha = k * 0.88;
        ctx.fillStyle = colors[i % colors.length];
        ctx.fillRect(-5, -3, 10, 6);
        ctx.restore();
      }
      break;
    }

    case 'snow': {
      for (let i = 0; i < 42; i++) {
        const sx = (((i * 53.3 + Math.sin(time * 1.2 + i) * 25) % width) + width) % width;
        const sy = (((i * 39.7 + time * (55 + (i % 5) * 20)) % height) + height) % height;
        const r = Math.max(2, (i % 4 + 1.5) * (minDim / 260));
        ctx.globalAlpha = k * (0.45 + (i % 3) * 0.18);
        ctx.fillStyle = i % 3 === 0 ? accent2 : accent;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'hearts':
    case 'autumn': {
      const glyph = def.archetype === 'hearts' ? '♥' : '🍁';
      const fs = Math.max(16, minDim * 0.065);
      ctx.font = `${fs}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < 12; i++) {
        const x = (((i * 89.3 + Math.sin(time * 1.4 + i) * 32) % width) + width) % width;
        const dir = def.archetype === 'hearts' ? -1 : 1;
        const y = (((i * 71.1 + dir * time * (50 + (i % 3) * 22)) % height) + height) % height;
        ctx.globalAlpha = k * 0.85;
        ctx.fillStyle = i % 2 === 0 ? accent : accent2;
        ctx.fillText(glyph, x, y);
      }
      break;
    }

    case 'holiday-garland': {
      ctx.strokeStyle = '#15803d';
      ctx.lineWidth = Math.max(4, minDim * 0.015);
      ctx.globalAlpha = k * 0.85;
      ctx.beginPath();
      ctx.moveTo(0, height * 0.08);
      ctx.quadraticCurveTo(cx, height * 0.22, width, height * 0.08);
      ctx.stroke();
      const bulbs = 11;
      for (let i = 0; i < bulbs; i++) {
        const t = i / (bulbs - 1);
        const bx = t * width;
        const by = (1 - t) * (1 - t) * (height * 0.08) + 2 * (1 - t) * t * (height * 0.22) + t * t * (height * 0.08);
        const on = 0.55 + 0.45 * Math.sin(time * 4 + i * 0.9);
        ctx.fillStyle = i % 2 === 0 ? accent : accent2;
        ctx.globalAlpha = k * on;
        ctx.beginPath();
        ctx.arc(bx, by + 6, Math.max(4, minDim * 0.016), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'christmas-play': {
      const w = width * (0.14 + k * 0.14);
      const gradL = ctx.createLinearGradient(0, 0, w, 0);
      gradL.addColorStop(0, accent2);
      gradL.addColorStop(0.5, accent);
      gradL.addColorStop(1, accent2);
      ctx.globalAlpha = k * 0.82;
      ctx.fillStyle = gradL;
      ctx.fillRect(0, 0, w, height);
      ctx.fillRect(width - w, 0, w, height);
      break;
    }

    case 'clock-gears':
    case 'gold-timer': {
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(3, minDim * 0.01);
      ctx.globalAlpha = k * 0.8;
      ctx.beginPath();
      ctx.arc(cx, cy, minDim * 0.28, 0, Math.PI * 2);
      ctx.stroke();
      const a = time * 1.8 - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * minDim * 0.23, cy + Math.sin(a) * minDim * 0.23);
      ctx.stroke();
      const num = String(Math.max(1, 5 - (Math.floor(time) % 5)));
      ctx.fillStyle = accent;
      ctx.font = `800 ${minDim * 0.18}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(num, cx, cy);
      break;
    }

    case 'bolts': {
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(3, minDim * 0.01);
      ctx.shadowColor = accent;
      ctx.shadowBlur = 14;
      ctx.globalAlpha = k * (0.45 + 0.5 * Math.abs(Math.sin(time * 9)));
      for (let i = 0; i < 3; i++) {
        let bx = width * (0.2 + i * 0.3);
        let by = 0;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        for (let s = 0; s < 5; s++) {
          bx += Math.sin(time * 22 + s * 3 + i) * minDim * 0.08;
          by += height / 5;
          ctx.lineTo(bx, by);
        }
        ctx.stroke();
      }
      break;
    }

    case 'equations': {
      const formulas = ['E=mc²', 'a²+b²=c²', 'πr²', 'f(x)=dx', '∑n', 'Δt'];
      ctx.fillStyle = accent;
      ctx.font = `600 ${Math.max(12, minDim * 0.045)}px "JetBrains Mono", monospace`;
      formulas.forEach((txt, i) => {
        const fx = (((i * 95 + time * 35) % (width - 60)) + 30);
        const fy = (((i * 68 + Math.sin(time * 1.4 + i) * 26) % (height - 40)) + 20);
        ctx.globalAlpha = k * (0.35 + 0.25 * Math.sin(time * 2.5 + i));
        ctx.fillText(txt, fx, fy);
      });
      break;
    }

    case 'ring-pulse': {
      ctx.globalCompositeOperation = 'screen';
      ctx.lineWidth = Math.max(3, minDim * 0.01);
      for (let i = 0; i < 3; i++) {
        const p = (time * 0.75 + i * 0.33) % 1;
        const r = Math.max(6, Math.hypot(cx, cy) * 0.9 * p);
        ctx.strokeStyle = i % 2 === 0 ? accent : accent2;
        ctx.globalAlpha = k * (1 - p) * 0.75;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }

    case 'fire-wave': {
      ctx.globalCompositeOperation = 'screen';
      const g = ctx.createLinearGradient(0, height, 0, height * 0.35);
      g.addColorStop(0, accent);
      g.addColorStop(0.5, accent2);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = k * (0.32 + 0.14 * Math.sin(time * 7));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      break;
    }

    case 'eroded-hole': {
      const r = minDim * (0.18 + 0.06 * Math.sin(time * 2.5)) * (0.4 + k * 0.8);
      const g = ctx.createRadialGradient(cx, cy, r * 0.35, cx, cy, r * 1.4);
      g.addColorStop(0, 'rgba(0,0,0,0.92)');
      g.addColorStop(0.65, 'rgba(0,0,0,0.45)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.4, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'frame-border': {
      const m = Math.max(10, minDim * 0.035);
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(4, minDim * 0.014);
      ctx.globalAlpha = k * 0.85;
      ctx.strokeRect(m, m, width - m * 2, height - m * 2);
      ctx.strokeStyle = accent2;
      ctx.lineWidth = 2;
      ctx.strokeRect(m * 1.7, m * 1.7, width - m * 3.4, height - m * 3.4);
      break;
    }

    case 'shoji-doors': {
      const doorW = width * 0.22 * k;
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(0, 0, doorW, height);
      ctx.fillRect(width - doorW, 0, doorW, height);
      ctx.strokeStyle = accent2;
      ctx.lineWidth = 3;
      ctx.strokeRect(0, 0, doorW, height);
      ctx.strokeRect(width - doorW, 0, doorW, height);
      break;
    }

    case 'paper-rip': {
      ctx.fillStyle = accent;
      ctx.globalAlpha = k * 0.82;
      const stripW = Math.max(12, width * 0.045 * k);
      ctx.beginPath();
      ctx.moveTo(cx - stripW, 0);
      for (let y = 0; y <= height; y += 22) {
        ctx.lineTo(cx - stripW * 0.5 + Math.sin(y * 0.08 + time * 3) * 8, y);
      }
      ctx.lineTo(cx + stripW, height);
      for (let y = height; y >= 0; y -= 22) {
        ctx.lineTo(cx + stripW * 0.5 + Math.cos(y * 0.09 + time * 3) * 8, y);
      }
      ctx.closePath();
      ctx.fill();
      break;
    }

    case 'slanted-wipe': {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = k * 0.55;
      const offset = ((time * 0.5) % 1) * (width + height);
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(8, minDim * 0.04);
      ctx.beginPath();
      ctx.moveTo(offset - height, 0);
      ctx.lineTo(offset, height);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'close-window': {
      const ww = width * 0.58;
      const wh = height * 0.44;
      const wx = cx - ww / 2 + Math.sin(time * 1.4) * 14 * k;
      const wy = cy - wh / 2 + Math.cos(time * 1.2) * 10 * k;
      ctx.globalAlpha = k * 0.85;
      ctx.strokeStyle = accent;
      ctx.lineWidth = 3;
      ctx.strokeRect(wx, wy, ww, wh);
      ctx.fillStyle = accent;
      ctx.fillRect(wx, wy, ww, Math.max(18, minDim * 0.05));
      ctx.fillStyle = accent2;
      ctx.beginPath();
      ctx.arc(wx + ww - 14, wy + Math.max(9, minDim * 0.025), 5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'scroll-gap': {
      const gap = Math.max(6, width * 0.025 * k);
      ctx.fillStyle = '#000000';
      ctx.globalAlpha = k * 0.88;
      ctx.fillRect(width * 0.33 - gap / 2, 0, gap, height);
      ctx.fillRect(width * 0.66 - gap / 2, 0, gap, height);
      break;
    }

    case 'tile-shatter': {
      ctx.strokeStyle = accent;
      ctx.lineWidth = 2;
      ctx.globalAlpha = k * 0.72;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + time * 0.18;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a) * Math.hypot(cx, cy), cy + Math.sin(a) * Math.hypot(cx, cy));
        ctx.stroke();
      }
      break;
    }

    case 'spin-orbit': {
      ctx.globalCompositeOperation = 'screen';
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(2, minDim * 0.008);
      ctx.globalAlpha = k * 0.65;
      ctx.beginPath();
      ctx.ellipse(cx, cy, minDim * 0.38, minDim * 0.16, time * 1.1, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = accent2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, minDim * 0.38, minDim * 0.16, -time * 0.9, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    default:
      break;
  }

  ctx.restore();
}
