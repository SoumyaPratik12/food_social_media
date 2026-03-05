import { useEffect, useMemo, useState } from "react";
import { normalizeStep } from "../utils/recipeDisplay";

export default function CookingMode({ recipeTitle, steps, prepTime, cookTime, servingSize }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [minutesInput, setMinutesInput] = useState(5);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [running, setRunning] = useState(false);

  const totalSteps = steps.length;
  const currentStep = steps[stepIndex];

  useEffect(() => {
    if (!running || secondsLeft <= 0) return;
    const timer = setInterval(() => {
      setSecondsLeft((previous) => previous - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [running, secondsLeft]);

  useEffect(() => {
    if (secondsLeft <= 0 && running) {
      setRunning(false);
    }
  }, [secondsLeft, running]);

  const timerText = useMemo(() => {
    const minutes = Math.floor(secondsLeft / 60);
    const seconds = secondsLeft % 60;
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }, [secondsLeft]);

  const startTimer = () => {
    const value = Number(minutesInput);
    if (!Number.isFinite(value) || value <= 0) return;
    setSecondsLeft(Math.floor(value * 60));
    setRunning(true);
  };

  const stopTimer = () => setRunning(false);

  const resetTimer = () => {
    setRunning(false);
    setSecondsLeft(0);
  };

  if (!steps.length) {
    return (
      <main className="app-container page-section">
        <div className="card p-6">
          <h1 className="text-2xl font-semibold text-slate-900">Cooking Mode</h1>
          <p className="mt-2 text-sm text-slate-600">No steps are available for this recipe.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white px-4 py-6 sm:px-6 sm:py-8">
      <section className="mx-auto flex h-full w-full max-w-4xl flex-col gap-6">
        <header className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Cooking Mode</p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900">{recipeTitle}</h1>
          <div className="mt-3 flex flex-wrap gap-2 text-xs">
            <span className="tag">Prep {prepTime} min</span>
            <span className="tag">Cook {cookTime} min</span>
            <span className="tag">Serves {servingSize}</span>
          </div>
        </header>

        <section className="card flex-1 p-6 sm:p-8">
          <p className="text-sm font-medium text-slate-500">
            Step {stepIndex + 1} of {totalSteps}
          </p>
          <p className="mt-4 text-2xl leading-relaxed text-slate-900 sm:text-3xl">
            {normalizeStep(currentStep)}
          </p>
        </section>

        <section className="card p-5">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Timer</h2>
          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="w-full sm:max-w-xs">
              <span className="mb-1 block text-xs font-medium text-slate-600">Minutes</span>
              <input
                type="number"
                min={1}
                value={minutesInput}
                onChange={(event) => setMinutesInput(event.target.value)}
                className="field"
              />
            </label>
            <button type="button" onClick={startTimer} className="btn-primary">
              Start Timer
            </button>
            <button type="button" onClick={stopTimer} className="btn-secondary">
              Stop
            </button>
            <button type="button" onClick={resetTimer} className="btn-secondary">
              Reset
            </button>
            <p className="text-xl font-semibold text-slate-900">{timerText}</p>
          </div>
        </section>

        <footer className="card p-5">
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setStepIndex((prev) => Math.max(prev - 1, 0))}
              disabled={stepIndex === 0}
            >
              Previous
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => setStepIndex((prev) => Math.min(prev + 1, totalSteps - 1))}
              disabled={stepIndex === totalSteps - 1}
            >
              Next
            </button>
          </div>
        </footer>
      </section>
    </main>
  );
}
