import type { Entry } from '../../../types';
import { shuffle } from '../../../utils/array';

/**
 * Geometry, timings, the pick and the scripted end for Penguin Curling.
 *
 * Fairness: the penguin that finishes closest to the button is drawn uniformly
 * *before* the round starts (`pickClosest`), and `planEnd` then writes every
 * penguin's slide so that exactly that penguin rests closest by `WIN_MARGIN`.
 * The throwing order is shuffled without reading the pick, and the drama
 * (last-wave, bumped-in, takeout), resting spots and bumps are all assigned
 * after the draw and never feed back into it. Bumps are scripted, not
 * simulated. curlingEngine.test.ts proves the draw is uniform over
 * participants and over throwing positions.
 */
export const RINK = {
  CANVAS_W: 720, CANVAS_H: 560,
  L: 24, T: 70, R: 696, B: 530,     // inside of the snowbanks
  BUTTON_X: 500, BUTTON_Y: 300,
  HOUSE_R: 130,
  HOG_X: 240,                        // queue stays left of this line, resting spots right of it
  QUEUE_X: 58, QUEUE_COL_GAP: 50, QUEUE_ROWS: 10,   // columns wide enough for a name label each
  PENGUIN_R: 14,
  EDGE: 26,                          // closest a planned resting centre comes to a snowbank
} as const;

/** Beats of a round in ms, before the speed multiplier. */
export const CURL_T = { end: 7000, measure: 1300, cheer: 900, done: 500 } as const;

export const TURN_AT = 2 / 3;                 // normalized time at which the pick must not lead
export const WIN_MARGIN = 12;                 // px the pick is closer than anyone else at the finish
export const MIN_SEP = 30;                    // px between any two resting centres
export const CONTACT = 2 * RINK.PENGUIN_R;    // centre distance at the moment of a bump

/** Normalized-time script constants. */
export const CURL_PLAN = {
  FIRST_WAVE_AT: 0.04, LAST_WAVE_AT: 0.7,     // last wave starts after TURN_AT
  STAGGER: 0.012,                             // between throws inside a wave
  SLIDE: 0.16, BUMP: 0.07,                    // durations
  MAX_WAVES: 5, HOUSE_CAP: 12,
} as const;

export interface Vec { x: number; y: number }
export interface Bump { by: number; at: number; until: number }   // bumper index, normalized window
export interface PenguinPlan {
  start: Vec;          // queue spot
  launchAt: number;
  arriveAt: number;    // launchAt + slide duration
  rest: Vec;           // provisional rest; equals `final` when `bump` is null
  bump: Bump | null;
  final: Vec;
}
export type Drama = 'solo' | 'last-wave' | 'bumped-in' | 'takeout';
export interface EndPlan {
  penguins: PenguinPlan[];   // indexed like `entries`
  order: number[];           // order[k] is the index of the k-th thrower
  drama: Drama;
}

const BUTTON: Vec = { x: RINK.BUTTON_X, y: RINK.BUTTON_Y };
const DEG = Math.PI / 180;
const TAU = Math.PI * 2;

const dist = (a: Vec, b: Vec) => Math.hypot(a.x - b.x, a.y - b.y);
const unit = (from: Vec, to: Vec): Vec => {
  const d = dist(from, to) || 1;
  return { x: (to.x - from.x) / d, y: (to.y - from.y) / d };
};
const along = (p: Vec, d: Vec, k: number): Vec => ({ x: p.x + d.x * k, y: p.y + d.y * k });
const rot = (d: Vec, a: number): Vec => ({
  x: d.x * Math.cos(a) - d.y * Math.sin(a),
  y: d.x * Math.sin(a) + d.y * Math.cos(a),
});
const lerp = (a: Vec, b: Vec, s: number): Vec => ({ x: a.x + (b.x - a.x) * s, y: a.y + (b.y - a.y) * s });
const easeOut = (u: number) => 1 - (1 - u) * (1 - u);
const polar = (r: number, a: number): Vec => ({ x: BUTTON.x + r * Math.cos(a), y: BUTTON.y + r * Math.sin(a) });

export function distanceToButton(p: Vec): number {
  return dist(p, BUTTON);
}

/** The draw. Uniform over participants; taken before anything is animated. */
export function pickClosest(entries: Entry[]): Entry {
  return shuffle(entries)[0];
}

