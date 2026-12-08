/**
 * Behavioral Keystroke Anti-Cheat (Client + Server-safe)
 * Detects Chrome Extension auto-typers (including chrome.debugger / Input.dispatchKeyEvent
 * bots that produce isTrusted=true events) without false-positiving on real human typists.
 */

export interface KeystrokeTelemetry {
  totalDowns: number;
  totalUps: number;
  meanIkiMs: number;
  stdIkiMs: number;
  cvIki: number;
  subHumanBurstRatio: number; // % of intervals < 18ms
  zeroHoldRatio: number;      // % of key holds < 6ms
  syntheticCodeRatio: number; // % of desktop keydowns with empty e.code & keyCode===0
  flagged: boolean;
  reason: string | null;
}

export class KeystrokeAntiCheat {
  private lastDownTs: number | null = null;
  private downTimestamps = new Map<string, number>();
  private intervals: number[] = [];
  private holdDurations: number[] = [];
  private totalDowns = 0;
  private totalUps = 0;
  private syntheticCodeCount = 0;

  reset() {
    this.lastDownTs = null;
    this.downTimestamps.clear();
    this.intervals = [];
    this.holdDurations = [];
    this.totalDowns = 0;
    this.totalUps = 0;
    this.syntheticCodeCount = 0;
  }

  recordKeyDown(
    code: string,
    keyOrFallback?: string,
    keyCode?: number,
    now: number = performance.now()
  ) {
    this.totalDowns += 1;
    if (this.lastDownTs !== null) {
      const delta = now - this.lastDownTs;
      if (delta >= 0 && delta <= 2000) {
        this.intervals.push(delta);
        if (this.intervals.length > 200) this.intervals.shift();
      }
    }
    this.lastDownTs = now;

    // Detect chrome.debugger Input.dispatchKeyEvent without physical key code / keyCode on desktop
    const isTouchDevice =
      typeof window !== 'undefined' &&
      ('ontouchstart' in window || (navigator?.maxTouchPoints ?? 0) > 0);
    if (!isTouchDevice && code === '' && (keyCode === 0 || keyCode === undefined)) {
      this.syntheticCodeCount += 1;
    }

    const trackKey = code || keyOrFallback || '_';
    if (!this.downTimestamps.has(trackKey)) {
      this.downTimestamps.set(trackKey, now);
    }
  }

  recordKeyUp(code: string, keyOrFallback?: string, now: number = performance.now()) {
    this.totalUps += 1;
    const trackKey = code || keyOrFallback || '_';
    const downTs = this.downTimestamps.get(trackKey);
    if (downTs !== undefined) {
      const hold = now - downTs;
      this.downTimestamps.delete(trackKey);
      if (hold >= 0 && hold <= 1500) {
        this.holdDurations.push(hold);
        if (this.holdDurations.length > 200) this.holdDurations.shift();
      }
    }
  }

