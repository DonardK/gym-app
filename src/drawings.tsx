// Original animated figure drawings. A pose is a set of absolute limb angles (degrees: 0 = right,
// 90 = down, -90 = up); the figure is built by forward kinematics and eased between pose A and B.
import { useEffect, useState, type ReactNode } from 'react';

type P = [number, number];
interface Pose {
  hip: P;
  torso: number;
  ua: number; fa: number; // near arm: upper arm, forearm
  th: number; sh: number; // near leg: thigh, shin
  ua2?: number; fa2?: number; th2?: number; sh2?: number; // far limbs (side view), default = near
}
interface J { hip: P; neck: P; head: P; sh: P; el: P; ha: P; kn: P; ft: P; el2: P; ha2: P; kn2: P; ft2: P }
interface Drawing { view?: 'side' | 'front'; a: Pose; b: Pose; back?: ReactNode; props?: (j: J) => ReactNode; legLen?: number; loop?: 'tempo' | 'walk' }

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

const line = (a: P, b: P, w: number, c: string) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={c} strokeWidth={w} strokeLinecap="round" />;
const BODY = '#f4f6f8', FAR = '#7d8896', GEAR = '#4d5b6c', HANDLE = '#ffcc33';

function Figure({ d, j }: { d: Drawing; j: J }) {
  const limbs = (el: P, ha: P, kn: P, ft: P, c: string, s: P, h: P) => (
    <>{line(h, kn, 9, c)}{line(kn, ft, 8, c)}{line(s, el, 8, c)}{line(el, ha, 7, c)}</>
  );
  if (d.view === 'front') {
    const ls: P = [j.sh[0] - 28, j.sh[1]], lh: P = [j.hip[0] - 8, j.hip[1]], rh: P = [j.hip[0] + 8, j.hip[1]];
    return (
      <g>
        {line(ls, j.sh, 9, BODY)}
        {line(j.hip, j.neck, 16, BODY)}
        {line(lh, rh, 9, BODY)}
        {limbs(j.el, j.ha, j.kn, j.ft, BODY, j.sh, rh)}
        {limbs(j.el2, j.ha2, j.kn2, j.ft2, BODY, ls, lh)}
        <circle cx={j.head[0]} cy={j.head[1]} r={10} fill={BODY} />
      </g>
    );
  }
  return (
    <g>
      {limbs(j.el2, j.ha2, j.kn2, j.ft2, FAR, j.sh, j.hip)}
      {line(j.hip, j.neck, 13, BODY)}
      <circle cx={j.head[0]} cy={j.head[1]} r={10} fill={BODY} />
      {limbs(j.el, j.ha, j.kn, j.ft, BODY, j.sh, j.hip)}
    </g>
  );
}

// ---- equipment helpers ----
const rect = (x: number, y: number, w: number, h: number, r = 3, c = GEAR) => <rect x={x} y={y} width={w} height={h} rx={r} fill={c} />;
const floor = <line x1={0} y1={190} x2={200} y2={190} stroke={GEAR} strokeWidth={3} />;
const dumbbell = (p: P) => <g>{rect(p[0] - 9, p[1] - 3, 18, 6, 2, HANDLE)}{rect(p[0] - 11, p[1] - 6, 5, 12, 1.5, HANDLE)}{rect(p[0] + 6, p[1] - 6, 5, 12, 1.5, HANDLE)}</g>;
const grip = (p: P, r = 5) => <circle cx={p[0]} cy={p[1]} r={r} fill={HANDLE} />;
const cable = (from: P, to: P) => <line x1={from[0]} y1={from[1]} x2={to[0]} y2={to[1]} stroke={HANDLE} strokeWidth={2} strokeDasharray="1 0" />;
const stack = (x: number) => <g>{rect(x, 10, 22, 180, 3)}{rect(x + 4, 120, 14, 60, 2, '#3a4552')}</g>;
const pulley = (p: P) => <circle cx={p[0]} cy={p[1]} r={5} fill="none" stroke={GEAR} strokeWidth={3} />;
const seat = (x: number, y: number, w = 44) => <g>{rect(x - w / 2, y, w, 8)}{rect(x - 3, y + 8, 6, 190 - y - 8)}</g>;

// seated, facing right, hip on a seat at (78,122)
const SEAT: P = [78, 122];
const sitLegs = { th: 0, sh: 92 };

