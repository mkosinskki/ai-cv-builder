import { GoogleGenAI } from "@google/genai";

const DEFAULT_MAX_RETRIES = 2;
const RETRY_BASE_DELAY_MS = 2000;
const TRANSIENT_STATUS_CODES = [429, 503];

export function createGeminiClient(event) {
    const config = useRuntimeConfig();
    const headerKey = event ? getHeader(event, "x-gemini-api-key")?.trim() : "";
    const headerModel = event ? getHeader(event, "x-gemini-model")?.trim() : "";

    const apiKey = headerKey || config.geminiApiKey;
    const model = headerModel || config.geminiModel;

    if (!apiKey) {
        throw createError({
            statusCode: 400,
            statusMessage: "Bad Request",
            message:
                "Brak klucza Gemini API. Wklej go w Ustawieniach lub w pliku .env.",
        });
    }

    return {
        ai: new GoogleGenAI({ apiKey }),
        model,
    };
}

function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function mapGeminiError(error) {
    console.error("[Gemini API Error]", error);

    const status = error?.status || error?.statusCode || 500;
    const rawMessage = String(error?.message || "");

    if (
        status === 503 ||
        rawMessage.includes("503") ||
        rawMessage.toLowerCase().includes("overloaded")
    ) {
        return createError({
            statusCode: 503,
            statusMessage: "Service Unavailable",
            message:
                "Serwer Gemini jest chwilowo przeciążony (503). Spróbuj ponownie za chwilę.",
        });
    }

    if (status === 429 || rawMessage.includes("429")) {
        return createError({
            statusCode: 429,
            statusMessage: "Too Many Requests",
            message:
                "Przekroczono limit zapytań darmowego API (429). Odczekaj minutę przed kolejną próbą.",
        });
    }

    if (
        status === 401 ||
        status === 403 ||
        rawMessage.toLowerCase().includes("api key")
    ) {
        return createError({
            statusCode: 400,
            statusMessage: "Bad Request",
            message:
                "Nieprawidłowy klucz Gemini API. Sprawdź klucz w Ustawieniach.",
        });
    }

    if (status === 404) {
        return createError({
            statusCode: 404,
            statusMessage: "Not Found",
            message:
                "Wybrany model AI nie jest dostępny. Zmień model w Ustawieniach.",
        });
    }

    return createError({
        statusCode: status >= 400 && status < 600 ? status : 500,
        statusMessage: "Internal Server Error",
        message: `Błąd Gemini API (${status}): sprawdź terminal serwera po szczegóły.`,
    });
}

export async function generateContentSafe(
    ai,
    params,
    maxRetries = DEFAULT_MAX_RETRIES,
) {
    let lastError = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            return await ai.models.generateContent(params);
        } catch (error) {
            lastError = error;
            const status = error?.status || error?.statusCode;
            const isTransient =
                TRANSIENT_STATUS_CODES.includes(status) ||
                String(error?.message || "").includes("503");

            if (isTransient && attempt < maxRetries) {
                await wait(RETRY_BASE_DELAY_MS * (attempt + 1));
                continue;
            }
            break;
        }
    }

    throw mapGeminiError(lastError);
}

export const CV_JSON_SCHEMA = {
    type: "object",
    properties: {
        language: { type: "string", enum: ["pl", "en"] },
        header: {
            type: "object",
            properties: {
                fullName: { type: "string" },
                targetRole: { type: "string" },
                contacts: {
                    type: "array",
                    items: {
                        type: "object",
                        properties: {
                            type: {
                                type: "string",
                                enum: [
                                    "location",
                                    "email",
                                    "phone",
                                    "github",
                                    "linkedin",
                                    "web",
                                    "text",
                                ],
                            },
                            value: { type: "string" },
                        },
                        required: ["type", "value"],
                    },
                },
            },
            required: ["fullName", "targetRole", "contacts"],
        },
        summary: { type: "string" },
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
                    url: { type: "string" },
                    highlights: { type: "array", items: { type: "string" } },
                },
                required: ["name", "techStack", "highlights"],
            },
        },
        education: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    degree: { type: "string" },
                    institution: { type: "string" },
                    period: { type: "string" },
                    details: { type: "string" },
                },
                required: ["degree", "institution", "period"],
            },
        },
        languages: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    name: { type: "string" },
                    level: { type: "string" },
                },
                required: ["name", "level"],
            },
        },
        customSections: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    id: { type: "string" },
                    title: { type: "string" },
                    layout: { type: "string", enum: ["bullets", "entries"] },
                    items: { type: "array", items: { type: "string" } },
                    entries: {
                        type: "array",
                        items: {
                            type: "object",
                            properties: {
                                heading: { type: "string" },
                                subheading: { type: "string" },
                                period: { type: "string" },
                                highlights: {
                                    type: "array",
                                    items: { type: "string" },
                                },
                            },
                            required: ["heading", "highlights"],
                        },
                    },
                },
                required: ["id", "title", "layout"],
            },
        },
        clause: { type: "string" },
        matchedKeywords: { type: "array", items: { type: "string" } },
        missingKeywords: { type: "array", items: { type: "string" } },
        fitAlerts: { type: "array", items: { type: "string" } },
        matchScore: { type: "integer" },
        matchVerdict: { type: "string" },
    },
    required: [
        "language",
        "header",
        "summary",
        "skills",
        "experience",
        "projects",
        "education",
        "languages",
        "customSections",
        "clause",
        "matchedKeywords",
        "missingKeywords",
        "fitAlerts",
        "matchScore",
        "matchVerdict",
    ],
};
