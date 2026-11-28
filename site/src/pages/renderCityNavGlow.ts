import { Mesh, Program, Renderer, Texture, Triangle, Vec2 } from 'ogl';
import fragment from './cityNavGlow.fragment.glsl?raw';

const vertex = `
attribute vec2 position;
varying mediump vec2 viewUV;

void main() {
  viewUV = vec2(position.x, -position.y) * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

export function startCityNavGlow(canvas: HTMLCanvasElement) {
  const nav = canvas.closest<HTMLElement>('.city-nav');
  const shell = nav?.parentElement;
  const view = shell?.querySelector<HTMLElement>('.city-view');
  const images = Array.from(view?.querySelectorAll<HTMLImageElement>('img[data-city-image]') ?? []);
  const viewport = shell?.querySelector('.app-viewport');
  if (!nav || !view || !images.length) return;

  const renderer = new Renderer({
    canvas, alpha: true, depth: false, premultipliedAlpha: true, autoClear: false,
  });
  const { gl } = renderer;
  const options = {
    flipY: false,
    generateMipmaps: renderer.isWebgl2,
    minFilter: renderer.isWebgl2 ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR,
  };
  const backgrounds = new Map(images.map((image) => [
    image, { texture: new Texture(gl, options), src: '' },
  ]));
  const uniforms = {
    city: { value: backgrounds.get(images[0])!.texture },
    size: { value: new Vec2() },
    imageOrigin: { value: new Vec2() },
    imageSpan: { value: new Vec2() },
    tab: { value: [0, 0, 0] },
    tabIntensity: { value: 1 },
    bottom: { value: 0 },
  };
  const program = new Program(gl, { vertex, fragment, uniforms, depthTest: false, depthWrite: false, cullFace: false });
  const geometry = new Triangle(gl);
  const mesh = new Mesh(gl, { geometry, program });
  const color = new Uint8Array(4);
  canvas.style.removeProperty('width');
  canvas.style.removeProperty('height');

  let frame = 0;
  let scrollTimer = 0;
  let lost = false;

  function tabGeometry(link: HTMLElement, bounds: DOMRect) {
    const rect = (link.querySelector('.city-nav-label') ?? link).getBoundingClientRect();
    return [
      (rect.left + rect.right) / 2 - bounds.left,
      Math.min(nav!.clientHeight - 3, rect.bottom - bounds.top + 7),
      Math.min(28, rect.width * 0.48),
    ];
  }

  function sampleTint([x, y]: number[], property: string) {
    gl.readPixels(
      Math.floor(x * renderer.dpr),
      canvas.height - 1 - Math.floor(y * renderer.dpr),
      1, 1, gl.RGBA, gl.UNSIGNED_BYTE, color,
    );
    if (color[3] <= 100) return false;
    const rgb = Array.from(color.subarray(0, 3), (channel) => Math.min(255, Math.round(channel * 255 / color[3])));
    nav!.style.setProperty(property, rgb.join(' '));
    return true;
  }

  function draw() {
    if (lost) return;
    const active = nav!.querySelector<HTMLElement>('[aria-current="page"]');
    const image = images.find((candidate) => candidate.dataset.cityImage === view!.dataset.background);
    const background = image && backgrounds.get(image);
    if (!active || !image || !background?.src) {
      canvas.removeAttribute('data-ready');
      nav!.style.removeProperty('--city-nav-light');
      return;
    }
    const bounds = canvas.getBoundingClientRect();
    const { width, height, left, top } = bounds;
    const imageBounds = image.getBoundingClientRect();
    if (!width || !height || !imageBounds.width || !imageBounds.height) return;
    const dpr = Math.min(window.devicePixelRatio, 2);
    if (renderer.width !== width || renderer.height !== height || renderer.dpr !== dpr) {
      renderer.dpr = dpr;
      renderer.setSize(width, height);
      canvas.style.removeProperty('width');
      canvas.style.removeProperty('height');
    }

    const scale = Math.max(imageBounds.width / image.naturalWidth, imageBounds.height / image.naturalHeight);
    const imageWidth = image.naturalWidth * scale;
    const imageHeight = image.naturalHeight * scale;
    const imagePosition = getComputedStyle(image).objectPosition;
    const [, vertical] = imagePosition.split(' ');
    const imageLeft = imageBounds.left + (imageBounds.width - imageWidth) / 2;
    const imageTop = imageBounds.top + (imageBounds.height - imageHeight) * (parseFloat(vertical) / 100);
    uniforms.city.value = background.texture;
    uniforms.size.value.set(width, height);
    uniforms.imageOrigin.value.set((left - imageLeft) / imageWidth, (top - imageTop) / imageHeight);
    uniforms.imageSpan.value.set(width / imageWidth, height / imageHeight);
    const bordered = active.classList.contains('city-nav-contact');
    uniforms.tabIntensity.value = bordered ? 0 : 1;
    if (!bordered) uniforms.tab.value = tabGeometry(active, bounds);
    uniforms.bottom.value = nav!.clientHeight - 0.5;
    renderer.render({ scene: mesh, frustumCull: false });

    // Match the active link text to the underline drawn by the shader.
    if (bordered || !sampleTint(uniforms.tab.value, '--city-nav-light')) nav!.style.removeProperty('--city-nav-light');
    canvas.setAttribute('data-ready', '');
  }

  function update() {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  }

  function loadImage(image: HTMLImageElement) {
    const background = backgrounds.get(image)!;
    if (lost || !image.complete || !image.naturalWidth || image.currentSrc === background.src) return;
    background.texture.image = image;
    background.texture.needsUpdate = true;
    background.texture.update();
    background.src = image.currentSrc;
    update();
  }

  const imageListeners = images.map((image) => ({ image, load: () => loadImage(image) }));

  function scrollSettled() {
    if (view!.dataset.background !== 'work') return;
    window.clearTimeout(scrollTimer);
    scrollTimer = window.setTimeout(update, 100);
  }

  function contextLost() {
    lost = true;
    canvas.removeAttribute('data-ready');
    nav!.style.removeProperty('--city-nav-light');
  }

  const resize = new ResizeObserver(update);
  resize.observe(nav);
  for (const link of nav.querySelectorAll('a')) resize.observe(link);
  for (const image of images) resize.observe(image);

  const changes = new MutationObserver(update);
  changes.observe(nav, { subtree: true, attributeFilter: ['aria-current'] });
  changes.observe(view, { attributeFilter: ['data-background'] });

  for (const { image, load } of imageListeners) image.addEventListener('load', load);
  viewport?.addEventListener('scroll', scrollSettled, { passive: true });
  canvas.addEventListener('webglcontextlost', contextLost);
  for (const { load } of imageListeners) load();

  return () => {
    cancelAnimationFrame(frame);
    window.clearTimeout(scrollTimer);
    resize.disconnect();
    changes.disconnect();
    for (const { image, load } of imageListeners) image.removeEventListener('load', load);
    viewport?.removeEventListener('scroll', scrollSettled);
    canvas.removeEventListener('webglcontextlost', contextLost);
    canvas.removeAttribute('data-ready');
    nav.style.removeProperty('--city-nav-light');
    geometry.remove();
    program.remove();
    gl.deleteShader(program.vertexShader);
    gl.deleteShader(program.fragmentShader);
    for (const { texture } of backgrounds.values()) gl.deleteTexture(texture.texture);
  };
}
