<script setup>
const cv = defineModel({ required: true })

defineProps({
    sectionId: { type: String, required: true },
})

const emit = defineEmits(['remove'])

const openIndex = ref(null)

function toggleItem(index) {
    openIndex.value = openIndex.value === index ? null : index
}

function moveListItem(list, index, direction) {
    const targetIndex = index + direction
    if (targetIndex < 0 || targetIndex >= list.length) return
    moveItem(list, index, direction)

    if (openIndex.value === index) openIndex.value = targetIndex
    else if (openIndex.value === targetIndex) openIndex.value = index
}

function removeListItem(list, index) {
    list.splice(index, 1)
    if (openIndex.value === index) openIndex.value = null
    else if (openIndex.value !== null && openIndex.value > index) openIndex.value -= 1
}

function addSkillGroup() {
    cv.value.skills.push({ categoryName: 'Nowa kategoria', items: [] })
}

function addExperience() {
    cv.value.experience.push({
        role: 'Stanowisko',
        company: 'Nazwa firmy',
        period: '01.2025 – obecnie',
        highlights: ['Kluczowe osiągnięcie z mierzalnym efektem.'],
    })
    openIndex.value = cv.value.experience.length - 1
}

function addProject() {
    cv.value.projects.push({
        name: 'Nazwa projektu',
        techStack: ['Nuxt', 'Tailwind CSS'],
        url: '',
        highlights: ['Opis rozwiązania technicznego.'],
    })
    openIndex.value = cv.value.projects.length - 1
}

function addEducation() {
    cv.value.education.push({
        degree: 'Kierunek / Tytuł',
        institution: 'Nazwa uczelni',
        period: '10.2023 – obecnie',
        details: '',
    })
    openIndex.value = cv.value.education.length - 1
}

function addLanguage() {
    cv.value.languages.push({ name: 'Język', level: 'B2' })
}
</script>

