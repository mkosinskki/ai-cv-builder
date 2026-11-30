<script setup>
const A4_WIDTH_PX = 794
const A4_HEIGHT_PX = 1123
const SECTION_GAP_PX = 26
const ITEM_GAP_PX = 16

const props = defineProps({
    cv: { type: Object, required: true },
})

const SECTION_LABELS = {
    pl: {
        summary: 'Podsumowanie zawodowe',
        skills: 'Umiejętności',
        experience: 'Doświadczenie zawodowe',
        projects: 'Wybrane projekty',
        education: 'Wykształcenie',
        languages: 'Języki obce',
    },
    en: {
        summary: 'Professional Summary',
        skills: 'Skills',
        experience: 'Work Experience',
        projects: 'Selected Projects',
        education: 'Education',
        languages: 'Languages',
    },
}

const labels = computed(() => SECTION_LABELS[props.cv.language] || SECTION_LABELS.pl)
const headerStyle = computed(() => props.cv.theme?.headerStyle || 'bar')
const techStyle = computed(() => props.cv.theme?.techStyle || 'inline')
const textAlign = computed(() => props.cv.theme?.textAlign || 'left')

const isEmptyCv = computed(() => {
    const hasName = Boolean(props.cv.header?.fullName?.trim())
    const hasContacts = (props.cv.header?.contacts || []).some((item) => item.value?.trim())
    const hasSections = (props.cv.sectionOrder?.length || 0) > 0
    return !hasName && !hasContacts && !hasSections
})

const themeVars = computed(() => {
    const preset = resolveThemePreset(props.cv.theme?.accentId)
    const font = resolveFontPreset(props.cv.theme?.fontId)
    return {
        '--cv-accent': preset.primary,
        '--cv-accent-soft': preset.soft,
        '--cv-accent-border': preset.border,
        fontFamily: font.stack,
    }
})

function appendSectionBlocks(list, sectionId) {
    if (sectionId === 'summary') {
        if (props.cv.summary?.trim()) {
            list.push({
                key: 'summary',
                type: 'summary',
                sectionTitle: labels.value.summary,
                isSectionStart: true,
                text: props.cv.summary,
            })
        }
        return
    }

    if (sectionId === 'skills') {
        const validGroups = (props.cv.skills || []).filter((group) => group.items?.length > 0)
        if (validGroups.length) {
            list.push({
                key: 'skills',
                type: 'skills',
                sectionTitle: labels.value.skills,
                isSectionStart: true,
                groups: validGroups,
            })
        }
        return
    }

    if (sectionId === 'experience') {
        const validExp = (props.cv.experience || []).filter(
            (item) => item.role?.trim() || item.company?.trim()
        )
        validExp.forEach((item, index) => {
            list.push({
                key: `exp-${index}`,
                type: 'experience-item',
                sectionTitle: index === 0 ? labels.value.experience : '',
                isSectionStart: index === 0,
                item,
            })
        })
        return
    }

    if (sectionId === 'projects') {
        const validProjects = (props.cv.projects || []).filter((item) => item.name?.trim())
        validProjects.forEach((item, index) => {
            list.push({
                key: `proj-${index}`,
                type: 'project-item',
                sectionTitle: index === 0 ? labels.value.projects : '',
                isSectionStart: index === 0,
                item,
            })
        })
        return
    }

    if (sectionId === 'education') {
        const validEdu = (props.cv.education || []).filter(
            (item) => item.degree?.trim() || item.institution?.trim()
        )
        validEdu.forEach((item, index) => {
            list.push({
                key: `edu-${index}`,
                type: 'education-item',
                sectionTitle: index === 0 ? labels.value.education : '',
                isSectionStart: index === 0,
                item,
            })
        })
        return
    }

    if (sectionId === 'languages') {
        const validLangs = (props.cv.languages || []).filter((item) => item.name?.trim())
        if (validLangs.length) {
            list.push({
                key: 'languages',
                type: 'languages',
                sectionTitle: labels.value.languages,
                isSectionStart: true,
                items: validLangs,
            })
        }
        return
    }

    const custom = (props.cv.customSections || []).find((section) => section.id === sectionId)
    if (!custom) return

    if (custom.layout === 'bullets' && custom.items?.some((item) => item.trim())) {
        list.push({
            key: custom.id,
            type: 'custom-bullets',
            sectionTitle: custom.title || 'Sekcja',
            isSectionStart: true,
            items: custom.items,
        })
    } else if (custom.layout === 'entries') {
        const validEntries = (custom.entries || []).filter((entry) => entry.heading?.trim())
        validEntries.forEach((entry, index) => {
            list.push({
                key: `${custom.id}-${index}`,
                type: 'custom-entry',
                sectionTitle: index === 0 ? (custom.title || 'Sekcja') : '',
                isSectionStart: index === 0,
                item: entry,
            })
        })
    }
}

const blocks = computed(() => {
    const list = []
    const visibleContacts = (props.cv.header?.contacts || []).filter((item) => item.value?.trim())

    list.push({
        key: 'header',
        type: 'header',
        isSectionStart: false,
        header: props.cv.header,
        contacts: visibleContacts,
        photo: props.cv.photo,
    })

        ; (props.cv.sectionOrder || []).forEach((sectionId) => {
            appendSectionBlocks(list, sectionId)
        })

    if (props.cv.clause?.trim()) {
        list.push({
            key: 'clause',
            type: 'clause',
            isSectionStart: true,
            isFooter: true,
            text: props.cv.clause,
        })
    }

    return list
})

