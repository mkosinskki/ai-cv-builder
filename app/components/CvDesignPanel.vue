<script setup>
const cv = defineModel({ required: true })

function updateTheme(key, value) {
    if (!cv.value.theme) {
        cv.value.theme = { ...DEFAULT_THEME }
    }
    cv.value.theme[key] = value
}
</script>

<template>
    <div class="space-y-5 pb-6">
        <section class="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <div>
                <h2 class="text-sm font-semibold text-slate-900">Kolor akcentu</h2>
                <p class="text-xs text-slate-500">Nagłówki, stanowisko, ikony i linki</p>
            </div>

            <div class="grid grid-cols-3 gap-2">
                <button v-for="preset in ACCENT_PRESETS" :key="preset.id" type="button"
                    class="flex items-center gap-2 rounded-lg border px-2.5 py-2 text-left text-xs font-medium transition"
                    :class="cv.theme?.accentId === preset.id ? 'border-slate-900 bg-slate-50 text-slate-950 ring-1 ring-slate-900' : 'border-slate-200 text-slate-700 hover:bg-slate-50'"
                    @click="updateTheme('accentId', preset.id)">
                    <span class="h-3.5 w-3.5 shrink-0 rounded-full border border-black/10"
                        :style="{ backgroundColor: preset.primary }" />
                    <span class="truncate">{{ preset.name }}</span>
                </button>
            </div>
        </section>

        <section class="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <div>
                <h2 class="text-sm font-semibold text-slate-900">Styl nagłówków sekcji</h2>
                <p class="text-xs text-slate-500">Sposób oddzielenia bloków na stronie</p>
            </div>

            <div class="space-y-2">
                <button v-for="option in HEADER_STYLES" :key="option.id" type="button"
                    class="flex w-full items-center justify-between rounded-lg border px-3.5 py-2 text-left transition"
                    :class="cv.theme?.headerStyle === option.id ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900' : 'border-slate-200 hover:bg-slate-50'"
                    @click="updateTheme('headerStyle', option.id)">
                    <div>
                        <p class="text-xs font-semibold text-slate-900">{{ option.name }}</p>
                        <p class="text-[11px] text-slate-500">{{ option.desc }}</p>
                    </div>
                    <span class="h-3.5 w-3.5 shrink-0 rounded-full border"
                        :class="cv.theme?.headerStyle === option.id ? 'border-slate-900 bg-slate-900' : 'border-slate-300'" />
                </button>
            </div>
        </section>

        <section class="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <div>
                <h2 class="text-sm font-semibold text-slate-900">Technologie w projektach</h2>
                <p class="text-xs text-slate-500">Wybierz prezentację listy narzędzi pod nazwą projektu</p>
            </div>

            <div class="space-y-2">
                <button v-for="option in TECH_STYLES" :key="option.id" type="button"
                    class="flex w-full items-center justify-between rounded-lg border px-3.5 py-2 text-left transition"
                    :class="(cv.theme?.techStyle || 'inline') === option.id ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900' : 'border-slate-200 hover:bg-slate-50'"
                    @click="updateTheme('techStyle', option.id)">
                    <div>
                        <p class="text-xs font-semibold text-slate-900">{{ option.name }}</p>
                        <p class="text-[11px] text-slate-500">{{ option.desc }}</p>
                    </div>
                    <span class="h-3.5 w-3.5 shrink-0 rounded-full border"
                        :class="(cv.theme?.techStyle || 'inline') === option.id ? 'border-slate-900 bg-slate-900' : 'border-slate-300'" />
                </button>
            </div>
        </section>

        <section class="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <div>
                <h2 class="text-sm font-semibold text-slate-900">Wyrównanie tekstu</h2>
                <p class="text-xs text-slate-500">Dotyczy podsumowania, opisów oraz klauzuli</p>
            </div>

            <div class="space-y-2">
                <button v-for="option in TEXT_ALIGN_OPTIONS" :key="option.id" type="button"
                    class="flex w-full items-center justify-between rounded-lg border px-3.5 py-2 text-left transition"
                    :class="(cv.theme?.textAlign || 'left') === option.id ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900' : 'border-slate-200 hover:bg-slate-50'"
                    @click="updateTheme('textAlign', option.id)">
                    <div>
                        <p class="text-xs font-semibold text-slate-900">{{ option.name }}</p>
                        <p class="text-[11px] text-slate-500">{{ option.desc }}</p>
                    </div>
                    <span class="h-3.5 w-3.5 shrink-0 rounded-full border"
                        :class="(cv.theme?.textAlign || 'left') === option.id ? 'border-slate-900 bg-slate-900' : 'border-slate-300'" />
                </button>
            </div>
        </section>

        <section class="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
            <div>
                <h2 class="text-sm font-semibold text-slate-900">Krój pisma</h2>
                <p class="text-xs text-slate-500">Zmiana automatycznie przelicza układ stron A4</p>
            </div>

            <div class="grid grid-cols-1 gap-2">
                <button v-for="font in FONT_PRESETS" :key="font.id" type="button"
                    class="flex items-center justify-between rounded-lg border px-3.5 py-2 text-left transition"
                    :class="(cv.theme?.fontId || 'inter') === font.id ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900' : 'border-slate-200 hover:bg-slate-50'"
                    @click="updateTheme('fontId', font.id)">
                    <div>
                        <p class="text-xs font-semibold text-slate-900" :style="{ fontFamily: font.stack }">
                            {{ font.name }}
                        </p>
                        <p class="text-[11px] text-slate-500">{{ font.desc }}</p>
                    </div>
                    <span class="h-3.5 w-3.5 shrink-0 rounded-full border"
                        :class="(cv.theme?.fontId || 'inter') === font.id ? 'border-slate-900 bg-slate-900' : 'border-slate-300'" />
                </button>
            </div>
        </section>
    </div>
</template>