<template>
    <div v-if="sectionId === 'summary'" class="space-y-3 border-t border-slate-100 bg-slate-50/50 p-4">
        <textarea v-model="cv.summary" rows="5" placeholder="Krótki opis Twojego doświadczenia i kierunku..."
            class="w-full rounded-lg border border-slate-300 bg-white p-3 text-sm leading-relaxed text-slate-900 focus:border-slate-900 focus:outline-none" />
        <div class="flex justify-end">
            <button type="button" class="text-xs font-medium text-red-600 hover:underline" @click="emit('remove')">
                Usuń całą sekcję
            </button>
        </div>
    </div>

    <div v-else-if="sectionId === 'skills'" class="space-y-3 border-t border-slate-100 bg-slate-50/50 p-4">
        <div v-for="(group, index) in cv.skills" :key="index"
            class="space-y-2.5 rounded-lg border border-slate-200 bg-white p-3.5">
            <div class="flex items-center gap-1.5">
                <input v-model="group.categoryName" placeholder="Kategoria (np. Frontend)"
                    class="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-slate-900 focus:outline-none">
                <button type="button" :disabled="index === 0" :class="EDITOR_ICON_BTN_CLASS"
                    @click="moveItem(cv.skills, index, -1)">
                    ↑
                </button>
                <button type="button" :disabled="index === cv.skills.length - 1" :class="EDITOR_ICON_BTN_CLASS"
                    @click="moveItem(cv.skills, index, 1)">
                    ↓
                </button>
                <button type="button" class="px-1 text-xs text-red-600 hover:underline"
                    @click="cv.skills.splice(index, 1)">
                    Usuń
                </button>
            </div>
            <input :value="arrayToComma(group.items)" placeholder="Elementy oddzielone przecinkiem..."
                class="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 focus:border-slate-900 focus:outline-none"
                @change="group.items = commaToArray($event.target.value)">
        </div>

        <button type="button"
            class="w-full rounded-lg border border-dashed border-slate-300 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            @click="addSkillGroup">
            + Dodaj kategorię
        </button>
        <div class="flex justify-end pt-1">
            <button type="button" class="text-xs font-medium text-red-600 hover:underline" @click="emit('remove')">
                Usuń całą sekcję
            </button>
        </div>
    </div>

    <div v-else-if="sectionId === 'experience'" class="space-y-2.5 border-t border-slate-100 bg-slate-50/50 p-4">
        <div v-for="(exp, index) in cv.experience" :key="index"
            class="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div class="flex cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 transition hover:bg-slate-50"
                @click="toggleItem(index)">
                <div class="min-w-0 flex-1">
                    <p class="truncate text-xs font-semibold text-slate-900">
                        {{ exp.role || `Pozycja #${index + 1}` }}
                    </p>
                    <p v-if="exp.company || exp.period" class="truncate text-[11px] text-slate-500">
                        {{ [exp.company, exp.period].filter(Boolean).join(' · ') }}
                    </p>
                </div>
                <div class="flex shrink-0 items-center gap-0.5">
                    <button type="button" :disabled="index === 0" :class="EDITOR_ICON_BTN_CLASS"
                        @click.stop="moveListItem(cv.experience, index, -1)">
                        ↑
                    </button>
                    <button type="button" :disabled="index === cv.experience.length - 1" :class="EDITOR_ICON_BTN_CLASS"
                        @click.stop="moveListItem(cv.experience, index, 1)">
                        ↓
                    </button>
                    <button type="button" class="ml-1 text-xs font-medium text-slate-500"
                        @click.stop="toggleItem(index)">
                        {{ openIndex === index ? 'Zwiń ▲' : 'Edytuj ▼' }}
                    </button>
                </div>
            </div>

            <div v-if="openIndex === index" class="space-y-3 border-t border-slate-100 p-3.5">
                <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                        <label class="mb-1 block text-xs font-medium text-slate-700">Stanowisko</label>
                        <input v-model="exp.role" :class="EDITOR_INPUT_CLASS">
                    </div>
                    <div>
                        <label class="mb-1 block text-xs font-medium text-slate-700">Firma</label>
                        <input v-model="exp.company" :class="EDITOR_INPUT_CLASS">
                    </div>
                </div>
                <div>
                    <label class="mb-1 block text-xs font-medium text-slate-700">Okres</label>
                    <input v-model="exp.period" :class="EDITOR_INPUT_CLASS">
                </div>
                <div>
                    <label class="mb-1 block text-xs font-medium text-slate-700">Punkty (Enter = nowy punkt)</label>
                    <textarea :value="arrayToLines(exp.highlights)" rows="4"
                        class="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs leading-relaxed text-slate-900 focus:border-slate-900 focus:outline-none"
                        @input="exp.highlights = linesToArray($event.target.value)" />
                </div>
                <div class="flex justify-end">
                    <button type="button" class="text-xs text-red-600 hover:underline"
                        @click="removeListItem(cv.experience, index)">
                        Usuń pozycję
                    </button>
                </div>
            </div>
        </div>

        <button type="button"
            class="w-full rounded-lg border border-dashed border-slate-300 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            @click="addExperience">
            + Dodaj doświadczenie
        </button>
        <div class="flex justify-end pt-1">
            <button type="button" class="text-xs font-medium text-red-600 hover:underline" @click="emit('remove')">
                Usuń całą sekcję
            </button>
        </div>
    </div>

    <div v-else-if="sectionId === 'projects'" class="space-y-2.5 border-t border-slate-100 bg-slate-50/50 p-4">
        <div v-for="(project, index) in cv.projects" :key="index"
            class="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div class="flex cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 transition hover:bg-slate-50"
                @click="toggleItem(index)">
                <div class="min-w-0 flex-1">
                    <p class="truncate text-xs font-semibold text-slate-900">
                        {{ project.name || `Projekt #${index + 1}` }}
                    </p>
                    <p v-if="project.techStack?.length" class="truncate text-[11px] text-slate-500">
                        {{ project.techStack.join(' · ') }}
                    </p>
                </div>
                <div class="flex shrink-0 items-center gap-0.5">
                    <button type="button" :disabled="index === 0" :class="EDITOR_ICON_BTN_CLASS"
                        @click.stop="moveListItem(cv.projects, index, -1)">
                        ↑
                    </button>
                    <button type="button" :disabled="index === cv.projects.length - 1" :class="EDITOR_ICON_BTN_CLASS"
                        @click.stop="moveListItem(cv.projects, index, 1)">
                        ↓
                    </button>
                    <button type="button" class="ml-1 text-xs font-medium text-slate-500"
                        @click.stop="toggleItem(index)">
                        {{ openIndex === index ? 'Zwiń ▲' : 'Edytuj ▼' }}
                    </button>
                </div>
            </div>

            <div v-if="openIndex === index" class="space-y-3 border-t border-slate-100 p-3.5">
                <div>
                    <label class="mb-1 block text-xs font-medium text-slate-700">Nazwa projektu</label>
                    <input v-model="project.name" :class="EDITOR_INPUT_CLASS">
                </div>
                <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                        <label class="mb-1 block text-xs font-medium text-slate-700">Narzędzia / Technologie (po
                            przecinku)</label>
                        <input :value="arrayToComma(project.techStack)" :class="EDITOR_INPUT_CLASS"
                            @change="project.techStack = commaToArray($event.target.value)">
                    </div>
                    <div>
                        <label class="mb-1 block text-xs font-medium text-slate-700">Link URL</label>
                        <input v-model="project.url" placeholder="https://..." :class="EDITOR_INPUT_CLASS">
                    </div>
                </div>
                <div>
                    <label class="mb-1 block text-xs font-medium text-slate-700">Punkty (Enter = nowy punkt)</label>
                    <textarea :value="arrayToLines(project.highlights)" rows="3"
                        class="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs leading-relaxed text-slate-900 focus:border-slate-900 focus:outline-none"
                        @input="project.highlights = linesToArray($event.target.value)" />
                </div>
                <div class="flex justify-end">
                    <button type="button" class="text-xs text-red-600 hover:underline"
                        @click="removeListItem(cv.projects, index)">
                        Usuń projekt
                    </button>
                </div>
            </div>
        </div>

        <button type="button"
            class="w-full rounded-lg border border-dashed border-slate-300 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            @click="addProject">
            + Dodaj projekt
        </button>
        <div class="flex justify-end pt-1">
            <button type="button" class="text-xs font-medium text-red-600 hover:underline" @click="emit('remove')">
                Usuń całą sekcję
            </button>
        </div>
    </div>

    <div v-else-if="sectionId === 'education'" class="space-y-2.5 border-t border-slate-100 bg-slate-50/50 p-4">
        <div v-for="(edu, index) in cv.education" :key="index"
            class="overflow-hidden rounded-lg border border-slate-200 bg-white">
            <div class="flex cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 transition hover:bg-slate-50"
                @click="toggleItem(index)">
                <div class="min-w-0 flex-1">
                    <p class="truncate text-xs font-semibold text-slate-900">
                        {{ edu.degree || `Edukacja #${index + 1}` }}
                    </p>
                    <p v-if="edu.institution || edu.period" class="truncate text-[11px] text-slate-500">
                        {{ [edu.institution, edu.period].filter(Boolean).join(' · ') }}
                    </p>
                </div>
                <div class="flex shrink-0 items-center gap-0.5">
                    <button type="button" :disabled="index === 0" :class="EDITOR_ICON_BTN_CLASS"
                        @click.stop="moveListItem(cv.education, index, -1)">
                        ↑
                    </button>
                    <button type="button" :disabled="index === cv.education.length - 1" :class="EDITOR_ICON_BTN_CLASS"
                        @click.stop="moveListItem(cv.education, index, 1)">
                        ↓
                    </button>
                    <button type="button" class="ml-1 text-xs font-medium text-slate-500"
                        @click.stop="toggleItem(index)">
                        {{ openIndex === index ? 'Zwiń ▲' : 'Edytuj ▼' }}
                    </button>
                </div>
            </div>

            <div v-if="openIndex === index" class="space-y-2.5 border-t border-slate-100 p-3.5">
                <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <input v-model="edu.degree" placeholder="Kierunek i tytuł" :class="EDITOR_INPUT_CLASS">
                    <input v-model="edu.period" placeholder="Okres" :class="EDITOR_INPUT_CLASS">
                </div>
                <input v-model="edu.institution" placeholder="Uczelnia" :class="EDITOR_INPUT_CLASS">
                <input v-model="edu.details" placeholder="Dodatkowe informacje (opcjonalnie)"
                    :class="EDITOR_INPUT_CLASS">
                <div class="flex justify-end">
                    <button type="button" class="text-xs text-red-600 hover:underline"
                        @click="removeListItem(cv.education, index)">
                        Usuń pozycję
                    </button>
                </div>
            </div>
        </div>

        <button type="button"
            class="w-full rounded-lg border border-dashed border-slate-300 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            @click="addEducation">
            + Dodaj edukację
        </button>
        <div class="flex justify-end pt-1">
            <button type="button" class="text-xs font-medium text-red-600 hover:underline" @click="emit('remove')">
                Usuń całą sekcję
            </button>
        </div>
    </div>

    <div v-else-if="sectionId === 'languages'" class="space-y-3 border-t border-slate-100 bg-slate-50/50 p-4">
        <div v-for="(lang, index) in cv.languages" :key="index" class="flex items-center gap-1.5">
            <input v-model="lang.name" placeholder="Język"
                class="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs">
            <input v-model="lang.level" placeholder="Poziom"
                class="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs">
            <button type="button" :disabled="index === 0" :class="EDITOR_ICON_BTN_CLASS"
                @click="moveItem(cv.languages, index, -1)">
                ↑
            </button>
            <button type="button" :disabled="index === cv.languages.length - 1" :class="EDITOR_ICON_BTN_CLASS"
                @click="moveItem(cv.languages, index, 1)">
                ↓
            </button>
            <button type="button" class="px-1 text-xs text-red-600 hover:underline"
                @click="cv.languages.splice(index, 1)">
                ×
            </button>
        </div>

        <button type="button"
            class="w-full rounded-lg border border-dashed border-slate-300 bg-white py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            @click="addLanguage">
            + Dodaj język
        </button>
        <div class="flex justify-end pt-1">
            <button type="button" class="text-xs font-medium text-red-600 hover:underline" @click="emit('remove')">
                Usuń całą sekcję
            </button>
        </div>
    </div>
</template>