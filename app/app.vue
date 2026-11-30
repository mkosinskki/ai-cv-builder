<script setup>
const DEFAULT_PAGE_TITLE = 'AI CV Builder'

const pageTitle = ref(DEFAULT_PAGE_TITLE)
const isSettingsOpen = ref(false)
const mobileView = ref('editor')

useHead({
    title: pageTitle,
    link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
            rel: 'stylesheet',
            href: 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Lora:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap',
        },
    ],
})

const workspace = useCvWorkspace()
const ai = useCvAiActions(workspace)

function handleBasePdfChange(event) {
    const file = event.target.files?.[0]
    if (!file) return
    event.target.value = ''
    ai.uploadBasePdf(file)
}

function handleBaseJsonChange(event) {
    const file = event.target.files?.[0]
    if (!file) return
    event.target.value = ''
    workspace.importBackup(file)
}

async function handleModalImportBackup(file) {
    const ok = await workspace.importBackup(file)
    if (ok) isSettingsOpen.value = false
}

function printToPdf() {
    pageTitle.value = buildAtsFilename(workspace.previewCv.value)

    window.addEventListener(
        'afterprint',
        () => {
            pageTitle.value = DEFAULT_PAGE_TITLE
        },
        { once: true }
    )

    nextTick(() => {
        window.print()
    })
}
</script>

