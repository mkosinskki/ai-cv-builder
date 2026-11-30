<script setup>
const settings = defineModel({ required: true })

defineProps({
    isOpen: { type: Boolean, default: false },
    hasTailoredCv: { type: Boolean, default: false },
})

const emit = defineEmits(['close', 'export-backup', 'import-backup', 'clear-tailored', 'reset-all'])

const showApiKey = ref(false)

function resetRules() {
    settings.value.customRules = DEFAULT_AI_RULES
}

function handleImportFile(event) {
    const file = event.target.files?.[0]
    if (!file) return

    emit('import-backup', file)
    event.target.value = ''
}

function confirmClearTailored() {
    if (window.confirm('Usunąć wygenerowaną wersję pod ofertę? Twoja główna Baza pozostanie nietknięta.')) {
        emit('clear-tailored')
        emit('close')
    }
}

function confirmResetAll() {
    if (window.confirm('Czy na pewno usunąć zarówno Moją Bazę, jak i Wersję pod ofertę? Klucz API oraz ustawienia zostaną zachowane.')) {
        emit('reset-all')
        emit('close')
    }
}
</script>

<template>
    <div v-if="isOpen"
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px] print:hidden"
        @click.self="emit('close')">
        <div class="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div class="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">
                <div>
                    <h2 class="text-base font-bold text-slate-900">Ustawienia</h2>
                    <p class="text-xs text-slate-500">Zapisywane automatycznie tylko w tej przeglądarce</p>
                </div>
                <button type="button"
                    class="rounded-lg px-2.5 py-1.5 text-sm font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    @click="emit('close')">
                    ✕
                </button>
            </div>

            <div class="space-y-6 p-6">
                <section class="space-y-3">
                    <h3 class="text-xs font-bold uppercase tracking-wider text-slate-700">
                        Połączenie z Gemini
                    </h3>

                    <div>
                        <label class="mb-1 block text-xs font-medium text-slate-700">Klucz API (Google AI
                            Studio)</label>
                        <div class="flex items-center gap-2">
                            <input v-model="settings.apiKey" :type="showApiKey ? 'text' : 'password'"
                                placeholder="AIzaSy..." autocomplete="off"
                                class="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none">
                            <button type="button"
                                class="shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                                @click="showApiKey = !showApiKey">
                                {{ showApiKey ? 'Ukryj' : 'Pokaż' }}
                            </button>
                        </div>
                        <p class="mt-1 text-[11px] text-slate-500">
                            Klucz jest zapisywany wyłącznie na Twoim urządzeniu.
                        </p>
                    </div>

                    <div>
                        <label class="mb-1 block text-xs font-medium text-slate-700">Model AI</label>
                        <select v-model="settings.model"
                            class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none">
                            <option v-for="model in GEMINI_MODELS" :key="model.id" :value="model.id">
                                {{ model.label }}
                            </option>
                        </select>
                    </div>
                </section>

                <section class="space-y-2.5 border-t border-slate-100 pt-5">
                    <div>
                        <h3 class="text-xs font-bold uppercase tracking-wider text-slate-700">
                            Kopia zapasowa CV
                        </h3>
                        <p class="mt-0.5 text-xs text-slate-500">
                            Zapisz swoje dane do pliku, aby przenieść je na inny komputer lub zabezpieczyć na później.
                        </p>
                    </div>
                    <div class="flex flex-wrap items-center gap-2">
                        <button type="button"
                            class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                            @click="emit('export-backup')">
                            Zapisz kopię zapasową
                        </button>
                        <label
                            class="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                            <span>Wczytaj kopię</span>
                            <input type="file" accept="application/json" class="hidden" @change="handleImportFile">
                        </label>
                    </div>
                </section>

                <section class="space-y-3 border-t border-slate-100 pt-5">
                    <div>
                        <h3 class="text-xs font-bold uppercase tracking-wider text-slate-700">
                            Czyszczenie danych
                        </h3>
                        <p class="mt-0.5 text-xs text-slate-500">
                            Klucz Gemini API oraz ustawienia pozostają nienaruszone.
                        </p>
                    </div>

                    <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <button type="button" :disabled="!hasTailoredCv"
                            class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            @click="confirmClearTailored">
                            Usuń wersję pod ofertę
                        </button>

                        <button type="button"
                            class="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
                            @click="confirmResetAll">
                            Wyczyść Bazę i ofertę
                        </button>
                    </div>
                </section>

                <details class="border-t border-slate-100 pt-5">
                    <summary
                        class="cursor-pointer select-none text-xs font-bold uppercase tracking-wider text-slate-500 hover:text-slate-800">
                        Zaawansowane: instrukcje dla AI
                    </summary>
                    <div class="mt-3 space-y-2">
                        <div class="flex justify-end">
                            <button type="button"
                                class="text-xs font-medium text-slate-600 hover:text-slate-900 hover:underline"
                                @click="resetRules">
                                Przywróć domyślne
                            </button>
                        </div>
                        <textarea v-model="settings.customRules" rows="7"
                            class="w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-[11px] leading-relaxed text-slate-800 focus:border-slate-900 focus:outline-none" />
                    </div>
                </details>
            </div>
        </div>
    </div>
</template>