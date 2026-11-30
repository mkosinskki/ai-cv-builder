<script setup>
const cv = defineModel({ required: true })

const openSection = ref('header')
const draggedIndex = ref(null)
const dropTargetSlot = ref(null)
const armedDragIndex = ref(null)

const STANDARD_SECTION_DEFS = [
    { key: 'summary', label: 'Podsumowanie zawodowe', create: () => '' },
    {
        key: 'skills',
        label: 'Umiejętności',
        create: () => [{ categoryName: 'Główne umiejętności', items: ['Komunikacja', 'Organizacja pracy'] }],
    },
    {
        key: 'experience',
        label: 'Doświadczenie zawodowe',
        create: () => [{ role: 'Stanowisko', company: 'Nazwa firmy', period: '01.2025 – obecnie', highlights: ['Kluczowe osiągnięcie.'] }],
    },
    {
        key: 'projects',
        label: 'Wybrane projekty',
        create: () => [{ name: 'Nazwa projektu', techStack: ['Nuxt', 'Tailwind CSS'], url: '', highlights: ['Opis rozwiązania.'] }],
    },
    {
        key: 'education',
        label: 'Wykształcenie',
        create: () => [{ degree: 'Kierunek / Tytuł', institution: 'Nazwa uczelni', period: '10.2023 – obecnie', details: '' }],
    },
    {
        key: 'languages',
        label: 'Języki obce',
        create: () => [{ name: 'Polski', level: 'Ojczysty' }, { name: 'Angielski', level: 'B2' }],
    },
    {
        key: 'clause',
        label: 'Klauzula RODO',
        create: () =>
            'Wyrażam zgodę na przetwarzanie moich danych osobowych dla potrzeb niezbędnych do realizacji procesu rekrutacji zgodnie z Rozporządzeniem Parlamentu Europejskiego i Rady (UE) 2016/679 (RODO).',
    },
]

const missingStandardSections = computed(() =>
    STANDARD_SECTION_DEFS.filter((def) => cv.value[def.key] === null || cv.value[def.key] === undefined)
)

const visibleDropSlot = computed(() => {
    const source = draggedIndex.value
    const target = dropTargetSlot.value
    if (source === null || target === null) return null
    if (target === source || target === source + 1) return null
    return target
})

function findCustomSectionIndex(sectionId) {
    return (cv.value.customSections || []).findIndex((section) => section.id === sectionId)
}

function getSectionMeta(sectionId) {
    const standard = STANDARD_SECTION_DEFS.find((def) => def.key === sectionId)
    if (standard) {
        let subtitle = ''
        if (sectionId === 'summary') subtitle = `${(cv.value.summary || '').length} znaków`
        else if (Array.isArray(cv.value[sectionId])) subtitle = `${cv.value[sectionId].length} pozycji`
        return { title: standard.label, subtitle, isCustom: false }
    }

    const customIndex = findCustomSectionIndex(sectionId)
    if (customIndex !== -1) {
        const custom = cv.value.customSections[customIndex]
        return {
            title: custom.title || 'Własna sekcja',
            subtitle: custom.layout === 'bullets' ? 'Lista punktów' : 'Wpisy z datami',
            isCustom: true,
        }
    }

    return { title: sectionId, subtitle: '', isCustom: false }
}

function toggleSection(sectionId) {
    openSection.value = openSection.value === sectionId ? '' : sectionId
}

function resolveDropSlot(index, event) {
    const rect = event.currentTarget.getBoundingClientRect()
    const midpointY = rect.top + rect.height / 2
    return event.clientY < midpointY ? index : index + 1
}

function handleDragStart(index, event) {
    draggedIndex.value = index
    openSection.value = ''
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', String(index))
}

function handleDragOver(index, event) {
    if (draggedIndex.value === null) return
    dropTargetSlot.value = resolveDropSlot(index, event)
}

function handleDrop() {
    const sourceIndex = draggedIndex.value
    const targetSlot = visibleDropSlot.value

    if (sourceIndex === null || targetSlot === null) {
        resetDragState()
        return
    }

    const order = cv.value.sectionOrder
    const [moved] = order.splice(sourceIndex, 1)
    const insertIndex = sourceIndex < targetSlot ? targetSlot - 1 : targetSlot
    order.splice(insertIndex, 0, moved)
    resetDragState()
}

