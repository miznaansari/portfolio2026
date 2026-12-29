"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, prefersStill } from "../motion/gsap";
import { CORE_REST, core } from "../motion/core";

const VERTEX = `
attribute vec3 position;
uniform float uTime, uAmp, uFreq, uTwist, uSquash, uSpike, uBand, uBandAxis, uCube, uSplit, uAspect, uScale;
uniform vec2 uOffset, uTurn;
varying vec3 vNormal, vView;

vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-.5;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  vec4 j=p-49.*floor(p*(1./49.));
  vec4 x_=floor(j*(1./7.));
  vec4 y_=floor(j-7.*x_);
  vec4 x=x_*(2./7.)+(.5/7.-1.);
  vec4 y=y_*(2./7.)+(.5/7.-1.);
  vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;
  vec4 s1=floor(b1)*2.+1.;
  vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=1.79284291400159-.85373472095314*vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);
  m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}

vec3 shape(vec3 p){
  float t=uTime*.16;
  float warp=snoise(p*uFreq*.55+vec3(0.,t,0.));
  float n=snoise(p*uFreq+vec3(warp*.9,-t,warp*.5));
  float ridge=pow(1.-abs(snoise(p*uFreq*1.15+vec3(t*2.,0.,7.))),2.6);
  vec3 p2=p*p;
  vec3 box=p/pow(dot(p2*p2,p2),1./6.);
  vec3 q=mix(p,box*.82,uCube);
  float ring=sin(mix(p.y,p.x,uBandAxis)*27.);
  q*=1.+uAmp*n+uSpike*ridge+uBand*smoothstep(-.35,.35,ring);
  q.yz*=mix(1.,.16+.84*smoothstep(.02,.62,abs(p.x)),uSplit);
  q.x*=1.+uSplit*.55;
  q.y*=uSquash;
  q.z*=mix(1.,.5,clamp(abs(uTwist)*.45,0.,1.));
  q.xz=rot(uTwist*q.y*1.3+t*.8)*q.xz;
  return q;
}

void main(){
  vec3 p=normalize(position);
  vec3 up=abs(p.y)<.95?vec3(0.,1.,0.):vec3(1.,0.,0.);
  vec3 a=normalize(cross(up,p));
  vec3 b=cross(p,a);
  float e=.012;
  vec3 q=shape(p);
  vec3 n=normalize(cross(shape(normalize(p+a*e))-q,shape(normalize(p+b*e))-q));
  q.yz=rot(uTurn.y)*q.yz; n.yz=rot(uTurn.y)*n.yz;
  q.xz=rot(uTurn.x)*q.xz; n.xz=rot(uTurn.x)*n.xz;
  vec3 world=q*uScale;
  world.z-=5.2;
  vNormal=n;
  vView=-world;
  float f=2.6;
  gl_Position=vec4(world.x*f/uAspect,world.y*f,world.z*-1.004-.2,-world.z);
  gl_Position.xy+=uOffset*gl_Position.w;
}`;

const FRAGMENT = `
precision highp float;
uniform float uHue,uOpacity;
varying vec3 vNormal,vView;

float strip(float x,float c,float w){return exp(-pow((x-c)/w,2.));}

vec3 studio(vec3 r){
  float top=smoothstep(.35,.98,r.y);
  float side=strip(r.x,.72,.1)*smoothstep(-.5,.5,r.y);
  float edge=strip(r.x,-.86,.07)*smoothstep(-.8,.2,r.y);
  float low=smoothstep(-.55,-1.,r.y)*.35;
  vec3 c=vec3(.92,.9,1.)*top*.85;
  c+=vec3(.78,.62,1.)*side*1.1;
  c+=vec3(.62,.36,1.)*edge*1.3;
  c+=vec3(.42,.12,.85)*low;
  return c;
}

void main(){
  vec3 n=normalize(vNormal);
  vec3 v=normalize(vView);
  if(dot(n,v)<0.) n=-n;
  float facing=clamp(dot(n,v),0.,1.);
  float fres=pow(1.-facing,3.);
  vec3 r=reflect(-v,n);
  float phase=facing*1.35+n.y*.35+uHue;
  vec3 film=.5+.5*cos(6.2831*(vec3(.02,.36,-.06)+phase*vec3(.7,.75,.6)));
  film=mix(film,vec3(.66,.33,.97),.62);
  vec3 col=vec3(.012,.011,.016);
  col+=studio(r)*(.16+.95*fres);
  col+=film*fres*.75;
  col+=film*pow(max(dot(n,normalize(vec3(-.3,.9,.4))),0.),14.)*.22;
  col=col/(1.+col*.35);
  col=pow(col,vec3(.86));
  gl_FragColor=vec4(col*uOpacity,uOpacity);
}`;

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  return shader;
}

