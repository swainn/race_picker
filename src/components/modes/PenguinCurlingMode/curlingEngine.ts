import type { Entry } from '../../../types';
import { shuffle } from '../../../utils/array';

/**
 * Geometry, timings, the pick and the scripted end for Penguin Curling.
 *
 * Fairness: the penguin that finishes closest to the button is drawn uniformly
 * *before* the round starts (`pickClosest`), and `planEnd` then writes every
 * penguin's slide so that exactly that penguin rests closest by `WIN_MARGIN`.
 * The throwing order is drawn without reading the pick: the front queue
 * column throws first, in a shuffled order inside each column, so nobody has
 * to slide through penguins still waiting. Only with exactly two penguins is
 * the pick placed second, so it cannot lead at the turn. The drama (last-wave,
 * bumped-in, takeout), resting spots and bumps are all assigned after the draw
 * and never feed back into it. Bumps are scripted, not simulated, and spots
 * are chosen so no slide passes through anyone it is not scripted to bump.
 * curlingEngine.test.ts proves the draw is uniform over participants and over
 * throwing positions.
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
export const LANE = CONTACT + 2;               // centre distance a slide keeps from anyone it is not scripted to bump

const MEET_SAMPLES = 96;                       // time samples when checking two slides against each other
const CAST_DRAWS = 200;                        // redraws of the cast's spots before playing the last one
const FIELD_PASSES = 8;                        // tries at placing the field before settling for the best one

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
/** Distance from `p` to the segment `a`–`b`. */
function segDist(a: Vec, b: Vec, p: Vec): number {
  const vx = b.x - a.x, vy = b.y - a.y;
  const len2 = vx * vx + vy * vy;
  const k = len2 ? Math.max(0, Math.min(1, ((p.x - a.x) * vx + (p.y - a.y) * vy) / len2)) : 0;
  return Math.hypot(p.x - a.x - vx * k, p.y - a.y - vy * k);
}
/** Distance between the segments `a`–`b` and `c`–`d`. */
function segSegDist(a: Vec, b: Vec, c: Vec, d: Vec): number {
  const side = (p: Vec, q: Vec, r: Vec) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return 0;
  return Math.min(segDist(a, b, c), segDist(a, b, d), segDist(c, d, a), segDist(c, d, b));
}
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
  const waves = Math.min(count, CURL_PLAN.MAX_WAVES);
  const waveOf = (rank: number) => Math.floor((rank * waves) / count);
  // The front column of the queue empties first (shuffled inside a column),
  // so nobody launches through penguins still waiting. Still blind to the pick.
  const column = (i: number) => Math.floor(i / RINK.QUEUE_ROWS);
  const rankIn = new Map(order.map((i, r) => [i, r]));
  order.sort((a, b) => column(b) - column(a) || rankIn.get(a)! - rankIn.get(b)!);
  if (count === 2) { order[0] = 1 - chosenIdx; order[1] = chosenIdx; }

  // 2. Throw times.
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

  const slideAt = (from: Vec, to: Vec, launch: number, t: number) =>
    lerp(from, to, easeOut(Math.max(0, Math.min(1, (t - launch) / CURL_PLAN.SLIDE))));
  /** Whether two slides come within LANE of each other while both are under way. */
  const meet = (fromA: Vec, toA: Vec, launchA: number, fromB: Vec, toB: Vec, launchB: number): boolean => {
    const t0 = Math.max(launchA, launchB);
    const t1 = Math.min(launchA, launchB) + CURL_PLAN.SLIDE;
    for (let s = 0; t1 > t0 && s <= MEET_SAMPLES; s++) {
      const t = t0 + ((t1 - t0) * s) / MEET_SAMPLES;
      if (dist(slideAt(fromA, toA, launchA, t), slideAt(fromB, toB, launchB, t)) < LANE) return true;
    }
    return false;
  };

  /** Whether `i`'s slide to `to` clips someone still waiting in the queue. */
  const blocked = (i: number, to: Vec): boolean => {
    for (let j = 0; j < count; j++) {
      if (j === i || launchAt[j] <= launchAt[i]) continue;
      // Only the stretch covered before `j` throws; after that `meet` applies.
      if (segDist(starts[i], slideAt(starts[i], to, launchAt[i], launchAt[j]), starts[j]) < LANE) return true;
    }
    return false;
  };

  // 3. Drama, and the cast's spots.
  const drama: Drama = waveOf(rankOf[chosenIdx]) === waves - 1
    ? 'last-wave'
    : rand() < 0.5 ? 'bumped-in' : 'takeout';

  const final = new Array<Vec | null>(count).fill(null);
  const rest = new Array<Vec | null>(count).fill(null);
  const bumpBy = new Array<number>(count).fill(-1);
  const cast = new Set<number>([chosenIdx]);
  let d0 = 0;

  // The cast must not glide through each other either: redraw their spots
  // until every unscripted pair stays apart (the pick itself is never redrawn).
  const castClear = (): boolean => {
    for (const a of cast) if (blocked(a, rest[a] ?? final[a]!)) return false;
    for (const a of cast) for (const b of cast) {
      if (a === b || bumpBy[a] === b || bumpBy[b] === a) continue;
      const fa = final[a]!, ra = rest[a] ?? fa;
      const fb = final[b]!, rb = rest[b] ?? fb;
      if (launchAt[a] < launchAt[b] && (segDist(starts[b], rb, ra) < LANE || segDist(starts[b], rb, fa) < LANE)) return false;
      if (ra !== fa && (segDist(ra, fa, rb) < LANE || segDist(ra, fa, fb) < LANE)) return false;
      if (meet(starts[a], ra, launchAt[a], starts[b], rb, launchAt[b])) return false;
    }
    return true;
  };
  // The lead only has to be at rest before the turn, so when the first
  // candidate's slide cannot be kept clear the redraws move on to the next.
  const leads = order.filter((i, r) => i !== chosenIdx && waveOf(r) < waves - 1);
  for (let attempt = 0; attempt < CAST_DRAWS; attempt++) {
    final.fill(null);
    rest.fill(null);
    bumpBy.fill(-1);
    cast.clear();
    cast.add(chosenIdx);
    placeCast(leads[Math.floor(attempt / 8) % leads.length]);
    if (castClear()) break;
  }

  function placeCast(lead: number): void {
    if (drama === 'last-wave') {
      d0 = rand() * 16;
      final[chosenIdx] = polar(d0, rand() * TAU);
    } else {
      const hammer = order[count - 1];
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
        final[lead] = polar(d0 + 30 + rand() * 6, (rand() * 220 - 110) * DEG);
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
  }

  // 4. Everyone else, in throwing order.
  const taken: Vec[] = [];
  const planned: number[] = [];
  const minD = d0 + WIN_MARGIN;
  const clear = (p: Vec) => distanceToButton(p) >= minD && taken.every((q) => dist(p, q) >= MIN_SEP);

  // Nobody glides through anybody: a spot only counts as open for thrower `i`
  // if the straight slide to it misses everyone who is on the ice by then and
  // everyone still waiting, the spot itself is off the line of everyone who
  // slides or is knocked later, and the slide never meets a wave-mate's
  // mid-ice. Only the scripted bumps touch. It only shapes the theatre: the
  // pick was drawn before any of this.
  const open = (i: number, p: Vec): boolean => {
    const from = starts[i];
    if (blocked(i, p)) return false;
    for (const j of planned) {
      const fj = final[j]!;
      const rj = rest[j] ?? fj;
      if (launchAt[j] < launchAt[i]) {
        if (segDist(from, p, rj) < LANE || segDist(from, p, fj) < LANE) return false;
      } else if (segDist(starts[j], rj, p) < LANE) return false;
      if (rj !== fj) {
        if (segDist(rj, fj, p) < LANE) return false;
        // `j` is knocked some time during its bumper's slide; stay off that path meanwhile.
        const hit = launchAt[bumpBy[j]];
        if (launchAt[i] < hit + CURL_PLAN.SLIDE + CURL_PLAN.BUMP && launchAt[i] + CURL_PLAN.SLIDE > hit
          && segSegDist(from, p, rj, fj) < LANE) return false;
      }
      if (meet(from, p, launchAt[i], starts[j], rj, launchAt[j])) return false;
    }
    return true;
  };
  const x0 = RINK.HOG_X, x1 = RINK.R - RINK.EDGE, y0 = RINK.T + RINK.EDGE, y1 = RINK.B - RINK.EDGE;
  const castFinal = final.slice();

  /** One pass over the rest of the field; returns how many had to take a spot that is not open. */
  const placeField = (): number => {
    taken.length = 0;
    planned.length = 0;
    for (let i = 0; i < count; i++) {
      final[i] = castFinal[i];
      const f = final[i];
      const r = rest[i];
      if (f) { taken.push(f); planned.push(i); }
      if (r) taken.push(r);
    }
    let housed = 0;
    let compromises = 0;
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
        if (clear(p) && open(i, p)) spot = p;
      }
      // A crowded sheet: sweep it for an open spot, then settle for any free one.
      for (let tries = 0; tries < 240 && !spot; tries++) {
        const p = { x: x0 + rand() * (x1 - x0), y: y0 + rand() * (y1 - y0) };
        if (clear(p) && open(i, p)) spot = p;
      }
      for (const strict of [true, false]) {
        for (let y = y0; y <= y1 && !spot; y += 6) {
          for (let x = x0; x <= x1 && !spot; x += 6) {
            if (clear({ x, y }) && (!strict || open(i, { x, y }))) {
              spot = { x, y };
              if (!strict) compromises++;
            }
          }
        }
      }
      if (!spot) throw new Error(`planEnd: no resting spot for ${count} penguins`);
      if (inHouse) housed++;
      final[i] = spot;
      taken.push(spot);
      planned.push(i);
    }
    return compromises;
  };
  // A pass that had to compromise is redone with fresh randomness; the pass
  // with the fewest compromises is the one that is played.
  let best = final.slice();
  let fewest = Infinity;
  for (let pass = 0; pass < FIELD_PASSES && fewest > 0; pass++) {
    const compromises = placeField();
    if (compromises < fewest) { fewest = compromises; best = final.slice(); }
  }
  for (let i = 0; i < count; i++) final[i] = best[i];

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
      // The victim's new slide, its new spot and the knock must all stay clear of everyone else.
      if (penguins.some((o, j) => j !== b && j !== v && (
        (o.launchAt < pv.launchAt
          ? segDist(pv.start, spot, o.rest) < LANE || segDist(pv.start, spot, o.final) < LANE
          : segDist(o.start, o.rest, spot) < LANE)
        || segDist(spot, pv.final, o.rest) < LANE || segDist(spot, pv.final, o.final) < LANE
        || (o.bump !== null && (segDist(o.rest, o.final, spot) < LANE || segSegDist(o.rest, o.final, spot, pv.final) < LANE))
        // Anyone sliding while the knock plays out stays off the knock's path.
        || (o.launchAt < at + CURL_PLAN.BUMP && o.arriveAt > at && segSegDist(o.start, o.rest, spot, pv.final) < LANE)
        || meet(pv.start, spot, pv.launchAt, o.start, o.rest, o.launchAt)
      )) || blocked(v, spot)) continue;
      pv.rest = spot;
      pv.bump = { by: b, at, until: at + CURL_PLAN.BUMP };
      used.add(b);
      used.add(v);
      break;
    }
  }

  return { penguins, order, drama };
}
