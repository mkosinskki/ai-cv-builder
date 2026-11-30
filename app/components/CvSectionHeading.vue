<script setup>
defineProps({
    title: { type: String, required: true },
    headerStyle: { type: String, default: 'bar' },
})
</script>

<template>
    <div v-if="headerStyle === 'pill'" class="mb-3 flex items-center gap-3">
        <h2 class="shrink-0 rounded-md px-2.5 py-1 text-[9pt] font-bold uppercase tracking-[0.08em]" :style="{
            backgroundColor: 'var(--cv-accent-soft)',
            color: 'var(--cv-accent)',
        }">
            {{ title }}
        </h2>
        <div class="h-px flex-1" :style="{ backgroundColor: 'var(--cv-accent-border)' }" />
    </div>

    <h2 v-else class="mb-3 text-[9.5pt] font-bold uppercase tracking-[0.09em]" :class="{
        'rounded-r-md border-l-[3.5px] px-3 py-1.5': headerStyle === 'bar',
        'border-l-[3.5px] pl-2.5 py-0.5': headerStyle === 'accent-left',
        'border-b-2 pb-1': headerStyle === 'underline',
        'border-b border-slate-200 pb-1': headerStyle === 'minimal',
    }" :style="{
            color: headerStyle === 'minimal' ? '#0f172a' : 'var(--cv-accent)',
            backgroundColor: headerStyle === 'bar' ? 'var(--cv-accent-soft)' : 'transparent',
            borderColor: headerStyle === 'minimal' ? '#e2e8f0' : 'var(--cv-accent)',
        }">
        {{ title }}
    </h2>
</template>