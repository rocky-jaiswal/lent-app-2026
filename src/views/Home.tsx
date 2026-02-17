import { defineComponent, ref, onMounted, onUnmounted, Transition } from "vue";
import { useLentDay } from "../composables/useLentDay";
import { MeditationCard } from "../components/MeditationCard";
import { ScriptureModal } from "../components/ScriptureModal";
import { parseReference, fetchPassage, type ScripturePassage } from "../utils/scripture";

export default defineComponent({
  name: "Home",
  setup() {
    const {
      currentDay,
      currentIndex,
      hasPrev,
      hasNext,
      isToday,
      goToPrev,
      goToNext,
      goToToday,
      totalDays,
      formattedDate,
      direction,
    } = useLentDay();

    const passage = ref<ScripturePassage | null>(null);
    const loading = ref(false);

    const onScripture = async (reference: string) => {
      const parsed = parseReference(reference);
      if (!parsed) return;

      loading.value = true;
      passage.value = null;
      try {
        passage.value = await fetchPassage(parsed);
      } finally {
        loading.value = false;
      }
    };

    const closeModal = () => {
      passage.value = null;
      loading.value = false;
    };

    // Keyboard navigation
    const onKeydown = (e: KeyboardEvent) => {
      if (passage.value || loading.value) return; // modal is open
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        goToPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goToNext();
      }
    };

    onMounted(() => window.addEventListener("keydown", onKeydown));
    onUnmounted(() => window.removeEventListener("keydown", onKeydown));

    // Swipe gestures
    let touchStartX = 0;
    let touchStartY = 0;

    const onTouchStart = (e: TouchEvent) => {
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    };

    const onTouchEnd = (e: TouchEvent) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      const absDx = Math.abs(dx);
      const absDy = Math.abs(dy);

      // Must be a horizontal swipe: > 50px and more horizontal than vertical
      if (absDx > 50 && absDx > absDy * 1.5) {
        if (dx < 0) goToNext(); // swipe left = next
        else goToPrev(); // swipe right = prev
      }
    };

    const transitionName = () => {
      if (direction.value > 0) return "slide-left";
      if (direction.value < 0) return "slide-right";
      return "slide-left";
    };

    return () => (
      <div onTouchstart={onTouchStart} onTouchend={onTouchEnd}>
        <Transition name={transitionName()} mode="out-in">
          <MeditationCard
            key={currentIndex.value}
            day={currentDay.value}
            formattedDate={formattedDate.value}
            totalDays={totalDays}
            hasPrev={hasPrev.value}
            hasNext={hasNext.value}
            isToday={isToday.value}
            onPrev={goToPrev}
            onNext={goToNext}
            onToday={goToToday}
            onScripture={onScripture}
          />
        </Transition>
        <ScriptureModal passage={passage.value} loading={loading.value} onClose={closeModal} />
      </div>
    );
  },
});
