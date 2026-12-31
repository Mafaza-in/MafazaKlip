import { getTransitionDef, TransitionDef } from '../constants/transitions';
import { clamp } from '../utils/format';

export interface TransitionTransform {
  tx: number;
  ty: number;
  scaleX: number;
  scaleY: number;
  rot: number;
  alpha: number;
  blurPx: number;
  def: TransitionDef;
  p: number; // 0 = hidden edge, 1 = fully visible
  isOut: boolean;
}

export function computeTransitionTransform(
  width: number,
  height: number,
  typeId: string,
  progress: number,
  isOut: boolean
): TransitionTransform {
  const def = getTransitionDef(typeId);
  const rawP = clamp(isOut ? 1 - progress : progress, 0, 1);
  const eased = 1 - Math.pow(1 - rawP, 3);
  const backEased = 1 + 2.7 * Math.pow(rawP - 1, 3) + 1.7 * Math.pow(rawP - 1, 2);

  let tx = 0;
  let ty = 0;
  let scaleX = 1;
  let scaleY = 1;
  let rot = 0;
  let alpha = 1;
  let blurPx = 0;

  switch (def.archetype) {
    case 'none':
      break;
    case 'fade':
    case 'dissolve':
    case 'ink-bleed':
    case 'black-smoke':
    case 'snow':
    case 'firework':
    case 'glitter':
    case 'coins':
    case 'bubbles':
      alpha = eased;
      break;
    case 'slide-left':
      tx = (isOut ? -1 : 1) * (1 - eased) * width;
      break;
    case 'slide-right':
      tx = (isOut ? 1 : -1) * (1 - eased) * width;
      break;
    case 'slide-up':
      ty = (isOut ? -1 : 1) * (1 - eased) * height;
      break;
    case 'slide-down':
      ty = (isOut ? 1 : -1) * (1 - eased) * height;
      break;
    case 'zoom-in':
      scaleX = 0.6 + eased * 0.4;
      scaleY = scaleX;
      alpha = eased;
      break;
    case 'zoom-out':
      scaleX = 1.55 - eased * 0.55;
      scaleY = scaleX;
      alpha = clamp(eased * 1.15, 0, 1);
      break;
    case 'zoom-snap': {
      const snap = rawP < 0.7 ? (rawP / 0.7) ** 2 : 1;
      scaleX = 0.45 + backEased * 0.55;
      scaleY = scaleX;
      blurPx = (1 - snap) * 14;
      alpha = clamp(rawP * 1.6, 0, 1);
      break;
    }
    case 'blur':
      blurPx = (1 - eased) * 26;
      alpha = clamp(eased * 1.15, 0, 1);
      break;
    case 'radial-flash':
    case 'flash-white':
      alpha = clamp(eased * 1.25, 0, 1);
      scaleX = 1.08 - eased * 0.08;
      scaleY = scaleX;
      break;
    case 'spin':
      rot = (1 - eased) * (isOut ? 90 : -90);
      scaleX = 0.35 + eased * 0.65;
      scaleY = scaleX;
      alpha = eased;
      break;
    case 'shake-rotate':
      rot = Math.sin(rawP * Math.PI * 10) * (1 - rawP) * 14;
      tx = Math.sin(rawP * 55) * (1 - rawP) * width * 0.05;
      ty = Math.cos(rawP * 48) * (1 - rawP) * height * 0.04;
      scaleX = 1.18 - eased * 0.18;
      scaleY = scaleX;
      alpha = clamp(rawP * 1.4, 0, 1);
      break;
    case 'flip-3d':
      scaleX = Math.max(0.05, Math.abs(Math.cos((1 - eased) * Math.PI * 0.5)));
      scaleY = 0.92 + eased * 0.08;
      alpha = clamp(rawP * 1.4, 0, 1);
      break;
    case 'polaroid':
      scaleX = 0.58 + backEased * 0.42;
      scaleY = scaleX;
      rot = (1 - eased) * (isOut ? 8 : -8);
      alpha = clamp(rawP * 1.5, 0, 1);
      break;
    case 'frame-swap':
      scaleX = 0.78 + eased * 0.22;
      scaleY = 0.78 + eased * 0.22;
      alpha = clamp(eased * 1.2, 0, 1);
      break;
    case 'elastic-warp':
      scaleX = 0.55 + Math.sin(rawP * Math.PI * 0.7) * 0.55;
      scaleY = 1.35 - eased * 0.35;
      alpha = clamp(rawP * 1.5, 0, 1);
      break;
    case 'wave-warp':
      tx = Math.sin(rawP * Math.PI * 4) * (1 - eased) * width * 0.06;
      scaleX = 1.1 - eased * 0.1;
      scaleY = 1.05 - eased * 0.05;
      alpha = eased;
      break;
    case 'glitch-rgb':
    case 'static-noise':
      if (rawP < 0.98) {
        tx = Math.sin(rawP * 90) * (1 - rawP) * width * 0.09;
        alpha = 0.5 + rawP * 0.5;
      }
      break;
    case 'pixelate':
      alpha = clamp(rawP * 1.35, 0, 1);
      break;
    case 'wipe-left':
    case 'wipe-right':
    case 'wipe-diag':
    case 'wipe-blob':
    case 'curtain-open':
    case 'panel-open':
    case 'accordion':
    case 'iris-circle':
    case 'iris-octa':
    case 'iris-triangle':
    case 'grid-scramble':
    case 'tile-reveal':
    case 'line-flips':
    case 'strips-slice':
    case 'clock-sweep':
    case 'shatter':
    case 'prism-strip':
    case 'rings':
    case 'countdown':
    case 'gift-wrap':
      alpha = clamp(0.15 + rawP * 0.85, 0, 1);
      break;
  }

  return { tx, ty, scaleX, scaleY, rot, alpha, blurPx, def, p: rawP, isOut };
}

