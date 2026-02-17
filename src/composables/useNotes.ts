import { ref, watch } from "vue";

const STORAGE_KEY = "lent-days-notes";

function loadAll(): Record<number, string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore corrupt data
  }
  return {};
}

function saveAll(notes: Record<number, string>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

const allNotes = ref<Record<number, string>>(loadAll());

export function useNotes(day: number) {
  const text = ref(allNotes.value[day] ?? "");

  watch(text, (val) => {
    if (val.trim()) {
      allNotes.value[day] = val;
    } else {
      delete allNotes.value[day];
    }
    saveAll(allNotes.value);
  });

  return { text };
}

export function hasNote(day: number): boolean {
  return !!(allNotes.value[day]?.trim());
}