<template>
    <div class="min-h-screen pb-20 lg:pb-0 print:bg-white print:pb-0"
        :class="mobileView === 'editor' ? 'bg-white sm:bg-slate-100' : 'bg-slate-100'">
        <AppHeader @open-settings="isSettingsOpen = true" @print="printToPdf" />

        <main
            class="mx-auto flex max-w-[1600px] flex-col gap-8 p-0 sm:p-6 lg:flex-row lg:items-start print:block print:max-w-none print:p-0">
            <aside
                class="w-full shrink-0 bg-white px-4 pt-4 pb-6 sm:rounded-2xl sm:border sm:border-slate-200 sm:p-6 sm:shadow-xs lg:block lg:w-140 xl:w-155 print:hidden"
                :class="mobileView === 'editor' ? 'block' : 'hidden'">
                <div class="mb-5 grid grid-cols-3 rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                    <button type="button" class="rounded-lg py-2 transition"
                        :class="workspace.activeTab.value === 'base' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'"
                        @click="workspace.selectTab('base')">
                        1. Moja Baza
                    </button>
                    <button type="button"
                        class="inline-flex items-center justify-center gap-1.5 rounded-lg py-2 transition"
                        :class="workspace.activeTab.value === 'offer' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'"
                        @click="workspace.selectTab('offer')">
                        <span>2. Pod ofertę</span>
                        <span v-if="workspace.tailoredCv.value" class="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    </button>
                    <button type="button" class="rounded-lg py-2 transition"
                        :class="workspace.activeTab.value === 'design' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'"
                        @click="workspace.selectTab('design')">
                        3. Wygląd
                    </button>
                </div>

                <p v-if="workspace.statusNotice.value"
                    class="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                    {{ workspace.statusNotice.value }}
                </p>

                <div v-if="workspace.errorMessage.value"
                    class="mb-4 flex items-start justify-between gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    <span>{{ workspace.errorMessage.value }}</span>
                    <button type="button" class="shrink-0 font-semibold underline" @click="isSettingsOpen = true">
                        Ustawienia
                    </button>
                </div>

                <div v-show="workspace.activeTab.value === 'base'" class="space-y-4">
                    <div
                        class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5">
                        <span class="text-xs font-medium text-slate-600">Masz już gotowe CV?</span>
                        <div class="flex items-center gap-2">
                            <label
                                class="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs transition hover:bg-slate-100">
                                <span>{{ ai.isParsingBase.value ? 'Czytam PDF...' : 'Wgraj PDF' }}</span>
                                <input type="file" accept="application/pdf" class="hidden"
                                    :disabled="ai.isParsingBase.value" @change="handleBasePdfChange">
                            </label>

                            <label
                                class="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-100">
                                <span>Wczytaj kopię</span>
                                <input type="file" accept="application/json" class="hidden"
                                    @change="handleBaseJsonChange">
                            </label>
                        </div>
                    </div>

                    <BaseDiscoveryHelper v-model="workspace.baseProfile.value" :is-loading="ai.isDiscovering.value"
                        :result="ai.discoveryResult.value" @analyze="ai.discoverSkills"
                        @clear-result="ai.discoveryResult.value = null" @notice="workspace.showNotice" />

                    <CvEditorForm v-model="workspace.baseProfile.value" />

                    <section class="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                        <label for="base-extra-context"
                            class="block text-xs font-bold uppercase tracking-wider text-slate-700">
                            Dodatkowe informacje o Tobie dla AI (niewidoczne w CV)
                        </label>
                        <p class="text-[11px] text-slate-500">
                            Dopisz tu dodatkowe osiągnięcia, cechy lub narzędzia — AI wykorzysta je, jeśli pojawią się w
                            ogłoszeniu.
                        </p>
                        <textarea id="base-extra-context" v-model="workspace.aiSettings.value.extraContext" rows="4"
                            placeholder="Np. Posiadam prawo jazdy kat. B, pracowałam z kasą fiskalną i systemem rezerwacji, znam podstawy Canvy..."
                            class="w-full rounded-lg border border-slate-300 bg-white p-2.5 text-xs leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none" />
                    </section>

                    <button type="button"
                        class="w-full rounded-xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                        @click="workspace.selectTab('offer')">
                        Gotowe — przejdź do kroku 2: Pod ofertę →
                    </button>
                </div>

                <JobOfferPanel v-show="workspace.activeTab.value === 'offer'" v-model="workspace.tailoredCv.value"
                    v-model:job-offer="workspace.jobOfferText.value"
                    v-model:refinement-note="workspace.refinementNote.value" :is-generating="ai.isGenerating.value"
                    :is-refining="ai.isRefining.value" :is-parsing-tailored="ai.isParsingTailored.value"
                    :has-base-data="workspace.hasBaseData.value" @generate="ai.generateTailoredCv"
                    @refine="ai.refineTailoredCv" @upload-tailored-pdf="ai.uploadTailoredPdf"
                    @clear-tailored="workspace.clearTailored" @go-to-base="workspace.selectTab('base')"
                    @go-to-design="workspace.selectTab('design')" />

                <CvDesignPanel v-show="workspace.activeTab.value === 'design'" v-model="workspace.baseProfile.value" />
            </aside>

            <section
                class="flex-1 overflow-x-auto p-3 pb-8 sm:p-0 sm:pb-8 lg:block print:block print:overflow-visible print:p-0"
                :class="mobileView === 'preview' ? 'block' : 'hidden'">
                <PreviewStatusBar :mode="workspace.activePreviewMode.value"
                    :has-tailored="Boolean(workspace.tailoredCv.value)" @switch="workspace.switchPreviewMode" />

                <CvPreview :cv="workspace.previewCv.value" />
            </section>
        </main>

        <div class="fixed inset-x-0 bottom-4 z-30 flex justify-center px-4 lg:hidden print:hidden">
            <div
                class="grid w-full max-w-xs grid-cols-2 rounded-full border border-slate-200 bg-white/95 p-1 text-xs font-semibold shadow-lg backdrop-blur">
                <button type="button" class="rounded-full py-2 transition"
                    :class="mobileView === 'editor' ? 'bg-slate-900 text-white' : 'text-slate-600'"
                    @click="mobileView = 'editor'">
                    ✏️ Edytor
                </button>
                <button type="button" class="rounded-full py-2 transition"
                    :class="mobileView === 'preview' ? 'bg-slate-900 text-white' : 'text-slate-600'"
                    @click="mobileView = 'preview'">
                    📄 Podgląd CV
                </button>
            </div>
        </div>

        <SettingsModal v-model="workspace.aiSettings.value" :is-open="isSettingsOpen"
            :has-tailored-cv="Boolean(workspace.tailoredCv.value)" @close="isSettingsOpen = false"
            @export-backup="workspace.exportBackup" @import-backup="handleModalImportBackup"
            @clear-tailored="workspace.clearTailored" @reset-all="workspace.resetAll" />
    </div>
</template>