export function applyTransitionClipMask(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  tr: TransitionTransform
): void {
  const { def, p } = tr;
  if (p >= 0.995) return;
  const e = 1 - Math.pow(1 - p, 3);
  const cx = width / 2;
  const cy = height / 2;
  const maxR = Math.hypot(cx, cy);

  switch (def.archetype) {
    case 'wipe-left': {
      ctx.beginPath();
      ctx.rect(0, 0, width * e, height);
      ctx.clip();
      break;
    }
    case 'wipe-right': {
      ctx.beginPath();
      const w = width * e;
      ctx.rect(width - w, 0, w, height);
      ctx.clip();
      break;
    }
    case 'wipe-diag': {
      ctx.beginPath();
      const offset = (width + height) * e;
      ctx.moveTo(0, 0);
      ctx.lineTo(offset, 0);
      ctx.lineTo(0, offset);
      ctx.closePath();
      ctx.clip();
      break;
    }
    case 'curtain-open': {
      ctx.beginPath();
      const w = width * e;
      ctx.rect(cx - w / 2, 0, w, height);
      ctx.clip();
      break;
    }
    case 'panel-open': {
      const cols = 4;
      const colW = width / cols;
      ctx.beginPath();
      for (let i = 0; i < cols; i++) {
        const w = colW * e;
        ctx.rect(i * colW + (colW - w) / 2, 0, w, height);
      }
      ctx.clip();
      break;
    }
    case 'accordion': {
      const folds = 8;
      const fw = width / folds;
      ctx.beginPath();
      for (let i = 0; i < folds; i++) {
        ctx.rect(i * fw, 0, fw * e, height);
      }
      ctx.clip();
      break;
    }
    case 'line-flips': {
      const rows = 10;
      const rh = height / rows;
      ctx.beginPath();
      for (let i = 0; i < rows; i++) {
        const delay = (i / rows) * 0.35;
        const local = clamp((p - delay) / 0.65, 0, 1);
        const h = rh * local;
        ctx.rect(0, i * rh + (rh - h) / 2, width, h);
      }
      ctx.clip();
      break;
    }
    case 'strips-slice': {
      const strips = 8;
      const sw = width / strips;
      ctx.beginPath();
      for (let i = 0; i < strips; i++) {
        const delay = (i / strips) * 0.38;
        const local = clamp((p - delay) / 0.62, 0, 1);
        const h = height * local;
        const y = i % 2 === 0 ? 0 : height - h;
        ctx.rect(i * sw, y, sw + 1, h);
      }
      ctx.clip();
      break;
    }
    case 'tile-reveal':
    case 'grid-scramble': {
      const cols = 6;
      const rows = 4;
      const cw = width / cols;
      const ch = height / rows;
      ctx.beginPath();
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * cols + c;
          const seed = def.archetype === 'grid-scramble'
            ? (Math.sin(idx * 12.9898) * 43758.5453) % 1
            : (r + c) / (rows + cols);
          const thresh = Math.abs(seed) * 0.65;
          if (p >= thresh) {
            const local = clamp((p - thresh) / 0.35, 0, 1);
            const w = cw * local;
            const h = ch * local;
            ctx.rect(c * cw + (cw - w) / 2, r * ch + (ch - h) / 2, w + 1, h + 1);
          }
        }
      }
      ctx.clip();
      break;
    }
    case 'iris-circle':
    case 'rings': {
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(1, maxR * e), 0, Math.PI * 2);
      ctx.clip();
      break;
    }
    case 'iris-octa': {
      const r = Math.max(2, maxR * 1.1 * e);
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + Math.PI / 8 + (1 - e) * 0.6;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.clip();
      break;
    }
    case 'iris-triangle': {
      const r = Math.max(2, maxR * 1.35 * e);
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 - Math.PI / 2 + (1 - e) * 1.1;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.clip();
      break;
    }
    case 'wipe-blob':
    case 'ink-bleed': {
      const blobs = 7;
      ctx.beginPath();
      for (let i = 0; i < blobs; i++) {
        const bx = width * (0.15 + ((i * 37) % 70) / 100);
        const by = height * (0.2 + ((i * 53) % 60) / 100);
        const br = Math.max(1, maxR * (0.65 + (i % 3) * 0.25) * e);
        ctx.moveTo(bx + br, by);
        ctx.arc(bx, by, br, 0, Math.PI * 2);
      }
      ctx.clip();
      break;
    }
    case 'clock-sweep': {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, maxR * 1.1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * e);
      ctx.closePath();
      ctx.clip();
      break;
    }
    case 'shatter': {
      const shards = 6;
      ctx.beginPath();
      for (let i = 0; i < shards; i++) {
        const a1 = (i / shards) * Math.PI * 2;
        const a2 = ((i + 1) / shards) * Math.PI * 2;
        const r = maxR * (0.35 + e * 0.85);
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(a1) * r, cy + Math.sin(a1) * r);
        ctx.lineTo(cx + Math.cos(a2) * r, cy + Math.sin(a2) * r);
        ctx.closePath();
      }
      ctx.clip();
      break;
    }
    default:
      break;
  }
}

