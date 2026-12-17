// Original animated figure drawings. A pose is a set of absolute limb angles (degrees: 0 = right,
// 90 = down, -90 = up); the figure is built by forward kinematics and eased between pose A and B.
import { useEffect, useId, useState, type ReactNode } from 'react';

type P = [number, number];
interface Pose {
  hip: P;
  torso: number;
  ua: number; fa: number; // near arm: upper arm, forearm
  th: number; sh: number; // near leg: thigh, shin
  ua2?: number; fa2?: number; th2?: number; sh2?: number; // far limbs (side view), default = near
}
interface J { hip: P; neck: P; head: P; sh: P; el: P; ha: P; kn: P; ft: P; el2: P; ha2: P; kn2: P; ft2: P }
interface Drawing { view?: 'side' | 'front'; a: Pose; b: Pose; back?: ReactNode; props?: (j: J) => ReactNode; legLen?: number; loop?: 'tempo' | 'walk'; muscles?: M[] }

const L = { torso: 48, ua: 26, fa: 24, th: 36, sh: 36 };
const rad = (d: number) => (d * Math.PI) / 180;
const add = (p: P, len: number, ang: number): P => [p[0] + len * Math.cos(rad(ang)), p[1] + len * Math.sin(rad(ang))];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function joints(d: Drawing, p: Pose): J {
  const legK = d.legLen ?? 1;
  const neck = add(p.hip, L.torso, p.torso);
  const head = add(p.hip, L.torso + 13, p.torso);
  const sh = add(p.hip, L.torso - 4, p.torso);
  if (d.view === 'front') {
    // shoulders and hips spread sideways; left limbs mirror the right ones
    const rs: P = [sh[0] + 14, sh[1]], ls: P = [sh[0] - 14, sh[1]];
    const rh: P = [p.hip[0] + 8, p.hip[1]], lh: P = [p.hip[0] - 8, p.hip[1]];
    const m = (a: number) => 180 - a;
    const el = add(rs, L.ua, p.ua), el2 = add(ls, L.ua, m(p.ua));
    const kn = add(rh, L.th * legK, p.th), kn2 = add(lh, L.th * legK, m(p.th));
    return { hip: p.hip, neck, head, sh: rs, el, ha: add(el, L.fa, p.fa), kn, ft: add(kn, L.sh, p.sh), el2, ha2: add(el2, L.fa, m(p.fa)), kn2, ft2: add(kn2, L.sh, m(p.sh)) };
  }
  const el = add(sh, L.ua, p.ua), el2 = add(sh, L.ua, p.ua2 ?? p.ua);
  const kn = add(p.hip, L.th * legK, p.th), kn2 = add(p.hip, L.th * legK, p.th2 ?? p.th);
  return {
    hip: p.hip, neck, head, sh,
    el, ha: add(el, L.fa, p.fa), kn, ft: add(kn, L.sh, p.sh),
    el2, ha2: add(el2, L.fa, p.fa2 ?? p.fa), kn2, ft2: add(kn2, L.sh, p.sh2 ?? p.sh),
  };
}

function mix(a: Pose, b: Pose, t: number): Pose {
  type N = 'torso' | 'ua' | 'fa' | 'th' | 'sh';
  const k = (x: N) => lerp(a[x], b[x], t);
  const far = (x: 'ua2' | 'fa2' | 'th2' | 'sh2', near: N) => lerp(a[x] ?? a[near], b[x] ?? b[near], t);
  return {
    hip: [lerp(a.hip[0], b.hip[0], t), lerp(a.hip[1], b.hip[1], t)],
    torso: k('torso'), ua: k('ua'), fa: k('fa'), th: k('th'), sh: k('sh'),
    ua2: far('ua2', 'ua'), fa2: far('fa2', 'fa'), th2: far('th2', 'th'), sh2: far('sh2', 'sh'),
  };
}

const ease = (x: number) => (1 - Math.cos(Math.PI * x)) / 2;
/** Lift 1 s, hold 0.4 s, lower 2 s, hold 0.6 s (the tempo the how-to text asks for). */
function phase(ms: number, loop: Drawing['loop']) {
  if (loop === 'walk') return (Math.sin((ms / 1100) * Math.PI) + 1) / 2;
  const s = (ms % 4000) / 1000;
  if (s < 0.6) return 0;
  if (s < 1.6) return ease(s - 0.6);
  if (s < 2) return 1;
  return 1 - ease((s - 2) / 2);
}

