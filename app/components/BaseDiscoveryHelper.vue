<script setup>
const profile = defineModel({ required: true })

const props = defineProps({
    isLoading: { type: Boolean, default: false },
    result: { type: Object, default: null },
})

const emit = defineEmits(['analyze', 'clear-result', 'notice'])

const isOpen = ref(false)
const userNotes = ref('')
const addedMap = ref({})

watch(
    () => props.result,
    (newResult) => {
        addedMap.value = {}
        if (newResult) isOpen.value = true
    }
)

function submitNotes() {
    if (!userNotes.value.trim()) return
    emit('analyze', userNotes.value)
}

function resetHelper() {
    userNotes.value = ''
    addedMap.value = {}
    emit('clear-result')
}

function addSkillGroup(group, index) {
    ensureProfileSection(profile.value, 'skills', [])
    const existing = profile.value.skills.find(
        (item) => item.categoryName.trim().toLowerCase() === group.categoryName.trim().toLowerCase()
    )

    if (existing) {
        existing.items = Array.from(new Set([...existing.items, ...group.items]))
    } else {
        profile.value.skills.push({
            categoryName: group.categoryName,
            items: [...group.items],
        })
    }

    addedMap.value[`skill-${index}`] = true
    emit('notice', `Dodano umiejętności: ${group.categoryName}.`)
}

function addExperience(exp, index) {
    ensureProfileSection(profile.value, 'experience', [])
    profile.value.experience.push({
        role: exp.role || '',
        company: exp.company || '',
        period: exp.period || '',
        highlights: [...(exp.highlights || [])],
    })

    addedMap.value[`exp-${index}`] = true
    emit('notice', 'Dodano wpis do doświadczenia w Bazie.')
}

function addProject(project, index) {
    ensureProfileSection(profile.value, 'projects', [])
    profile.value.projects.push({
        name: project.name || '',
        techStack: [...(project.techStack || [])],
        url: '',
        highlights: [...(project.highlights || [])],
    })

    addedMap.value[`proj-${index}`] = true
    emit('notice', 'Dodano projekt do Twojej Bazy.')
}
</script>

<template>
    <section class="overflow-hidden rounded-xl border bg-white transition"
        :class="isOpen ? 'border-indigo-300 shadow-xs' : 'border-indigo-200/80'">
        <button type="button"
            class="flex w-full items-center justify-between gap-3 bg-indigo-50/50 px-4 py-3.5 text-left transition hover:bg-indigo-50/90"
            @click="isOpen = !isOpen">
            <div>
                <h2 class="text-sm font-semibold text-indigo-950">
                    Nie wiesz, co wpisać? Podpowiedzi z AI
                </h2>
                <p class="mt-0.5 text-xs text-indigo-900/70">
                    Opisz codzienne zajęcia, umiejętności albo opis projektu lub zadań
                </p>
            </div>
            <span class="shrink-0 text-xs font-semibold text-indigo-800">
                {{ isOpen ? 'Zwiń ▲' : 'Otwórz ▼' }}
            </span>
        </button>

        <div v-if="isOpen" class="space-y-5 border-t border-indigo-100 p-5">
            <div class="space-y-3">
                <textarea v-model="userNotes" rows="3"
                    placeholder="Np. Zajmowałam się młodszym bratem / znam Vue i Tailwind / wklej opis projektu..."
                    class="w-full rounded-lg border border-slate-300 bg-white p-3 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none" />

                <div class="flex items-center gap-2">
                    <button type="button" :disabled="isLoading || !userNotes.trim()"
                        class="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-45"
                        @click="submitNotes">
                        {{ isLoading ? 'Analizuję...' : 'Zaproponuj wpisy do Bazy' }}
                    </button>

                    <button v-if="result" type="button"
                        class="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900"
                        @click="resetHelper">
                        Wyczyść
                    </button>
                </div>
            </div>

            <div v-if="result" class="space-y-6 border-t border-slate-100 pt-5">
                <p v-if="result.encouragement"
                    class="border-l-2 border-indigo-400 py-0.5 pl-3 text-xs leading-relaxed text-slate-600">
                    {{ result.encouragement }}
                </p>

                <div v-if="result.skills?.length" class="space-y-2.5">
                    <h3 class="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                        Proponowane umiejętności
                    </h3>
                    <div v-for="(group, index) in result.skills" :key="`skill-${index}`"
                        class="flex items-start justify-between gap-4 rounded-xl bg-slate-50 p-3.5">
                        <div class="min-w-0 flex-1 space-y-2">
                            <p class="text-xs font-semibold text-slate-900">{{ group.categoryName }}</p>
                            <div class="flex flex-wrap gap-1.5">
                                <span v-for="item in group.items" :key="item"
                                    class="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-700 shadow-2xs">
                                    {{ item }}
                                </span>
                            </div>
                        </div>
                        <button type="button" :disabled="addedMap[`skill-${index}`]"
                            class="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition"
                            :class="addedMap[`skill-${index}`] ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-900 text-white hover:bg-slate-800'"
                            @click="addSkillGroup(group, index)">
                            {{ addedMap[`skill-${index}`] ? '✓ Dodano' : '+ Dodaj' }}
                        </button>
                    </div>
                </div>

                <div v-if="result.experience?.length" class="space-y-2.5">
                    <h3 class="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                        Proponowane doświadczenie
                    </h3>
                    <div v-for="(exp, index) in result.experience" :key="`exp-${index}`"
                        class="space-y-2.5 rounded-xl bg-slate-50 p-3.5">
                        <div class="flex items-start justify-between gap-3">
                            <div>
                                <p class="text-xs font-semibold text-slate-900">{{ exp.role }}</p>
                                <p class="mt-0.5 text-[11px] text-slate-500">
                                    {{ exp.company }}<span v-if="exp.period"> · {{ exp.period }}</span>
                                </p>
                            </div>
                            <button type="button" :disabled="addedMap[`exp-${index}`]"
                                class="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition"
                                :class="addedMap[`exp-${index}`] ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-900 text-white hover:bg-slate-800'"
                                @click="addExperience(exp, index)">
                                {{ addedMap[`exp-${index}`] ? '✓ Dodano' : '+ Dodaj' }}
                            </button>
                        </div>
                        <ul class="list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700">
                            <li v-for="(point, pIdx) in exp.highlights" :key="pIdx">{{ point }}</li>
                        </ul>
                    </div>
                </div>

                <div v-if="result.projects?.length" class="space-y-2.5">
                    <h3 class="text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                        Proponowane projekty
                    </h3>
                    <div v-for="(project, index) in result.projects" :key="`proj-${index}`"
                        class="space-y-2.5 rounded-xl bg-slate-50 p-3.5">
                        <div class="flex items-start justify-between gap-3">
                            <div>
                                <p class="text-xs font-semibold text-slate-900">{{ project.name }}</p>
                                <p v-if="project.techStack?.length"
                                    class="mt-0.5 text-[11px] font-medium text-indigo-700">
                                    {{ project.techStack.join(' · ') }}
                                </p>
                            </div>
                            <button type="button" :disabled="addedMap[`proj-${index}`]"
                                class="shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition"
                                :class="addedMap[`proj-${index}`] ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-900 text-white hover:bg-slate-800'"
                                @click="addProject(project, index)">
                                {{ addedMap[`proj-${index}`] ? '✓ Dodano' : '+ Dodaj' }}
                            </button>
                        </div>
                        <ul class="list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-700">
                            <li v-for="(point, pIdx) in project.highlights" :key="pIdx">{{ point }}</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    </section>
</template>