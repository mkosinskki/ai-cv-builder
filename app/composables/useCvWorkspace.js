const STORAGE_KEYS = {
    base: "ai_cv_base_v2",
    tailored: "ai_cv_tailored_v2",
    ui: "ai_cv_ui_v2",
    settings: "ai_cv_settings_v1",
    legacyBase: "ai_cv_base_v1",
    legacyDraft: "ai_cv_draft_v1",
};

const VALID_TABS = ["base", "offer", "design"];
const NOTICE_DURATION_MS = 3500;
const BACKUP_FILENAME = "cv-backup.json";

export function useCvWorkspace() {
    const baseProfile = ref(createEmptyCv());
    const tailoredCv = ref(null);
    const aiSettings = ref(structuredClone(DEFAULT_SETTINGS));
    const jobOfferText = ref("");
    const refinementNote = ref("");

    const activeTab = ref("base");
    const activePreviewMode = ref("base");
    const statusNotice = ref("");
    const errorMessage = ref("");
    const isStorageReady = ref(false);

    const hasBaseData = computed(() => {
        const hasName = Boolean(baseProfile.value.header?.fullName?.trim());
        const hasSections = (baseProfile.value.sectionOrder?.length || 0) > 0;
        return hasName || hasSections;
    });

    const previewCv = computed(() => {
        const active =
            activePreviewMode.value === "tailored" && tailoredCv.value
                ? tailoredCv.value
                : baseProfile.value;

        return {
            ...active,
            theme: baseProfile.value.theme,
        };
    });

    function showNotice(message) {
        statusNotice.value = message;
        setTimeout(() => {
            if (statusNotice.value === message) {
                statusNotice.value = "";
            }
        }, NOTICE_DURATION_MS);
    }

    function selectTab(tab) {
        activeTab.value = tab;
        if (tab === "base") {
            activePreviewMode.value = "base";
        } else if (tab === "offer" && tailoredCv.value) {
            activePreviewMode.value = "tailored";
        }
    }

    function switchPreviewMode(mode) {
        activePreviewMode.value = mode;
        if (mode === "base") {
            activeTab.value = "base";
        } else if (mode === "tailored" && tailoredCv.value) {
            activeTab.value = "offer";
        }
    }

    function clearTailored() {
        tailoredCv.value = null;
        jobOfferText.value = "";
        refinementNote.value = "";
        activePreviewMode.value = "base";
        showNotice(
            "Wyczyszczono dopasowaną wersję i treść oferty. Moja Baza pozostała bez zmian.",
        );
    }

    function resetAll() {
        baseProfile.value = createEmptyCv(toRaw(baseProfile.value.theme));
        tailoredCv.value = null;
        jobOfferText.value = "";
        refinementNote.value = "";
        activePreviewMode.value = "base";
        activeTab.value = "base";
        showNotice("Wyczyszczono Bazę oraz wersję pod ofertę.");
    }

    function exportBackup() {
        const payload = {
            exportedAt: new Date().toISOString(),
            baseProfile: toRaw(baseProfile.value),
            tailoredCv: tailoredCv.value ? toRaw(tailoredCv.value) : null,
            aiSettings: {
                ...toRaw(aiSettings.value),
                apiKey: "",
            },
        };
        downloadJsonFile(payload, BACKUP_FILENAME);
        showNotice("Pobrano kopię zapasową (bez klucza API).");
    }

    async function importBackup(file) {
        errorMessage.value = "";
        try {
            const text = await file.text();
            const parsed = JSON.parse(text);

            const importedBase = parsed.baseProfile || parsed.cvData;
            if (importedBase) {
                baseProfile.value = normalizeProfile(importedBase);
            }
            if (parsed.tailoredCv) {
                tailoredCv.value = normalizeProfile(parsed.tailoredCv);
            }
            if (parsed.aiSettings) {
                aiSettings.value = {
                    ...aiSettings.value,
                    ...parsed.aiSettings,
                    apiKey:
                        aiSettings.value.apiKey ||
                        parsed.aiSettings.apiKey ||
                        "",
                };
            }
            activePreviewMode.value = "base";
            showNotice("Zaimportowano dane z kopii zapasowej (.json).");
            return true;
        } catch {
            errorMessage.value = "Niepoprawny plik kopii zapasowej JSON.";
            return false;
        }
    }

    function hydrateFromStorage() {
        const savedSettings = readLocalJson(STORAGE_KEYS.settings);
        if (savedSettings) {
            aiSettings.value = { ...DEFAULT_SETTINGS, ...savedSettings };
        }

        const savedBase =
            readLocalJson(STORAGE_KEYS.base) ||
            readLocalJson(STORAGE_KEYS.legacyBase) ||
            readLocalJson(STORAGE_KEYS.legacyDraft);

        if (savedBase) {
            baseProfile.value = normalizeProfile(savedBase);
        }

        const savedTailored = readLocalJson(STORAGE_KEYS.tailored);
        if (savedTailored) {
            tailoredCv.value = normalizeProfile(savedTailored);
        }

        const savedUi = readLocalJson(STORAGE_KEYS.ui);
        if (savedUi) {
            if (typeof savedUi.jobOfferText === "string") {
                jobOfferText.value = savedUi.jobOfferText;
            }
            if (VALID_TABS.includes(savedUi.activeTab)) {
                activeTab.value = savedUi.activeTab;
            }
            if (savedUi.activePreviewMode === "tailored" && tailoredCv.value) {
                activePreviewMode.value = "tailored";
            }
        }

        isStorageReady.value = true;
    }

    onMounted(hydrateFromStorage);

    watch(
        baseProfile,
        (value) => {
            if (isStorageReady.value)
                writeLocalJson(STORAGE_KEYS.base, toRaw(value));
        },
        { deep: true },
    );

    watch(
        tailoredCv,
        (value) => {
            if (isStorageReady.value)
                writeLocalJson(
                    STORAGE_KEYS.tailored,
                    value ? toRaw(value) : null,
                );
        },
        { deep: true },
    );

    watch(
        aiSettings,
        (value) => {
            if (isStorageReady.value)
                writeLocalJson(STORAGE_KEYS.settings, toRaw(value));
        },
        { deep: true },
    );

    watch([jobOfferText, activeTab, activePreviewMode], () => {
        if (!isStorageReady.value) return;
        writeLocalJson(STORAGE_KEYS.ui, {
            jobOfferText: jobOfferText.value,
            activeTab: activeTab.value,
            activePreviewMode: activePreviewMode.value,
        });
    });

    return {
        baseProfile,
        tailoredCv,
        aiSettings,
        jobOfferText,
        refinementNote,
        activeTab,
        activePreviewMode,
        statusNotice,
        errorMessage,
        hasBaseData,
        previewCv,
        showNotice,
        selectTab,
        switchPreviewMode,
        clearTailored,
        resetAll,
        exportBackup,
        importBackup,
    };
}
