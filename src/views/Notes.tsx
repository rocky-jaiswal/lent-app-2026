import { defineComponent, ref, computed, nextTick } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useNotes } from "../composables/useNotes";
import { useLentDay } from "../composables/useLentDay";

export default defineComponent({
  name: "Notes",
  setup() {
    const route = useRoute();
    const router = useRouter();
    const { currentDay } = useLentDay();

    const day = computed(() => Number(route.params.day));
    const { text } = useNotes(day.value);

    const textarea = ref<HTMLTextAreaElement | null>(null);
    const showPreview = ref(false);

    const goBack = () => router.push("/");

    // Simple markdown-ish rendering: bold, italic, headers, lists
    const rendered = computed(() => {
      return text.value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/^### (.+)$/gm, '<h3 class="text-base font-semibold mt-3 mb-1">$1</h3>')
        .replace(/^## (.+)$/gm, '<h2 class="text-lg font-semibold mt-3 mb-1">$1</h2>')
        .replace(/^# (.+)$/gm, '<h1 class="text-xl font-semibold mt-3 mb-1">$1</h1>')
        .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
        .replace(/\*(.+?)\*/g, "<em>$1</em>")
        .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc">$1</li>')
        .replace(/\n/g, "<br>");
    });

    // Toolbar helpers — wrap selection or insert at cursor
    const wrap = (before: string, after: string) => {
      const el = textarea.value;
      if (!el) return;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const selected = text.value.substring(start, end);
      const replacement = before + (selected || "text") + after;
      text.value = text.value.substring(0, start) + replacement + text.value.substring(end);
      nextTick(() => {
        el.focus();
        el.selectionStart = start + before.length;
        el.selectionEnd = start + before.length + (selected || "text").length;
      });
    };

    const insertLine = (prefix: string) => {
      const el = textarea.value;
      if (!el) return;
      const pos = el.selectionStart;
      // Find start of current line
      const lineStart = text.value.lastIndexOf("\n", pos - 1) + 1;
      text.value = text.value.substring(0, lineStart) + prefix + text.value.substring(lineStart);
      nextTick(() => {
        el.focus();
        el.selectionStart = el.selectionEnd = pos + prefix.length;
      });
    };

    return () => (
      <div class="space-y-4">
        {/* Header */}
        <div class="flex items-center gap-3">
          <button
            onClick={goBack}
            class="p-2 rounded-full hover:bg-card-bg transition-colors"
            aria-label="Back"
          >
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <div class="flex-1">
            <h2 class="font-handwritten text-2xl text-taupe">Day {day.value} Notes</h2>
            <p class="text-xs text-muted">{currentDay.value.theme}</p>
          </div>
        </div>

        {/* Toolbar */}
        <div class="flex items-center gap-1 px-1">
          <button
            class="px-2.5 py-1 text-xs rounded-md hover:bg-card-bg text-muted hover:text-fg transition-colors font-bold"
            onClick={() => wrap("**", "**")}
            title="Bold"
          >
            B
          </button>
          <button
            class="px-2.5 py-1 text-xs rounded-md hover:bg-card-bg text-muted hover:text-fg transition-colors italic"
            onClick={() => wrap("*", "*")}
            title="Italic"
          >
            I
          </button>
          <button
            class="px-2.5 py-1 text-xs rounded-md hover:bg-card-bg text-muted hover:text-fg transition-colors"
            onClick={() => insertLine("## ")}
            title="Heading"
          >
            H
          </button>
          <button
            class="px-2.5 py-1 text-xs rounded-md hover:bg-card-bg text-muted hover:text-fg transition-colors"
            onClick={() => insertLine("- ")}
            title="List item"
          >
            &bull; List
          </button>

          <div class="flex-1" />

          <button
            class={[
              "px-2.5 py-1 text-xs rounded-md transition-colors",
              showPreview.value
                ? "bg-card-bg text-fg"
                : "text-muted hover:bg-card-bg hover:text-fg",
            ]}
            onClick={() => (showPreview.value = !showPreview.value)}
          >
            {showPreview.value ? "Edit" : "Preview"}
          </button>
        </div>

        {/* Editor / Preview */}
        <div class="rounded-2xl border border-card-border bg-card-bg shadow-sm overflow-hidden">
          {showPreview.value ? (
            <div
              class="p-5 min-h-[300px] font-body text-sm leading-relaxed text-fg prose-warm"
              innerHTML={rendered.value || '<span class="text-muted italic">No notes yet...</span>'}
            />
          ) : (
            <textarea
              ref={textarea}
              v-model={text.value}
              onInput={(e: Event) => {
                text.value = (e.target as HTMLTextAreaElement).value;
              }}
              value={text.value}
              class="w-full min-h-[300px] p-5 bg-transparent font-body text-sm leading-relaxed text-fg placeholder:text-muted resize-y outline-none"
              placeholder="Write your reflections, prayers, thoughts..."
              spellcheck={true}
            />
          )}
        </div>

        <p class="text-xs text-muted text-center">
          Notes are saved automatically to your device.
        </p>
      </div>
    );
  },
});
