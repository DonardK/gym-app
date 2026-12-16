import { useEffect, useRef, useState, type ReactNode } from 'react';

// ---- sound + vibration (iPhone has no vibration, so the sound must work alone) ----
let ctx: AudioContext | undefined;
export function unlockAudio() {
  try {
    const session = (navigator as any).audioSession;
    if (session) session.type = 'transient'; // plays with the silent switch on, briefly ducks his music
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
  } catch { /* no audio available */ }
}
export function alarm() {
  unlockAudio();
  if (ctx) {
    for (let i = 0; i < 3; i++) {
      const t = ctx.currentTime + i * 0.4;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.6, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.32);
    }
  }
  navigator.vibrate?.([300, 150, 300, 150, 300]);
}

// ---- keep the screen on during a session ----
export function useWakeLock() {
  useEffect(() => {
    let lock: { release(): Promise<void> } | undefined;
    const request = async () => {
      try { lock = await (navigator as any).wakeLock?.request('screen'); } catch { /* not allowed now */ }
    };
    const onVisible = () => document.visibilityState === 'visible' && request();
    void request();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      void lock?.release().catch(() => {});
    };
  }, []);
}

/** Re-render 4×/s while active and return the current time. */
export function useNow(active: boolean) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(id);
  }, [active]);
  return active ? now : Date.now();
}

/** Calls onZero once when a running countdown (endsAt) passes. */
export function useCountdown(endsAt: number | null, remaining: number, onZero: () => void) {
  const now = useNow(endsAt !== null);
  const left = endsAt !== null ? Math.max(0, endsAt - now) : remaining;
  const fired = useRef<number | null>(null);
  useEffect(() => {
    if (endsAt !== null && left === 0 && fired.current !== endsAt) {
      fired.current = endsAt;
      alarm();
      onZero();
    }
  }, [endsAt, left, onZero]);
  return left;
}

export const fmtTime = (ms: number) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export const fmtNum = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(n * 10 === Math.round(n * 10) ? 1 : 2)).replace('.', ',');

// ---- stepper with long-press repeat ----
export function Stepper(props: { label: string; value: number; step: number; min?: number; max?: number; onChange: (v: number) => void; small?: boolean }) {
  const { label, value, step, min = 0, max = 999, onChange } = props;
  const valueRef = useRef(value);
  valueRef.current = value;
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const bump = (dir: 1 | -1) => {
    const v = Math.round((valueRef.current + dir * step) * 100) / 100;
    if (v < min || v > max) return;
    valueRef.current = v;
    onChange(v);
  };
  const stop = () => clearTimeout(timer.current);
  const start = (dir: 1 | -1) => {
    bump(dir);
    const repeat = (delay: number) => { timer.current = setTimeout(() => { bump(dir); repeat(80); }, delay); };
    repeat(450);
  };
  useEffect(() => stop, []);

  const btn = (dir: 1 | -1) => (
    <button
      className="step-btn"
      aria-label={`${label} ${dir > 0 ? '+' : '−'}`}
      onPointerDown={(e) => { e.preventDefault(); start(dir); }}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && bump(dir)}
    >
      {dir > 0 ? '+' : '−'}
    </button>
  );
  return (
    <div className={`stepper${props.small ? ' small' : ''}`}>
      <div className="stepper-label">{label}</div>
      <div className="stepper-row">
        {btn(-1)}
        <div className="stepper-value" aria-live="polite">{fmtNum(value)}</div>
        {btn(1)}
      </div>
    </div>
  );
}

export function Screen(props: { title?: ReactNode; top?: ReactNode; children: ReactNode; bottom?: ReactNode }) {
  return (
    <div className="screen">
      {props.top && <div className="screen-top">{props.top}</div>}
      <div className="screen-body">
        {props.title && <h1>{props.title}</h1>}
        {props.children}
      </div>
      {props.bottom && <div className="screen-bottom">{props.bottom}</div>}
    </div>
  );
}

export function Modal(props: { onClose: () => void; closeLabel: string; children: ReactNode }) {
  return (
    <div className="modal" role="dialog" aria-modal="true">
      <div className="modal-body">{props.children}</div>
      <div className="screen-bottom">
        <button className="btn primary" onClick={props.onClose}>{props.closeLabel}</button>
      </div>
    </div>
  );
}
