/* 2D puppet rig drawn with WebGL: moves and bends parts of a still character.
 * All coordinates are pixels of the 1080x1080 scene image. */
import React, {useLayoutEffect, useRef, useState} from 'react';
import {cancelRender, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {asset} from './kit';

type V2 = [number, number];
/** soft elliptic region (c, r) that is moved / rotated / scaled around pivot p */
export type Bone = {c: V2; r: V2; t?: V2; a?: number; s?: number | V2; p?: V2; inner?: number};
export type Tint = {c: V2; r: V2; k: number};
export type Layer = {
  src: string;
  /** whole-layer transform around anchor */
  at?: {anchor: V2; t?: V2; s?: number | V2; a?: number};
  bones?: Bone[];
  red?: Tint[];
  alt?: {src: string; c: V2; r: V2; k: number};
  light?: number;
  sat?: number;
  /** height of the soft top edge */
  fade?: number;
};
export type Cam = {s: number; o: V2; t?: V2};

const MAXB = 16;
const VS = `attribute vec2 a; varying vec2 v; void main(){ v = vec2((a.x+1.0)*540.0, (1.0-a.y)*540.0); gl_Position = vec4(a,0.0,1.0); }`;
const FS = `precision highp float; varying vec2 v;
uniform sampler2D uTex, uAlt;
uniform vec3 uCam; uniform vec2 uShift;
uniform vec4 uAt; uniform vec2 uAtS; uniform float uAtA;
uniform vec4 bC[${MAXB}], bT[${MAXB}], bS[${MAXB}]; uniform int bN;
uniform vec4 rC[2]; uniform float rK[2];
uniform vec4 aC; uniform float aK;
uniform float uLight, uSat, uFade;
vec2 rot(vec2 p, float a){ float c = cos(a), s = sin(a); return vec2(c*p.x - s*p.y, s*p.x + c*p.y); }
float reg(vec2 q, vec4 e, float inner){ return 1.0 - smoothstep(inner, 1.0, length((q - e.xy) / e.zw)); }
void main(){
  vec2 q = uCam.yz + (v - uShift - uCam.yz) / uCam.x;
  q = uAt.xy + rot(q - uAt.xy - uAt.zw, -uAtA) / uAtS;
  for (int i = 0; i < ${MAXB}; i++) {
    if (i >= bN) break;
    float w = reg(q, bC[i], bT[i].w);
    if (w > 0.0) {
      vec2 src = bS[i].zw + rot(q - bT[i].xy - bS[i].zw, -bT[i].z) / bS[i].xy;
      q = mix(q, src, w);
    }
  }
  vec4 c = texture2D(uTex, q / 1080.0);
  if (aK > 0.0) { float w = reg(q, aC, 0.72) * aK; c = mix(c, texture2D(uAlt, q / 1080.0), w); }
  for (int i = 0; i < 2; i++) {
    if (rK[i] > 0.0) {
      float w = reg(q, rC[i], 0.35) * rK[i];
      float warm = smoothstep(0.02, 0.18, c.r - c.b);
      c.rgb = mix(c.rgb, min(c.rgb * vec3(1.35, 0.52, 0.45) + vec3(0.07, 0.0, 0.0), 1.0), w * warm);
    }
  }
  float g = dot(c.rgb, vec3(0.299, 0.587, 0.114));
  c.rgb = mix(vec3(g), c.rgb, uSat) * uLight;
  float inImg = step(0.0, q.x) * step(q.x, 1080.0) * step(0.0, q.y) * step(q.y, 1080.0);
  float fade = smoothstep(0.0, uFade, v.y) * (1.0 - smoothstep(970.0, 1080.0, v.y));
  float al = c.a * inImg * fade;
  gl_FragColor = vec4(c.rgb * al, al);
}`;

const cache = new Map<string, Promise<HTMLImageElement>>();
const load = (src: string) => {
  if (!cache.has(src)) {
    cache.set(src, new Promise((ok, fail) => {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = () => ok(im);
      im.onerror = () => fail(new Error('image ' + src));
      im.src = asset(src);
    }));
  }
  return cache.get(src)!;
};

type Gl = {gl: WebGLRenderingContext; prog: WebGLProgram; tex: Map<string, WebGLTexture>};
const setup = (canvas: HTMLCanvasElement): Gl => {
  const gl = canvas.getContext('webgl', {preserveDrawingBuffer: true, premultipliedAlpha: true})!;
  const prog = gl.createProgram()!;
  for (const [type, code] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, code);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? 'shader');
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link');
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  return {gl, prog, tex: new Map()};
};