export function layoutQueue(count: number): Vec[] {
  if (count <= 0) return [];
  const top = RINK.T + RINK.EDGE;
  const span = RINK.B - RINK.T - 2 * RINK.EDGE;
  const out: Vec[] = [];
  for (let i = 0; i < count; i++) {
    const col = Math.floor(i / RINK.QUEUE_ROWS);
    const row = i % RINK.QUEUE_ROWS;
    const inCol = Math.min(RINK.QUEUE_ROWS, count - col * RINK.QUEUE_ROWS);
    out.push({ x: RINK.QUEUE_X + col * RINK.QUEUE_COL_GAP, y: top + (row + 0.5) * (span / inCol) });
  }
  return out;
}

export function positionAt(plan: PenguinPlan, t: number): Vec {
  if (t >= 1) return plan.final;
  if (t <= plan.launchAt) return plan.start;
  if (t < plan.arriveAt) {
    return lerp(plan.start, plan.rest, easeOut((t - plan.launchAt) / (plan.arriveAt - plan.launchAt)));
  }
  const { bump } = plan;
  if (!bump || t <= bump.at) return plan.rest;
  if (t >= bump.until) return plan.final;
  return lerp(plan.rest, plan.final, easeOut((t - bump.at) / (bump.until - bump.at)));
}

export function isMoving(plan: PenguinPlan, t: number): boolean {
  if (t > plan.launchAt && t < plan.arriveAt) return true;
  return !!plan.bump && t > plan.bump.at && t < plan.bump.until;
}

/** Index of the penguin closest to the button at `t`; lowest index on ties, -1 if nobody. */
export function leaderAt(plans: PenguinPlan[], t: number): number {
  let best = -1;
  let bestD = Infinity;
  plans.forEach((p, i) => {
    const d = distanceToButton(positionAt(p, t));
    if (d < bestD) { bestD = d; best = i; }
  });
  return best;
}

/** The instant the bumper's eased slide puts it exactly CONTACT short of `victimRest`. */
function contactTime(bumper: PenguinPlan, victimRest: Vec): number {
  const s = (dist(victimRest, bumper.start) - CONTACT) / dist(bumper.final, bumper.start);
  return bumper.launchAt + (1 - Math.sqrt(1 - s)) * CURL_PLAN.SLIDE;
}

