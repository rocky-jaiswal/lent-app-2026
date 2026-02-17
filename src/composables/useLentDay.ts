import { ref, computed } from "vue";
import planData from "../plan.json";
import type { LentPlan, LentDay } from "../types/plan";

const plan = planData as LentPlan;

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function getTodayIndex(): number {
  const today = formatDate(new Date());
  const idx = plan.days.findIndex((d) => d.date === today);
  if (idx >= 0) return idx;

  // Outside range — find closest boundary
  const todayDate = new Date();
  const firstDate = parseLocalDate(plan.days[0].date);
  const lastDate = parseLocalDate(plan.days[plan.days.length - 1].date);

  if (todayDate < firstDate) return 0;
  if (todayDate > lastDate) return plan.days.length - 1;

  // Shouldn't reach here, but fallback to 0
  return 0;
}

const currentIndex = ref(getTodayIndex());

/** Direction of navigation for transition animations: 1 = forward, -1 = backward */
const direction = ref(0);

export function useLentDay() {
  const currentDay = computed<LentDay>(() => plan.days[currentIndex.value]);
  const hasPrev = computed(() => currentIndex.value > 0);
  const hasNext = computed(() => currentIndex.value < plan.days.length - 1);

  const isToday = computed(() => {
    const today = formatDate(new Date());
    return currentDay.value.date === today;
  });

  const todayIndex = computed(() => getTodayIndex());

  const goToPrev = () => {
    if (hasPrev.value) {
      direction.value = -1;
      currentIndex.value--;
    }
  };
  const goToNext = () => {
    if (hasNext.value) {
      direction.value = 1;
      currentIndex.value++;
    }
  };
  const goToToday = () => {
    const target = getTodayIndex();
    if (target !== currentIndex.value) {
      direction.value = target > currentIndex.value ? 1 : -1;
      currentIndex.value = target;
    }
  };

  const totalDays = plan.days.length;

  const formattedDate = computed(() => {
    const date = parseLocalDate(currentDay.value.date);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  });

  return {
    currentDay,
    currentIndex,
    hasPrev,
    hasNext,
    isToday,
    todayIndex,
    goToPrev,
    goToNext,
    goToToday,
    totalDays,
    formattedDate,
    direction,
    planMeta: plan.meta,
  };
}
