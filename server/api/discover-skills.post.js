import { createGeminiClient, generateContentSafe } from "../utils/gemini";

const DISCOVERY_JSON_SCHEMA = {
    type: "object",
    properties: {
        encouragement: { type: "string" },
        skills: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    categoryName: { type: "string" },
                    items: { type: "array", items: { type: "string" } },
                },
                required: ["categoryName", "items"],
            },
        },
        experience: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    role: { type: "string" },
                    company: { type: "string" },
                    period: { type: "string" },
                    highlights: { type: "array", items: { type: "string" } },
                },
                required: ["role", "company", "period", "highlights"],
            },
        },
        projects: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    name: { type: "string" },
                    techStack: { type: "array", items: { type: "string" } },
                    highlights: { type: "array", items: { type: "string" } },
                },
                required: ["name", "techStack", "highlights"],
            },
        },
    },
    required: ["encouragement", "skills", "experience", "projects"],
};

export default defineEventHandler(async (event) => {
    const { notes, currentProfile } = await readBody(event);

    if (!notes?.trim()) {
        throw createError({
            statusCode: 400,
            statusMessage: "Bad Request",
            message:
                "Opisz krótko swoje doświadczenia, umiejętności lub wklej opis projektu.",
        });
    }

    const { ai, model } = createGeminiClient(event);

    const prompt = `
Jesteś życzliwym doradcą zawodowym pomagającym przełożyć codzienne zajęcia, umiejętności lub opisy projektów na konkretne wpisy do bazy CV.

ZASADY:
1. NIE zmyślaj faktów, firm ani liczb, których użytkownik nie podał.
2. DOPASUJ ZAKRES DO OPISU (nie wypełniaj sekcji na siłę):
   - Jeśli użytkownik wymienia tylko umiejętności, narzędzia lub cechy (np. "znam Vue", "mam prawo jazdy kat. B"), zwróć WYŁĄCZNIE tablicę skills, a experience oraz projects zostaw jako puste tablice [].
   - Jeśli opis dotyczy dłuższego zajęcia, opieki, wolontariatu lub pracy (np. opieka nad rodzeństwem, pomoc w firmie rodzinnej), wypełnij ZARÓWNO tablicę experience, JAK I wynikające z tego opisu umiejętności w tablicy skills (np. Organizacja czasu, Odpowiedzialność, Pomoc w nauce, Przygotowywanie posiłków).
   - Jeśli opis dotyczy konkretnego projektu, portfolio lub wklejonego pliku README, wypełnij ZARÓWNO tablicę projects, JAK I wyciągnięte technologie/kompetencje w tablicy skills.
3. W polu encouragement napisz 1 krótkie, wspierające zdanie po polsku.
4. Pomijaj elementy, które użytkownik ma już w swoim profilu.

OBECNY PROFIL (czego nie dublować):
${JSON.stringify(currentProfile || {}, null, 2)}

OPIS OD UŻYTKOWNIKA:
${notes.trim()}
`;

    const response = await generateContentSafe(ai, {
        model,
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseJsonSchema: DISCOVERY_JSON_SCHEMA,
            temperature: 0.3,
        },
    });

    return JSON.parse(response.text);
});