export function drawTransitionPostFX(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  tr: TransitionTransform,
  timelineTime: number
): void {
  const { def, p } = tr;
  if (p >= 0.99 || def.archetype === 'none') return;
  const inv = 1 - p; // 1 at start/peak, 0 when done
  const bell = Math.sin(p * Math.PI); // peaks at midpoint
  const cx = width / 2;
  const cy = height / 2;
  const accent = def.accent || '#14b8a6';
  const accent2 = def.accent2 || '#f8fafc';

  ctx.save();

  switch (def.archetype) {
    case 'flash-white': {
      ctx.globalAlpha = inv * 0.88;
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, width, height);
      break;
    }
    case 'radial-flash': {
      const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, Math.max(width, height) * (0.4 + p * 0.5));
      grad.addColorStop(0, accent);
      grad.addColorStop(0.5, accent2);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = inv * 0.78;
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      break;
    }
    case 'black-smoke': {
      for (let i = 0; i < 8; i++) {
        const sx = cx + Math.sin(i * 2.1 + p * 4) * width * 0.45;
        const sy = cy + Math.cos(i * 1.7 + p * 3) * height * 0.35;
        const sr = Math.max(width, height) * (0.28 + (i % 3) * 0.12) * bell;
        const g = ctx.createRadialGradient(sx, sy, 2, sx, sy, sr);
        g.addColorStop(0, 'rgba(9,9,11,0.85)');
        g.addColorStop(1, 'rgba(9,9,11,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'prism-strip': {
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = bell * 0.65;
      const colors = ['#10b981', '#22d3ee', '#a855f7', '#f472b6', '#facc15'];
      colors.forEach((col, i) => {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.28 + i * 0.05);
        const yOff = (i - 2) * height * 0.08 + (p - 0.5) * height * 0.9;
        ctx.fillStyle = col;
        ctx.fillRect(-width, yOff, width * 2, height * 0.06);
        ctx.restore();
      });
      break;
    }
    case 'rings': {
      ctx.globalCompositeOperation = 'screen';
      ctx.lineWidth = Math.max(3, width * 0.008);
      for (let i = 0; i < 4; i++) {
        const r = Math.max(4, Math.hypot(cx, cy) * ((p + i * 0.18) % 1.0));
        ctx.globalAlpha = (1 - r / Math.hypot(cx, cy)) * bell * 0.85;
        ctx.strokeStyle = i % 2 === 0 ? accent : accent2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }
      break;
    }
    case 'iris-triangle': {
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(4, width * 0.01);
      ctx.globalAlpha = bell * 0.9;
      ctx.shadowColor = accent;
      ctx.shadowBlur = 18;
      const r = Math.hypot(cx, cy) * 0.95 * p;
      ctx.beginPath();
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2 - Math.PI / 2 + inv * 1.1;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.stroke();
      break;
    }
    case 'polaroid': {
      const pad = Math.min(width, height) * 0.06 * inv;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = Math.max(4, pad);
      ctx.globalAlpha = inv * 0.95;
      ctx.strokeRect(pad / 2, pad / 2, width - pad, height - pad * 1.8);
      break;
    }
    case 'frame-swap': {
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(4, width * 0.012) * inv;
      ctx.globalAlpha = bell * 0.85;
      const m = Math.min(width, height) * 0.08 * inv;
      ctx.strokeRect(m, m, width - m * 2, height - m * 2);
      break;
    }
    case 'glitch-rgb': {
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = bell * 0.55;
      for (let i = 0; i < 6; i++) {
        const y = ((Math.sin(i * 19.3 + timelineTime * 35) * 0.5 + 0.5) * height);
        const h = Math.max(4, height * 0.045);
        ctx.fillStyle = i % 2 === 0 ? accent : accent2;
        ctx.fillRect(Math.sin(i * 9 + p * 30) * 40, y, width, h);
      }
      break;
    }
    case 'static-noise': {
      ctx.globalAlpha = bell * 0.55;
      for (let i = 0; i < 160; i++) {
        const nx = ((Math.sin(i * 12.9898 + timelineTime * 41) * 43758.5453) % 1 + 1) % 1 * width;
        const ny = ((Math.sin(i * 78.233 + timelineTime * 37) * 19582.1132) % 1 + 1) % 1 * height;
        ctx.fillStyle = i % 2 === 0 ? accent : '#000000';
        ctx.fillRect(nx, ny, Math.max(3, width * 0.018), Math.max(2, height * 0.01));
      }
      break;
    }
    case 'snow': {
      for (let i = 0; i < 36; i++) {
        const sx = (((i * 73.1 + p * (80 + (i % 5) * 35)) % 100) / 100) * width;
        const sy = (((i * 41.7 + p * 120) % 100) / 100) * height;
        const r = Math.max(2, (i % 4 + 2) * (width / 320));
        ctx.globalAlpha = bell * (0.45 + (i % 3) * 0.2);
        ctx.fillStyle = i % 3 === 0 ? accent2 : accent;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'firework': {
      ctx.globalCompositeOperation = 'screen';
      const rays = 20;
      for (let i = 0; i < rays; i++) {
        const angle = (i / rays) * Math.PI * 2;
        const dist = p * Math.hypot(cx, cy) * (0.55 + (i % 3) * 0.2);
        const fx = cx + Math.cos(angle) * dist;
        const fy = cy + Math.sin(angle) * dist;
        ctx.globalAlpha = bell * 0.9;
        ctx.fillStyle = i % 2 === 0 ? accent : accent2;
        ctx.beginPath();
        ctx.arc(fx, fy, Math.max(2, width * 0.009 * (1 - p * 0.4)), 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = i % 2 === 0 ? accent : accent2;
        ctx.lineWidth = Math.max(1, width * 0.003);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * Math.max(0, dist - 28), cy + Math.sin(angle) * Math.max(0, dist - 28));
        ctx.lineTo(fx, fy);
        ctx.stroke();
      }
      break;
    }
    case 'glitter': {
      ctx.globalCompositeOperation = 'screen';
      for (let i = 0; i < 42; i++) {
        const gx = ((Math.sin(i * 17.3 + 1) * 0.5 + 0.5) * width);
        const gy = ((Math.cos(i * 23.1 + 2) * 0.5 + 0.5) * height) + (p - 0.5) * 40;
        const twinkle = Math.abs(Math.sin(p * Math.PI * 5 + i));
        const r = Math.max(2, (i % 3 + 2) * (width / 260) * twinkle);
        ctx.globalAlpha = bell * twinkle * 0.95;
        ctx.fillStyle = i % 2 === 0 ? accent : accent2;
        ctx.fillRect(gx - r, gy - 1, r * 2, 2);
        ctx.fillRect(gx - 1, gy - r, 2, r * 2);
      }
      break;
    }
    case 'coins':
    case 'bubbles': {
      for (let i = 0; i < 20; i++) {
        const bx = (((i * 61.3) % 90) + 5) / 100 * width;
        const dir = def.archetype === 'coins' ? 1 : -1;
        const by = cy + dir * ((p - 0.5) * height * 1.15 + Math.sin(i * 3) * height * 0.35);
        const br = Math.max(5, (width * 0.022) + (i % 4) * (width * 0.006));
        ctx.globalAlpha = bell * 0.85;
        ctx.fillStyle = i % 2 === 0 ? accent : accent2;
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fill();
        if (def.archetype === 'coins') {
          ctx.strokeStyle = 'rgba(0,0,0,0.35)';
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      break;
    }
    case 'countdown': {
      const num = p < 0.33 ? '3' : p < 0.66 ? '2' : '1';
      ctx.globalAlpha = bell * 0.92;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.arc(cx, cy, Math.min(width, height) * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(3, width * 0.008);
      ctx.stroke();
      ctx.fillStyle = accent;
      ctx.font = `800 ${Math.min(width, height) * 0.22}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(num, cx, cy);
      break;
    }
    case 'clock-sweep': {
      ctx.strokeStyle = accent;
      ctx.lineWidth = Math.max(4, width * 0.008);
      ctx.globalAlpha = bell * 0.9;
      const angle = -Math.PI / 2 + Math.PI * 2 * p;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * Math.hypot(cx, cy), cy + Math.sin(angle) * Math.hypot(cx, cy));
      ctx.stroke();
      break;
    }
    case 'gift-wrap': {
      const ribbonW = Math.min(width, height) * 0.1 * inv;
      ctx.globalAlpha = inv * 0.95;
      ctx.fillStyle = accent;
      ctx.fillRect(cx - ribbonW / 2, 0, ribbonW, height);
      ctx.fillRect(0, cy - ribbonW / 2, width, ribbonW);
      ctx.fillStyle = accent2;
      ctx.fillRect(cx - ribbonW * 0.2, 0, ribbonW * 0.4, height);
      ctx.fillRect(0, cy - ribbonW * 0.2, width, ribbonW * 0.4);
      break;
    }
    case 'wipe-diag': {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = bell * 0.72;
      const grad = ctx.createLinearGradient(0, 0, width, height);
      grad.addColorStop(clamp(p - 0.12, 0, 1), 'rgba(0,0,0,0)');
      grad.addColorStop(p, accent);
      grad.addColorStop(clamp(p + 0.12, 0, 1), 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
      break;
    }
    default:
      break;
  }

  ctx.restore();
}