export const DRAWINGS: Record<string, Drawing> = {
  warmup: {
    loop: 'walk',
    a: { hip: [96, 100], torso: -88, ua: 60, fa: 0, th: 60, sh: 105, th2: 115, sh2: 80 },
    b: { hip: [96, 100], torso: -88, ua: 70, fa: -10, th: 115, sh: 80, th2: 60, sh2: 105 },
    back: <g>{floor}{rect(55, 172, 100, 10, 5)}{line([140, 175], [150, 60], 6, GEAR)}</g>,
    props: (j) => <>{rect(j.ft[0] - 12, j.ft[1], 24, 5, 2, HANDLE)}{rect(j.ft2[0] - 12, j.ft2[1], 24, 5, 2, '#a8902e')}</>,
  },
  cardio: {
    loop: 'walk',
    a: { hip: [96, 108], torso: -85, ua: 70, fa: 20, ua2: 110, fa2: 60, th: 65, sh: 100, th2: 115, sh2: 95 },
    b: { hip: [96, 108], torso: -85, ua: 110, fa: 60, ua2: 70, fa2: 20, th: 115, sh: 95, th2: 65, sh2: 100 },
    back: <g>{rect(20, 182, 160, 8, 4)}{line([170, 182], [160, 70], 6, GEAR)}{rect(140, 62, 34, 12, 4)}</g>,
  },

  // ---- Push ----
  chest_press: {
    a: { hip: SEAT, torso: -98, ua: 160, fa: -10, ...sitLegs },
    b: { hip: SEAT, torso: -98, ua: -2, fa: -2, ...sitLegs },
    back: <g>{floor}{seat(80, 126)}{line([72, 120], [64, 40], 8, GEAR)}{stack(165)}</g>,
    props: (j) => grip(j.ha, 6),
  },
  shoulder_press: {
    a: { hip: SEAT, torso: -92, ua: 112, fa: -90, ...sitLegs },
    b: { hip: SEAT, torso: -92, ua: -96, fa: -92, ...sitLegs },
    back: <g>{floor}{seat(80, 126)}{line([70, 122], [68, 30], 8, GEAR)}</g>,
    props: (j) => grip(j.ha, 6),
  },
  pec_deck: {
    view: 'front', legLen: 0.45,
    a: { hip: [100, 128], torso: -90, ua: 0, fa: -90, th: 70, sh: 90 },
    b: { hip: [100, 128], torso: -90, ua: 135, fa: -90, th: 70, sh: 90 },
    back: <g>{floor}{rect(70, 130, 60, 10)}{rect(84, 40, 32, 92, 4)}</g>,
    props: (j) => <>{line(j.el, [j.ha[0], j.ha[1] - 4], 11, HANDLE)}{line(j.el2, [j.ha2[0], j.ha2[1] - 4], 11, HANDLE)}</>,
  },
  db_lateral_raise: {
    view: 'front', legLen: 0.45,
    a: { hip: [100, 128], torso: -90, ua: 98, fa: 95, th: 70, sh: 90 },
    b: { hip: [100, 128], torso: -90, ua: 4, fa: 0, th: 70, sh: 90 },
    back: <g>{floor}{rect(66, 130, 68, 10)}{rect(96, 140, 8, 50)}</g>,
    props: (j) => <>{dumbbell(j.ha)}{dumbbell(j.ha2)}</>,
  },
  triceps_pushdown: {
    a: { hip: [96, 112], torso: -82, ua: 95, fa: -40, th: 92, sh: 90, th2: 85, sh2: 92 },
    b: { hip: [96, 112], torso: -82, ua: 95, fa: 85, th: 92, sh: 90, th2: 85, sh2: 92 },
    back: <g>{floor}{stack(165)}{pulley([160, 18])}</g>,
    props: (j) => <>{cable([160, 18], j.ha)}{grip(j.ha)}</>,
  },

  // ---- Pull ----
  lat_pulldown: {
    a: { hip: SEAT, torso: -100, ua: -78, fa: -80, ...sitLegs },
    b: { hip: SEAT, torso: -100, ua: 122, fa: -45, ...sitLegs },
    back: <g>{floor}{seat(80, 126)}{rect(88, 108, 26, 8, 4)}{rect(40, 4, 120, 8)}{pulley([86, 12])}</g>,
    props: (j) => <>{cable([86, 12], j.ha)}{rect(j.ha[0] - 22, j.ha[1] - 3, 44, 6, 3, HANDLE)}</>,
  },
  seated_row: {
    a: { hip: [62, 146], torso: -84, ua: 2, fa: 0, th: -8, sh: 8 },
    b: { hip: [62, 146], torso: -96, ua: 150, fa: -5, th: -8, sh: 8 },
    back: <g>{floor}{rect(30, 150, 70, 8)}{rect(132, 130, 8, 60)}{stack(170)}{pulley([165, 105])}</g>,
    props: (j) => <>{cable([165, 105], j.ha)}{grip(j.ha)}</>,
  },
  face_pull: {
    a: { hip: [90, 112], torso: -90, ua: -12, fa: -10, th: 92, sh: 90, th2: 85, sh2: 92 },
    b: { hip: [90, 112], torso: -90, ua: 185, fa: -55, th: 92, sh: 90, th2: 85, sh2: 92 },
    back: <g>{floor}{stack(170)}{pulley([165, 52])}</g>,
    props: (j) => <>{cable([165, 52], j.ha)}{grip(j.ha)}</>,
  },
  cable_curl: {
    a: { hip: [90, 112], torso: -90, ua: 95, fa: 88, th: 92, sh: 90, th2: 85, sh2: 92 },
    b: { hip: [90, 112], torso: -90, ua: 95, fa: -75, th: 92, sh: 90, th2: 85, sh2: 92 },
    back: <g>{floor}{stack(170)}{pulley([165, 180])}</g>,
    props: (j) => <>{cable([165, 180], j.ha)}{grip(j.ha)}</>,
  },
  back_extension: {
    a: { hip: SEAT, torso: -55, ua: 60, fa: -145, ...sitLegs },
    b: { hip: SEAT, torso: -98, ua: 10, fa: -175, ...sitLegs },
    back: <g>{floor}{seat(80, 126)}</g>,
    props: (j) => <circle cx={j.sh[0] - 10} cy={j.sh[1] + 4} r={7} fill={HANDLE} />,
  },

  // ---- Legs ----
  leg_press: {
    a: { hip: [84, 150], torso: -150, ua: 95, fa: 20, th: -62, sh: 18 },
    b: { hip: [84, 150], torso: -150, ua: 95, fa: 20, th: -34, sh: -30 },
    back: <g>{floor}{line([66, 162], [110, 158], 10, GEAR)}{line([70, 160], [28, 136], 10, GEAR)}{line([112, 158], [196, 56], 4, GEAR)}</g>,
    props: (j) => line([j.ft[0] - 12, j.ft[1] - 14], [j.ft[0] + 12, j.ft[1] + 14], 8, HANDLE),
  },
  seated_leg_curl: {
    a: { hip: SEAT, torso: -98, ua: 95, fa: 20, th: 0, sh: 8 },
    b: { hip: SEAT, torso: -98, ua: 95, fa: 20, th: 0, sh: 108 },
    back: <g>{floor}{seat(80, 126)}{line([70, 122], [62, 50], 8, GEAR)}{rect(86, 108, 30, 8, 4)}</g>,
    props: (j) => <circle cx={j.ft[0] - 4} cy={j.ft[1] - 7} r={7} fill={HANDLE} />,
  },
  leg_extension: {
    a: { hip: SEAT, torso: -98, ua: 95, fa: 20, th: 0, sh: 95 },
    b: { hip: SEAT, torso: -98, ua: 95, fa: 20, th: 0, sh: -2 },
    back: <g>{floor}{seat(80, 126)}{line([70, 122], [62, 50], 8, GEAR)}</g>,
    props: (j) => <circle cx={j.ft[0] - 4} cy={j.ft[1] - 8} r={7} fill={HANDLE} />,
  },
  box_squat: {
    a: { hip: [100, 118], torso: -90, ua: 0, fa: 0, th: 90, sh: 90 },
    b: { hip: [74, 150], torso: -58, ua: -5, fa: -5, th: 0, sh: 104 },
    back: <g>{floor}{rect(28, 154, 54, 8)}{rect(34, 162, 6, 28)}{rect(70, 162, 6, 28)}</g>,
  },
  dead_bug: {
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
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} className="drawing" aria-hidden="true">
      {d.back}
      <Figure d={d} j={j} />
      {d.props?.(j)}
    </svg>
  );
}
