function extractApiError(error, fallbackMessage) {
    return (
        error?.data?.message || error?.data?.statusMessage || fallbackMessage
    );
}

export function useCvAiActions(workspace) {
    const isGenerating = ref(false);
    const isRefining = ref(false);
    const isParsingBase = ref(false);
    const isParsingTailored = ref(false);
    const isDiscovering = ref(false);
    const discoveryResult = ref(null);

    function buildAiHeaders() {
        const headers = {};
        if (workspace.aiSettings.value.apiKey?.trim()) {
            headers["x-gemini-api-key"] =
                workspace.aiSettings.value.apiKey.trim();
        }
        if (workspace.aiSettings.value.model?.trim()) {
            headers["x-gemini-model"] = workspace.aiSettings.value.model.trim();
        }
        return headers;
    }

    async function parsePdfFile(file) {
        const formData = new FormData();
        formData.append("file", file);

        return await $fetch("/api/parse-cv", {
            method: "POST",
            headers: buildAiHeaders(),
            body: formData,
        });
    }

    async function uploadBasePdf(file) {
        workspace.errorMessage.value = "";
        isParsingBase.value = true;

        try {
            const parsedCv = await parsePdfFile(file);
            workspace.baseProfile.value = normalizeProfile(parsedCv, {
                fallbackPhoto: structuredClone(
                    toRaw(workspace.baseProfile.value.photo),
                ),
                fallbackTheme: structuredClone(
                    toRaw(workspace.baseProfile.value.theme),
                ),
                dropEmptySections: true,
            });
            workspace.activePreviewMode.value = "base";
            workspace.showNotice("Wczytano dane z PDF do Twojej Bazy.");
        } catch (error) {
            workspace.errorMessage.value = extractApiError(
                error,
                "Nie udało się odczytać pliku PDF.",
            );
        } finally {
            isParsingBase.value = false;
        }
    }

    async function uploadTailoredPdf(file) {
        workspace.errorMessage.value = "";
        isParsingTailored.value = true;

        try {
            const parsedCv = await parsePdfFile(file);
            const normalized = normalizeProfile(parsedCv, {
                fallbackPhoto: structuredClone(
                    toRaw(workspace.baseProfile.value.photo),
                ),
                fallbackTheme: structuredClone(
                    toRaw(workspace.baseProfile.value.theme),
                ),
                dropEmptySections: true,
            });
            normalized.generatedAt = formatCurrentTime();
            workspace.tailoredCv.value = normalized;
            workspace.activePreviewMode.value = "tailored";
            workspace.showNotice(
                "Wczytano PDF do edycji roboczej. Twoja Baza pozostała bez zmian.",
            );
        } catch (error) {
            workspace.errorMessage.value = extractApiError(
                error,
                "Nie udało się odczytać pliku PDF.",
            );
        } finally {
            isParsingTailored.value = false;
        }
    }

    async function generateTailoredCv() {
        workspace.errorMessage.value = "";
        isGenerating.value = true;

        try {
            const generatedCv = await $fetch("/api/generate-cv", {
                method: "POST",
                headers: buildAiHeaders(),
                body: {
                    profile: toRaw(workspace.baseProfile.value),
                    jobOffer: workspace.jobOfferText.value,
                    extraContext: workspace.aiSettings.value.extraContext,
                    customRules: workspace.aiSettings.value.customRules,
                },
            });

            const normalized = normalizeProfile(generatedCv, {
                fallbackPhoto: structuredClone(
                    toRaw(workspace.baseProfile.value.photo),
                ),
                fallbackTheme: structuredClone(
                    toRaw(workspace.baseProfile.value.theme),
                ),
                preferredOrder: [
                    ...(workspace.baseProfile.value.sectionOrder || []),
                ],
                dropEmptySections: true,
            });

            workspace.tailoredCv.value = applyBaseIdentityLock(
                normalized,
                workspace.baseProfile.value,
            );
            workspace.activePreviewMode.value = "tailored";
            workspace.showNotice("Dopasowano CV do nowej oferty!");
        } catch (error) {
            workspace.errorMessage.value = extractApiError(
                error,
                "Nie udało się wygenerować CV.",
            );
        } finally {
            isGenerating.value = false;
        }
    }

    async function refineTailoredCv() {
        if (
            !workspace.tailoredCv.value ||
            !workspace.refinementNote.value.trim()
        )
            return;

        workspace.errorMessage.value = "";
        isRefining.value = true;

        try {
            const refinedCv = await $fetch("/api/generate-cv", {
                method: "POST",
                headers: buildAiHeaders(),
                body: {
                    profile: toRaw(workspace.baseProfile.value),
                    currentCv: toRaw(workspace.tailoredCv.value),
                    jobOffer: workspace.jobOfferText.value,
                    refinementNote: workspace.refinementNote.value,
                    extraContext: workspace.aiSettings.value.extraContext,
                    customRules: workspace.aiSettings.value.customRules,
                },
            });

            const normalized = normalizeProfile(refinedCv, {
                fallbackPhoto: structuredClone(
                    toRaw(workspace.tailoredCv.value.photo),
                ),
                fallbackTheme: structuredClone(
                    toRaw(workspace.baseProfile.value.theme),
                ),
                preferredOrder: [
                    ...(workspace.tailoredCv.value.sectionOrder || []),
                ],
                dropEmptySections: true,
            });

            workspace.tailoredCv.value = applyBaseIdentityLock(
                normalized,
                workspace.baseProfile.value,
            );
            workspace.refinementNote.value = "";
            workspace.activePreviewMode.value = "tailored";
            workspace.showNotice("Wprowadzono poprawki AI do wersji roboczej.");
        } catch (error) {
            workspace.errorMessage.value = extractApiError(
                error,
                "Nie udało się wprowadzić poprawek AI.",
            );
        } finally {
            isRefining.value = false;
        }
    }

    async function discoverSkills(notes) {
        workspace.errorMessage.value = "";
        isDiscovering.value = true;

        try {
            discoveryResult.value = await $fetch("/api/discover-skills", {
                method: "POST",
                headers: buildAiHeaders(),
                body: {
                    notes,
                    currentProfile: toRaw(workspace.baseProfile.value),
                },
            });
        } catch (error) {
            workspace.errorMessage.value = extractApiError(
                error,
                "Nie udało się przeanalizować opisu.",
            );
        } finally {
            isDiscovering.value = false;
        }
    }

    return {
        isGenerating,
        isRefining,
        isParsingBase,
        isParsingTailored,
        isDiscovering,
        discoveryResult,
        uploadBasePdf,
        uploadTailoredPdf,
        generateTailoredCv,
        refineTailoredCv,
        discoverSkills,
    };
}
