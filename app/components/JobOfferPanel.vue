<script setup>
const MATCH_THRESHOLD_HIGH = 75
const MATCH_THRESHOLD_MEDIUM = 50
const UPDATE_HIGHLIGHT_MS = 2500

const tailoredCv = defineModel({ default: null })
const jobOfferText = defineModel('jobOffer', { default: '' })
const refinementNote = defineModel('refinementNote', { default: '' })

defineProps({
  isGenerating: { type: Boolean, default: false },
  isRefining: { type: Boolean, default: false },
  isParsingTailored: { type: Boolean, default: false },
  hasBaseData: { type: Boolean, default: false },
})

const emit = defineEmits([
  'generate',
  'refine',
  'upload-tailored-pdf',
  'clear-tailored',
  'go-to-base',
  'go-to-design',
])

const subView = ref('offer')
const showKeywords = ref(false)
const showOfferEditor = ref(false)
const panelTopRef = ref(null)
const justUpdated = ref(false)

const matchTone = computed(() => {
  const score = tailoredCv.value?.matchScore || 0
  if (score >= MATCH_THRESHOLD_HIGH) {
    return {
      badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      bar: 'bg-emerald-600',
      label: 'Wysokie dopasowanie',
    }
  }
  if (score >= MATCH_THRESHOLD_MEDIUM) {
    return {
      badge: 'bg-amber-50 text-amber-800 border-amber-200',
      bar: 'bg-amber-500',
      label: 'Umiarkowane dopasowanie',
    }
  }
  return {
    badge: 'bg-rose-50 text-rose-800 border-rose-200',
    bar: 'bg-rose-500',
    label: 'Niskie dopasowanie',
  }
})

const hasKeywords = computed(() =>
  Boolean(tailoredCv.value?.matchedKeywords?.length || tailoredCv.value?.missingKeywords?.length)
)

const keywordsSummary = computed(() => {
  const matched = tailoredCv.value?.matchedKeywords?.length || 0
  const missing = tailoredCv.value?.missingKeywords?.length || 0
  return `${matched} pasujących · ${missing} brakujących`
})

watch(
  () => tailoredCv.value?.generatedAt,
  (newTime, oldTime) => {
    if (!newTime || newTime === oldTime) return
    subView.value = 'offer'
    showOfferEditor.value = false
    showKeywords.value = false
    justUpdated.value = true
    setTimeout(() => {
      justUpdated.value = false
    }, UPDATE_HIGHLIGHT_MS)

    nextTick(() => {
      panelTopRef.value?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    })
  }
)

function submitOffer() {
  if (!jobOfferText.value.trim()) return
  emit('generate')
}

function submitRefinement() {
  if (!refinementNote.value.trim()) return
  emit('refine')
}

function handleClearClick() {
  subView.value = 'offer'
  showOfferEditor.value = false
  showKeywords.value = false
  emit('clear-tailored')
}

function handleTailoredPdfChange(event) {
  const file = event.target.files?.[0]
  if (!file) return

  emit('upload-tailored-pdf', file)
  event.target.value = ''
}
</script>

