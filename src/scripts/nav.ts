/**
 * Vanilla port of the Liquid Glass Spotlight Navigation.
 * A committed-destination marker plus a pointer/focus light that glides across
 * the glass. Everything degrades to a plain, keyboard-usable nav.
 */

type Light = { x: number; y: number; power: number };

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function centreOf(link: HTMLElement) {
  const scroller = link.parentElement;
  return link.offsetLeft - (scroller?.scrollLeft ?? 0) + link.offsetWidth / 2;
}

function setupRail(rail: HTMLElement) {
  const root = rail.closest<HTMLElement>('.lgs');
  const list = rail.querySelector<HTMLElement>('.lgs-links');
  const marker = rail.querySelector<HTMLElement>('.lgs-marker');
  if (!root || !list || !marker) return;

  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reduced = reducedQuery.matches;
  let frame = 0;
  let stamp = 0;
  let current: Light | null = null;
  let goal: Light = { x: 0, y: 26, power: 0 };

  const draw = (light: Light) => {
    rail.style.setProperty('--lgs-x', `${light.x}px`);
    rail.style.setProperty('--lgs-y', `${light.y}px`);
    rail.style.setProperty('--lgs-power', `${light.power}`);
    rail.querySelectorAll<HTMLElement>('.lgs-link').forEach((link) => {
      const distance = Math.abs(centreOf(link) - light.x);
      const reach = link.offsetWidth / 2 + 26;
      const lit = Math.max(0, 1 - distance / reach) * Math.min(1, light.power);
      link.style.setProperty('--lgs-lit', lit.toFixed(3));
    });
  };

  const run = () => {
    if (frame) return;
    stamp = performance.now();
    const step = (time: number) => {
      const from = current ?? { ...goal };
      const blend = reduced ? 1 : 1 - Math.exp(-(time - stamp) / 72);
      stamp = time;
      const next = {
        x: from.x + (goal.x - from.x) * blend,
        y: from.y + (goal.y - from.y) * blend,
        power: from.power + (goal.power - from.power) * blend,
      };
      const arrived =
        Math.abs(next.x - goal.x) < 0.2 &&
        Math.abs(next.y - goal.y) < 0.2 &&
        Math.abs(next.power - goal.power) < 0.005;
      current = arrived ? { ...goal } : next;
      draw(current);
      frame = arrived ? 0 : requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };

  const active = () => rail.querySelector<HTMLElement>('.lgs-link[aria-current="page"]');

  const rest = () => {
    const link = active();
    goal = link
      ? { x: centreOf(link), y: rail.clientHeight / 2, power: 0.44 }
      : { ...goal, power: 0 };
    run();
  };

  const place = () => {
    const link = active();
    marker.style.translate = `${link ? link.offsetLeft - list.scrollLeft : 0}px 0`;
    marker.style.inlineSize = `${link?.offsetWidth ?? 0}px`;
    marker.style.opacity = link ? '1' : '0';
    if (!rail.matches(':hover') && !rail.contains(document.activeElement)) rest();
    rail.dataset.ready = 'true';
  };

  const onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    const box = rail.getBoundingClientRect();
    const scale = box.width / rail.offsetWidth || 1;
    goal = {
      x: (event.clientX - box.left) / scale,
      y: (event.clientY - box.top) / scale,
      power: 1,
    };
    run();
  };

  const onFocus = (event: FocusEvent) => {
    const target = event.target as HTMLElement | null;
    const link = target?.closest<HTMLElement>('.lgs-link');
    if (!link || !link.matches(':focus-visible')) return;
    goal = { x: centreOf(link), y: rail.clientHeight / 2, power: 1 };
    run();
  };

  const onBlur = (event: FocusEvent) => {
    if (!rail.contains(event.relatedTarget as Node) && !rail.matches(':hover')) rest();
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    const { key } = event;
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(key)) return;
    const links = Array.from(rail.querySelectorAll<HTMLElement>('.lgs-link'));
    const index = links.indexOf(document.activeElement as HTMLElement);
    if (index < 0) return;
    const forward =
      (key === 'ArrowRight') !==
      (getComputedStyle(rail).direction === 'rtl');
    const next =
      key === 'Home'
        ? 0
        : key === 'End'
          ? links.length - 1
          : (index + (forward ? 1 : -1) + links.length) % links.length;
    event.preventDefault();
    links[next]?.focus();
  };

  // The marker squashes lightly when it travels, then springs back.
  const animateMarker = (to: string) => {
    if (reduced || !rail.dataset.ready || marker.style.translate === to) return;
    marker.animate?.(
      [
        { scale: '1 1' },
        { scale: '1.07 0.84', offset: 0.35 },
        { scale: '0.97 1.05', offset: 0.75 },
        { scale: '1 1' },
      ],
      { duration: 480, easing: 'ease-out' },
    );
  };

  const originalPlace = place;
  const placeWithMotion = () => {
    const link = active();
    const to = `${link ? link.offsetLeft - list.scrollLeft : 0}px 0`;
    animateMarker(to);
    originalPlace();
  };

  rail.addEventListener('pointermove', onPointerMove);
  rail.addEventListener('pointerleave', () => {
    if (!rail.contains(document.activeElement)) rest();
  });
  rail.addEventListener('focusin', onFocus);
  rail.addEventListener('focusout', onBlur);
  rail.addEventListener('keydown', onKeyDown);
  list.addEventListener('scroll', originalPlace, { passive: true });

  const observer = new ResizeObserver(placeWithMotion);
  observer.observe(rail);
  observer.observe(list);

  const onReducedChange = () => {
    reduced = reducedQuery.matches;
    rail.dataset.motion = reduced ? 'off' : 'on';
  };
  reducedQuery.addEventListener('change', onReducedChange);
  onReducedChange();

  place();
  requestAnimationFrame(() => requestAnimationFrame(placeWithMotion));

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    list.removeEventListener('scroll', originalPlace);
    reducedQuery.removeEventListener('change', onReducedChange);
  };
}

for (const rail of document.querySelectorAll<HTMLElement>('.lgs-rail')) {
  setupRail(rail);
}

export {};