const previewRoot = ref(null)
const measureContainer = ref(null)
const pageHeightRuler = ref(null)
const pages = ref([blocks.value])
const previewScale = ref(1)

const scaledPageFrameStyle = computed(() => {
    if (previewScale.value >= 1) return {}
    return {
        width: `${Math.floor(A4_WIDTH_PX * previewScale.value)}px`,
        height: `${Math.floor(A4_HEIGHT_PX * previewScale.value)}px`,
    }
})

const scaledArticleStyle = computed(() => {
    if (previewScale.value >= 1) return {}
    return {
        transform: `scale(${previewScale.value})`,
        transformOrigin: 'top left',
    }
})

function updateScale() {
    if (!previewRoot.value) return
    const availableWidth = previewRoot.value.clientWidth
    if (!availableWidth) return
    previewScale.value = Math.min(1, availableWidth / A4_WIDTH_PX)
}

function paginate() {
    if (!measureContainer.value || !pageHeightRuler.value) {
        pages.value = [blocks.value]
        return
    }

    const maxPageHeight = pageHeightRuler.value.getBoundingClientRect().height
    if (!maxPageHeight) {
        pages.value = [blocks.value]
        return
    }

    const measuredElements = measureContainer.value.children
    const result = []
    let currentPage = []
    let usedHeight = 0

    blocks.value.forEach((block, index) => {
        const el = measuredElements[index]
        const blockHeight = el ? el.getBoundingClientRect().height : 0
        const gap = currentPage.length === 0 ? 0 : (block.isSectionStart ? SECTION_GAP_PX : ITEM_GAP_PX)

        if (currentPage.length > 0 && usedHeight + gap + blockHeight > maxPageHeight) {
            result.push(currentPage)
            currentPage = [block]
            usedHeight = blockHeight
        } else {
            currentPage.push(block)
            usedHeight += gap + blockHeight
        }
    })

    if (currentPage.length) {
        result.push(currentPage)
    }

    pages.value = result.length ? result : [blocks.value]
}

let measureObserver = null
let scaleObserver = null

onMounted(async () => {
    await nextTick()
    updateScale()
    paginate()

    if (document.fonts?.ready) {
        await document.fonts.ready
        paginate()
    }

    if (typeof ResizeObserver !== 'undefined') {
        if (measureContainer.value) {
            measureObserver = new ResizeObserver(() => paginate())
            measureObserver.observe(measureContainer.value)
        }
        if (previewRoot.value) {
            scaleObserver = new ResizeObserver(() => updateScale())
            scaleObserver.observe(previewRoot.value)
        }
    }
})

onBeforeUnmount(() => {
    measureObserver?.disconnect()
    scaleObserver?.disconnect()
})

watch(
    [blocks, () => props.cv.theme],
    async () => {
        await nextTick()
        paginate()
    },
    { deep: true }
)
</script>

<template>
    <div ref="previewRoot" :style="themeVars" class="relative w-full">
        <div ref="pageHeightRuler" aria-hidden="true"
            class="pointer-events-none fixed left-[-9999px] top-0 h-[269mm] w-px opacity-0 print:hidden" />

        <div ref="measureContainer" aria-hidden="true"
            class="pointer-events-none fixed left-[-9999px] top-0 w-[180mm] text-[10pt] leading-normal opacity-0 print:hidden">
            <CvBlockRenderer v-for="block in blocks" :key="block.key" :block="block" :header-style="headerStyle"
                :tech-style="techStyle" :text-align="textAlign" />
        </div>

        <div v-if="isEmptyCv"
            class="mx-auto flex w-full max-w-[210mm] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white/80 px-6 py-20 text-center print:hidden">
            <p class="text-sm font-semibold text-slate-800">Twoje CV pojawi się tutaj na żywo</p>
            <p class="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                Uzupełnij swoje dane w zakładce <strong>1. Moja Baza</strong>, wgraj obecny plik PDF albo skorzystaj z
                podpowiedzi AI.
            </p>
        </div>

        <div v-else class="flex flex-col items-center gap-8 print:block print:gap-0">
            <div v-for="(pageBlocks, pageIndex) in pages" :key="pageIndex" class="cv-page-wrapper">
                <div
                    class="mb-2 flex items-center justify-between px-1 text-xs font-medium text-slate-500 print:hidden">
                    <span>Strona {{ pageIndex + 1 }} z {{ pages.length }}</span>
                    <span>Format A4 (210 × 297 mm)</span>
                </div>

                <div :style="scaledPageFrameStyle" class="print:h-auto! print:w-auto!">
                    <article :style="scaledArticleStyle"
                        class="cv-page flex h-[297mm] w-[210mm] flex-col overflow-hidden bg-white px-[15mm] py-[14mm] text-[10pt] leading-normal text-slate-900 shadow-xl ring-1 ring-slate-200 print:m-0 print:h-[296.5mm] print:w-[210mm] print:transform-none! print:shadow-none print:ring-0">
                        <CvBlockRenderer v-for="(block, bIndex) in pageBlocks" :key="block.key" :block="block"
                            :header-style="headerStyle" :tech-style="techStyle" :text-align="textAlign" :class="[
                                block.isFooter ? 'mt-auto pt-4' : '',
                                !block.isFooter && bIndex > 0 ? (block.isSectionStart ? 'mt-6.5' : 'mt-4') : '',
                            ]" />
                    </article>
                </div>
            </div>
        </div>
    </div>
</template>