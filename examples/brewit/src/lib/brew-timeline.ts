import type { Step } from "./types";

const FALLBACK_STEP_SECONDS = 35;

type TimedBrewStep = Step & {
  targetWater: number | null;
  startSeconds: number;
  durationSeconds: number;
  estimated: boolean;
  kind: "pour" | "wait" | "drain";
};

export function parseClockMarks(value: string): number[] {
  return Array.from(value.matchAll(/(\d{1,3}):(\d{2})/g), (match) => {
    const minutes = Number(match[1]);
    const seconds = Number(match[2]);
    return seconds < 60 ? minutes * 60 + seconds : Number.NaN;
  }).filter(Number.isFinite);
}

function parseWaterGrams(value: string): number | null {
  const match = value.match(/(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : null;
}

/** Only explicit durations: a flow rate such as 6g/초 is not a duration. */
export function stepDuration(step: Step, previousTarget = 0, target = previousTarget): number | null {
  if (Number.isFinite(step.durationSeconds) && step.durationSeconds! > 0) return step.durationSeconds!;
  const marks = parseClockMarks(step.time);
  if (marks.length > 1 && marks[1] > marks[0]) return marks[1] - marks[0];
  const seconds = step.desc.match(/(\d+(?:\.\d+)?)\s*초\s*(?:간|대기|기다|동안)/);
  if (seconds && Number(seconds[1]) > 0) return Number(seconds[1]);
  const rate = step.desc.match(/(\d+(?:\.\d+)?)\s*(?:g|ml)\s*\/\s*초/);
  if (rate && Number(rate[1]) > 0 && target > previousTarget) return (target - previousTarget) / Number(rate[1]);
  return null;
}

export function parseDescriptionWaterTarget(value: string, totalWater: number): number | null {
  const rangeMatches = Array.from(value.matchAll(/(\d+(?:\.\d+)?)\s*[-–~]\s*(\d+(?:\.\d+)?)\s*(?:g|ml)\b/gi));
  if (rangeMatches.length) return Number(rangeMatches.at(-1)![2]);

  const targetMatches = Array.from(value.matchAll(/(\d+(?:\.\d+)?)\s*(?:g|ml)\s*(?:까지|목표|누적|총량)/gi));
  if (targetMatches.length) return Number(targetMatches.at(-1)![1]);

  const leadingTargetMatches = Array.from(value.matchAll(/(?:누적|총)\s*(\d+(?:\.\d+)?)\s*(?:g|ml)\b/gi));
  if (leadingTargetMatches.length) return Number(leadingTargetMatches.at(-1)![1]);

  const percentMatch = value.match(/(?:총\s*)?(\d+(?:\.\d+)?)\s*%\s*까지/i);
  if (percentMatch) return Math.round((totalWater * Number(percentMatch[1])) / 100);

  return null;
}

/**
 * Builds a monotonic phase schedule from partially structured recipe times.
 * Known timestamps remain authoritative; gaps between them are interpolated and
 * trailing unknown phases use a conservative 35-second fallback.
 */
export function buildStepStartTimes(steps: Step[], totalWater = 0): number[] {
  if (!steps.length) return [0];

  const candidates = steps.map((step, index) => index === 0 ? 0 : (parseClockMarks(step.time)[0] ?? null));
  for (let index = 1; index < steps.length; index += 1) {
    if (candidates[index] != null) continue;
    const previousMarks = parseClockMarks(steps[index - 1].time);
    if (previousMarks.length > 1) candidates[index] = previousMarks.at(-1)!;
    if (candidates[index] == null && candidates[index - 1] != null) {
      const previousTarget = index > 1 ? parseWaterGrams(steps[index - 2].water) ?? 0 : 0;
      const target = parseWaterGrams(steps[index - 1].water) ?? parseDescriptionWaterTarget(steps[index - 1].desc, totalWater) ?? previousTarget;
      const duration = stepDuration(steps[index - 1], previousTarget, target);
      if (duration != null) candidates[index] = candidates[index - 1]! + duration;
    }
  }

  const anchors = [{ index: 0, seconds: 0 }];
  for (let index = 1; index < steps.length; index += 1) {
    const seconds = candidates[index];
    const previous = anchors.at(-1)!;
    if (seconds != null && seconds > previous.seconds) anchors.push({ index, seconds });
  }

  const starts = Array.from<number>({ length: steps.length }).fill(0);
  for (let anchorIndex = 0; anchorIndex < anchors.length - 1; anchorIndex += 1) {
    const from = anchors[anchorIndex];
    const to = anchors[anchorIndex + 1];
    const stepSpan = to.index - from.index;
    const timeSpan = to.seconds - from.seconds;
    for (let index = from.index; index <= to.index; index += 1) {
      starts[index] = Math.round(from.seconds + (timeSpan * (index - from.index)) / stepSpan);
    }
  }

  const lastAnchor = anchors.at(-1)!;
  starts[lastAnchor.index] = lastAnchor.seconds;
  for (let index = lastAnchor.index + 1; index < steps.length; index += 1) {
    starts[index] = starts[index - 1] + FALLBACK_STEP_SECONDS;
  }

  return starts;
}

export function prepareBrewSteps(steps: Step[], totalWater: number): TimedBrewStep[] {
  const source = steps.length > 0
    ? steps
    : [{ time: "0:00", water: `${totalWater}g`, desc: "목표 물량까지 일정하게 부어주세요." }];
  const starts = buildStepStartTimes(source, totalWater);

  let previousTarget: number | null = null;
  return source.map((step, index) => {
    const parsedTarget = parseWaterGrams(step.water);
    const describedTarget = parseDescriptionWaterTarget(step.desc, totalWater);
    const targetWater = parsedTarget
      ?? describedTarget
      ?? previousTarget
      ?? (index === source.length - 1 && /(?:목표|마무리|완료)/.test(step.desc) ? totalWater : null);
    const duration = stepDuration(step, previousTarget ?? 0, targetWater ?? 0);
    if (targetWater != null) previousTarget = targetWater;
    const nextExplicit = source[index + 1] && parseClockMarks(source[index + 1].time).length > 0;
    const knownStart = index === 0 || parseClockMarks(step.time).length > 0 || source.slice(0, index).every((item) => stepDuration(item) != null);

    return {
      time: step.time.trim() || `단계 ${index + 1}`,
      water: step.water.trim() || (index === source.length - 1 ? `${totalWater}g` : "물량 유지"),
      desc: step.desc.trim() || (index === 0 ? "첫 물줄기를 시작하세요." : "다음 푸어를 이어가세요."),
      targetWater,
      startSeconds: starts[index],
      durationSeconds: index < source.length - 1 ? starts[index + 1] - starts[index] : duration ?? FALLBACK_STEP_SECONDS,
      estimated: !knownStart || (duration == null && !nextExplicit),
      kind: step.kind ?? (/배수|드로우다운/.test(step.desc) ? "drain" : /대기|기다|일시정지|스월/.test(step.desc) ? "wait" : "pour"),
    };
  });
}

export function brewSessionDuration(steps: Step[], totalWater = 0): number {
  if (!steps.length) return 180;
  const starts = buildStepStartTimes(steps, totalWater);
  const lastMarks = parseClockMarks(steps.at(-1)?.time ?? "");
  const explicitEnd = lastMarks.length > 1 ? lastMarks.at(-1)! : null;
  const last = prepareBrewSteps(steps, totalWater).at(-1)!;
  const inferredEnd = starts.at(-1)! + last.durationSeconds;
  return Math.max(1, explicitEnd != null && explicitEnd > starts.at(-1)! ? explicitEnd : inferredEnd);
}

export function buildBrewPlan(steps: Step[], totalWater: number, notes = ""): TimedBrewStep[] {
  const plan = prepareBrewSteps(steps, totalWater);
  const last = plan.at(-1)!;
  const end = last.startSeconds + last.durationSeconds;
  const drawdown = notes.match(/(?:드로우다운|총 추출 시간)[^.!?\n]{0,25}?(\d{1,2}:\d{2})/);
  const finish = drawdown ? parseClockMarks(drawdown[1])[0] : null;
  if (finish != null && finish > end) {
    plan.push({ time: formatBrewClock(end), water: `${totalWater}g`, desc: "물을 더 붓지 말고 배수를 기다려 주세요.", kind: "drain", startSeconds: end, durationSeconds: finish - end, targetWater: totalWater, estimated: /약/.test(drawdown![0]) });
  }
  return plan;
}

export function stepIndexAtElapsed(steps: Pick<TimedBrewStep, "startSeconds">[], elapsedSeconds: number): number {
  let activeIndex = 0;
  for (let index = 1; index < steps.length; index += 1) {
    if (elapsedSeconds < steps[index].startSeconds) break;
    activeIndex = index;
  }
  return activeIndex;
}

export function formatBrewClock(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}
