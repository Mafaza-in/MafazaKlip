import { MediaAsset, ProceduralSceneId } from '../types/editor';

export const PROCEDURAL_SCENES: { id: ProceduralSceneId; name: string; duration: number }[] = [
  { id: 'sunset-horizon', name: 'Senja di Laut', duration: 4.5 },
  { id: 'city-pulse', name: 'Lampu Kota Malam', duration: 4.5 },
  { id: 'forest-mist', name: 'Kabut Pegunungan', duration: 4.5 },
  { id: 'neon-grid', name: 'Lintasan Retro', duration: 4.0 },
];

export function drawProceduralScene(
  ctx: CanvasRenderingContext2D,
  scene: ProceduralSceneId,
  width: number,
  height: number,
  time: number
): void {
  ctx.save();

  if (scene === 'sunset-horizon') {
    const sky = ctx.createLinearGradient(0, 0, 0, height * 0.65);
    sky.addColorStop(0, '#0f172a');
    sky.addColorStop(0.35, '#4c1d4b');
    sky.addColorStop(0.7, '#c2410c');
    sky.addColorStop(1, '#f59e0b');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Sun drifting gently
    const sunY = height * (0.48 + Math.sin(time * 0.4) * 0.03);
    const sunR = Math.min(width, height) * 0.16;
    const sunGlow = ctx.createRadialGradient(width * 0.5, sunY, sunR * 0.2, width * 0.5, sunY, sunR * 2.6);
    sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
    sunGlow.addColorStop(0.35, 'rgba(251, 146, 60, 0.55)');
    sunGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(width * 0.5, sunY, sunR * 2.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(width * 0.5, sunY, sunR, 0, Math.PI * 2);
    ctx.fill();

    // Distant mountain ridge
    ctx.fillStyle = '#1e1b2e';
    ctx.beginPath();
    ctx.moveTo(0, height * 0.62);
    for (let x = 0; x <= width; x += width / 24) {
      const n = Math.sin(x * 0.008 + 1.2) * 0.06 + Math.cos(x * 0.021) * 0.025;
      ctx.lineTo(x, height * (0.58 + n));
    }
    ctx.lineTo(width, height * 0.65);
    ctx.lineTo(0, height * 0.65);
    ctx.closePath();
    ctx.fill();

    // Ocean reflection
    const sea = ctx.createLinearGradient(0, height * 0.62, 0, height);
    sea.addColorStop(0, '#431407');
    sea.addColorStop(0.4, '#1e293b');
    sea.addColorStop(1, '#090d16');
    ctx.fillStyle = sea;
    ctx.fillRect(0, height * 0.62, width, height * 0.38);

    // Ripples
    for (let i = 0; i < 24; i++) {
      const row = i / 24;
      const y = height * (0.64 + row * 0.33);
      const w = (width * (0.1 + row * 0.35)) * (0.85 + Math.sin(time * 2.2 + i * 1.3) * 0.15);
      const offset = Math.sin(time * 1.5 + i * 0.9) * width * 0.02;
      ctx.fillStyle = `rgba(253, 186, 116, ${0.42 - row * 0.3})`;
      ctx.fillRect(width * 0.5 - w / 2 + offset, y, w, Math.max(2, height * 0.006));
    }

    // Subtle floating clouds
    ctx.fillStyle = 'rgba(255, 228, 196, 0.12)';
    for (let i = 0; i < 5; i++) {
      const cx = ((i * width * 0.28 + time * (16 + i * 5)) % (width * 1.4)) - width * 0.2;
      const cy = height * (0.18 + (i % 3) * 0.09);
      ctx.beginPath();
      ctx.ellipse(cx, cy, width * 0.14, height * 0.025, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (scene === 'city-pulse') {
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#050814');
    bg.addColorStop(0.55, '#0f172a');
    bg.addColorStop(1, '#1e293b');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // Moon glow
    const moonX = width * 0.78;
    const moonY = height * 0.2;
    const mg = ctx.createRadialGradient(moonX, moonY, 4, moonX, moonY, Math.min(width, height) * 0.28);
    mg.addColorStop(0, 'rgba(226, 232, 240, 0.9)');
    mg.addColorStop(0.18, 'rgba(56, 189, 248, 0.25)');
    mg.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(moonX, moonY, Math.min(width, height) * 0.28, 0, Math.PI * 2);
    ctx.fill();

    // Parallax stars
    for (let i = 0; i < 40; i++) {
      const sx = ((i * 97.3) % 100) / 100 * width;
      const sy = ((i * 43.1) % 45) / 100 * height;
      const alpha = 0.25 + 0.55 * Math.abs(Math.sin(time * 1.4 + i));
      ctx.fillStyle = `rgba(241, 245, 249, ${alpha})`;
      ctx.fillRect(sx, sy, 2, 2);
    }

    // Buildings scrolling subtly (camera pan)
    const pan = time * 18;
    const bCount = 16;
    const bWidth = width / 10;
    for (let i = -2; i < bCount; i++) {
      const seed = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1;
      const bh = height * (0.28 + seed * 0.42);
      const bx = i * bWidth * 0.85 - (pan % (bWidth * 0.85));
      const by = height - bh;

      ctx.fillStyle = i % 2 === 0 ? '#0b1120' : '#111827';
      ctx.fillRect(bx, by, bWidth * 0.82, bh);

      // Lit windows
      const cols = 4;
      const rows = Math.floor(bh / (height * 0.045));
      for (let r = 1; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const lit = Math.sin(i * 7 + r * 3.1 + c * 5.7 + Math.floor(time * 0.8 + i) * 0.2) > 0.25;
          if (!lit) continue;
          const isTeal = (r + c + i) % 5 === 0;
          ctx.fillStyle = isTeal ? 'rgba(45, 212, 191, 0.72)' : 'rgba(253, 224, 71, 0.65)';
          const wx = bx + 6 + c * ((bWidth * 0.82 - 12) / cols);
          const wy = by + r * (height * 0.042);
          ctx.fillRect(wx, wy, Math.max(3, bWidth * 0.1), Math.max(3, height * 0.016));
        }
      }
    }

    // Bokeh light streaks across foreground
    for (let i = 0; i < 8; i++) {
      const lx = ((time * (140 + i * 25) + i * width * 0.22) % (width + 200)) - 100;
      const ly = height * (0.78 + (i % 3) * 0.06);
      const col = i % 2 === 0 ? 'rgba(20, 184, 166, 0.32)' : 'rgba(245, 158, 11, 0.32)';
      const bgGrad = ctx.createRadialGradient(lx, ly, 2, lx, ly, Math.min(width, height) * 0.06);
      bgGrad.addColorStop(0, col);
      bgGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bgGrad;
      ctx.beginPath();
      ctx.arc(lx, ly, Math.min(width, height) * 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (scene === 'forest-mist') {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, '#0c2123');
    sky.addColorStop(0.45, '#134e4a');
    sky.addColorStop(0.75, '#0f3d3e');
    sky.addColorStop(1, '#07171a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    // Light shafts
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < 4; i++) {
      const sx = width * (0.18 + i * 0.2) + Math.sin(time * 0.5 + i) * 30;
      const shaft = ctx.createLinearGradient(sx, 0, sx + width * 0.14, height);
      shaft.addColorStop(0, 'rgba(153, 246, 228, 0.18)');
      shaft.addColorStop(0.6, 'rgba(45, 212, 191, 0.06)');
      shaft.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = shaft;
      ctx.beginPath();
      ctx.moveTo(sx, 0);
      ctx.lineTo(sx + width * 0.08, 0);
      ctx.lineTo(sx + width * 0.28, height);
      ctx.lineTo(sx + width * 0.1, height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Layered mountains + fog
    const layers = [
      { yBase: 0.45, amp: 0.14, freq: 0.005, speed: 6, color: '#115e59', fog: 0.28 },
      { yBase: 0.6, amp: 0.11, freq: 0.008, speed: 12, color: '#0f3f3c', fog: 0.24 },
      { yBase: 0.74, amp: 0.08, freq: 0.011, speed: 20, color: '#082526', fog: 0.18 },
    ];
    layers.forEach((layer, idx) => {
      ctx.fillStyle = layer.color;
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width; x += width / 30) {
        const px = x + time * layer.speed + idx * 140;
        const y = height * (layer.yBase + Math.sin(px * layer.freq) * layer.amp + Math.cos(px * layer.freq * 2.1) * layer.amp * 0.35);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      const mist = ctx.createLinearGradient(0, height * (layer.yBase - 0.08), 0, height * (layer.yBase + 0.18));
      mist.addColorStop(0, 'rgba(204, 251, 241, 0)');
      mist.addColorStop(0.5, `rgba(204, 251, 241, ${layer.fog})`);
      mist.addColorStop(1, 'rgba(204, 251, 241, 0)');
      ctx.fillStyle = mist;
      ctx.fillRect(0, height * (layer.yBase - 0.08), width, height * 0.26);
    });

    // Floating dust particles
    for (let i = 0; i < 25; i++) {
      const x = ((i * 71.9 + time * (10 + (i % 4) * 6)) % width);
      const y = ((i * 53.7 + Math.sin(time + i) * 24) % height + height) % height;
      ctx.fillStyle = 'rgba(204, 251, 241, 0.35)';
      ctx.beginPath();
      ctx.arc(x, y, 1.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // neon-grid
    const bg = ctx.createLinearGradient(0, 0, 0, height);
    bg.addColorStop(0, '#090717');
    bg.addColorStop(0.52, '#1e1b4b');
    bg.addColorStop(0.53, '#0b0d17');
    bg.addColorStop(1, '#020617');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const horizonY = height * 0.52;
    const sunR = Math.min(width, height) * 0.2;
    const sunGrad = ctx.createLinearGradient(0, horizonY - sunR, 0, horizonY + sunR * 0.3);
    sunGrad.addColorStop(0, '#facc15');
    sunGrad.addColorStop(0.5, '#f97316');
    sunGrad.addColorStop(1, '#ec4899');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(width * 0.5, horizonY - sunR * 0.15, sunR, 0, Math.PI * 2);
    ctx.fill();

    // Retro horizon stripes cutting sun
    ctx.fillStyle = '#1e1b4b';
    for (let i = 0; i < 5; i++) {
      const sy = horizonY - sunR * (0.05 + i * 0.1);
      ctx.fillRect(width * 0.5 - sunR, sy, sunR * 2, sunR * (0.02 + i * 0.008));
    }

    // Perspective grid lines
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.55)';
    ctx.lineWidth = Math.max(1, width * 0.002);
    const vanishX = width * 0.5;
    for (let i = -8; i <= 8; i++) {
      ctx.beginPath();
      ctx.moveTo(vanishX, horizonY);
      ctx.lineTo(vanishX + i * width * 0.16, height);
      ctx.stroke();
    }

    const scroll = (time * 1.4) % 1;
    for (let i = 0; i < 12; i++) {
      const p = (i + scroll) / 12;
      const y = horizonY + Math.pow(p, 2.2) * (height - horizonY);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Glow on horizon
    const glow = ctx.createLinearGradient(0, horizonY - 24, 0, horizonY + 24);
    glow.addColorStop(0, 'rgba(45, 212, 191, 0)');
    glow.addColorStop(0.5, 'rgba(45, 212, 191, 0.65)');
    glow.addColorStop(1, 'rgba(45, 212, 191, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, horizonY - 24, width, 48);
  }

  ctx.restore();
}

export function generateProceduralThumbnail(scene: ProceduralSceneId, width = 240, height = 135): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawProceduralScene(ctx, scene, width, height, 1.2);
  }
  return canvas.toDataURL('image/jpeg', 0.82);
}

export function createProceduralAssets(): MediaAsset[] {
  return PROCEDURAL_SCENES.map((scene) => ({
    id: `proc_${scene.id}`,
    name: scene.name,
    kind: 'procedural',
    url: '',
    duration: scene.duration,
    width: 1280,
    height: 720,
    proceduralScene: scene.id,
    thumbnailUrl: generateProceduralThumbnail(scene.id),
  }));
}
