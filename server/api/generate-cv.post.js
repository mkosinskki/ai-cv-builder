import {
    createGeminiClient,
    generateContentSafe,
    CV_JSON_SCHEMA,
} from "../utils/gemini";

export default defineEventHandler(async (event) => {
    const {
        profile,
        currentCv,
        jobOffer,
        refinementNote,
        extraContext,
        customRules,
    } = await readBody(event);

    const isRefinement = Boolean(refinementNote?.trim() && currentCv);

    if (!isRefinement && !jobOffer?.trim()) {
        throw createError({
            statusCode: 400,
            statusMessage: "Wklej treść oferty pracy przed wygenerowaniem CV.",
        });
    }

    const { ai, model } = createGeminiClient(event);

    const rulesBlock = customRules?.trim()
        ? customRules.trim()
        : "Dopasuj profil kandydata do oferty bez zmyślania faktów. Dopasuj język CV do języka oferty.";

    const extraNotesBlock = extraContext?.trim()
        ? `\nDODATKOWE INFORMACJE O KANDYDACIE:\n${extraContext.trim()}\n`
        : "";

    const evaluationBlock = `
ANALIZA DOPASOWANIA (wykonaj ją WYŁĄCZNIE porównując surową BAZĘ KANDYDATA + DODATKOWE INFORMACJE z OFERTĄ PRACY, zanim zredagujesz CV):
- matchScore (0–100): realny procent dopasowania kwalifikacji, stacku, poziomu doświadczenia i trybu pracy:
  * 75–100: spełniona większość wymagań twardych, zgodny stack/branża i tryb pracy,
  * 50–74: dobre fundamenty i część wspólnych kompetencji, ale brakuje kilku wymagań lub lokalizacji,
  * 0–49: duża rozbieżność poziomu (np. oferta mid/senior dla juniora), głównego stacku lub lokalizacji bez pracy zdalnej.
- matchVerdict: 1–2 krótkie, życzliwe i szczere zdania dla kandydata, czy warto aplikować i co jest głównym atutem lub przeszkodą.
- matchedKeywords: TYLKO słowa kluczowe z oferty, które faktycznie występują w surowej BAZIE KANDYDATA lub DODATKOWYCH INFORMACJACH.
- missingKeywords: kluczowe wymagania z oferty, których NIE MA w surowej BAZIE KANDYDATA ani DODATKOWYCH INFORMACJACH.
`;

    let prompt = "";

    if (isRefinement) {
        const offerBlock = jobOffer?.trim()
            ? `\nOFERTA PRACY (kontekst):\n${jobOffer.trim()}\n`
            : "";

        prompt = `
Jesteś ekspertem rekrutacji i redaktorem CV zoptymalizowanych pod systemy ATS.
Użytkownik ma już przygotowaną wersję CV i prosi o wprowadzenie konkretnych poprawek.

POLECENIE UŻYTKOWNIKA (PRIORYTET):
${refinementNote.trim()}

ZASADY BEZWZGLĘDNE:
1. Wprowadź zmiany dokładnie zgodnie z poleceniem użytkownika, zachowując resztę treści z AKTUALNEJ WERSJI CV, jeśli użytkownik nie prosił o jej zmianę.
2. NIE zmyślaj nowych firm, projektów ani technologii — jeśli użytkownik prosi o przywrócenie lub dodanie informacji, korzystaj wyłącznie z PEŁNEJ BAZY KANDYDATA oraz DODATKOWYCH INFORMACJI.
${evaluationBlock}
AKTUALNA WERSJA CV DO POPRAWKI (JSON):
${JSON.stringify(currentCv, null, 2)}

PEŁNA BAZA KANDYDATA (źródło prawdy):
${JSON.stringify(profile, null, 2)}
${extraNotesBlock}${offerBlock}
`;
    } else {
        prompt = `
Jesteś ekspertem rekrutacji i redaktorem CV zoptymalizowanych pod systemy ATS.
Twoim zadaniem jest dopasowanie poniższego profilu kandydata do konkretnej oferty pracy.

ZASADY:
${rulesBlock}
${evaluationBlock}
PROFIL KANDYDATA (JSON - jedyne źródło faktów i technologii):
${JSON.stringify(profile, null, 2)}
${extraNotesBlock}
OFERTA PRACY:
${jobOffer}
`;
    }

    const response = await generateContentSafe(ai, {
        model,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseJsonSchema: CV_JSON_SCHEMA,
            temperature: 0.2,
        },
    });

    return JSON.parse(response.text);
});