// ---- body rendering: solid shaded shapes, worked muscles in red ----
type M = 'chest' | 'delts' | 'rearDelt' | 'triceps' | 'biceps' | 'lats' | 'upperBack' | 'lowerBack' | 'abs' | 'glutes' | 'quads' | 'hamstrings' | 'calves';
type Shape = { k: 'poly'; pts: P[] } | { k: 'circle'; c: P; r: number } | { k: 'path'; d: string };

const OUT = '#5d6875', FAR_FILL = '#b3bcc6', RED = '#d63f2c';
const GEAR = '#8d969f', PAD = '#30353b', HANDLE = '#30353b', CABLE = '#50565e';

const dirOf = (a: P, b: P): P => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
const frontOf = (d: P): P => [-d[1], d[0]]; // facing right: the front of an upright torso is +x
/** Point at distance u along direction d from o, and v to its front. */
const at = (o: P, d: P, u: number, v: number): P => { const n = frontOf(d); return [o[0] + d[0] * u + n[0] * v, o[1] + d[1] * u + n[1] * v]; };
const deg = (d: P) => (Math.atan2(d[1], d[0]) * 180) / Math.PI;

function cap(a: P, b: P, w1: number, w2: number): Shape[] {
  const n = frontOf(dirOf(a, b)), r1 = w1 / 2, r2 = w2 / 2;
  return [
    { k: 'poly', pts: [[a[0] + n[0] * r1, a[1] + n[1] * r1], [b[0] + n[0] * r2, b[1] + n[1] * r2], [b[0] - n[0] * r2, b[1] - n[1] * r2], [a[0] - n[0] * r1, a[1] - n[1] * r1]] },
    { k: 'circle', c: a, r: r1 }, { k: 'circle', c: b, r: r2 },
  ];
}