function resetDragState() {
    armedDragIndex.value = null
    draggedIndex.value = null
    dropTargetSlot.value = null
}

function addStandardSection(def) {
    ensureProfileSection(cv.value, def.key, def.create())
    openSection.value = def.key
}

function removeStandardSection(key) {
    cv.value[key] = null
    if (cv.value.sectionOrder) {
        cv.value.sectionOrder = cv.value.sectionOrder.filter((id) => id !== key)
    }
    if (openSection.value === key) {
        openSection.value = ''
    }
}

function addCustomSection(layout) {
    if (!cv.value.customSections) cv.value.customSections = []
    if (!cv.value.sectionOrder) cv.value.sectionOrder = []

    const id = `custom-${Date.now()}`
    if (layout === 'bullets') {
        cv.value.customSections.push({
            id,
            title: 'Certyfikaty i kursy',
            layout: 'bullets',
            items: ['Nazwa kursu lub uprawnienia'],
        })
    } else {
        cv.value.customSections.push({
            id,
            title: 'Wolontariat i działalność',
            layout: 'entries',
            entries: [
                {
                    heading: 'Rola / Aktywność',
                    subheading: 'Organizacja',
                    period: '01.2025 – obecnie',
                    highlights: ['Krótki opis obowiązków.'],
                },
            ],
        })
    }
    cv.value.sectionOrder.push(id)
    openSection.value = id
}

function removeCustomSectionById(sectionId) {
    cv.value.customSections = (cv.value.customSections || []).filter((section) => section.id !== sectionId)
    cv.value.sectionOrder = (cv.value.sectionOrder || []).filter((id) => id !== sectionId)
    if (openSection.value === sectionId) {
        openSection.value = ''
    }
}
</script>

