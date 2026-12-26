import { useRef, useState } from "react";
import { X } from "lucide-react";
import {
  calculateAttendance,
  calculateCountdownDays,
  calculateGpa,
  calculatePercentage,
  calculateWordStats,
  formatDecimal,
  type GradeRow,
} from "../calculators.ts";
import type { ToolId } from "../seoData.ts";

function NumberField({
  label,
  value,
  onChange,
  min = 0,
  max,
  step = 1,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  min?: number;
  max?: number;
  step?: number | "any";
}) {
  return (
    <label className="field">
      <span>{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

function Result({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="result">
      <span>{label}</span>
      <strong>{value}</strong>
      {note && <small>{note}</small>}
    </div>
  );
}

export function AttendanceTool() {
  const [attended, setAttended] = useState("36");
  const [total, setTotal] = useState("45");
  const [target, setTarget] = useState("75");
  const result = calculateAttendance(attended, total, target);
  return (
    <div className="tool-body">
      <p className="muted">Enter the classes you have attended and the total classes held so far.</p>
      <div className="fields">
        <NumberField label="Classes attended" value={attended} onChange={setAttended} />
        <NumberField label="Total classes held" value={total} onChange={setTotal} />
        <NumberField
          label="Target attendance (%)"
          value={target}
          onChange={setTarget}
          min={1}
          max={100}
          step="any"
        />
      </div>
      {result.valid ? (
        <div className="result-grid">
          <Result
            label="Your attendance"
            value={`${result.percentage.toFixed(2)}%`}
            note={result.onTrack ? "You have reached your target." : "You are below your target."}
          />
          {result.unreachable ? (
            <Result
              label="Status"
              value="Unreachable"
              note="Since at least one class was missed, 100% attendance can no longer be reached."
            />
          ) : (
            <Result
              label={result.onTrack ? "Status" : "Classes to attend"}
              value={result.onTrack ? "On track" : `${result.needed}`}
              note={
                result.onTrack
                  ? "No additional classes needed to reach this target."
                  : "Attend these consecutively, without missing any."
              }
            />
          )}
        </div>
      ) : (
        <p className="error" role="alert">
          {result.error}
        </p>
      )}
      <p className="formula-note">
        Assumption: you attend every upcoming class. The calculation does not account for cancelled
        classes.
      </p>
    </div>
  );
}

const gradeOptions = ["10", "9", "8", "7", "6", "5", "4", "0"];

function createInitialRows(cumulative: boolean): GradeRow[] {
  if (cumulative) {
    return [
      { id: "semester-1", name: "Semester 1", grade: "8.45", credits: "20" },
      { id: "semester-2", name: "Semester 2", grade: "8.80", credits: "22" },
      { id: "semester-3", name: "Semester 3", grade: "9.25", credits: "20" },
    ];
  }
  return [
    { id: "subject-1", name: "Subject 1", grade: "9", credits: "4" },
    { id: "subject-2", name: "Subject 2", grade: "8", credits: "3" },
    { id: "subject-3", name: "Subject 3", grade: "9", credits: "3" },
  ];
}

export function GradeTool({ cumulative }: { cumulative: boolean }) {
  const unit = cumulative ? "semester" : "subject";
  const unitTitle = cumulative ? "Semester" : "Subject";
  const nextCounterRef = useRef(4);
  const [rows, setRows] = useState<GradeRow[]>(() => createInitialRows(cumulative));

  const update = (id: string, key: "name" | "grade" | "credits", value: string) =>
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, [key]: value } : row)));

  const add = () => {
    const n = nextCounterRef.current++;
    setRows((prev) => [
      ...prev,
      {
        id: `${unit}-${n}`,
        name: `${unitTitle} ${n}`,
        grade: cumulative ? "8.00" : "8",
        credits: cumulative ? "20" : "3",
      },
    ]);
  };

  const remove = (id: string) => setRows((prev) => prev.filter((row) => row.id !== id));
  const result = calculateGpa(rows, cumulative);

  return (
    <div className="tool-body">
      <p className="muted">
        {cumulative
          ? "Add each semester's SGPA and total semester credits to calculate an approximate cumulative GPA."
          : "Enter each subject's grade point and credit value. This uses a credit-weighted GPA formula."}
      </p>
      <div className="subject-list">
        {rows.map((row, i) => {
          const labelPrefix = `${unitTitle} ${i + 1}`;
          return (
            <div className="subject-row" key={row.id}>
              <input
                aria-label={`${labelPrefix} name`}
                placeholder={`${unitTitle} name`}
                value={row.name}
                onChange={(e) => update(row.id, "name", e.target.value)}
              />
              {cumulative ? (
                <input
                  aria-label={`${labelPrefix} SGPA`}
                  type="number"
                  min="0"
                  max="10"
                  step="0.01"
                  placeholder="SGPA"
                  value={row.grade}
                  onChange={(e) => update(row.id, "grade", e.target.value)}
                />
              ) : (
                <select
                  aria-label={`${labelPrefix} grade point`}
                  value={row.grade}
                  onChange={(e) => update(row.id, "grade", e.target.value)}
                >
                  {gradeOptions.map((g) => (
                    <option key={g} value={g}>
                      {g} points
                    </option>
                  ))}
                </select>
              )}
              <input
                aria-label={`${labelPrefix} credits`}
                type="number"
                min="0.5"
                step="0.5"
                placeholder="Credits"
                value={row.credits}
                onChange={(e) => update(row.id, "credits", e.target.value)}
              />
              <button
                type="button"
                className="icon-button remove"
                onClick={() => remove(row.id)}
                aria-label={`Remove ${row.name.trim() || labelPrefix}`}
              >
                <X size={16} />
              </button>
            </div>
          );
        })}
      </div>
      <button type="button" className="secondary-button" onClick={add}>
        + Add {unit}
      </button>
      {result.valid ? (
        <div className="result-grid">
          <Result
            label={cumulative ? "Estimated CGPA" : "Your SGPA"}
            value={result.gpa.toFixed(2)}
            note="Weighted by credits"
          />
          <Result label="Total credits" value={formatDecimal(result.totalCredits)} />
        </div>
      ) : (
        <p className="error" role="alert">
          {result.error}
        </p>
      )}
      <p className="formula-note">
        Formula: Σ ({cumulative ? "SGPA" : "grade point"} × credits) ÷ Σ credits. Confirm your
        institution's grading rules before relying on this result.
      </p>
    </div>
  );
}