function sphere(rows, columns) {
  const points = [];
  const faces = [];
  for (let y = 0; y <= rows; y++) {
    const a = (y / rows) * Math.PI;
    for (let x = 0; x <= columns; x++) {
      const b = (x / columns) * Math.PI * 2;
      points.push(Math.sin(a) * Math.cos(b), Math.cos(a), Math.sin(a) * Math.sin(b));
      if (y < rows && x < columns) {
        const i = y * (columns + 1) + x;
        faces.push(i, i + columns + 1, i + 1, i + 1, i + columns + 1, i + columns + 2);
      }
    }
  }
  return { points: new Float32Array(points), faces: new Uint16Array(faces) };
}

const measure = (canvas, screen) => {
  core.stage = { width: canvas.clientWidth, height: screen.offsetHeight };
};

// Asking for the result right after compiling stops the whole page until the graphics chip
// is done, which a phone feels as a stuck first scroll. So let it finish, then draw.
function start(canvas, screen, onError) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) throw new Error("WebGL is not available");

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);

  const parallel = gl.getExtension("KHR_parallel_shader_compile");
  let patience = parallel ? 0 : 6;
  let stop = null;
  let timer = 0;
  const check = () => {
    if (gl.isContextLost()) return;
    const pending = parallel ? gl.getProgramParameter(program, parallel.COMPLETION_STATUS_KHR) === false : patience-- > 0;
    if (pending) {
      timer = setTimeout(check, 50);
      return;
    }
    try {
      stop = run(gl, program, canvas, screen);
    } catch (error) {
      onError(error);
    }
  };
  timer = setTimeout(check, 0);
  return () => {
    clearTimeout(timer);
    stop?.();
  };
}

