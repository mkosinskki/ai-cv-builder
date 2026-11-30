<script setup>
defineProps({
    mode: { type: String, required: true },
    hasTailored: { type: Boolean, default: false },
})

const emit = defineEmits(['switch'])
</script>

<template>
    <div
        class="mx-auto mb-4 flex w-full max-w-[210mm] flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 shadow-2xs print:hidden">
        <div class="flex items-center gap-2 text-xs">
            <span class="h-2.5 w-2.5 shrink-0 rounded-full"
                :class="mode === 'tailored' && hasTailored ? 'bg-emerald-500' : 'bg-slate-400'" />
            <span class="font-semibold text-slate-800">
                {{ mode === 'tailored' && hasTailored ? 'Podgląd: Wersja dopasowana pod ofertę' : `Podgląd: Twoja Baza
                (pełne CV)` }}
            </span>
        </div>

        <div v-if="hasTailored" class="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5 text-xs font-semibold">
            <button type="button" class="rounded-md px-2.5 py-1 transition"
                :class="mode === 'base' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'"
                @click="emit('switch', 'base')">
                Moja Baza
            </button>
            <button type="button" class="rounded-md px-2.5 py-1 transition"
                :class="mode === 'tailored' ? 'bg-emerald-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'"
                @click="emit('switch', 'tailored')">
                Pod ofertę
            </button>
        </div>
    </div>
</template>