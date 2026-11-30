import {
    createGeminiClient,
    generateContentSafe,
    CV_JSON_SCHEMA,
} from "../utils/gemini";

export default defineEventHandler(async (event) => {
    const formData = await readMultipartFormData(event);
    const pdfFile = formData?.find((item) => item.name === "file");

    const isPdf =
        pdfFile &&
        (pdfFile.type === "application/pdf" ||
            pdfFile.filename?.toLowerCase().endsWith(".pdf"));

    if (!isPdf || !pdfFile.data?.length) {
        throw createError({
            statusCode: 400,
            statusMessage: "Prześlij poprawny, niepusty plik w formacie PDF.",
        });
    }

    const { ai, model } = createGeminiClient(event);
    const base64Pdf = Buffer.from(pdfFile.data).toString("base64");

    const response = await generateContentSafe(ai, {
        model,
        contents: [
            {
                role: "user",
                parts: [
                    {
                        inlineData: {
                            mimeType: "application/pdf",
                            data: base64Pdf,
                        },
                    },
                    {
                        text: `Wyekstrahuj wszystkie dane z załączonego CV do zadanego schematu JSON.
Zasady:
1. Przepisz dokładnie dane kontaktowe do header.contacts (dobierając type: location, email, phone, github, linkedin, web lub text). Nie pomijaj linków, dat, liczb ani technologii.
2. Jeśli jakiejś standardowej sekcji (np. projects lub summary) brakuje w PDF, zwróć dla niej pustą tablicę [] lub pusty string "".
3. Wszystkie dodatkowe sekcje z CV (np. Prawo jazdy, Certyfikaty, Kursy, Wolontariat, Osiągnięcia, Zainteresowania) zapisz w tablicy customSections:
   - użyj layout: "bullets" (i tablicy items) dla prostych list,
   - użyj layout: "entries" (i tablicy entries) dla pozycji z datami i nazwą organizacji.
4. Pola matchedKeywords, missingKeywords i fitAlerts zostaw jako puste tablice [], matchScore jako 0, a matchVerdict jako pusty string "".`,
                    },
                ],
            },
        ],
        config: {
            responseMimeType: "application/json",
            responseJsonSchema: CV_JSON_SCHEMA,
            temperature: 0.1,
        },
    });

    return JSON.parse(response.text);
});
