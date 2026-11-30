<script setup>
const props = defineProps({
    block: { type: Object, required: true },
    headerStyle: { type: String, default: 'bar' },
    techStyle: { type: String, default: 'inline' },
    textAlign: { type: String, default: 'left' },
})

const bodyAlignClass = computed(() => (props.textAlign === 'justify' ? 'text-justify' : 'text-left'))

function isLinkType(type) {
    return ['github', 'linkedin', 'web'].includes(type)
}

function normalizeUrl(url) {
    if (!url) return '#'
    return /^https?:\/\//i.test(url) ? url : `https://${url}`
}

function formatCleanUrl(url) {
    return url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')
}

function cleanLines(list) {
    return (list || []).map((line) => line.trim()).filter(Boolean)
}
</script>

<template>
    <div>
        <CvSectionHeading v-if="block.sectionTitle" :title="block.sectionTitle" :header-style="headerStyle" />

        <header v-if="block.type === 'header'" class="flex items-start justify-between gap-6 border-b-2 pb-5"
            :style="{ borderColor: 'var(--cv-accent)' }">
            <div class="min-w-0 flex-1">
                <h1 class="text-[23pt] font-bold leading-none tracking-tight text-slate-950">
                    {{ block.header.fullName || 'Imię i Nazwisko' }}
                </h1>
                <p v-if="block.header.targetRole?.trim()" class="mt-2 text-[11.5pt] font-semibold tracking-tight"
                    :style="{ color: 'var(--cv-accent)' }">
                    {{ block.header.targetRole }}
                </p>

                <div v-if="block.contacts?.length"
                    class="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[9.2pt] text-slate-800">
                    <template v-for="(contact, idx) in block.contacts" :key="idx">
                        <a v-if="contact.type === 'email'" :href="`mailto:${contact.value}`"
                            class="inline-flex items-center gap-1.5">
                            <svg class="h-3.5 w-3.5 shrink-0" :style="{ color: 'var(--cv-accent)' }" viewBox="0 0 24 24"
                                fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="5" width="18" height="14" rx="2" />
                                <path stroke-linecap="round" stroke-linejoin="round" d="m3 7 9 6 9-6" />
                            </svg>
                            <span>{{ contact.value }}</span>
                        </a>

                        <a v-else-if="isLinkType(contact.type)" :href="normalizeUrl(contact.value)" target="_blank"
                            rel="noopener" class="inline-flex items-center gap-1.5 font-medium text-slate-900">
                            <svg v-if="contact.type === 'github'" class="h-3.5 w-3.5 shrink-0"
                                :style="{ color: 'var(--cv-accent)' }" viewBox="0 0 24 24" fill="currentColor">
                                <path
                                    d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.69-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.25.45-2.28 1.18-3.08-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11.03 11.03 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.58.23 2.75.11 3.04.74.8 1.18 1.83 1.18 3.08 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
                            </svg>
                            <svg v-else-if="contact.type === 'linkedin'" class="h-3.5 w-3.5 shrink-0"
                                :style="{ color: 'var(--cv-accent)' }" viewBox="0 0 24 24" fill="currentColor">
                                <path
                                    d="M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                            </svg>
                            <svg v-else class="h-3.5 w-3.5 shrink-0" :style="{ color: 'var(--cv-accent)' }"
                                viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="12" cy="12" r="9" />
                                <path stroke-linecap="round"
                                    d="M3.6 9h16.8M3.6 15h16.8M12 3a14.5 14.5 0 0 1 0 18 14.5 14.5 0 0 1 0-18" />
                            </svg>
                            <span class="underline decoration-slate-300 underline-offset-2">
                                {{ formatCleanUrl(contact.value) }}
                            </span>
                        </a>

                        <span v-else class="inline-flex items-center gap-1.5">
                            <svg v-if="contact.type === 'location'" class="h-3.5 w-3.5 shrink-0"
                                :style="{ color: 'var(--cv-accent)' }" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" stroke-width="2">
                                <path stroke-linecap="round" stroke-linejoin="round"
                                    d="M12 21s-6-5.686-6-10a6 6 0 1 1 12 0c0 4.314-6 10-6 10Z" />
                                <circle cx="12" cy="11" r="2.2" />
                            </svg>
                            <svg v-else-if="contact.type === 'phone'" class="h-3.5 w-3.5 shrink-0"
                                :style="{ color: 'var(--cv-accent)' }" viewBox="0 0 24 24" fill="none"
                                stroke="currentColor" stroke-width="2">
                                <path stroke-linecap="round" stroke-linejoin="round"
                                    d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92Z" />
                            </svg>
                            <span v-else class="h-1.5 w-1.5 shrink-0 rounded-full"
                                :style="{ backgroundColor: 'var(--cv-accent)' }" />
                            <span>{{ contact.value }}</span>
                        </span>
                    </template>
                </div>
            </div>

            <img v-if="block.photo?.enabled && block.photo?.url" :src="block.photo.url" :alt="block.header.fullName"
                class="h-26 w-26 shrink-0 rounded-xl border border-slate-200 object-cover object-top shadow-2xs">
        </header>

        <p v-else-if="block.type === 'summary'" class="text-[9.8pt] leading-[1.55] text-slate-800"
            :class="bodyAlignClass">
            {{ block.text }}
        </p>

        <ul v-else-if="block.type === 'skills'" class="space-y-1.5 text-[9.8pt] leading-normal">
            <li v-for="(group, index) in block.groups" :key="index">
                <span v-if="group.categoryName?.trim()" class="mr-1.5 font-semibold text-slate-950">
                    {{ group.categoryName }}:
                </span>
                <span class="text-slate-800">{{ group.items.join(', ') }}</span>
            </li>
        </ul>

        <div v-else-if="block.type === 'experience-item'">
            <div class="flex items-baseline justify-between gap-3">
                <h3 class="text-[10.5pt] font-bold text-slate-950">
                    {{ block.item.role }}
                    <span v-if="block.item.company?.trim()" class="font-medium text-slate-600">
                        · {{ block.item.company }}
                    </span>
                </h3>
                <span v-if="block.item.period?.trim()" class="shrink-0 text-[9pt] font-medium text-slate-500">
                    {{ block.item.period }}
                </span>
            </div>
            <ul v-if="cleanLines(block.item.highlights).length"
                class="mt-1.5 list-disc space-y-1 pl-4 text-[9.7pt] leading-normal text-slate-800"
                :class="bodyAlignClass">
                <li v-for="(point, pIndex) in cleanLines(block.item.highlights)" :key="pIndex">
                    {{ point }}
                </li>
            </ul>
        </div>

        <div v-else-if="block.type === 'project-item'">
            <div class="flex flex-wrap items-baseline justify-between gap-2">
                <h3 class="text-[10.5pt] font-bold text-slate-950">
                    {{ block.item.name }}
                </h3>
                <a v-if="block.item.url?.trim()" :href="normalizeUrl(block.item.url)" target="_blank" rel="noopener"
                    class="text-[9pt] font-medium underline underline-offset-2" :style="{ color: 'var(--cv-accent)' }">
                    {{ formatCleanUrl(block.item.url) }}
                </a>
            </div>

            <p v-if="block.item.techStack?.length && techStyle === 'inline'" class="mt-1 text-[8.8pt] font-medium"
                :style="{ color: 'var(--cv-accent)' }">
                {{ block.item.techStack.join(' · ') }}
            </p>

            <div v-else-if="block.item.techStack?.length && techStyle === 'soft'" class="mt-1.5 flex flex-wrap gap-1.5">
                <span v-for="tech in block.item.techStack" :key="tech"
                    class="rounded px-2 py-0.5 text-[8.2pt] font-medium"
                    :style="{ backgroundColor: 'var(--cv-accent-soft)', color: 'var(--cv-accent)' }">
                    {{ tech }}
                </span>
            </div>

            <div v-else-if="block.item.techStack?.length" class="mt-1.5 flex flex-wrap gap-1.5">
                <span v-for="tech in block.item.techStack" :key="tech"
                    class="rounded border px-2 py-px text-[8pt] font-medium"
                    :style="{ borderColor: 'var(--cv-accent-border)', color: 'var(--cv-accent)' }">
                    {{ tech }}
                </span>
            </div>

            <ul v-if="cleanLines(block.item.highlights).length"
                class="list-disc space-y-1 pl-4 text-[9.7pt] leading-normal text-slate-800"
                :class="[techStyle === 'inline' ? 'mt-1.5' : 'mt-2.5', bodyAlignClass]">
                <li v-for="(point, pIndex) in cleanLines(block.item.highlights)" :key="pIndex">
                    {{ point }}
                </li>
            </ul>
        </div>

        <div v-else-if="block.type === 'education-item'" class="text-[9.7pt]">
            <div class="flex items-baseline justify-between gap-2">
                <span class="font-bold text-slate-950">{{ block.item.degree }}</span>
                <span v-if="block.item.period?.trim()" class="shrink-0 text-[9pt] font-medium text-slate-500">
                    {{ block.item.period }}
                </span>
            </div>
            <p v-if="block.item.institution?.trim()" class="font-medium text-slate-800">
                {{ block.item.institution }}
            </p>
            <p v-if="block.item.details?.trim()" class="mt-0.5 text-[9.2pt] text-slate-600">
                {{ block.item.details }}
            </p>
        </div>

        <ul v-else-if="block.type === 'languages'" class="flex flex-wrap gap-x-8 gap-y-1.5 text-[9.7pt]">
            <li v-for="(lang, index) in block.items" :key="index">
                <span class="mr-1 font-semibold text-slate-950">{{ lang.name }}:</span>
                <span class="text-slate-800">{{ lang.level }}</span>
            </li>
        </ul>

        <ul v-else-if="block.type === 'custom-bullets'"
            class="list-disc space-y-1 pl-4 text-[9.7pt] leading-normal text-slate-800" :class="bodyAlignClass">
            <li v-for="(item, index) in cleanLines(block.items)" :key="index">
                {{ item }}
            </li>
        </ul>

        <div v-else-if="block.type === 'custom-entry'">
            <div class="flex items-baseline justify-between gap-3">
                <h3 class="text-[10.5pt] font-bold text-slate-950">
                    {{ block.item.heading }}
                    <span v-if="block.item.subheading?.trim()" class="font-medium text-slate-600">
                        · {{ block.item.subheading }}
                    </span>
                </h3>
                <span v-if="block.item.period?.trim()" class="shrink-0 text-[9pt] font-medium text-slate-500">
                    {{ block.item.period }}
                </span>
            </div>
            <ul v-if="cleanLines(block.item.highlights).length"
                class="mt-1.5 list-disc space-y-1 pl-4 text-[9.7pt] leading-normal text-slate-800"
                :class="bodyAlignClass">
                <li v-for="(point, pIndex) in cleanLines(block.item.highlights)" :key="pIndex">
                    {{ point }}
                </li>
            </ul>
        </div>

        <footer v-else-if="block.type === 'clause'"
            class="border-t border-slate-200 pt-3 text-[7.8pt] leading-snug text-slate-500" :class="bodyAlignClass">
            {{ block.text }}
        </footer>
    </div>
</template>