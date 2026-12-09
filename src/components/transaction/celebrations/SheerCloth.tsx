/**
 * The sheers — 9L's linen, drawn per pixel instead of as vector folds so
 * it can move like cloth. A tiny raw-WebGL fragment shader (no three.js,
 * same approach as BrandGlow) that fills its parent and outputs linen
 * color + how much of the day it lets through; the view itself is the
 * DOM underneath.
 *
 * What makes it cloth rather than blinds:
 *
 *   Folds     three wavelengths of fold summed, each wandering down the
 *             drop on its own, so folds swell, merge and split instead
 *             of running as even stripes. Cloth is dense where it turns
 *             edge-on to you and clear across its face; the faces turned
 *             toward the sun are a little brighter than the ones turned
 *             away.
 *   Alive     the folds drift slowly the whole time the sheers hang.
 *   Breeze    before anything opens, air comes through and the sway
 *             deepens.
 *   The draw  each row opens on its own clock, the heading leading and
 *             the hem trailing after it, so the seam opens from the top
 *             down and the leading edge bows and flutters like hanging
 *             fabric. It moves off at once and spends most of its time
 *             slowing. Cloth gathers as it goes: folds tighten, layers
 *             pile up and the linen goes opaque.
 *   Light     the gap is pure light at first — the day is far brighter
 *             than the room — and the view resolves out of it as the
 *             gap widens.
 *   Through   as the sheers part the camera moves through them — they
 *             grow, soften and pass the edges of the screen, so nothing
 *             is left hanging at the sides.
 *
 * Runs off its own clock from mount (the same commit as the receipt, so
 * it shares CURTAIN_T's zero), and stops drawing once the cloth is gone.
 * If WebGL isn't available the sheers simply aren't there and the view
 * develops on its own.
 */
import { useEffect, useRef } from 'react'

/** How long the hem trails the heading, in seconds. */
const LAG = 0.38
/** Cloth past the screen's edge, in px: room to gather into. */
const BLEED = 70

const VERT = `
attribute vec2 aP;
void main() { gl_Position = vec4(aP, 0.0, 1.0); }
`

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uDpr;
uniform float uT;
// Seconds since the draw began (negative while the sheers hang).
uniform float uOpen;
uniform float uDur;
// The air coming through: 0 still, 1 the breeze at its height.
uniform float uBreeze;
// How blown-out the gap is: 1 pure light, 0 the view as it is.
uniform float uFlare;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
// Off at once — but from rest — then a long time slowing.
float ease(float x) {
  x = clamp(x, 0.0, 1.0);
  return 1.0 - pow(1.0 - pow(x, 1.35), 2.3);
}