function run(gl, program, canvas, screen) {
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) || "The shaders failed to compile");
  }
  gl.useProgram(program);

  const small = window.innerWidth < 900;
  const mesh = small ? sphere(110, 130) : sphere(190, 220);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, mesh.points, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.faces, gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "position");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0);
  gl.enable(gl.DEPTH_TEST);

  const u = Object.fromEntries(
    ["Time", "Amp", "Freq", "Twist", "Squash", "Spike", "Band", "BandAxis", "Cube", "Split", "Aspect", "Scale", "Offset", "Turn", "Hue", "Opacity"].map(
      (name) => [name, gl.getUniformLocation(program, `u${name}`)]
    )
  );

  const still = prefersStill();
  // It fades in once it is ready.
  const now = { ...core.target, opacity: still ? core.target.opacity : 0 };
  const turn = { x: 0, y: 0, tx: 0, ty: 0 };
  let aspect = 1;
  let blank = false;
  // On phones the canvas also covers the space behind the address bar, but the object is
  // placed on the part that is always visible. `part` is that part's share of the height.
  let part = 1;
  let detail = 1.5;
  let slow = 0;

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, detail);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    measure(canvas, screen);
    part = screen.offsetHeight / Math.max(1, canvas.clientHeight);
    // Setting the size wipes the canvas, and phones report a resize whenever the bar moves.
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    aspect = width / Math.max(1, height);
    gl.viewport(0, 0, width, height);
  };
  const point = (e) => {
    turn.tx = (e.clientX / window.innerWidth - 0.5) * 1.5;
    turn.ty = (e.clientY / window.innerHeight - 0.5) * 0.9;
  };

  const draw = (time, delta) => {
    if (core.covered) return;
    // A phone that can't keep up gets a coarser object instead of an uneven scroll.
    if (small && detail > 1 && delta < 90) {
      slow = Math.max(0, slow + (delta > 24 ? 1 : -1));
      if (slow > 45) {
        detail = 1;
        resize();
      }
    }
    const ease = 1 - Math.exp((-Math.min(delta, 60) / 1000) * 4.2);
    for (const key of Object.keys(CORE_REST)) now[key] += (core.target[key] - now[key]) * ease;
    turn.x += (turn.tx - turn.x) * ease;
    turn.y += (turn.ty - turn.y) * ease;

    if (now.opacity < 0.01) {
      if (!blank) gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      blank = true;
      return;
    }
    blank = false;

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniform1f(u.Time, still ? 12 : time + 12);
    gl.uniform1f(u.Amp, now.amp + core.settle(delta));
    gl.uniform1f(u.Freq, now.freq);
    gl.uniform1f(u.Twist, now.twist);
    gl.uniform1f(u.Squash, now.squash);
    gl.uniform1f(u.Spike, now.spike);
    gl.uniform1f(u.Band, now.band);
    gl.uniform1f(u.BandAxis, now.bandAxis);
    gl.uniform1f(u.Cube, now.cube);
    gl.uniform1f(u.Split, now.split);
    gl.uniform1f(u.Hue, now.hue);
    gl.uniform1f(u.Opacity, now.opacity);
    gl.uniform1f(u.Aspect, aspect);
    // On a portrait screen the width is the limit, so shrink to fit it.
    gl.uniform1f(u.Scale, now.scale * Math.min(1, 0.45 + (aspect / part) * 0.5) * part);
    gl.uniform2f(u.Offset, now.x, 1 - (1 - now.y) * part);
    gl.uniform2f(u.Turn, turn.x, turn.y);
    gl.drawElements(gl.TRIANGLES, mesh.faces.length, gl.UNSIGNED_SHORT, 0);
  };

  resize();
  window.addEventListener("resize", resize);
  if (!still) window.addEventListener("pointermove", point, { passive: true });
  gsap.ticker.add(draw);

  return () => {
    gsap.ticker.remove(draw);
    window.removeEventListener("resize", resize);
    window.removeEventListener("pointermove", point);
  };
}

export default function CoreObject() {
  const canvas = useRef(null);
  const screen = useRef(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = canvas.current;
    let stop = null;
    let timer = 0;
    const fail = (error) => {
      console.warn("[CoreObject] showing the plain CSS version instead:", error.message);
      setFailed(true);
    };
    const begin = () => {
      try {
        stop = start(el, screen.current, fail);
      } catch (error) {
        fail(error);
      }
    };
    // Browsers drop WebGL contexts under memory pressure, mostly on phones.
    const lost = (e) => {
      e.preventDefault();
      stop?.();
      stop = null;
    };
    measure(el, screen.current);
    // After the page has become usable, not as part of that work.
    timer = setTimeout(begin, 0);
    el.addEventListener("webglcontextlost", lost);
    el.addEventListener("webglcontextrestored", begin);
    return () => {
      stop?.();
      clearTimeout(timer);
      el.removeEventListener("webglcontextlost", lost);
      el.removeEventListener("webglcontextrestored", begin);
    };
  }, []);

  return (
    <div aria-hidden="true" className="core-layer pointer-events-none fixed inset-x-0 top-0 z-0 h-lvh">
      <span ref={screen} className="absolute h-svh" />
      {failed ? (
        <div className="core-plain absolute left-1/2 top-1/2 h-[70vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_38%_22%,#efe6ff_0%,#7a3bd0_9%,#1a1024_34%,#0a0a0a_70%)]" />
      ) : (
        <canvas ref={canvas} className="h-full w-full" />
      )}
    </div>
  );
}