export function PercentageTool() {
  const [obtained, setObtained] = useState("420");
  const [maximum, setMaximum] = useState("500");
  const result = calculatePercentage(obtained, maximum);
  return (
    <div className="tool-body">
      <p className="muted">Enter your marks to calculate the percentage.</p>
      <div className="fields">
        <NumberField label="Marks obtained" value={obtained} onChange={setObtained} step="any" />
        <NumberField label="Maximum marks" value={maximum} onChange={setMaximum} step="any" />
      </div>
      {result.valid ? (
        <div className="result-grid">
          <Result label="Your percentage" value={result.percentageFormatted} />
          <Result label="Marks remaining" value={result.remainingFormatted} />
        </div>
      ) : (
        <p className="error" role="alert">
          {result.error}
        </p>
      )}
    </div>
  );
}

export function CountdownTool() {
  const [date, setDate] = useState("");
  const result = date ? calculateCountdownDays(date) : null;
  return (
    <div className="tool-body">
      <p className="muted">Choose your exam date to see how much preparation time remains.</p>
      <label className="field">
        <span>Exam date</span>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </label>
      {result &&
        (result.valid ? (
          <div className="result-grid">
            <Result
              label="Countdown"
              value={
                result.days < 0
                  ? `${Math.abs(result.days)} ${Math.abs(result.days) === 1 ? "day" : "days"} ago`
                  : result.days === 0
                    ? "Today!"
                    : `${result.days} ${result.days === 1 ? "day" : "days"}`
              }
              note={
                result.days < 0
                  ? "This date has already passed."
                  : "Make every study session count."
              }
            />
          </div>
        ) : (
          <p className="error" role="alert">
            {result.error}
          </p>
        ))}
    </div>
  );
}

export function WordTool() {
  const [text, setText] = useState("");
  const { words, characters, readingMinutes } = calculateWordStats(text);
  return (
    <div className="tool-body">
      <p className="muted">Paste or type your assignment, essay or notes below.</p>
      <textarea
        className="word-area"
        aria-label="Text to analyze"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Start typing or paste your text here..."
      />
      <div className="result-grid three">
        <Result label="Words" value={String(words)} />
        <Result label="Characters" value={String(characters)} />
        <Result label="Reading time" value={`${readingMinutes} min`} />
      </div>
      <button type="button" className="secondary-button" onClick={() => setText("")}>
        Clear text
      </button>
    </div>
  );
}

export function ToolCalculator({ id }: { id: ToolId }) {
  switch (id) {
    case "attendance":
      return <AttendanceTool />;
    case "cgpa":
      return <GradeTool cumulative />;
    case "sgpa":
      return <GradeTool cumulative={false} />;
    case "percentage":
      return <PercentageTool />;
    case "countdown":
      return <CountdownTool />;
    case "wordcount":
      return <WordTool />;
  }
}