<template>
    <div class="pb-4">
        <EditorHeaderSection v-model="cv" :is-open="openSection === 'header'" @toggle="toggleSection('header')" />

        <TransitionGroup v-if="cv.sectionOrder?.length" name="section-list" tag="div" class="mt-1.5">
            <div v-for="(sectionId, sIndex) in cv.sectionOrder" :key="sectionId" class="relative py-1.5"
                @dragover.prevent="handleDragOver(sIndex, $event)" @drop.prevent="handleDrop">
                <div v-if="visibleDropSlot === sIndex"
                    class="pointer-events-none absolute inset-x-1 top-0 z-10 flex -translate-y-1/2 items-center">
                    <span class="h-2.5 w-2.5 shrink-0 rounded-full bg-slate-900" />
                    <span class="h-0.5 flex-1 rounded-full bg-slate-900" />
                </div>

                <section :draggable="armedDragIndex === sIndex"
                    class="overflow-hidden rounded-xl border bg-white transition-all duration-150" :class="[
                        openSection === sectionId ? 'border-slate-300 shadow-xs' : 'border-slate-200',
                        draggedIndex === sIndex ? 'scale-[0.99] border-dashed border-slate-400 bg-slate-50 opacity-60' : '',
                    ]" @dragstart="handleDragStart(sIndex, $event)" @dragend="resetDragState"
                    @mouseup="armedDragIndex = null">
                    <div class="group flex items-center justify-between gap-2 px-3.5 py-3 transition hover:bg-slate-50"
                        @click="toggleSection(sectionId)">
                        <div class="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5">
                            <span title="Przeciągnij, aby zmienić kolejność"
                                class="hidden cursor-grab select-none text-sm leading-none text-slate-300 transition hover:text-slate-600 active:cursor-grabbing sm:inline"
                                @mousedown="armedDragIndex = sIndex" @click.stop>
                                ⋮⋮
                            </span>
                            <div class="min-w-0 flex-1">
                                <h2 class="truncate text-sm font-semibold text-slate-900">
                                    {{ getSectionMeta(sectionId).title }}
                                </h2>
                                <p class="text-xs text-slate-500">
                                    {{ getSectionMeta(sectionId).subtitle }}
                                </p>
                            </div>
                        </div>

                        <div class="flex shrink-0 items-center gap-0.5">
                            <div
                                class="flex items-center gap-0.5 sm:opacity-60 sm:transition sm:group-hover:opacity-100">
                                <button type="button" title="Przesuń sekcję wyżej" :disabled="sIndex === 0"
                                    :class="EDITOR_ICON_BTN_CLASS" @click.stop="moveItem(cv.sectionOrder, sIndex, -1)">
                                    ↑
                                </button>
                                <button type="button" title="Przesuń sekcję niżej"
                                    :disabled="sIndex === cv.sectionOrder.length - 1" :class="EDITOR_ICON_BTN_CLASS"
                                    @click.stop="moveItem(cv.sectionOrder, sIndex, 1)">
                                    ↓
                                </button>
                            </div>
                            <button type="button" class="ml-1.5 text-xs font-medium text-slate-500"
                                @click.stop="toggleSection(sectionId)">
                                {{ openSection === sectionId ? 'Zwiń ▲' : 'Edytuj ▼' }}
                            </button>
                        </div>
                    </div>

                    <EditorStandardSection v-if="openSection === sectionId && STANDARD_SECTION_KEYS.includes(sectionId)"
                        v-model="cv" :section-id="sectionId" @remove="removeStandardSection(sectionId)" />

                    <EditorCustomSection
                        v-else-if="openSection === sectionId && findCustomSectionIndex(sectionId) !== -1"
                        v-model="cv.customSections[findCustomSectionIndex(sectionId)]"
                        @remove="removeCustomSectionById(sectionId)" />
                </section>

                <div v-if="sIndex === cv.sectionOrder.length - 1 && visibleDropSlot === cv.sectionOrder.length"
                    class="pointer-events-none absolute inset-x-1 bottom-0 z-10 flex translate-y-1/2 items-center">
                    <span class="h-2.5 w-2.5 shrink-0 rounded-full bg-slate-900" />
                    <span class="h-0.5 flex-1 rounded-full bg-slate-900" />
                </div>
            </div>
        </TransitionGroup>

        <section v-if="cv.clause !== null && cv.clause !== undefined"
            class="mt-1.5 overflow-hidden rounded-xl border bg-white transition"
            :class="openSection === 'clause' ? 'border-slate-300 shadow-xs' : 'border-slate-200'">
            <button type="button"
                class="flex w-full items-center justify-between px-4 py-3.5 text-left transition hover:bg-slate-50"
                @click="toggleSection('clause')">
                <div>
                    <h2 class="text-sm font-semibold text-slate-900">Klauzula RODO</h2>
                    <p class="text-xs text-slate-500">Stopka prawna na dole strony</p>
                </div>
                <span class="text-xs font-medium text-slate-500">
                    {{ openSection === 'clause' ? 'Zwiń ▲' : 'Edytuj ▼' }}
                </span>
            </button>

            <div v-if="openSection === 'clause'" class="space-y-3 border-t border-slate-100 bg-slate-50/50 p-4">
                <textarea v-model="cv.clause" rows="3"
                    class="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs leading-relaxed text-slate-800 focus:border-slate-900 focus:outline-none" />
                <div class="flex justify-end">
                    <button type="button" class="text-xs font-medium text-red-600 hover:underline"
                        @click="removeStandardSection('clause')">
                        Usuń całą sekcję
                    </button>
                </div>
            </div>
        </section>

        <div class="mt-3 space-y-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4">
            <div v-if="missingStandardSections.length" class="space-y-2 border-b border-slate-200 pb-3">
                <p class="text-xs font-semibold text-slate-700">Dodaj sekcję standardową</p>
                <div class="flex flex-wrap gap-1.5">
                    <button v-for="def in missingStandardSections" :key="def.key" type="button"
                        class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        @click="addStandardSection(def)">
                        + {{ def.label }}
                    </button>
                </div>
            </div>

            <div>
                <p class="text-xs font-semibold text-slate-700">Dodaj własną sekcję</p>
                <p class="mt-0.5 text-[11px] text-slate-500">
                    Np. Prawo jazdy, Certyfikaty, Kursy, Wolontariat, Zainteresowania
                </p>
                <div class="mt-2.5 grid grid-cols-2 gap-2">
                    <button type="button"
                        class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                        @click="addCustomSection('bullets')">
                        + Lista punktów
                    </button>
                    <button type="button"
                        class="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100"
                        @click="addCustomSection('entries')">
                        + Wpisy z datami
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.section-list-move {
    transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}
</style>