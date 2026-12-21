import { geoOrthographic, geoGraticule, geoPath, geoDistance } from 'd3-geo';
import { feature } from 'topojson-client';
import land from 'world-atlas/land-110m.json';
import { TIMELINE } from '../data/timeline';

const continents = feature(land as any, land.objects.land as any);
const graticule = geoGraticule().step([15, 15])();
type Pin = { index: number; x: number; y: number; ox: number; oy: number };
type Options = {
  select: (i: number) => void;
  preview: (i: number | null) => void;
  interrupt: () => void;
  openAtlas?: () => void;
  route?: { place: string; coords: [number, number] }[];
};

export function mountAtlas(canvas: HTMLCanvasElement, options: Options) {
  const locations = options.route ?? TIMELINE;
  const ctx = canvas.getContext('2d')!;
  const projection = geoOrthographic().precision(0.9);
  const path = geoPath(projection, ctx);
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let lon = -28,
    lat = 32,
    w = 0,
    h = 0,
    r = 0;
  const labels: { index: number; x: number; y: number; width: number }[] = [];
  let pins: Pin[] = [],
    selected = -1,
    hover: number | null = null;
  let visible = locations.map((_, i) => i);
  let rotating = !!options.openAtlas && !motion.matches,
    onscreen = false;
  let raf = 0,
    last = 0,
    idle = 0;
  let fly: { from: number; to: number; start: number; end: number; time: number } | null = null;
  let drag: {
    target: ReturnType<typeof hit>;
    id: number;
    x: number;
    y: number;
    lon: number;
    lat: number;
    moved: boolean;
  } | null = null;

  function circle(x: number, y: number, radius: number) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
  }
  function segment(x: number, y: number, x2: number, y2: number) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  function draw() {
    if (!w || !h) return;
    const x = w / 2,
      y = h / 2;
    projection.translate([x, y]).scale(r).rotate([-lon, -lat]);
    ctx.clearRect(0, 0, w, h);
    const ocean = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r);
    ocean.addColorStop(0, '#fff9e8');
    ocean.addColorStop(0.82, '#f1e2c0');
    ocean.addColorStop(1, '#d2b47e');
    circle(x, y, r);
    ctx.fillStyle = ocean;
    ctx.fill();
    ctx.save();
    ctx.clip();
    ctx.beginPath();
    path(continents);
    ctx.fillStyle = '#bbaa80';
    ctx.fill();
    ctx.lineWidth = 0.9;
    ctx.strokeStyle = '#715d39';
    ctx.stroke();
    ctx.save();
    ctx.clip();
    ctx.lineWidth = 0.55;
    ctx.strokeStyle = 'rgba(74,54,24,.33)';
    for (let i = -2 * r; i < 2 * r; i += 4) segment(x + i, y - r, x + i + 2 * r, y + r);
    ctx.restore();
    ctx.beginPath();
    path(graticule);
    ctx.strokeStyle = 'rgba(78,55,20,.32)';
    ctx.lineWidth = 0.65;
    ctx.stroke();
    if (options.route && visible.length > 1) {
      ctx.beginPath();
      path({ type: 'LineString', coordinates: visible.map(i => locations[i].coords) });
      ctx.strokeStyle = '#8a2e2e';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
    ctx.strokeStyle = '#997038';
    ctx.lineWidth = 1;
    for (const radius of [r, r + 4, r + 12]) {
      circle(x, y, radius);
      ctx.stroke();
    }
    for (let i = 0; i < 180; i++) {
      const a = (i * Math.PI) / 90,
        dx = Math.cos(a),
        dy = Math.sin(a),
        d = r + (i % 5 === 0 ? 12 : 8);
      segment(x + (r + 4) * dx, y + (r + 4) * dy, x + d * dx, y + d * dy);
    }
    // Keep separate hit targets for repeated cities. Leader lines retain the real epicenter.
    pins = [];
    const spacing = w < 480 ? 23 : 26;
    for (const index of visible) {
      const { coords } = locations[index];
      if (geoDistance([lon, lat], coords) > Math.PI / 2 - 0.015) continue;
      const [ox, oy] = projection(coords)!;
      for (let i = 0; i < 140; i++) {
        const d = i ? spacing * Math.ceil(i / 9) : 0;
        const px = ox + d * Math.cos(i * 2.4),
          py = oy + d * Math.sin(i * 2.4);
        if (
          Math.hypot(px - x, py - y) > r - 7 ||
          pins.some((p) => Math.hypot(p.x - px, p.y - py) < spacing - 0.1)
        )
          continue;
        pins.push({ index, x: px, y: py, ox, oy });
        break;
      }
    }
    ctx.strokeStyle = '#773629';
    ctx.lineWidth = 1;
    for (const p of pins) segment(p.ox, p.oy, p.x, p.y);
    for (const p of pins) {
      const focus = p.index === (hover ?? selected);
      if (focus) {
        circle(p.x, p.y, 11);
        ctx.fillStyle = '#ffdb81';
        ctx.fill();
        ctx.strokeStyle = '#74241e';
        ctx.stroke();
      }
      circle(p.x, p.y, focus ? 7 : 5.7);
      ctx.fillStyle = '#8a2e2e';
      ctx.fill();
      ctx.strokeStyle = '#fff7df';
      ctx.lineWidth = 1.7;
      ctx.stroke();
    }
    labels.length = 0;
    ctx.font = 'bold ' + (w < 460 ? 11 : 13) + 'px Georgia, serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';
    const key = hover ?? selected;
    // Hover must not move a label away from the pointer.
    const ordered = [...pins].sort(
      (a, b) => Number(b.index === selected) - Number(a.index === selected),
    );
    const cities = new Set<string>();
    for (const p of ordered) {
      const { place } = locations[p.index];
      if (cities.has(place)) continue;
      const width = ctx.measureText(place).width + 9;
      for (const dx of [1, -1]) {
        const tx = p.x + dx * (width / 2 + 10),
          ty = p.y;
        if (tx - width / 2 < 1 || tx + width / 2 > w - 1) continue;
        if (pins.some((q) => Math.abs(q.x - tx) < width / 2 + 8 && Math.abs(q.y - ty) < 17))
          continue;
        if (
          labels.some(
            (q) => Math.abs(q.x - tx) < (width + q.width) / 2 + 4 && Math.abs(q.y - ty) < 21,
          )
        )
          continue;
        ctx.fillStyle = p.index === key ? '#782a22' : '#fff7e5ed';
        ctx.fillRect(tx - width / 2, ty - 9, width, 18);
        ctx.fillStyle = p.index === key ? '#fff7e5' : '#422e1b';
        ctx.fillText(place, tx, ty + 0.5);
        labels.push({ index: p.index, x: tx, y: ty, width });
        cities.add(place);
        break;
      }
    }
  }
  function resume() {
    if (!raf && onscreen && !drag && hover === null && (rotating || fly) && !document.hidden)
      raf = requestAnimationFrame(frame);
  }
  function frame(t: number) {
    raf = 0;
    if (!onscreen || drag || hover !== null || document.hidden) return;
    if (fly) {
      const u = Math.min(1, Math.max(0, (t - fly.time) / 700)),
        s = u * u * (3 - 2 * u);
      lon = fly.from + (fly.to - fly.from) * s;
      lat = fly.start + (fly.end - fly.start) * s;
      if (u === 1) fly = null;
      draw();
    } else if (rotating && t >= idle && t - last >= 65) {
      lon = (lon + Math.min(100, t - last) * 0.0035) % 360;
      last = t;
      draw();
    }
    resume();
  }
  function focus(i: number, animate = true) {
    selected = i;
    hover = null;
    options.preview(null);
    const [a, b] = locations[i].coords;
    if (!animate || motion.matches || !onscreen) {
      lon = a;
      lat = b;
      fly = null;
      draw();
    } else
      fly = {
        from: lon,
        to: lon + ((((a - lon) % 360) + 540) % 360) - 180,
        start: lat,
        end: b,
        time: performance.now(),
      };
    resume();
  }
  const resize = new ResizeObserver(() => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    r = Math.max(1, Math.min(w * 0.396, h * 0.44));
    const scale = Math.min(devicePixelRatio, 2);
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    draw();
  });
  resize.observe(canvas);
  new IntersectionObserver(
    ([entry]) => {
      onscreen = entry.intersectionRatio >= 0.25;
      resume();
    },
    { threshold: 0.25 },
  ).observe(canvas);
  document.addEventListener('visibilitychange', resume);
  function hit(e: PointerEvent) {
    const { offsetX: x, offsetY: y } = e;
    const label = labels.find((l) => Math.abs(l.x - x) <= l.width / 2 && Math.abs(l.y - y) <= 9);
    if (label) return label.index;
    const pin = pins.find((p) => Math.hypot(p.x - x, p.y - y) < 12);
    if (pin) return pin.index;
    if (options.openAtlas && Math.hypot(x - w / 2, y - h / 2) <= r + 12) return 'atlas';
    return null;
  }
  function preview(index: number | null) {
    if (hover === index) return;
    hover = index;
    canvas.style.cursor = index === null ? 'grab' : 'pointer';
    options.preview(index);
    draw();
    resume();
  }
  canvas.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    options.interrupt();
    fly = null;
    canvas.setPointerCapture(e.pointerId);
    drag = { target: hit(e), id: e.pointerId, x: e.clientX, y: e.clientY, lon, lat, moved: false };
  };
  canvas.onpointermove = (e) => {
    if (!drag) {
      if (!fly && e.pointerType === 'mouse') {
        const target = hit(e);
        preview(target === 'atlas' ? null : target);
        canvas.style.cursor = target === null ? 'grab' : 'pointer';
      }
      return;
    }
    if (e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    preview(null);
    lon = (drag.lon - (dx * 65) / r) % 360;
    lat = Math.max(-80, Math.min(80, drag.lat + (dy * 65) / r));
    draw();
  };
  canvas.onpointerup = (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const moved = drag.moved || Math.hypot(e.clientX - drag.x, e.clientY - drag.y) >= 5;
    const i = moved ? null : drag.target;
    drag = null;
    idle = performance.now() + 2400;
    if (i === 'atlas') options.openAtlas?.();
    else if (i !== null) options.select(i);
    resume();
  };
  canvas.onpointercancel = () => {
    drag = null;
    preview(null);
    resume();
  };
  canvas.onpointerleave = () => preview(null);
  return {
    focus,
    filter(indices: number[]) {
      visible = indices;
      draw();
    },
    rotate(value: boolean) {
      rotating = value;
      resume();
    },
    get rotating() {
      return rotating;
    },
  };
}