  evaluate(): KeystrokeTelemetry {
    const n = this.intervals.length;
    const holdN = this.holdDurations.length;
    const syntheticCodeRatio = this.totalDowns > 0 ? this.syntheticCodeCount / this.totalDowns : 0;

    // Early catch #1: chrome.debugger dispatching text events with empty e.code & keyCode=0 on desktop
    if (this.totalDowns >= 6 && syntheticCodeRatio >= 0.7) {
      return {
        totalDowns: this.totalDowns,
        totalUps: this.totalUps,
        meanIkiMs: 0,
        stdIkiMs: 0,
        cvIki: 0,
        subHumanBurstRatio: 0,
        zeroHoldRatio: holdN > 0 ? this.holdDurations.filter((h) => h < 6).length / holdN : 0,
        syntheticCodeRatio: Math.round(syntheticCodeRatio * 100) / 100,
        flagged: true,
        reason: 'debugger_synthetic_key',
      };
    }

    // Early catch #2: instantaneous 0-5ms keyDown->keyUp hold time (impossible on physical switches)
    const zeroHoldCount = this.holdDurations.filter((h) => h < 6).length;
    const zeroHoldRatio = holdN > 0 ? zeroHoldCount / holdN : 0;
    if (holdN >= 10 && zeroHoldRatio >= 0.85) {
      return {
        totalDowns: this.totalDowns,
        totalUps: this.totalUps,
        meanIkiMs: n > 0 ? Math.round((this.intervals.reduce((a, b) => a + b, 0) / n) * 10) / 10 : 0,
        stdIkiMs: 0,
        cvIki: 0,
        subHumanBurstRatio: 0,
        zeroHoldRatio: Math.round(zeroHoldRatio * 100) / 100,
        syntheticCodeRatio: Math.round(syntheticCodeRatio * 100) / 100,
        flagged: true,
        reason: 'zero_key_hold',
      };
    }

    if (this.totalDowns < 14 || n < 12) {
      return {
        totalDowns: this.totalDowns,
        totalUps: this.totalUps,
        meanIkiMs: 0,
        stdIkiMs: 0,
        cvIki: 1,
        subHumanBurstRatio: 0,
        zeroHoldRatio: Math.round(zeroHoldRatio * 100) / 100,
        syntheticCodeRatio: Math.round(syntheticCodeRatio * 100) / 100,
        flagged: false,
        reason: null,
      };
    }

    const meanIki = this.intervals.reduce((a, b) => a + b, 0) / n;
    const variance =
      this.intervals.reduce((sum, x) => sum + (x - meanIki) * (x - meanIki), 0) / n;
    const stdIki = Math.sqrt(variance);
    const cvIki = meanIki > 0 ? stdIki / meanIki : 0;

    const subHumanCount = this.intervals.filter((d) => d < 18).length;
    const subHumanBurstRatio = subHumanCount / n;

    let flagged = false;
    let reason: string | null = null;

    // 1. Impossibly fast typing (avg < 22ms per key ≈ >540 WPM, or >35% keys < 18ms apart)
    if (meanIki < 22 || subHumanBurstRatio >= 0.35) {
      flagged = true;
      reason = 'speed_superhuman';
    }
    // 2. Robotic metronome intervals (e.g. setTimeout(12000/speed))
    else if (n >= 16 && (stdIki < 5.0 || cvIki < 0.07)) {
      flagged = true;
      reason = 'robotic_cadence';
    }
    // 3. Synthetic debugger / script sending keyDown without any keyUp
    else if (this.totalDowns >= 18 && this.totalUps === 0) {
      flagged = true;
      reason = 'missing_keyup';
    }

    return {
      totalDowns: this.totalDowns,
      totalUps: this.totalUps,
      meanIkiMs: Math.round(meanIki * 10) / 10,
      stdIkiMs: Math.round(stdIki * 10) / 10,
      cvIki: Math.round(cvIki * 1000) / 1000,
      subHumanBurstRatio: Math.round(subHumanBurstRatio * 100) / 100,
      zeroHoldRatio: Math.round(zeroHoldRatio * 100) / 100,
      syntheticCodeRatio: Math.round(syntheticCodeRatio * 100) / 100,
      flagged,
      reason,
    };
  }
}

/**
 * Server-side validation helper for telemetry sent by the client.
 */
export function isTelemetrySuspicious(telemetry: unknown, wpm: number): { suspicious: boolean; reason: string | null } {
  if (wpm > 230) {
    return { suspicious: true, reason: 'wpm_exceeds_human_limit' };
  }
  if (!telemetry || typeof telemetry !== 'object') {
    return { suspicious: false, reason: null };
  }
  const t = telemetry as Partial<KeystrokeTelemetry>;
  if (t.flagged) {
    return { suspicious: true, reason: t.reason || 'client_flagged' };
  }
  const downs = Number(t.totalDowns) || 0;
  const ups = Number(t.totalUps) || 0;
  const meanIki = Number(t.meanIkiMs) || 0;
  const stdIki = Number(t.stdIkiMs) || 0;
  const cvIki = Number(t.cvIki) || 1;
  const burst = Number(t.subHumanBurstRatio) || 0;
  const zeroHold = Number(t.zeroHoldRatio) || 0;
  const synthCode = Number(t.syntheticCodeRatio) || 0;

  if (downs >= 6 && synthCode >= 0.7) {
    return { suspicious: true, reason: 'debugger_synthetic_key' };
  }
  if (downs >= 18 && ups === 0) {
    return { suspicious: true, reason: 'missing_keyup' };
  }
  if (downs >= 14 && ((meanIki > 0 && meanIki < 22) || burst >= 0.35)) {
    return { suspicious: true, reason: 'speed_superhuman' };
  }
  if (downs >= 16 && (stdIki < 5.0 || cvIki < 0.07)) {
    return { suspicious: true, reason: 'robotic_cadence' };
  }
  if (ups >= 10 && zeroHold >= 0.85) {
    return { suspicious: true, reason: 'zero_key_hold' };
  }
  return { suspicious: false, reason: null };
}
