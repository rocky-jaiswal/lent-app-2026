import { defineComponent, type PropType, Transition } from "vue";
import type { ScripturePassage } from "../utils/scripture";

export const ScriptureModal = defineComponent({
  name: "ScriptureModal",
  props: {
    passage: { type: Object as PropType<ScripturePassage | null>, default: null },
    loading: { type: Boolean, default: false },
  },
  emits: ["close"],
  setup(props, { emit }) {
    const onBackdropClick = (e: MouseEvent) => {
      if (e.target === e.currentTarget) emit("close");
    };

    const onKeydown = (e: KeyboardEvent) => {
      if (e.key === "Escape") emit("close");
    };

    return () => {
      const show = props.loading || props.passage;
      return (
        <Transition
          enterActiveClass="transition-opacity duration-300"
          enterFromClass="opacity-0"
          enterToClass="opacity-100"
          leaveActiveClass="transition-opacity duration-300"
          leaveFromClass="opacity-100"
          leaveToClass="opacity-0"
        >
          {show && (
            <div
              class="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 backdrop-blur-sm p-4"
              onClick={onBackdropClick}
              onKeydown={onKeydown}
              tabindex={0}
              ref={(el) => {
                if (el instanceof HTMLElement) el.focus();
              }}
            >
              <div class="bg-card-bg border border-card-border rounded-2xl shadow-lg w-full max-w-lg max-h-[80vh] flex flex-col overflow-hidden">
                {/* Header */}
                <div class="flex items-center justify-between px-5 py-4 border-b border-card-border">
                  <h3 class="font-scripture text-lg text-taupe">
                    {props.passage?.reference ?? "Loading..."}
                  </h3>
                  <button
                    class="p-1.5 rounded-full hover:bg-bg transition-colors text-muted"
                    onClick={() => emit("close")}
                    aria-label="Close"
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
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>

                {/* Content */}
                <div class="px-5 py-4 overflow-y-auto">
                  {props.loading ? (
                    <p class="text-center text-muted py-8">Loading passage...</p>
                  ) : props.passage && props.passage.verses.length > 0 ? (
                    <div class="space-y-4">
                      {props.passage.verses.map((v) => (
                        <p key={v.number} class="font-scripture text-base leading-relaxed text-fg">
                          <sup class="text-xs text-muted mr-1">{v.number}</sup>
                          {v.text}
                        </p>
                      ))}
                    </div>
                  ) : (
                    <p class="text-center text-muted py-8">Passage not found.</p>
                  )}
                </div>
              </div>
            </div>
          )}
        </Transition>
      );
    };
  },
});
