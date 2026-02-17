import { reactive } from "vue";

const STORAGE_KEY = "lent-days-progress";

function loadProgress(): Set<number> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return new Set(JSON.parse(raw) as number[]);
  } catch {
    // ignore corrupt data
  }
  return new Set();
}

function saveProgress(days: Set<number>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...days]));
}

const completed = reactive(loadProgress());

export function useProgress() {
  const isCompleted = (day: number) => completed.has(day);

  const toggle = (day: number) => {
    if (completed.has(day)) {
      completed.delete(day);
    } else {
      completed.add(day);
    }
    saveProgress(completed);
  };

  const completedCount = () => completed.size;

  return { isCompleted, toggle, completedCount };
}