void main() {
  vec2 size = uRes / uDpr;
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uDpr;

  // Moving through the sheers: they grow about the point you're
  // walking toward.
  float push = ease((uOpen - 0.1) / (uDur + 0.3));
  vec2 c = size * vec2(0.5, 0.42);
  p = (p - c) / (1.0 + 0.4 * push) + c;

  float yn = clamp(p.y / size.y, 0.0, 1.0);
  float half_ = size.x * 0.5;
  float side = step(half_, p.x);
  // px in from this panel's outer edge; the right panel is mirrored.
  float xp = mix(p.x, size.x - p.x, side);
  float seed = side * 17.3;
  float hang = 0.3 + 0.7 * yn;

  // Each row opens on its own clock: heading first, hem after.
  float pr = ease((uOpen - ${LAG.toFixed(2)} * pow(yn, 1.3)) / uDur);
  // In motion the leading edge flutters, more the further it hangs.
  float moving = 4.0 * pr * (1.0 - pr);
  float flutter = 7.0 * moving * hang * sin(yn * 8.0 - uT * 5.5 + seed);
  // Drawn, the panels overlap; open, they're gathered past the screen.
  float edge = mix(half_ + 2.0, -24.0, pr) + flutter;

  // Material coordinate: where on the unstretched cloth this pixel is.
  float len = half_ + 2.0 + ${BLEED.toFixed(1)};
  float w = edge + ${BLEED.toFixed(1)};
  float m = (xp + ${BLEED.toFixed(1)}) / w;
  float comp = len / w;
  float mp = m * len;

  // Folds: three wavelengths, each wandering down the drop.
  float wob = 1.1 * sin(yn * 2.6 + seed) + 0.6 * sin(yn * 5.3 + 1.7 + seed * 0.7);
  float sway = (0.3 + 1.2 * uBreeze) * sin(uT * 0.9 - yn * 2.4 + mp * 0.011 + seed);
  float ph = (wob + sway) * hang;
  float a1 = mp * 0.1428 + ph;
  float a2 = mp * 0.0885 + 1.3 - ph * 0.6 + seed;
  float a3 = mp * 0.2327 + 4.1 + ph * 1.5;
  float slope = cos(a1) + 0.62 * cos(a2) + 0.3 * cos(a3);
  float height = sin(a1) + 0.62 * sin(a2) + 0.3 * sin(a3);

  // Density: cloth turned edge-on is more cloth to look through, and
  // gathered cloth is layer on layer.
  float s = slope * 0.8 * min(comp, 3.0);
  float layers = mix(1.0, min(comp, 4.0), 0.75);
  float dens = sqrt(1.0 + s * s) * layers;

  // Linen: slubs along the weft, a finer grain along the warp.
  float slub = vnoise(vec2(mp * 0.3, p.y * 2.3));
  float warp = vnoise(vec2(mp * 2.4, p.y * 0.25));
  float alpha = 1.0 - exp(-1.0 * dens * (0.9 + 0.2 * slub));

  vec3 lit = vec3(1.0, 0.978, 0.925);
  vec3 shade = vec3(0.8, 0.735, 0.63);
  // Shade follows how far a face has turned — broad and soft, not a line
  // at each fold.
  vec3 col = mix(lit, shade, 0.85 * smoothstep(0.0, 2.3, abs(s)) + 0.15 * smoothstep(1.5, 4.0, dens));
  // The sun is off to one side: faces turned to it are brighter…
  col += 0.05 * slope * vec3(1.0, 0.9, 0.72);
  // …and the folds nearest the glass hold more of the light.
  col *= 0.965 - 0.022 * height;
  col *= 0.96 + 0.06 * slub + 0.02 * warp;
  // The ceiling's shadow on the heading.
  col *= mix(0.7, 1.0, smoothstep(0.0, 0.07, yn));
  // Daylight wrapping the leading edge once there's a gap for it.
  // While the gap is still blown out, the edge burns with it.
  float rim = smoothstep(0.0, 0.12, pr) * exp(-max(edge - xp, 0.0) / 13.0);
  col += rim * (0.07 + 0.5 * uFlare) * vec3(1.0, 0.93, 0.78);
  alpha = mix(alpha, 1.0, rim * 0.6 * uFlare);
  // Close to the camera the cloth goes soft.
  alpha *= 1.0 - 0.3 * push;

  // The gap: pure light at first, the view resolving out of it.
  vec3 day = vec3(1.0, 0.972, 0.9);
  float glare = 0.94 * uFlare * (1.0 - 0.3 * yn);
  float cloth = smoothstep(0.0, 1.5, edge - xp);
  col = mix(day, clamp(col, 0.0, 1.0), cloth);
  alpha = mix(glare, alpha, cloth);

  gl_FragColor = vec4(col, alpha);
}
`

const smooth = (a: number, b: number, v: number) => {
  const x = Math.min(1, Math.max(0, (v - a) / (b - a)))
  return x * x * (3 - 2 * x)
}

export function SheerCloth({
  breezeAt,
  partAt,
  partDur,
}: {
  /** Seconds from mount at which the air starts to move. */
  breezeAt: number
  /** Seconds from mount at which the sheers start to open. */
  partAt: number
  /** How long one row of cloth takes to open. */
  partDur: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    // Note: the context must not be lost on cleanup — under StrictMode the
    // effect re-runs on the same canvas element, and getContext would hand
    // back the same, dead context. Cleanup only stops the loop.
    const gl = canvas.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: false,
      antialias: false,
      depth: false,
      stencil: false,
    })
    if (!gl) return
    if (gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.restoreContext()

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (import.meta.env.DEV && !gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error('SheerCloth shader:', gl.getShaderInfoLog(sh))
      }
      return sh
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT))
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)

    // One triangle that covers the canvas.
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const aP = gl.getAttribLocation(prog, 'aP')
    gl.enableVertexAttribArray(aP)
    gl.vertexAttribPointer(aP, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(prog, 'uRes')
    const uDpr = gl.getUniformLocation(prog, 'uDpr')
    const uT = gl.getUniformLocation(prog, 'uT')
    const uOpen = gl.getUniformLocation(prog, 'uOpen')
    const uBreeze = gl.getUniformLocation(prog, 'uBreeze')
    const uFlare = gl.getUniformLocation(prog, 'uFlare')
    gl.uniform1f(gl.getUniformLocation(prog, 'uDur'), partDur)

    let dpr = 1
    const fit = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr))
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      gl.viewport(0, 0, w, h)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(canvas)

    // Past this the cloth is off the screen: clear once and stop.
    const gone = partAt + partDur + LAG + 0.25
    let raf = 0
    const t0 = performance.now()
    const draw = () => {
      const t = (performance.now() - t0) / 1000
      if (t > gone) {
        gl.clearColor(0, 0, 0, 0)
        gl.clear(gl.COLOR_BUFFER_BIT)
        return
      }
      gl.uniform2f(uRes, canvas.width, canvas.height)
      gl.uniform1f(uDpr, dpr)
      // Offset so the folds start mid-sway rather than at a phase of zero.
      gl.uniform1f(uT, t + 20)
      gl.uniform1f(uOpen, t - partAt)
      // The breeze swells into the draw — no stop between the two — and
      // dies back as the cloth leaves.
      gl.uniform1f(
        uBreeze,
        smooth(breezeAt, partAt + 0.25, t) * (1 - 0.6 * smooth(partAt + 0.5, partAt + 1.5, t)),
      )
      // The eye catching up with the light.
      gl.uniform1f(uFlare, 1 - smooth(partAt + 0.2, partAt + 1.15, t))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      raf = requestAnimationFrame(draw)
    }
    draw()

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [breezeAt, partAt, partDur])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  )
}