/** Closed smooth curve through the points (Catmull-Rom as cubic Béziers). */
function smooth(pts: P[]): string {
  const n = pts.length;
  let s = `M${pts[0]}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    s += ` C${p1[0] + (p2[0] - p0[0]) / 6},${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6},${p2[1] - (p3[1] - p1[1]) / 6} ${p2}`;
  }
  return s + 'Z';
}

const ell = (c: P, rx: number, ry: number, ang: number, key: string) =>
  <ellipse key={key} cx={c[0]} cy={c[1]} rx={rx} ry={ry} transform={`rotate(${ang} ${c[0]} ${c[1]})`} fill={RED} opacity={0.88} />;
/** Muscle along a limb: t = position along it, side = +1 front / -1 back (of the limb's own normal). */
const limbMuscle = (a: P, b: P, t: number, side: number, off: number, rx: number, ry: number, key: string) => {
  const d = dirOf(a, b), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return ell(at(a, d, len * t, side * off), rx, ry, deg(d), key);
};

/** One layer: outline pass then fill pass, so overlapping parts merge into one silhouette. */
function Layer({ shapes, fill, children }: { shapes: Shape[]; fill: string; children?: ReactNode }) {
  const draw = (pass: 'out' | 'fill') => shapes.map((s, i) => {
    const p = pass === 'out' ? { fill: OUT, stroke: OUT, strokeWidth: 3, strokeLinejoin: 'round' as const } : { fill };
    if (s.k === 'poly') return <polygon key={pass + i} points={s.pts.join(' ')} {...p} />;
    if (s.k === 'circle') return <circle key={pass + i} cx={s.c[0]} cy={s.c[1]} r={s.r} {...p} />;
    return <path key={pass + i} d={s.d} {...p} />;
  });
  return <g>{draw('out')}{draw('fill')}{children}</g>;
}

const arm = (s: P, el: P, ha: P): Shape[] => [...cap(s, el, 11, 9), ...cap(el, ha, 9, 7), { k: 'circle', c: ha, r: 4.8 }];

function Figure({ d, j, skin }: { d: Drawing; j: J; skin: string }) {
  const m = new Set(d.muscles ?? []);
  const has = (x: M) => m.has(x);

  if (d.view === 'front') {
    const cx = j.sh[0] - 14, sy = j.sh[1], H = j.hip;
    const ls: P = [cx - 14, sy], rh: P = [H[0] + 8, H[1]], lh: P = [H[0] - 8, H[1]];
    const leg = (h: P, kn: P, ft: P, s: number): Shape[] => [...cap(h, kn, 16, 11), ...cap(kn, ft, 11, 8), ...cap(ft, [ft[0] + s * 5, ft[1] + 2], 7, 6)];
    const torso: Shape = { k: 'path', d: smooth([[cx - 17, sy - 1], [cx - 15, sy + 16], [cx - 12, H[1] - 14], [cx - 13, H[1] + 3], [cx, H[1] + 7], [cx + 13, H[1] + 3], [cx + 12, H[1] - 14], [cx + 15, sy + 16], [cx + 17, sy - 1], [cx + 6, sy - 5], [cx - 6, sy - 5]]) };
    return (
      <g>
        <Layer fill={skin} shapes={[...leg(rh, j.kn, j.ft, 1), ...leg(lh, j.kn2, j.ft2, -1)]}>
          {has('quads') && <>{limbMuscle(rh, j.kn, 0.5, 0, 0, 11, 5, 'q1')}{limbMuscle(lh, j.kn2, 0.5, 0, 0, 11, 5, 'q2')}</>}
        </Layer>
        <Layer fill={skin} shapes={[torso, ...cap([cx, sy - 3], [cx, j.head[1] + 4], 10, 9), { k: 'circle', c: j.head, r: 10.5 }]}>
          {has('chest') && <>{ell([cx - 7.5, sy + 8], 7, 5.5, 0, 'c1')}{ell([cx + 7.5, sy + 8], 7, 5.5, 0, 'c2')}</>}
          {has('abs') && ell([cx, H[1] - 12], 6, 11, 0, 'ab')}
        </Layer>
        <Layer fill={skin} shapes={[...arm(j.sh, j.el, j.ha), ...arm(ls, j.el2, j.ha2)]}>
          {has('delts') && <>{ell(j.sh, 6.5, 6.5, 0, 'd1')}{ell(ls, 6.5, 6.5, 0, 'd2')}</>}
        </Layer>
      </g>
    );
  }

  const dT = dirOf(j.hip, j.neck);
  const T = (u: number, v: number) => at(j.hip, dT, u, v);
  const torso: Shape = {
    k: 'path',
    d: smooth([T(-4, -9), T(2, -12), T(12, -10), T(26, -10), T(38, -11), T(45, -9), T(49, -4), T(49, 4), T(44, 10), T(35, 12.5), T(26, 11), T(17, 12.5), T(7, 12), T(-3, 9), T(-7, 1)]),
  };
  const footOf = (kn: P, ft: P): Shape[] => { const n = frontOf(dirOf(kn, ft)); return cap(ft, [ft[0] - n[0] * 9, ft[1] - n[1] * 9], 7, 5); };
  const leg = (kn: P, ft: P): Shape[] => [...cap(j.hip, kn, 17, 12), ...cap(kn, ft, 12, 8), ...footOf(kn, ft)];
  const head = T(61, 0);
  return (
    <g>
      <Layer fill={FAR_FILL} shapes={[...arm(j.sh, j.el2, j.ha2), ...leg(j.kn2, j.ft2)]} />
      <Layer fill={skin} shapes={[...leg(j.kn, j.ft), torso, ...cap(T(46, 1), T(55, 2), 10, 9), { k: 'circle', c: head, r: 10.5 }, { k: 'circle', c: T(61, 10), r: 2.6 }]}>
        {has('quads') && limbMuscle(j.hip, j.kn, 0.52, -1, 3, 12, 4.5, 'q')}
        {has('hamstrings') && limbMuscle(j.hip, j.kn, 0.52, 1, 3, 12, 4.5, 'h')}
        {has('calves') && limbMuscle(j.kn, j.ft, 0.3, 1, 2, 8, 3, 'ca')}
        {has('glutes') && ell(T(-1, -7), 7, 6, deg(dT), 'g')}
        {has('lowerBack') && ell(T(11, -7), 8, 3, deg(dT), 'lb')}
        {has('abs') && ell(T(19, 8.5), 9, 3.5, deg(dT), 'ab')}
        {has('lats') && ell(T(29, -5.5), 11, 4.5, deg(dT), 'la')}
        {has('upperBack') && ell(T(41, -6.5), 6, 4, deg(dT), 'ub')}
        {has('chest') && ell(T(36, 7.5), 7, 5, deg(dT), 'ch')}
      </Layer>
      <Layer fill={skin} shapes={arm(j.sh, j.el, j.ha)}>
        {has('biceps') && limbMuscle(j.sh, j.el, 0.5, -1, 2.3, 8, 3.2, 'bi')}
        {has('triceps') && limbMuscle(j.sh, j.el, 0.5, 1, 2.3, 8, 3.2, 'tr')}
        {has('delts') && ell(j.sh, 6.5, 6.5, 0, 'de')}
        {has('rearDelt') && ell(at(j.sh, dT, 0, -3), 5.5, 5.5, 0, 'rd')}
      </Layer>
    </g>
  );
}

// ---- equipment helpers ----
const line = (a: P, b: P, w: number, c: string) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeLinecap="round" />;
const rect = (x: number, y: number, w: number, h: number, r = 3, c = GEAR) => <rect x={x} y={y} width={w} height={h} rx={r} fill={c} />;
const floor = <line x1={0} y1={190} x2={200} y2={190} stroke="#c3cad2" strokeWidth={2} />;
const dumbbell = (p: P) => <g>{rect(p[0] - 9, p[1] - 2, 18, 4, 2, GEAR)}{rect(p[0] - 12, p[1] - 6, 6, 12, 1.5, HANDLE)}{rect(p[0] + 6, p[1] - 6, 6, 12, 1.5, HANDLE)}</g>;
const grip = (p: P, r = 5) => <circle cx={p[0]} cy={p[1]} r={r} fill={HANDLE} />;
const cable = (from: P, to: P) => <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={CABLE} strokeWidth={1.6} />;
const stack = (x: number) => <g>{rect(x, 10, 22, 180, 3)}{[0, 1, 2, 3, 4, 5].map((i) => <g key={i}>{rect(x + 3, 128 + i * 10, 16, 8, 1.5, PAD)}</g>)}</g>;
const pulley = (p: P) => <circle cx={p[0]} cy={p[1]} r={5} fill="#eef1f4" stroke={GEAR} strokeWidth={3} />;
const seat = (x: number, y: number, w = 44) => <g>{rect(x - 3, y + 8, 6, 190 - y - 8)}{rect(x - w / 2, y, w, 9, 4, PAD)}</g>;

// seated, facing right, hip on a seat at (78,122)
const SEAT: P = [78, 122];
const sitLegs = { th: 0, sh: 92 };

export const DRAWINGS: Record<string, Drawing> = {
  warmup: {
    muscles: ['quads', 'glutes', 'calves'],
    loop: 'walk',
    a: { hip: [96, 100], torso: -88, ua: 60, fa: 0, th: 60, sh: 105, th2: 115, sh2: 80 },
    b: { hip: [96, 100], torso: -88, ua: 70, fa: -10, th: 115, sh: 80, th2: 60, sh2: 105 },
    back: <g>{floor}{rect(55, 172, 100, 10, 5)}{line([140, 175], [150, 60], 6, GEAR)}</g>,
    props: (j) => <>{rect(j.ft[0] - 12, j.ft[1], 24, 5, 2, HANDLE)}{rect(j.ft2[0] - 12, j.ft2[1], 24, 5, 2, GEAR)}</>,
  },
  cardio: {
    muscles: ['quads', 'glutes', 'calves'],
    loop: 'walk',
    a: { hip: [96, 108], torso: -85, ua: 70, fa: 20, ua2: 110, fa2: 60, th: 65, sh: 100, th2: 115, sh2: 95 },
    b: { hip: [96, 108], torso: -85, ua: 110, fa: 60, ua2: 70, fa2: 20, th: 115, sh: 95, th2: 65, sh2: 100 },
    back: <g>{rect(20, 182, 160, 8, 4)}{line([170, 182], [160, 70], 6, GEAR)}{rect(140, 62, 34, 12, 4)}</g>,
  },

  // ---- Push ----
  chest_press: {
    muscles: ['chest', 'delts', 'triceps'],
    a: { hip: SEAT, torso: -98, ua: 160, fa: -10, ...sitLegs },
    b: { hip: SEAT, torso: -98, ua: -2, fa: -2, ...sitLegs },
    back: <g>{floor}{seat(80, 126)}{line([72, 120], [64, 40], 8, GEAR)}{stack(165)}</g>,
    props: (j) => grip(j.ha, 6),
  },
  shoulder_press: {
    muscles: ['delts', 'triceps'],
    a: { hip: SEAT, torso: -92, ua: 112, fa: -90, ...sitLegs },
    b: { hip: SEAT, torso: -92, ua: -96, fa: -92, ...sitLegs },
    back: <g>{floor}{seat(80, 126)}{line([70, 122], [68, 30], 8, GEAR)}</g>,
    props: (j) => grip(j.ha, 6),
  },
  pec_deck: {
    muscles: ['chest', 'delts'],
    view: 'front', legLen: 0.45,
    a: { hip: [100, 128], torso: -90, ua: 0, fa: -90, th: 70, sh: 90 },
    b: { hip: [100, 128], torso: -90, ua: 135, fa: -90, th: 70, sh: 90 },
    back: <g>{floor}{rect(70, 130, 60, 10)}{rect(84, 40, 32, 92, 4)}</g>,
    props: (j) => <>{line(j.el, [j.ha[0], j.ha[1] - 4], 5, GEAR)}{line(j.el2, [j.ha2[0], j.ha2[1] - 4], 5, GEAR)}</>,
  },
  db_lateral_raise: {
    muscles: ['delts'],
    view: 'front', legLen: 0.45,
    a: { hip: [100, 128], torso: -90, ua: 98, fa: 95, th: 70, sh: 90 },
    b: { hip: [100, 128], torso: -90, ua: 4, fa: 0, th: 70, sh: 90 },
    back: <g>{floor}{rect(66, 130, 68, 10)}{rect(96, 140, 8, 50)}</g>,
    props: (j) => <>{dumbbell(j.ha)}{dumbbell(j.ha2)}</>,
  },
  triceps_pushdown: {
    muscles: ['triceps'],
    a: { hip: [96, 112], torso: -82, ua: 95, fa: -40, th: 92, sh: 90, th2: 85, sh2: 92 },
    b: { hip: [96, 112], torso: -82, ua: 95, fa: 85, th: 92, sh: 90, th2: 85, sh2: 92 },
    back: <g>{floor}{stack(165)}{pulley([160, 18])}</g>,
    props: (j) => <>{cable([160, 18], j.ha)}{grip(j.ha)}</>,
  },

  // ---- Pull ----
  lat_pulldown: {
    muscles: ['lats', 'biceps', 'rearDelt'],
    a: { hip: SEAT, torso: -100, ua: -78, fa: -80, ...sitLegs },
    b: { hip: SEAT, torso: -100, ua: 122, fa: -45, ...sitLegs },
    back: <g>{floor}{seat(80, 126)}{rect(88, 108, 26, 8, 4)}{rect(40, 4, 120, 8)}{pulley([86, 12])}</g>,
    props: (j) => <>{cable([86, 12], j.ha)}{rect(j.ha[0] - 22, j.ha[1] - 3, 44, 6, 3, HANDLE)}</>,
  },
  seated_row: {
    muscles: ['lats', 'upperBack', 'biceps', 'rearDelt'],
    a: { hip: [62, 146], torso: -84, ua: 2, fa: 0, th: -8, sh: 8 },
    b: { hip: [62, 146], torso: -96, ua: 150, fa: -5, th: -8, sh: 8 },
    back: <g>{floor}{rect(30, 150, 70, 8)}{rect(132, 130, 8, 60)}{stack(170)}{pulley([165, 105])}</g>,
    props: (j) => <>{cable([165, 105], j.ha)}{grip(j.ha)}</>,
  },
  face_pull: {
    muscles: ['rearDelt', 'upperBack'],
    a: { hip: [90, 112], torso: -90, ua: -12, fa: -10, th: 92, sh: 90, th2: 85, sh2: 92 },
    b: { hip: [90, 112], torso: -90, ua: 185, fa: -55, th: 92, sh: 90, th2: 85, sh2: 92 },
    back: <g>{floor}{stack(170)}{pulley([165, 52])}</g>,
    props: (j) => <>{cable([165, 52], j.ha)}{grip(j.ha)}</>,
  },
  cable_curl: {
    muscles: ['biceps'],
    a: { hip: [90, 112], torso: -90, ua: 95, fa: 88, th: 92, sh: 90, th2: 85, sh2: 92 },
    b: { hip: [90, 112], torso: -90, ua: 95, fa: -75, th: 92, sh: 90, th2: 85, sh2: 92 },
    back: <g>{floor}{stack(170)}{pulley([165, 180])}</g>,
    props: (j) => <>{cable([165, 180], j.ha)}{grip(j.ha)}</>,
  },
  back_extension: {
    muscles: ['lowerBack', 'glutes'],
    a: { hip: SEAT, torso: -55, ua: 60, fa: -145, ...sitLegs },
    b: { hip: SEAT, torso: -98, ua: 10, fa: -175, ...sitLegs },
    back: <g>{floor}{seat(80, 126)}</g>,
    props: (j) => { const p = at(j.hip, dirOf(j.hip, j.neck), 34, -16); return <circle cx={p[0]} cy={p[1]} r={8} fill={PAD} />; },
  },

  // ---- Legs ----
  leg_press: {
    muscles: ['quads', 'glutes'],
    a: { hip: [84, 150], torso: -150, ua: 95, fa: 20, th: -62, sh: 18 },
    b: { hip: [84, 150], torso: -150, ua: 95, fa: 20, th: -34, sh: -30 },
    back: <g>{floor}{line([66, 162], [110, 158], 10, GEAR)}{line([70, 160], [28, 136], 10, GEAR)}{line([112, 158], [196, 56], 4, GEAR)}</g>,
    props: (j) => line([j.ft[0] - 12, j.ft[1] - 14], [j.ft[0] + 12, j.ft[1] + 14], 8, HANDLE),
  },
  seated_leg_curl: {
    muscles: ['hamstrings'],
    a: { hip: SEAT, torso: -98, ua: 95, fa: 20, th: 0, sh: 8 },
    b: { hip: SEAT, torso: -98, ua: 95, fa: 20, th: 0, sh: 108 },
    back: <g>{floor}{seat(80, 126)}{line([70, 122], [62, 50], 8, GEAR)}{rect(86, 108, 30, 8, 4)}</g>,
    props: (j) => <circle cx={j.ft[0] - 4} cy={j.ft[1] - 7} r={7} fill={HANDLE} />,
  },
  leg_extension: {
    muscles: ['quads'],
    a: { hip: SEAT, torso: -98, ua: 95, fa: 20, th: 0, sh: 95 },
    b: { hip: SEAT, torso: -98, ua: 95, fa: 20, th: 0, sh: -2 },
    back: <g>{floor}{seat(80, 126)}{line([70, 122], [62, 50], 8, GEAR)}</g>,
    props: (j) => <circle cx={j.ft[0] - 4} cy={j.ft[1] - 8} r={7} fill={HANDLE} />,
  },
  box_squat: {
    muscles: ['quads', 'glutes'],
    a: { hip: [100, 118], torso: -90, ua: 0, fa: 0, th: 90, sh: 90 },
    b: { hip: [74, 150], torso: -58, ua: -5, fa: -5, th: 0, sh: 104 },
    back: <g>{floor}{rect(28, 154, 54, 8)}{rect(34, 162, 6, 28)}{rect(70, 162, 6, 28)}</g>,
  },
  dead_bug: {
    muscles: ['abs'],
    a: { hip: [110, 175], torso: 180, ua: -90, fa: -90, th: -90, sh: 0, ua2: -90, fa2: -90, th2: -90, sh2: 0 },
    b: { hip: [110, 175], torso: 180, ua: -172, fa: -176, th: -90, sh: 0, ua2: -90, fa2: -90, th2: -8, sh2: -4 },
    back: <g>{rect(20, 183, 165, 7, 3)}</g>,
  },
};

export function Animated({ id, size, fixed }: { id: string; size?: number; fixed?: number }) {
  const d = DRAWINGS[id];
  const [t, setT] = useState(fixed ?? 0);
  useEffect(() => {
    if (fixed !== undefined) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => { setT(phase(now - start, d.loop)); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [d, fixed]);
  const j = joints(d, mix(d.a, d.b, t));
  const gid = 'g' + useId().replace(/[^a-zA-Z0-9_-]/g, '');
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className="drawing" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbfcfd" />
          <stop offset="1" stopColor="#c9d0d8" />
        </linearGradient>
      </defs>
      <rect width="200" height="200" fill="#eef1f4" />
      <ellipse cx={j.hip[0]} cy={190} rx={38} ry={3.5} fill="#d5dbe1" />
      {d.back}
      <Figure d={d} j={j} skin={`url(#${gid})`} />
      {d.props?.(j)}
    </svg>
  );
}