export function planEnd(count: number, chosenIdx: number, rand: () => number = Math.random): EndPlan {
  if (count <= 0) return { penguins: [], order: [], drama: 'solo' };
  const starts = layoutQueue(count);

  if (count === 1) {
    const q = polar(rand() * 10, rand() * TAU);
    return {
      penguins: [{ start: starts[0], launchAt: 0.1, arriveAt: 0.8, rest: q, bump: null, final: q }],
      order: [0],
      drama: 'solo',
    };
  }

  // 1. Throwing order, drawn before chosenIdx is consulted.
  const order = Array.from({ length: count }, (_, i) => i);
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  if (count === 2) { order[0] = 1 - chosenIdx; order[1] = chosenIdx; }

  // 2. Throw times.
  const waves = Math.min(count, CURL_PLAN.MAX_WAVES);
  const waveOf = (rank: number) => Math.floor((rank * waves) / count);
  const launchAt = new Array<number>(count);
  const rankOf = new Array<number>(count);
  let place = 0;
  for (let r = 0; r < count; r++) {
    const w = waveOf(r);
    place = r > 0 && waveOf(r - 1) === w ? place + 1 : 0;
    launchAt[order[r]] = CURL_PLAN.FIRST_WAVE_AT
      + ((CURL_PLAN.LAST_WAVE_AT - CURL_PLAN.FIRST_WAVE_AT) * w) / (waves - 1)
      + place * CURL_PLAN.STAGGER;
    rankOf[order[r]] = r;
  }

  // 3. Drama, and the cast's spots.
  const drama: Drama = waveOf(rankOf[chosenIdx]) === waves - 1
    ? 'last-wave'
    : rand() < 0.5 ? 'bumped-in' : 'takeout';

  const final = new Array<Vec | null>(count).fill(null);
  const rest = new Array<Vec | null>(count).fill(null);
  const bumpBy = new Array<number>(count).fill(-1);
  const cast = new Set<number>([chosenIdx]);
  let d0: number;

  if (drama === 'last-wave') {
    d0 = rand() * 16;
    final[chosenIdx] = polar(d0, rand() * TAU);
  } else {
    const hammer = order[count - 1];
    const lead = order.find((i) => i !== chosenIdx && i !== hammer)!;
    cast.add(hammer);
    cast.add(lead);
    if (drama === 'bumped-in') {
      d0 = rand() * 16;
      const q = polar(d0, rand() * TAU);
      const u = unit(starts[hammer], q);
      const chosenRest = along(q, u, -(70 + rand() * 40));
      final[chosenIdx] = q;
      rest[chosenIdx] = chosenRest;
      final[hammer] = along(chosenRest, u, -10);
      bumpBy[chosenIdx] = hammer;
      final[lead] = polar(d0 + 30 + rand() * 6, (rand() * 100 - 50) * DEG);
    } else {
      d0 = 38 + rand() * 10;
      const leadRest = polar(rand() * 4, rand() * TAU);
      rest[lead] = leadRest;
      const u = unit(starts[hammer], leadRest);
      const side = rand() < 0.5 ? 1 : -1;
      final[chosenIdx] = along(BUTTON, rot(u, side * (80 + rand() * 20) * DEG), d0);
      final[hammer] = along(leadRest, u, d0 + 50 + rand() * 40);
      final[lead] = along(leadRest, rot(u, -side * (35 + rand() * 25) * DEG), d0 + 50 + rand() * 40);
      bumpBy[lead] = hammer;
    }
  }

  // 4. Everyone else, in throwing order.
  const taken: Vec[] = [];
  for (let i = 0; i < count; i++) {
    const f = final[i];
    const r = rest[i];
    if (f) taken.push(f);
    if (r) taken.push(r);
  }
  const minD = d0 + WIN_MARGIN;
  const clear = (p: Vec) => distanceToButton(p) >= minD && taken.every((q) => dist(p, q) >= MIN_SEP);
  const x0 = RINK.HOG_X, x1 = RINK.R - RINK.EDGE, y0 = RINK.T + RINK.EDGE, y1 = RINK.B - RINK.EDGE;
  let housed = 0;
  for (let r = 0; r < count; r++) {
    const i = order[r];
    if (final[i]) continue;
    const inHouse = housed < CURL_PLAN.HOUSE_CAP;
    let spot: Vec | null = null;
    for (let tries = 0; tries < 80 && !spot; tries++) {
      const p = inHouse
        ? polar(minD + rand() * (RINK.HOUSE_R - RINK.PENGUIN_R - minD), rand() * TAU)
        : { x: x0 + rand() * (x1 - x0), y: y0 + rand() * (y1 - y0) };
      if (!inHouse && distanceToButton(p) < RINK.HOUSE_R + RINK.PENGUIN_R) continue;
      if (clear(p)) spot = p;
    }
    for (let y = y0; y <= y1 && !spot; y += 10) {
      for (let x = x0; x <= x1 && !spot; x += 10) {
        if (clear({ x, y })) spot = { x, y };
      }
    }
    if (!spot) throw new Error(`planEnd: no resting spot for ${count} penguins`);
    if (inHouse) housed++;
    final[i] = spot;
    taken.push(spot);
  }

  // 5. Assemble, and time the scripted bumps.
  const penguins: PenguinPlan[] = starts.map((start, i) => ({
    start,
    launchAt: launchAt[i],
    arriveAt: launchAt[i] + CURL_PLAN.SLIDE,
    rest: rest[i] ?? final[i]!,
    bump: null,
    final: final[i]!,
  }));
  for (let v = 0; v < count; v++) {
    if (bumpBy[v] < 0) continue;
    const at = contactTime(penguins[bumpBy[v]], penguins[v].rest);
    penguins[v].bump = { by: bumpBy[v], at, until: at + CURL_PLAN.BUMP };
  }

  // 6. Extra bumps, for colour.
  const used = new Set<number>(cast);
  for (let r = 0; r < count; r++) {
    const b = order[r];
    if (used.has(b) || waveOf(r) === 0 || rand() >= 0.35) continue;
    const pb = penguins[b];
    const dir = unit(pb.start, pb.final);
    const spot = along(pb.final, dir, CONTACT - 18);
    const at = contactTime(pb, spot);
    for (let r2 = 0; r2 < r; r2++) {
      const v = order[r2];
      if (used.has(v)) continue;
      const pv = penguins[v];
      const knock = dist(spot, pv.final);
      if (pv.arriveAt + 0.01 > at || knock < MIN_SEP || knock > 150) continue;
      if ((pv.final.x - pb.final.x) * dir.x + (pv.final.y - pb.final.y) * dir.y <= 0) continue;
      if (penguins.some((o, j) => j !== b && j !== v && (dist(o.final, spot) < MIN_SEP || dist(o.rest, spot) < MIN_SEP))) continue;
      pv.rest = spot;
      pv.bump = { by: b, at, until: at + CURL_PLAN.BUMP };
      used.add(b);
      used.add(v);
      break;
    }
  }

  return { penguins, order, drama };
}
