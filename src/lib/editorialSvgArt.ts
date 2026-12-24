import { NewsCategory } from '../types/blog';

type ArticleCategory = Exclude<NewsCategory, 'Top Stories'>;

interface CategoryPalette {
  bgStart: string;
  bgEnd: string;
  accent: string;
  secondary: string;
  gridColor: string;
  motif: 'bars' | 'nodes' | 'columns' | 'globe' | 'waves' | 'orbit' | 'pulse' | 'spotlight';
}

const PALETTES: Record<ArticleCategory, CategoryPalette> = {
  'U.S. News': {
    bgStart: '#0B1E36',
    bgEnd: '#193B62',
    accent: '#D94444',
    secondary: '#6CA0DC',
    gridColor: 'rgba(255,255,255,0.06)',
    motif: 'columns',
  },
  World: {
    bgStart: '#0F2A38',
    bgEnd: '#1C4B5C',
    accent: '#E0A458',
    secondary: '#5DB7DE',
    gridColor: 'rgba(255,255,255,0.06)',
    motif: 'globe',
  },
  Business: {
    bgStart: '#0E1C2F',
    bgEnd: '#1A3452',
    accent: '#34A88B',
    secondary: '#D4AF37',
    gridColor: 'rgba(255,255,255,0.06)',
    motif: 'bars',
  },
  'Tech & AI': {
    bgStart: '#0A1628',
    bgEnd: '#192F59',
    accent: '#38BDF8',
    secondary: '#818CF8',
    gridColor: 'rgba(56,189,248,0.09)',
    motif: 'nodes',
  },
  Politics: {
    bgStart: '#1D1E2E',
    bgEnd: '#2F334C',
    accent: '#C93C3C',
    secondary: '#CBD5E1',
    gridColor: 'rgba(255,255,255,0.05)',
    motif: 'columns',
  },
  Science: {
    bgStart: '#0C1D33',
    bgEnd: '#153A52',
    accent: '#2DD4BF',
    secondary: '#60A5FA',
    gridColor: 'rgba(45,212,191,0.08)',
    motif: 'orbit',
  },
  Health: {
    bgStart: '#0F2633',
    bgEnd: '#194552',
    accent: '#34D399',
    secondary: '#93C5FD',
    gridColor: 'rgba(52,211,153,0.07)',
    motif: 'pulse',
  },
  Entertainment: {
    bgStart: '#1F1630',
    bgEnd: '#3B234A',
    accent: '#F59E0B',
    secondary: '#F472B6',
    gridColor: 'rgba(255,255,255,0.06)',
    motif: 'spotlight',
  },
};

// Simple deterministic PRNG so every article title produces its own distinct geometric layout
function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function makeRand(seed: number) {
  let s = seed || 1234567;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    let tail = current;
    if (words.length > 0 && lines.join(' ').length + tail.length < text.trim().length) {
      while (ctx.measureText(`${tail}…`).width > maxWidth && tail.length > 4) {
        tail = tail.slice(0, -1);
      }
      tail = `${tail.trim()}…`;
    }
    lines.push(tail);
  }
  return lines;
}

/**
 * Generates a unique, 100% copyright-free 1200x675 editorial cover image in code
 * (rendered vector geometry -> crisp JPEG base64 data URL compatible with all browsers & Firestore).
 */