<template>
  <div ref="panelTopRef" class="space-y-4 pb-6">
    <div v-if="tailoredCv" class="grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
      <button type="button" class="rounded-lg py-1.5 transition"
        :class="subView === 'offer' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'"
        @click="subView = 'offer'">
        Wynik i poprawki AI
      </button>
      <button type="button" class="rounded-lg py-1.5 transition"
        :class="subView === 'edit' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'"
        @click="subView = 'edit'">
        Edytuj ręcznie
      </button>
    </div>

    <template v-if="!tailoredCv">
      <div v-if="!hasBaseData" class="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        <p class="font-semibold">Twoja Baza jest jeszcze pusta</p>
        <p class="mt-1 leading-relaxed text-amber-800">
          Uzupełnij dane w kroku <strong>1. Moja Baza</strong>, aby dopasowywać CV do ofert, albo wgraj poniżej gotowy
          PDF tylko do szybkiej poprawki.
        </p>
        <button type="button"
          class="mt-3 rounded-lg bg-amber-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-800"
          @click="emit('go-to-base')">
          Przejdź do Mojej Bazy →
        </button>
      </div>

      <section class="space-y-3">
        <div>
          <label for="job-offer" class="block text-sm font-semibold text-slate-900">
            Wklej treść ogłoszenia o pracę
          </label>
          <p class="mt-0.5 text-xs text-slate-500">
            AI dopasuje CV z Twojej <strong>Mojej Bazy</strong> — oryginalne dane pozostaną bezpieczne.
          </p>
        </div>

        <textarea id="job-offer" v-model="jobOfferText" rows="8"
          placeholder="Wklej opis stanowiska, wymagania i mile widziane umiejętności..."
          class="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none" />

        <button type="button" :disabled="isGenerating || !jobOfferText.trim() || !hasBaseData"
          class="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-45"
          @click="submitOffer">
          {{ isGenerating ? 'Dopasowywanie CV przez AI...' : 'Dopasuj CV do tej oferty' }}
        </button>
      </section>

      <div
        class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5">
        <span class="text-xs font-medium text-slate-600">Chcesz tylko poprawić gotowy plik?</span>
        <label
          class="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-100">
          <span>{{ isParsingTailored ? 'Czytam PDF...' : 'Wgraj PDF' }}</span>
          <input type="file" accept="application/pdf" class="hidden" :disabled="isParsingTailored"
            @change="handleTailoredPdfChange">
        </label>
      </div>
    </template>

    <div v-else-if="subView === 'offer'" class="space-y-4 transition-opacity duration-200"
      :class="isGenerating ? 'pointer-events-none opacity-55' : ''">
      <section class="space-y-4 rounded-xl border border-slate-200 bg-white p-4 transition-all duration-300"
        :class="justUpdated ? 'ring-2 ring-emerald-500' : ''">
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <div class="flex items-center gap-2">
              <span class="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
              <p class="text-xs font-bold text-slate-900">
                Wersja robocza gotowa
                <span v-if="tailoredCv.generatedAt" class="font-normal text-slate-500">
                  ({{ tailoredCv.generatedAt }})
                </span>
              </p>
            </div>
            <p v-if="tailoredCv.header?.targetRole" class="mt-0.5 truncate text-xs text-slate-500">
              {{ tailoredCv.header.targetRole }}
            </p>
          </div>

          <button type="button"
            class="shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            @click="handleClearClick">
            Wyczyść
          </button>
        </div>

        <div v-if="tailoredCv.matchScore > 0" class="space-y-2 border-t border-slate-100 pt-3.5">
          <div class="flex items-center justify-between gap-2">
            <span class="text-xs font-semibold text-slate-800">
              {{ matchTone.label }}
            </span>
            <span class="rounded-full border px-2.5 py-0.5 text-xs font-bold" :class="matchTone.badge">
              {{ tailoredCv.matchScore }}% zgodności
            </span>
          </div>

          <div class="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div class="h-full rounded-full transition-all duration-300" :class="matchTone.bar"
              :style="{ width: `${tailoredCv.matchScore}%` }" />
          </div>

          <p v-if="tailoredCv.matchVerdict" class="text-xs leading-relaxed text-slate-600">
            {{ tailoredCv.matchVerdict }}
          </p>
        </div>

        <div v-if="tailoredCv.fitAlerts?.length" class="border-t border-slate-100 pt-3.5">
          <p class="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-rose-700">
            Warto wiedzieć (nie trafia do PDF)
          </p>
          <ul class="space-y-1 border-l-2 border-rose-300 pl-3 text-xs leading-relaxed text-slate-700">
            <li v-for="(alert, index) in tailoredCv.fitAlerts" :key="index">
              {{ alert }}
            </li>
          </ul>
        </div>

        <div v-if="hasKeywords" class="border-t border-slate-100 pt-3">
          <button type="button"
            class="flex w-full items-center justify-between text-left text-xs font-semibold text-slate-700 transition hover:text-slate-950"
            @click="showKeywords = !showKeywords">
            <span>
              Analiza słów kluczowych
              <span class="font-normal text-slate-500">({{ keywordsSummary }})</span>
            </span>
            <span class="text-[11px] text-slate-500">{{ showKeywords ? 'Zwiń ▲' : 'Pokaż ▼' }}</span>
          </button>

          <div v-if="showKeywords" class="mt-3 space-y-3">
            <div v-if="tailoredCv.matchedKeywords?.length">
              <p class="text-[11px] font-bold uppercase tracking-wide text-emerald-700">
                Dopasowane z Twojej Bazy
              </p>
              <div class="mt-1.5 flex flex-wrap gap-1.5">
                <span v-for="keyword in tailoredCv.matchedKeywords" :key="keyword"
                  class="rounded-md bg-emerald-50 px-2 py-0.5 text-xs text-emerald-800">
                  {{ keyword }}
                </span>
              </div>
            </div>

            <div v-if="tailoredCv.missingKeywords?.length">
              <p class="text-[11px] font-bold uppercase tracking-wide text-amber-700">
                Brakuje w Twojej Bazie
              </p>
              <div class="mt-1.5 flex flex-wrap gap-1.5">
                <span v-for="keyword in tailoredCv.missingKeywords" :key="keyword"
                  class="rounded-md bg-amber-50 px-2 py-0.5 text-xs text-amber-800">
                  {{ keyword }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="space-y-2.5 rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-4">
        <label for="ai-refinement" class="block text-xs font-bold text-indigo-950">
          Poproś AI o poprawkę tej wersji
        </label>
        <textarea id="ai-refinement" v-model="refinementNote" rows="3"
          placeholder="Np. Skróć opisy, żeby całość weszła na 1 stronę A4 / przetłumacz na angielski..."
          class="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none" />
        <button type="button" :disabled="isRefining || !refinementNote.trim()"
          class="w-full rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-45"
          @click="submitRefinement">
          {{ isRefining ? 'Wprowadzanie poprawek przez AI...' : 'Popraw z AI' }}
        </button>
      </section>

      <section class="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <button type="button"
          class="flex w-full items-center justify-between px-4 py-3 text-left transition hover:bg-slate-50"
          @click="showOfferEditor = !showOfferEditor">
          <div>
            <p class="text-xs font-semibold text-slate-900">Treść ogłoszenia o pracę</p>
            <p class="text-[11px] text-slate-500">Zmień ofertę lub wygeneruj CV od nowa z Bazy</p>
          </div>
          <span class="shrink-0 text-xs font-medium text-slate-500">
            {{ showOfferEditor ? 'Zwiń ▲' : 'Edytuj ▼' }}
          </span>
        </button>

        <div v-if="showOfferEditor" class="space-y-3 border-t border-slate-100 bg-slate-50/40 p-4">
          <textarea v-model="jobOfferText" rows="7" placeholder="Wklej nową treść ogłoszenia..."
            class="w-full rounded-lg border border-slate-300 bg-white p-3 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none" />

          <button type="button" :disabled="isGenerating || !jobOfferText.trim() || !hasBaseData"
            class="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-900 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
            @click="submitOffer">
            {{ isGenerating ? 'Generowanie od nowa...' : 'Wygeneruj od nowa z Bazy' }}
          </button>
        </div>
      </section>

      <button type="button"
        class="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        @click="emit('go-to-design')">
        Gotowe — przejdź do kroku 3: Wygląd →
      </button>
    </div>

    <div v-else class="space-y-3">
      <p class="rounded-lg bg-slate-100 px-3 py-2 text-[11px] text-slate-700">
        Zmiany poniżej dotyczą <strong>tylko tej wersji roboczej</strong>. Twoja główna Baza pozostaje bez zmian.
      </p>
      <CvEditorForm v-model="tailoredCv" />
      <button type="button"
        class="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
        @click="emit('go-to-design')">
        Gotowe — przejdź do kroku 3: Wygląd →
      </button>
    </div>
  </div>
</template>