const texture = (g: Gl, src: string, im: HTMLImageElement) => {
  let t = g.tex.get(src);
  if (!t) {
    const {gl} = g;
    t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    for (const [k, val] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
    g.tex.set(src, t);
  }
  return t;
};

const pair = (s: number | V2 | undefined): V2 => (s === undefined ? [1, 1] : typeof s === 'number' ? [s, s] : s);

const draw = (g: Gl, layers: Layer[], cam: Cam, images: Map<string, HTMLImageElement>) => {
  const {gl, prog} = g;
  const u = (n: string) => gl.getUniformLocation(prog, n);
  gl.viewport(0, 0, 1080, 1080);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.uniform1i(u('uTex'), 0);
  gl.uniform1i(u('uAlt'), 1);
  gl.uniform3f(u('uCam'), cam.s, cam.o[0], cam.o[1]);
  gl.uniform2f(u('uShift'), cam.t?.[0] ?? 0, cam.t?.[1] ?? 0);
  for (const L of layers) {
    gl.activeTexture(gl.TEXTURE1);
    const alt = L.alt?.src ?? L.src;
    gl.bindTexture(gl.TEXTURE_2D, texture(g, alt, images.get(alt)!));
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture(g, L.src, images.get(L.src)!));
    const at = L.at ?? {anchor: [540, 540] as V2};
    gl.uniform4f(u('uAt'), at.anchor[0], at.anchor[1], at.t?.[0] ?? 0, at.t?.[1] ?? 0);
    gl.uniform2f(u('uAtS'), ...pair(at.s));
    gl.uniform1f(u('uAtA'), ((at.a ?? 0) * Math.PI) / 180);
    const bones = (L.bones ?? []).slice(0, MAXB);
    const C = new Float32Array(MAXB * 4), T = new Float32Array(MAXB * 4), S = new Float32Array(MAXB * 4);
    bones.forEach((b, i) => {
      const s = pair(b.s), p = b.p ?? b.c;
      C.set([b.c[0], b.c[1], b.r[0], b.r[1]], i * 4);
      T.set([b.t?.[0] ?? 0, b.t?.[1] ?? 0, ((b.a ?? 0) * Math.PI) / 180, b.inner ?? 0.35], i * 4);
      S.set([s[0], s[1], p[0], p[1]], i * 4);
    });
    gl.uniform4fv(u('bC[0]'), C);
    gl.uniform4fv(u('bT[0]'), T);
    gl.uniform4fv(u('bS[0]'), S);
    gl.uniform1i(u('bN'), bones.length);
    for (let i = 0; i < 2; i++) {
      const r = L.red?.[i];
      gl.uniform4f(u(`rC[${i}]`), r?.c[0] ?? 0, r?.c[1] ?? 0, r?.r[0] ?? 1, r?.r[1] ?? 1);
      gl.uniform1f(u(`rK[${i}]`), r?.k ?? 0);
    }
    gl.uniform4f(u('aC'), L.alt?.c[0] ?? 0, L.alt?.c[1] ?? 0, L.alt?.r[0] ?? 1, L.alt?.r[1] ?? 1);
    gl.uniform1f(u('aK'), L.alt?.k ?? 0);
    gl.uniform1f(u('uLight'), L.light ?? 1);
    gl.uniform1f(u('uSat'), L.sat ?? 1);
    gl.uniform1f(u('uFade'), L.fade ?? 96);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }
};

export const Puppet: React.FC<{layers: Layer[]; cam: Cam; top: number}> = ({layers, cam, top}) => {
  const frame = useCurrentFrame();
  const ref = useRef<HTMLCanvasElement>(null);
  const g = useRef<Gl | null>(null);
  const [images, setImages] = useState<Map<string, HTMLImageElement> | null>(null);
  const [handle] = useState(() => delayRender('puppet-images'));
  const names = Array.from(new Set(layers.flatMap((l) => [l.src, l.alt?.src ?? l.src]))).join('|');
  useLayoutEffect(() => {
    const list = names.split('|');
    Promise.all(list.map(load))
      .then((ims) => setImages(new Map(list.map((n, i) => [n, ims[i]]))))
      .catch((e) => cancelRender(e));
  }, [names]);
  useLayoutEffect(() => {
    if (!images || !ref.current) return;
    g.current = g.current ?? setup(ref.current);
    draw(g.current, layers, cam, images);
    continueRender(handle);
  }, [images, frame, layers, cam, handle]);
  return <canvas ref={ref} width={1080} height={1080} style={{position: 'absolute', left: 0, top}} />;
};

/** image point -> screen point for overlays (steam, sweat...) */
export const toScreen = (cam: Cam, top: number, p: V2): V2 => [
  cam.o[0] + (p[0] - cam.o[0]) * cam.s + (cam.t?.[0] ?? 0),
  top + cam.o[1] + (p[1] - cam.o[1]) * cam.s + (cam.t?.[1] ?? 0),
];