export function generateEditorialCoverDataUrl(
  title: string,
  category: ArticleCategory,
  siteName = 'KLORIX BLOG'
): string {
  const width = 1200;
  const height = 675;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const p = PALETTES[category] || PALETTES.World;
  const rand = makeRand(hashSeed(`${category}:${title}:${Date.now() % 10000}`));

  // 1. Rich editorial gradient background
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, p.bgStart);
  bgGrad.addColorStop(1, p.bgEnd);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Subtle atmospheric glow on the right
  const glow = ctx.createRadialGradient(
    width * (0.72 + rand() * 0.14),
    height * (0.35 + rand() * 0.2),
    40,
    width * 0.78,
    height * 0.45,
    520
  );
  glow.addColorStop(0, `${p.accent}38`);
  glow.addColorStop(0.55, `${p.secondary}18`);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // 3. Precision broadsheet coordinate grid
  ctx.strokeStyle = p.gridColor;
  ctx.lineWidth = 1;
  for (let x = 0; x <= width; x += 60) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let y = 0; y <= height; y += 60) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // 4. Category-specific abstract vector artwork (right composition zone)
  ctx.save();
  const ox = 760;
  const oy = 335;

  if (p.motif === 'bars') {
    // Rising market bar chart + trend line
    const barCount = 10;
    const baseY = 560;
    const startX = 690;
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < barCount; i++) {
      const bw = 30;
      const gap = 16;
      const bh = 90 + i * 28 + rand() * 90;
      const x = startX + i * (bw + gap);
      const y = baseY - bh;
      ctx.fillStyle = i % 3 === 0 ? `${p.accent}85` : 'rgba(255,255,255,0.14)';
      ctx.fillRect(x, y, bw, bh);
      pts.push([x + bw / 2, y - 16]);
    }
    ctx.strokeStyle = p.secondary;
    ctx.lineWidth = 3;
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
    pts.forEach(([x, y]) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (p.motif === 'nodes') {
    // AI constellation / neural mesh
    const nodes: Array<[number, number]> = [];
    for (let i = 0; i < 16; i++) {
      nodes.push([650 + rand() * 470, 95 + rand() * 470]);
    }
    ctx.lineWidth = 1.6;
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i][0] - nodes[j][0];
        const dy = nodes[i][1] - nodes[j][1];
        const dist = Math.hypot(dx, dy);
        if (dist < 190) {
          ctx.strokeStyle = `rgba(148, 197, 255, ${0.42 * (1 - dist / 190)})`;
          ctx.beginPath();
          ctx.moveTo(nodes[i][0], nodes[i][1]);
          ctx.lineTo(nodes[j][0], nodes[j][1]);
          ctx.stroke();
        }
      }
    }
    nodes.forEach(([x, y], i) => {
      ctx.fillStyle = i % 3 === 0 ? p.accent : p.secondary;
      ctx.beginPath();
      ctx.arc(x, y, i % 4 === 0 ? 9 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });
  } else if (p.motif === 'globe') {
    // Latitude / longitude wire globe
    const r = 210;
    const cx = 920;
    const cy = 340;
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 1; i <= 4; i++) {
      ctx.strokeStyle = i === 2 ? `${p.accent}90` : 'rgba(255,255,255,0.14)';
      ctx.beginPath();
      ctx.ellipse(cx, cy, r * (i * 0.22), r, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let y = -150; y <= 150; y += 60) {
      const w = Math.sqrt(Math.max(0, r * r - y * y));
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.beginPath();
      ctx.moveTo(cx - w, cy + y);
      ctx.lineTo(cx + w, cy + y);
      ctx.stroke();
    }
    // City hubs
    for (let i = 0; i < 6; i++) {
      const a = rand() * Math.PI * 2;
      const d = rand() * (r * 0.8);
      ctx.fillStyle = p.accent;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p.motif === 'orbit') {
    // Orbital trajectories
    for (let i = 0; i < 4; i++) {
      ctx.strokeStyle = i % 2 === 0 ? `${p.accent}66` : 'rgba(255,255,255,0.18)';
      ctx.lineWidth = i === 0 ? 2.5 : 1.5;
      ctx.save();
      ctx.translate(920, 340);
      ctx.rotate(-0.4 + i * 0.32);
      ctx.beginPath();
      ctx.ellipse(0, 0, 120 + i * 48, 55 + i * 24, 0, 0, Math.PI * 2);
      ctx.stroke();
      const sa = rand() * Math.PI * 2;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(Math.cos(sa) * (120 + i * 48), Math.sin(sa) * (55 + i * 24), 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = `${p.accent}95`;
    ctx.beginPath();
    ctx.arc(920, 340, 26, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.motif === 'pulse') {
    // Clinical pulse & DNA rings
    for (let r = 80; r <= 240; r += 55) {
      ctx.strokeStyle = 'rgba(255,255,255,0.11)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(920, 340, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = p.accent;
    ctx.lineWidth = 4;
    ctx.beginPath();
    const wave = [
      [630, 340],
      [750, 340],
      [790, 275],
      [825, 425],
      [870, 195],
      [915, 465],
      [955, 290],
      [995, 340],
      [1150, 340],
    ];
    wave.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
  } else if (p.motif === 'columns') {
    // Architectural skyline / capitol columns
    const baseY = 590;
    for (let i = 0; i < 9; i++) {
      const w = 36 + rand() * 20;
      const h = 150 + rand() * 290;
      const x = 670 + i * 56;
      ctx.fillStyle = i === 4 ? `${p.accent}80` : 'rgba(255,255,255,0.11)';
      ctx.fillRect(x, baseY - h, w, h);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(x, baseY - h, w, 5);
    }
  } else {
    // Editorial spotlight arcs
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 === 0 ? `${p.accent}24` : `${p.secondary}20`;
      ctx.beginPath();
      ctx.moveTo(ox + 160, 0);
      ctx.lineTo(620 + i * 95, height);
      ctx.lineTo(740 + i * 95, height);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = `${p.accent}AA`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(930, 340, 145, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(930, 340, 195, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  // 5. Left editorial scrim so headline text stays ultra-legible
  const scrim = ctx.createLinearGradient(0, 0, width * 0.72, 0);
  scrim.addColorStop(0, `${p.bgStart}F5`);
  scrim.addColorStop(0.68, `${p.bgStart}E0`);
  scrim.addColorStop(1, `${p.bgStart}00`);
  ctx.fillStyle = scrim;
  ctx.fillRect(0, 0, width * 0.76, height);

  // 6. Top & bottom broadsheet accent rules
  ctx.fillStyle = p.accent;
  ctx.fillRect(0, 0, width, 8);
  ctx.fillRect(72, 110, 68, 5);

  // 7. Category eyebrow + Masthead badge
  ctx.fillStyle = p.accent;
  ctx.font = '700 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(category.toUpperCase(), 72, 92);

  // 8. Wrapped serif headline
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 50px "Playfair Display", Georgia, serif';
  const lines = wrapTextLines(ctx, title, 640, 4);
  lines.forEach((line, idx) => {
    ctx.fillText(line, 72, 195 + idx * 66);
  });

  // 9. Footer newsroom signature
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(72, 566);
  ctx.lineTo(540, 566);
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  ctx.font = '700 24px "Playfair Display", Georgia, serif';
  ctx.fillText(siteName.toUpperCase(), 72, 608);

  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = '500 18px "IBM Plex Mono", monospace';
  const dateLabel = new Date().toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  ctx.fillText(`BRIEFING · ${dateLabel}`, 285, 606);

  return canvas.toDataURL('image/jpeg', 0.84);
}
