import { defineComponent, type PropType } from "vue";
import { RouterLink } from "vue-router";
import type { LentDay } from "../types/plan";
import { useProgress } from "../composables/useProgress";
import { hasNote } from "../composables/useNotes";

const ScriptureRow = defineComponent({
  name: "ScriptureRow",
  props: {
    label: { type: String, required: true },
    reference: { type: String, required: true },
  },
  emits: ["tap"],
  setup(props, { emit }) {
    return () => (
      <div class="text-center">
        <div class="text-xs uppercase tracking-widest text-muted font-medium mb-1">
          {props.label}
        </div>
        <button
          class="font-scripture text-base text-fg underline decoration-card-border underline-offset-4 hover:decoration-taupe transition-colors cursor-pointer"
          onClick={() => emit("tap", props.reference)}
        >
          {props.reference}
        </button>
      </div>
    );
  },
});

export const MeditationCard = defineComponent({
  name: "MeditationCard",
  props: {
    day: { type: Object as PropType<LentDay>, required: true },
    formattedDate: { type: String, required: true },
    totalDays: { type: Number, required: true },
    hasPrev: Boolean,
    hasNext: Boolean,
    isToday: Boolean,
  },
  emits: ["prev", "next", "scripture", "today"],
  setup(props, { emit }) {
    const { isCompleted, toggle } = useProgress();
    const onScriptureTap = (ref: string) => emit("scripture", ref);

    return () => (
      <article class="rounded-2xl border border-card-border bg-card-bg p-6 shadow-sm space-y-6">
        {/* Date Navigation */}
        <div class="flex items-center justify-between">
          <button
            class="p-2 rounded-full hover:bg-bg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            disabled={!props.hasPrev}
            onClick={() => emit("prev")}
            aria-label="Previous day"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <div class="text-center">
            <div class="text-xs uppercase tracking-widest text-muted font-medium">
              Day {props.day.day} of {props.totalDays}
            </div>
            <div class="text-sm text-muted mt-0.5">{props.formattedDate}</div>
            {!props.isToday && (
              <button
                class="text-xs text-taupe underline underline-offset-2 mt-1 hover:text-fg transition-colors cursor-pointer"
                onClick={() => emit("today")}
              >
                Go to today
              </button>
            )}
          </div>
          <button
            class="p-2 rounded-full hover:bg-bg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            disabled={!props.hasNext}
            onClick={() => emit("next")}
            aria-label="Next day"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>

        {/* Theme — handwritten feel */}
        <h2 class="font-scripture text-3xl text-center text-fg leading-snug tracking-wide">
          {props.day.theme}
        </h2>

        {/* Tags */}
        <div class="flex flex-wrap justify-center gap-2">
          {props.day.tags.map((tag) => (
            <span
              key={tag}
              class="text-xs px-2.5 py-0.5 rounded-full bg-bg text-muted border border-card-border"
            >
              {tag}
            </span>
          ))}
        </div>

        <hr class="border-card-border" />

        {/* Scripture Readings */}
        <div class="space-y-4">
          <ScriptureRow
            label="Morning Psalm"
            reference={props.day.morningPsalm}
            onTap={onScriptureTap}
          />
          <ScriptureRow
            label="Meditation"
            reference={props.day.meditation}
            onTap={onScriptureTap}
          />
          <ScriptureRow
            label="Evening Psalm"
            reference={props.day.eveningPsalm}
            onTap={onScriptureTap}
          />
        </div>

        <hr class="border-card-border" />

        {/* Anchor Prayer — handwritten italic */}
        <blockquote class="font-handwritten text-center text-xl leading-relaxed text-taupe px-4">
          &ldquo;{props.day.anchorPrayer}&rdquo;
        </blockquote>

        <hr class="border-card-border" />

        {/* Audio Bible — links to YouTube */}
        <div class="text-center text-sm text-muted">
          <span class="font-medium">Audio Bible</span>
          <span class="mx-1.5">&middot;</span>
          <a
            href={`https://www.youtube.com/results?search_query=${encodeURIComponent(props.day.audioBible + " audio bible")}`}
            target="_blank"
            rel="noopener noreferrer"
            class="underline decoration-card-border underline-offset-4 hover:decoration-taupe transition-colors"
          >
            {props.day.audioBible}
          </a>
        </div>

        <hr class="border-card-border" />

        {/* Actions: Notes + Mark Complete */}
        <div class="flex items-center justify-center gap-6">
          <RouterLink
            to={`/notes/${props.day.day}`}
            class="flex items-center gap-1.5 text-sm text-muted hover:text-fg transition-colors"
          >
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
            <span>{hasNote(props.day.day) ? "View notes" : "Add notes"}</span>
          </RouterLink>

          <button
            class="flex items-center gap-1.5 hover:text-fg transition-colors cursor-pointer group"
            onClick={() => toggle(props.day.day)}
          >
            <span
              class={[
                "w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all",
                isCompleted(props.day.day)
                  ? "bg-sage border-sage text-card-bg"
                  : "border-card-border group-hover:border-taupe",
              ]}
            >
              {isCompleted(props.day.day) && (
                <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </span>
            <span class="text-sm text-muted">
              {isCompleted(props.day.day) ? "Done" : "Complete"}
            </span>
          </button>
        </div>
      </article>
    );
  },
});
