<script setup>
const emit = defineEmits(['open-settings', 'print'])
</script>

<template>
    <header class="sticky top-0 z-20 border-b border-slate-200 bg-white px-4 py-3 sm:px-6 print:hidden">
        <div class="mx-auto flex max-w-[1600px] items-center justify-between gap-3">
            <span class="text-base font-bold tracking-tight text-slate-900">
                AI CV Builder
            </span>

            <div class="flex items-center gap-2">
                <button type="button"
                    class="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:px-3.5"
                    @click="emit('open-settings')">
                    <span>⚙️ Ustawienia</span>
                </button>

                <button type="button"
                    class="inline-flex h-9 items-center rounded-lg bg-emerald-600 px-3.5 text-xs font-semibold text-white shadow-2xs transition hover:bg-emerald-700 sm:px-4"
                    @click="emit('print')">
                    Zapisz PDF
                </button>
            </div>
        </div>
    </header>
</template>