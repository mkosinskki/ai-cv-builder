<script setup>
const section = defineModel({ required: true })

const emit = defineEmits(['remove'])

const openIndex = ref(null)

function toggleEntry(index) {
    openIndex.value = openIndex.value === index ? null : index
}

function moveEntry(index, direction) {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= section.value.entries.length) return
    moveItem(section.value.entries, index, direction)

    if (openIndex.value === index) openIndex.value = targetIndex
    else if (openIndex.value === targetIndex) openIndex.value = index
}

function removeEntry(index) {
    section.value.entries.splice(index, 1)
    if (openIndex.value === index) openIndex.value = null
    else if (openIndex.value !== null && openIndex.value > index) openIndex.value -= 1
}

function addEntry() {
    section.value.entries.push({
        heading: 'Nowy wpis',
        subheading: '',
        period: '',
        highlights: ['Opis wpisu.'],
    })
    openIndex.value = section.value.entries.length - 1
}
</script>

<template>
    <div class="space-y-3.5 border-t border-slate-100 bg-slate-50/50 p-4">
        <div>
            <label class="mb-1 block text-xs font-medium text-slate-700">Nazwa sekcji w CV</label>
            <input v-model="section.title" :class="EDITOR_INPUT_CLASS">
        </div>

        <div v-if="section.layout === 'bullets'">
            <label class="mb-1 block text-xs font-medium text-slate-700">Pozycje (Enter = nowy punkt)</label>
            <textarea :value="arrayToLines(section.items)" rows="4"
                class="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs leading-relaxed text-slate-900 focus:border-slate-900 focus:outline-none"
                @input="section.items = linesToArray($event.target.value)" />
        </div>

        <div v-else class="space-y-2.5">
            <div v-for="(entry, eIndex) in section.entries" :key="eIndex"
                class="overflow-hidden rounded-lg border border-slate-200 bg-white">
                <div class="flex cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 transition hover:bg-slate-50"
                    @click="toggleEntry(eIndex)">
                    <div class="min-w-0 flex-1">
                        <p class="truncate text-xs font-semibold text-slate-900">
                            {{ entry.heading || `Wpis #${eIndex + 1}` }}
                        </p>
                        <p v-if="entry.subheading || entry.period" class="truncate text-[11px] text-slate-500">
                            {{ [entry.subheading, entry.period].filter(Boolean).join(' · ') }}
                        </p>
                    </div>
                    <div class="flex shrink-0 items-center gap-0.5">
                        <button type="button" :disabled="eIndex === 0" :class="EDITOR_ICON_BTN_CLASS"
                            @click.stop="moveEntry(eIndex, -1)">
                            ↑
                        </button>
                        <button type="button" :disabled="eIndex === section.entries.length - 1"
                            :class="EDITOR_ICON_BTN_CLASS" @click.stop="moveEntry(eIndex, 1)">
                            ↓
                        </button>
                        <button type="button" class="ml-1 text-xs font-medium text-slate-500"
                            @click.stop="toggleEntry(eIndex)">
                            {{ openIndex === eIndex ? 'Zwiń ▲' : 'Edytuj ▼' }}
                        </button>
                    </div>
                </div>

                <div v-if="openIndex === eIndex" class="space-y-2.5 border-t border-slate-100 p-3.5">
                    <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input v-model="entry.heading" placeholder="Tytuł / Rola" :class="EDITOR_INPUT_CLASS">
                        <input v-model="entry.subheading" placeholder="Organizacja (opcjonalnie)"
                            :class="EDITOR_INPUT_CLASS">
                    </div>
                    <input v-model="entry.period" placeholder="Okres (opcjonalnie)" :class="EDITOR_INPUT_CLASS">
                    <textarea :value="arrayToLines(entry.highlights)" rows="3"
                        placeholder="Opis (Enter = nowy punkt)..."
                        class="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs leading-relaxed text-slate-900 focus:border-slate-900 focus:outline-none"
                        @input="entry.highlights = linesToArray($event.target.value)" />
                    <div class="flex justify-end">
                        <button type="button" class="text-xs text-red-600 hover:underline" @click="removeEntry(eIndex)">
                            Usuń wpis
                        </button>
                    </div>
                </div>
            </div>

            <button type="button"
                class="w-full rounded-lg border border-dashed border-slate-300 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                @click="addEntry">
                + Dodaj wpis
            </button>
        </div>

        <div class="flex justify-end pt-1">
            <button type="button" class="text-xs font-medium text-red-600 hover:underline" @click="emit('remove')">
                Usuń całą sekcję
            </button>
        </div>
    </div>
</template>