import {
  nodes,
  ids,
  links,
  title,
  key,
  sequence,
  breaks,
  loops,
  initialFrame,
  advance,
  type NodeKey,
} from '../lib/feedback';

type Point = [number, number];
function boundary([x, y]: Point, [u, v]: Point) {
  const k = 1 / Math.max(Math.abs(u - x) / 85, Math.abs(v - y) / 43);
  return [x + (u - x) * k, y + (v - y) * k] as Point;
}
function curve(a: Point, b: Point, route: string) {
  if (route === 'contracts-build') return 'M1090 798 C1090 905 600 905 600 798';
  if (route === 'trust-run') return 'M1175 69 C1260 69 1260 537 1175 537';
  return 'M' + boundary(a, b).join(' ') + ' L' + boundary(b, a).join(' ');
}
function compact(n: number): Point[] {
  if (n === 3)
    return [
      [210, 60],
      [320, 265],
      [100, 265],
    ];
  if (n === 4)
    return [
      [98, 60],
      [322, 60],
      [322, 244],
      [98, 244],
    ];
  return [
    [98, 60],
    [322, 60],
    [322, 219],
    [322, 378],
    [98, 378],
    [98, 219],
  ];
}
export function mountFeedback() {
  const el = (id: string) => document.getElementById(id)!;
  const graph = document.querySelector<SVGSVGElement>('#graph')!;
  const edges = Array.from(graph.querySelectorAll<SVGGElement>('.edge'));
  const points = Array.from(graph.querySelectorAll<SVGGElement>('.node'));
  const paths = edges.map((g) => g.querySelector<SVGPathElement>('.wire')!);
  const dots = edges.map((g) => g.querySelector('circle')!);
  const tabs = document.querySelectorAll<HTMLButtonElement>('[data-loop]');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const viewport = graph.parentElement!;
  const cuts = new Set<string>();
  const gain = el('gain') as HTMLSelectElement;
  const requested = new URLSearchParams(location.search).get('loop');
  const slug = (i: number) => loops[i].name.toLowerCase().replaceAll(' ', '-');
  const match = loops.findIndex((_, i) => slug(i) === requested);
  let loop = Math.max(0, match),
    start: NodeKey = loops[loop].path[0],
    focus = match >= 0,
    turn = 0,
    returns = 0;
  let selected = links.findIndex((l) => key(l) === breaks[loop]);
  let frame = initialFrame(start),
    base = initialFrame(start);
  let timer = 0,
    animation = 0;
  const lengths: number[] = [];
  function zoom(enlarged: boolean) {
    viewport.classList.toggle('enlarged', enlarged);
    el('zoom').textContent = enlarged ? 'Fit network' : 'Zoom in';
    el('zoom').setAttribute('aria-pressed', String(enlarged));
  }
  function setFocus(enabled: boolean) {
    focus = enabled;
    zoom(false);
    const url = new URL(location.href);
    if (focus) url.searchParams.set('loop', slug(loop));
    else url.searchParams.delete('loop');
    history.replaceState(null, '', url);
  }
  function draw() {
    const path = loops[loop].path;
    const active = sequence(path);
    const pos = (id: NodeKey): Point =>
      focus ? compact(path.length)[path.indexOf(id)] : [nodes[id][0], nodes[id][1]];
    graph.setAttribute(
      'viewBox',
      focus ? '0 0 420 ' + (path.length === 6 ? 438 : path.length === 3 ? 325 : 304) : '0 0 1250 900',
    );
    graph.style.maxWidth = focus ? '620px' : '';
    el('zoom').hidden = focus;
    el('overview').setAttribute('aria-pressed', String(!focus));
    tabs.forEach((t, i) => t.setAttribute('aria-pressed', String(focus && i === loop)));
    points.forEach((g, i) => {
      const id = ids[i];
      g.classList.toggle('selected', focus && path.includes(id));
      g.classList.toggle('start', id === start);
      g.style.display = focus && !path.includes(id) ? 'none' : '';
      if (g.style.display !== 'none')
        g.setAttribute('transform', 'translate(' + pos(id).join(' ') + ')');
    });
    edges.forEach((g, i) => {
      const l = links[i],
        hot = active.includes(key(l));
      g.classList.toggle('selected', focus && hot);
      g.classList.toggle('infer', l.inferred);
      g.style.display = focus && !hot ? 'none' : '';
      if (g.style.display === 'none') return;
      const a = pos(l.from),
        b = pos(l.to);
      const d = curve(a, b, focus ? '' : key(l));
      paths[i].setAttribute('d', d);
      g.querySelector('.touch')!.setAttribute('d', d);
      lengths[i] = paths[i].getTotalLength();
      const center = paths[i].getPointAtLength(lengths[i] / 2);
      g.querySelector('.eye')!.setAttribute('transform', 'translate(' + center.x + ' ' + center.y + ')');
    });
    el('origin').textContent = 'Shock · ' + title(start);
  }
  function showLink(i: number) {
    const l = links[i];
    el('headline').textContent = title(l.from) + ' → ' + title(l.to);
    el('explanation').textContent = l.reason;
    const a = el('source') as HTMLAnchorElement;
    a.href = 'https://www.bis.org/publications/aer-2026_1.pdf#page=' + (l.page + 10);
    a.textContent =
      (l.inferred ? 'Model inference · background' : 'BIS discussion') + ' · p. ' + l.page + ' ↗';
  }
  function proposal() {
    const l = links[selected],
      off = cuts.has(key(l));
    const choice = breaks.indexOf(key(l));
    el('proposal').textContent =
      (choice >= 0 ? loops[choice].cut + ' ' : '') + title(l.from) + ' → ' + title(l.to);
    el('cut').textContent = off ? 'Reconnect & replay' : 'Cut link & replay';
    el('restore').hidden = cuts.size === 0;
    el('restore').textContent = 'Restore all (' + cuts.size + ')';
  }
  function paint() {
    cancelAnimationFrame(animation);
    el('turn').textContent = String(turn);
    el('return').textContent = returns + (returns === 1 ? ' return' : ' returns');
    for (const [prefix, value] of [
      ['base', base.pressure[start]],
      ['live', frame.pressure[start]],
    ] as const) {
      el(prefix + '-meter').style.width = value + '%';
      el(prefix + '-value').textContent = value.toFixed(1);
    }
    points.forEach((g, i) => {
      const id = ids[i];
      g.querySelector('.gauge')!.setAttribute('width', String((136 * frame.pressure[id]) / 100));
      g.querySelector('.echo')!.setAttribute('opacity', String(Math.min(1, frame.pulse[id] / 28)));
      g.setAttribute(
        'aria-label',
        title(id) + ', pressure ' + frame.pressure[id].toFixed(1) + '. Start here',
      );
    });
    edges.forEach((g, i) => {
      const cut = cuts.has(key(links[i]));
      g.classList.toggle('cut', cut);
      g.classList.toggle('active', frame.flow[i] >= 0.1);
      g.classList.toggle('inspected', i === selected);
      paths[i].setAttribute(
        'marker-end',
        'url(#' +
          (cut
            ? 'broken'
            : frame.flow[i] >= 0.1
              ? 'lit'
              : g.classList.contains('selected')
                ? 'route'
                : 'quiet') +
          ')',
      );
      g.querySelector('.eye text')!.textContent = cut ? '×' : '+';
      dots[i].setAttribute('opacity', '0');
    });
    if (!reduced.matches && turn) {
      const t = performance.now();
      const move = (now: number) => {
        const f = Math.min(1, (now - t) / 770);
        frame.flow.forEach((n, i) => {
          if (n < 0.1 || edges[i].style.display === 'none') return;
          const p = paths[i].getPointAtLength(f * lengths[i]);
          dots[i].setAttribute('cx', String(p.x));
          dots[i].setAttribute('cy', String(p.y));
          dots[i].setAttribute('r', String(4 + Math.min(6, n / 10)));
          dots[i].setAttribute('opacity', f === 1 ? '0' : '1');
        });
        if (f < 1) animation = requestAnimationFrame(move);
      };
      animation = requestAnimationFrame(move);
    }
    proposal();
  }
  function pause() {
    clearInterval(timer);
    timer = 0;
    el('play').textContent = turn ? '▶ Continue' : '▶ Send shock';
  }
  function next() {
    turn++;
    base = advance(base, start, Number(gain.value), new Set());
    frame = advance(frame, start, Number(gain.value), cuts);
    const returned = frame.pulse[start] >= 0.1;
    if (returned) returns++;
    const visible = frame.flow
      .map((n, i) => ({ n, i }))
      .filter(({ n, i }) => n >= 0.1 && edges[i].style.display !== 'none');
    const route = sequence(loops[loop].path);
    const expected = route[(loops[loop].path.indexOf(start) + turn - 1) % route.length];
    const best =
      visible.find((v) => focus && key(links[v.i]) === expected) ?? visible.sort((a, b) => b.n - a.n)[0];
    if (best) {
      el('signal').textContent =
        title(links[best.i].from) +
        ' → ' +
        title(links[best.i].to) +
        (links[best.i].to === start ? ' · Back at the start' : '');
      el('stage').textContent = links[best.i].to === start ? 'The shock returns' : links[best.i].verb;
      showLink(best.i);
    } else {
      el('stage').textContent = 'Step ' + turn;
      el('headline').textContent =
        Math.max(...Object.values(frame.pulse)) >= 0.1
          ? 'Pressure is outside this loop'
          : 'The shock has faded';
      el('explanation').textContent =
        'Compare the two bars. They start with the same shock. Switch to the full network to inspect other paths.';
      el('signal').textContent = el('headline').textContent;
      el('source').textContent = '';
    }
    paint();
    if (Math.max(...Object.values(frame.pulse), ...Object.values(base.pulse)) < 0.1 || turn >= 60) {
      pause();
      el('play').textContent = '▶ Run again';
    }
  }
  function play() {
    if (turn >= 60 || Math.max(...Object.values(frame.pulse), ...Object.values(base.pulse)) < 0.1)
      reset();
    timer = window.setInterval(next, 1450);
    el('play').textContent = 'Ⅱ Pause';
    next();
  }
  function reset() {
    turn = 0;
    returns = 0;
    pause();
    historyFor(selected);
    frame = initialFrame(start);
    base = initialFrame(start);
    el('signal').textContent = focus
      ? loops[loop].hook
      : 'Select a node to start a shock or an arrow to inspect it.';
    el('stage').textContent = 'Starting point';
    el('headline').textContent = title(start);
    el('explanation').textContent =
      nodes[start][4] + ' Select a node to start there, or select an arrow to examine its effect.';
    const a = el('source') as HTMLAnchorElement;
    a.href = 'https://www.bis.org/publications/aer-2026_1.pdf';
    a.textContent = 'Open the BIS report ↗';
    draw();
    paint();
  }
  function historyFor(index: number) {
    const edge = links[index];
    el('history-link').textContent = title(edge.from) + ' → ' + title(edge.to);
    for (const item of el('precedents').querySelectorAll<HTMLDetailsElement>('[data-record]')) {
      item.hidden = !item.dataset.record!.split(' ').includes(key(edge));
      item.open = false;
    }
  }
  function inspect(i: number) {
    pause();
    selected = i;
    historyFor(i);
    el('stage').textContent = links[i].verb + ' · ' + links[i].weight.toFixed(2) + '× assumed weight';
    showLink(i);
    paint();
    el('signal').textContent = el('headline').textContent;
    if (el('explanation').getBoundingClientRect().bottom > innerHeight)
      el('headline').scrollIntoView({ block: 'center' });
  }
  function action(g: SVGGElement, fn: () => void) {
    g.onclick = fn;
    g.onkeydown = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fn();
      }
    };
  }
  points.forEach((g, i) =>
    action(g, () => {
      start = ids[i];
      if (!loops[loop].path.includes(start)) loop = loops.findIndex((l) => l.path.includes(start));
      selected = links.findIndex((l) => key(l) === breaks[loop]);
      reset();
      play();
    }),
  );
  edges.forEach((g, i) => action(g, () => inspect(i)));
  el('precedents').addEventListener('toggle', (event) => {
    if ((event.target as HTMLDetailsElement).open) pause();
  }, true);
  document.querySelectorAll<HTMLButtonElement>('[data-ref]').forEach(
    (b, i) =>
      (b.onclick = () => {
        setFocus(false);
        draw();
        inspect(i);
        el('headline').scrollIntoView({ block: 'center' });
      }),
  );
  tabs.forEach(
    (b, i) =>
      (b.onclick = () => {
        loop = i;
        setFocus(true);
        start = loops[i].path[0];
        cuts.clear();
        selected = links.findIndex((l) => key(l) === breaks[i]);
        reset();
        play();
      }),
  );
  el('play').onclick = () => (timer ? pause() : play());
  el('restart').onclick = () => {
    reset();
    play();
  };
  el('step').onclick = () => {
    pause();
    if (turn >= 60) reset();
    next();
    pause();
  };
  el('zoom').onclick = () => zoom(!viewport.classList.contains('enlarged'));
  el('overview').onclick = () => {
    setFocus(false);
    draw();
    paint();
  };
  el('cut').onclick = () => {
    const k = key(links[selected]);
    if (cuts.has(k)) cuts.delete(k);
    else cuts.add(k);
    reset();
    play();
    el('map').scrollIntoView({ block: 'start' });
  };
  el('restore').onclick = () => {
    cuts.clear();
    reset();
    play();
  };
  gain.onchange = () => {
    reset();
    play();
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pause();
  });
  reset();
  if (!reduced.matches) {
    const auto = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        auto.disconnect();
        if (turn === 0 && !timer && !document.hidden) play();
      },
      { threshold: 0.35 },
    );
    auto.observe(graph);
  }
}
