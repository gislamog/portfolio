import { Mesh, Program, Renderer, Texture, Triangle, Vec2 } from 'ogl';
import fragmentShader from './glass.fragment.glsl?raw';

const vertexShader = `
attribute vec2 position;
varying vec2 viewUV;

void main() {
  viewUV = vec2(position.x, -position.y) * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

function releaseMesh(mesh: Mesh) {
  const { gl, program, geometry } = mesh;
  geometry.remove();
  program.remove();
  gl.deleteShader(program.vertexShader);
  gl.deleteShader(program.fragmentShader);
}

export type GlassScroll = {
  top: number;
  imagePosition: number;
  zoom: number;
};

export type CityBackground = 'city' | 'work' | 'education';

// The homepage wipes one squiggle by itself per page load, to show that the fog can be wiped.
let hintShown = false;
const hintDelay = 1.6;
const hintDuration = 1.9;
// A fingertip rather than the full brush, so the wave's loops stay apart.
const hintBrush = 0.42;

/** A wave across the open right side of the pane, clear of the introduction. */
function hintPoint(progress: number) {
  const eased = progress * progress * (3 - 2 * progress);
  return { x: 0.67 + 0.25 * eased, y: 0.36 - 0.13 * Math.sin(eased * Math.PI * 4) };
}

export function startGlass(
  canvas: HTMLCanvasElement, images: Record<CityBackground, HTMLImageElement>, mask: SVGMaskElement, maxDpr: number, scroll: GlassScroll,
) {
  const renderer = new Renderer({
    canvas,
    alpha: true,
    depth: false,
    antialias: false,
    premultipliedAlpha: true,
    autoClear: false,
  });
  const { gl } = renderer;
  canvas.style.removeProperty('width');
  canvas.style.removeProperty('height');

  const createBackground = () => ({ texture: new Texture(gl, { flipY: false, generateMipmaps: false }), src: '', aspect: 0 });
  const backgrounds = { city: createBackground(), work: createBackground(), education: createBackground() };
  const view = canvas.parentElement;
  const maskBase = mask.querySelector('rect')!;
  const maskMarks = mask.querySelector('g')!;
  const uniforms = {
    clearCity: { value: backgrounds.city.texture },
    size: { value: new Vec2() },
    cover: { value: new Vec2() },
    clock: { value: 0 },
    scrollTop: { value: 0 },
    imagePosition: { value: 0.5 },
  };
  const program = new Program(gl, {
    vertex: vertexShader,
    fragment: fragmentShader,
    uniforms,
    cullFace: false,
    depthTest: false,
    depthWrite: false,
  });
  const glass = new Mesh(gl, { geometry: new Triangle(gl), program });

  let frame = 0;
  let previous = 0;
  let elapsed = 0;
  let activeBackground: CityBackground | undefined;
  let visible = true;
  let lost = false;
  const scene = canvas.closest<HTMLElement>('.portfolio-shell');
  const requestedBackground = (): CityBackground => {
    const requested = scene?.dataset.cityBackground;
    return requested === 'work' || requested === 'education' ? requested : 'city';
  };
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  let width = 0;
  let height = 0;
  const cursor = new Vec2(-1, -1);
  let drag: number | undefined;
  let lastWipeTime = -Infinity;
  const wipeTrail: { x: number; y: number; time: number; scale: number; mark?: SVGUseElement }[] = [];
  const wipeHold = 2000;
  const wipeFade = 1600;
  const maskInterval = 1000 / 30;
  let lastMaskUpdate = -Infinity;
  let maskActive = false;
  let hintStart: number | undefined;

  function createMark() {
    const mark = document.createElementNS('http://www.w3.org/2000/svg', 'use');
    mark.setAttribute('href', `#${mask.id}-brush`);
    return mark;
  }

  const tip = createMark();
  maskMarks.append(tip);

  function placeMark(mark: SVGUseElement, x: number, y: number, scale: number, opacity: number) {
    const transform = `translate(${(x * width).toFixed(1)} ${(y * height).toFixed(1)}) scale(${scale})`;
    if (mark.getAttribute('transform') !== transform) mark.setAttribute('transform', transform);
    const alpha = opacity.toFixed(3);
    if (mark.getAttribute('opacity') !== alpha) mark.setAttribute('opacity', alpha);
  }

  function markOpacity(now: number, time: number) {
    const progress = Math.min(1, Math.max(0, (now - time - wipeHold) / wipeFade));
    const remaining = 1 - progress * progress * (3 - 2 * progress);
    // Overlapping marks reinforce the clear area, so taper each mark early in the fade.
    return remaining * remaining;
  }

  function panePoint(event: MouseEvent) {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const x = Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width));
    const y = Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height));
    return { x, y };
  }

  function drawWipeMask(now: number) {
    while (wipeTrail.length && now - wipeTrail[0].time >= wipeHold + wipeFade) {
      wipeTrail.shift()!.mark?.remove();
    }
    if (!wipeTrail.length) {
      if (maskActive) view?.style.removeProperty('--city-wipe-mask');
      maskActive = false;
      lastMaskUpdate = -Infinity;
      return;
    }
    if (!maskActive) {
      view?.style.setProperty('--city-wipe-mask', `url("#${mask.id}")`);
      maskActive = true;
    }
    for (const point of wipeTrail) {
      const mark = point.mark ?? createMark();
      placeMark(mark, point.x, point.y, point.scale, markOpacity(now, point.time));
      if (!point.mark) {
        maskMarks.append(mark);
        point.mark = mark;
      }
    }
    const last = wipeTrail[wipeTrail.length - 1];
    const tipOpacity = last.x === cursor.x && last.y === cursor.y ? 0 : markOpacity(now, lastWipeTime);
    placeMark(tip, cursor.x, cursor.y, last.scale, tipOpacity);
  }

  function startDrag(event: PointerEvent) {
    if (!scene?.classList.contains('portfolio-home') || !finePointer.matches ||
      event.pointerType !== 'mouse' || event.button !== 0) return;
    if (event.target instanceof Element &&
      event.target.closest('a, button, input, textarea, select, summary, label, [role="button"], [contenteditable]')) return;
    const point = panePoint(event);
    if (!point) return;
    const now = performance.now();
    hintShown = true;
    drag = event.pointerId;
    wipeTrail.push({ ...point, time: now, scale: 1 });
    cursor.set(point.x, point.y);
    lastWipeTime = now;
  }

  function endDrag(event: PointerEvent) {
    if (drag === event.pointerId) drag = undefined;
  }

  function followPointer(event: PointerEvent) {
    if (drag !== event.pointerId || !scene?.classList.contains('portfolio-home') || (event.buttons & 1) === 0) return;
    const point = panePoint(event);
    if (!point || (point.x === cursor.x && point.y === cursor.y)) return;
    extendWipe(point, performance.now());
  }

  function extendWipe(point: { x: number; y: number }, now: number, scale = 1) {
    const last = wipeTrail[wipeTrail.length - 1];
    const origin = last ?? cursor;
    const distance = Math.hypot((point.x - origin.x) * width, (point.y - origin.y) * height);
    if (!last || distance >= 18 * scale) {
      // Fill gaps within this drag without joining it to the previous stroke.
      const steps = Math.max(1, Math.min(32, Math.ceil(distance / (22 * scale))));
      for (let i = 1; i <= steps; i++) {
        const t = i / steps;
        const x = origin.x + (point.x - origin.x) * t;
        const y = origin.y + (point.y - origin.y) * t;
        wipeTrail.push({ x, y, time: now, scale });
      }
    } else {
      last.time = now;
    }
    cursor.set(point.x, point.y);
    lastWipeTime = now;
  }

  function drawHint(now: number) {
    // Only a mouse can wipe the fog, so touch screens get no hint.
    if (hintShown || !finePointer.matches || activeBackground !== 'city' || !scene?.classList.contains('portfolio-home')) {
      hintStart = undefined;
      return;
    }
    hintStart ??= elapsed + hintDelay;
    const progress = Math.min(1, (elapsed - hintStart) / hintDuration);
    if (progress < 0) return;
    const point = hintPoint(progress);
    if (!wipeTrail.length) wipeTrail.push({ ...point, time: now, scale: hintBrush });
    extendWipe(point, now, hintBrush);
    if (progress === 1) hintShown = true;
  }

  function visibilityChanged() {
    update();
  }

  function render(now: number) {
    const step = previous ? Math.min((now - previous) / 1000, 0.05) : 0;
    elapsed += step;
    previous = now;
    const requested = requestedBackground();
    if (backgrounds[requested].aspect) activeBackground = requested;
    if (activeBackground) {
      const { texture, aspect } = backgrounds[activeBackground];
      const ratio = width / height / aspect;
      const work = activeBackground === 'work';
      const zoom = work ? scroll.zoom : 1;
      uniforms.clearCity.value = texture;
      uniforms.cover.value.set(Math.min(1, ratio) / zoom, Math.min(1, 1 / ratio) / zoom);
      uniforms.scrollTop.value = work ? scroll.top : 0;
      uniforms.imagePosition.value = work ? scroll.imagePosition : 0.5;
    }
    uniforms.clock.value = elapsed;
    drawHint(now);
    if (drag !== undefined || maskActive || wipeTrail.length) {
      if (!scene?.classList.contains('portfolio-home')) {
        drag = undefined;
        wipeTrail.length = 0;
        maskMarks.replaceChildren(tip);
        drawWipeMask(now);
      } else if ((maskActive || wipeTrail.length) && now - lastMaskUpdate >= maskInterval) {
        // Update the SVG filters at a lower cadence than the droplets.
        lastMaskUpdate = now;
        drawWipeMask(now);
      }
    }
    renderer.render({ scene: glass, frustumCull: false });
    // Commit the DOM image only after its matching glass frame has rendered.
    if (view && activeBackground && view.dataset.background !== activeBackground) {
      view.dataset.background = activeBackground;
    }
    if (!canvas.hasAttribute('data-ready')) canvas.setAttribute('data-ready', '');
    frame = requestAnimationFrame(render);
  }

  function update() {
    cancelAnimationFrame(frame);
    previous = 0;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    maskBase.setAttribute('width', String(width));
    maskBase.setAttribute('height', String(height));
    if (!(activeBackground || backgrounds[requestedBackground()].aspect) || !width || !height || !visible || lost || document.hidden) return;
    renderer.dpr = Math.min(devicePixelRatio, maxDpr);
    renderer.setSize(width, height);
    // CSS owns the layout size so preview resizing stays responsive.
    canvas.style.removeProperty('width');
    canvas.style.removeProperty('height');
    uniforms.size.value.set(width, height);
    if (canvas.hasAttribute('data-ready')) frame = requestAnimationFrame(render);
    else render(performance.now());
  }

  function loadImage(key: CityBackground) {
    const image = images[key];
    const background = backgrounds[key];
    if (!image.complete || !image.naturalWidth || image.currentSrc === background.src || lost) return;
    background.texture.image = image;
    background.texture.needsUpdate = true;
    background.texture.update();
    background.src = image.currentSrc;
    background.aspect = image.naturalWidth / image.naturalHeight;
    if (!canvas.hasAttribute('data-ready')) update();
  }

  const imageListeners = (Object.keys(images) as CityBackground[]).map((key) => ({
    image: images[key],
    load: () => loadImage(key),
  }));

  function contextLost() {
    lost = true;
    view?.style.removeProperty('--city-wipe-mask');
    canvas.removeAttribute('data-ready');
    update();
  }

  const resize = new ResizeObserver(update);
  resize.observe(canvas);
  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  });
  intersection.observe(canvas);
  for (const { image, load } of imageListeners) image.addEventListener('load', load);
  document.addEventListener('visibilitychange', visibilityChanged);
  scene?.addEventListener('pointerdown', startDrag);
  scene?.addEventListener('pointermove', followPointer, { passive: true });
  window.addEventListener('pointerup', endDrag, true);
  window.addEventListener('pointercancel', endDrag, true);
  canvas.addEventListener('webglcontextlost', contextLost);
  for (const { load } of imageListeners) load();

  return () => {
    cancelAnimationFrame(frame);
    resize.disconnect();
    intersection.disconnect();
    for (const { image, load } of imageListeners) image.removeEventListener('load', load);
    document.removeEventListener('visibilitychange', visibilityChanged);
    scene?.removeEventListener('pointerdown', startDrag);
    scene?.removeEventListener('pointermove', followPointer);
    window.removeEventListener('pointerup', endDrag, true);
    window.removeEventListener('pointercancel', endDrag, true);
    canvas.removeEventListener('webglcontextlost', contextLost);
    canvas.removeAttribute('data-ready');
    view?.style.removeProperty('--city-wipe-mask');
    maskMarks.replaceChildren();
    releaseMesh(glass);
    for (const { texture } of Object.values(backgrounds)) gl.deleteTexture(texture.texture);
  };
}
