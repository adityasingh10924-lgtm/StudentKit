export type AttendanceResult =
  | {
      valid: true;
      percentage: number;
      needed: number | null;
      onTrack: boolean;
      unreachable: boolean;
    }
  | { valid: false; error: string };

export type GradeRow = {
  id: string;
  name: string;
  grade: string;
  credits: string;
};

export type GpaResult =
  | { valid: true; gpa: number; totalCredits: number }
  | { valid: false; error: string };

export type PercentageResult =
  | {
      valid: true;
      percentage: number;
      remaining: number;
      percentageFormatted: string;
      remainingFormatted: string;
    }
  | { valid: false; error: string };

export type CountdownResult =
  | { valid: true; days: number }
  | { valid: false; error: string };

export type WordStats = {
  words: number;
  characters: number;
  readingMinutes: number;
};

export function parseFiniteNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (trimmed === "") return null;
  const value = Number(trimmed);
  return Number.isFinite(value) ? value : null;
}

export function formatDecimal(value: number, maxDecimals = 6): string {
  const normalized = Number(value.toFixed(maxDecimals));
  return String(normalized === 0 ? 0 : normalized);
}

export function calculateAttendance(
  attendedRaw: string,
  totalRaw: string,
  targetRaw: string
): AttendanceResult {
  const attended = parseFiniteNumber(attendedRaw);
  const total = parseFiniteNumber(totalRaw);
  const goal = parseFiniteNumber(targetRaw);

  if (attended === null || total === null || goal === null) {
    return { valid: false, error: "Enter valid numeric values for all fields." };
  }
  if (!Number.isInteger(attended) || !Number.isInteger(total)) {
    return { valid: false, error: "Classes attended and total classes must be whole numbers." };
  }
  if (total <= 0) {
    return { valid: false, error: "Total classes held must be greater than zero." };
  }
  if (attended < 0) {
    return { valid: false, error: "Classes attended cannot be negative." };
  }
  if (attended > total) {
    return {
      valid: false,
      error: "Classes attended cannot exceed total classes held.",
    };
  }
  if (goal <= 0 || goal > 100) {
    return { valid: false, error: "Target attendance must be between 1 and 100." };
  }

  const percentage = (attended / total) * 100;

  if (goal === 100) {
    if (attended === total) {
      return { valid: true, percentage: 100, needed: 0, onTrack: true, unreachable: false };
    }
    return { valid: true, percentage, needed: null, onTrack: false, unreachable: true };
  }

  const deficit = goal * total - 100 * attended;
  const needed = deficit <= 1e-9 ? 0 : Math.max(0, Math.ceil((deficit - 1e-9) / (100 - goal)));

  return {
    valid: true,
    percentage,
    needed,
    onTrack: needed === 0,
    unreachable: false,
  };
}

export function calculateGpa(rows: GradeRow[], cumulative: boolean): GpaResult {
  const unit = cumulative ? "semester" : "subject";
  const scoreLabel = cumulative ? "SGPA" : "grade point";

  if (rows.length === 0) {
    return { valid: false, error: `Add at least one ${unit} to calculate GPA.` };
  }

  let totalCredits = 0;
  let weightedPoints = 0;

  for (const row of rows) {
    if (!row.name.trim()) {
      return { valid: false, error: `Enter a name for every ${unit}.` };
    }

    const grade = parseFiniteNumber(row.grade);
    if (grade === null) {
      return { valid: false, error: `Enter a valid numeric ${scoreLabel} for every ${unit}.` };
    }
    if (grade < 0 || grade > 10) {
      return { valid: false, error: `Each ${scoreLabel} must be between 0 and 10.` };
    }

    const credits = parseFiniteNumber(row.credits);
    if (credits === null) {
      return { valid: false, error: `Enter valid numeric credits for every ${unit}.` };
    }
    if (credits <= 0) {
      return { valid: false, error: `Credits must be greater than zero for every ${unit}.` };
    }

    totalCredits += credits;
    weightedPoints += grade * credits;
  }

  if (!Number.isFinite(totalCredits) || totalCredits <= 0 || !Number.isFinite(weightedPoints)) {
    return { valid: false, error: "Values are too large to calculate accurately." };
  }

  const gpa = weightedPoints / totalCredits;
  if (!Number.isFinite(gpa)) {
    return { valid: false, error: "Values are too large to calculate accurately." };
  }

  return {
    valid: true,
    gpa,
    totalCredits: Number(totalCredits.toFixed(6)),
  };
}

export function calculatePercentage(
  obtainedRaw: string,
  maximumRaw: string
): PercentageResult {
  const obtained = parseFiniteNumber(obtainedRaw);
  const maximum = parseFiniteNumber(maximumRaw);

  if (obtained === null || maximum === null) {
    return { valid: false, error: "Enter valid numeric values for both fields." };
  }
  if (maximum <= 0) {
    return { valid: false, error: "Maximum marks must be greater than zero." };
  }
  if (obtained < 0) {
    return { valid: false, error: "Marks obtained cannot be negative." };
  }
  if (obtained > maximum) {
    return {
      valid: false,
      error: "Marks obtained cannot exceed maximum marks.",
    };
  }

  const percentage = (obtained / maximum) * 100;
  const remaining = maximum - obtained;

  if (!Number.isFinite(percentage) || !Number.isFinite(remaining)) {
    return { valid: false, error: "Values are too large to calculate accurately." };
  }

  const safePercentage = percentage === 0 ? 0 : percentage;
  const safeRemaining = Number(remaining.toFixed(6));

  return {
    valid: true,
    percentage: safePercentage,
    remaining: safeRemaining === 0 ? 0 : safeRemaining,
    percentageFormatted: `${safePercentage.toFixed(2)}%`,
    remainingFormatted: formatDecimal(remaining, 6),
  };
}

export function calculateCountdownDays(
  dateStr: string,
  today: Date = new Date()
): CountdownResult {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) {
    return { valid: false, error: "Choose a valid exam date." };
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  const targetDate = new Date(Date.UTC(year, month - 1, day));
  if (
    targetDate.getUTCFullYear() !== year ||
    targetDate.getUTCMonth() !== month - 1 ||
    targetDate.getUTCDate() !== day
  ) {
    return { valid: false, error: "Choose a valid calendar date." };
  }

  const todayUtc = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const days = Math.round((targetDate.getTime() - todayUtc) / 86_400_000);

  return { valid: true, days: days === 0 ? 0 : days };
}

export function calculateWordStats(text: string): WordStats {
  const trimmed = text.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const characters = text.length;
  const readingMinutes = Math.ceil(words / 200);
  return { words, characters, readingMinutes };
}
