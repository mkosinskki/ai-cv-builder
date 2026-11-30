export const ACCENT_PRESETS = [
    {
        id: "navy",
        name: "Granat",
        primary: "#1e3a8a",
        soft: "#eff6ff",
        border: "#bfdbfe",
    },
    {
        id: "slate",
        name: "Grafit",
        primary: "#0f172a",
        soft: "#f1f5f9",
        border: "#cbd5e1",
    },
    {
        id: "emerald",
        name: "Szmaragd",
        primary: "#065f46",
        soft: "#ecfdf5",
        border: "#a7f3d0",
    },
    {
        id: "sage",
        name: "Szałwia",
        primary: "#3f6212",
        soft: "#f7fee7",
        border: "#d9f99d",
    },
    {
        id: "teal",
        name: "Morski",
        primary: "#115e59",
        soft: "#f0fdfa",
        border: "#99f6e4",
    },
    {
        id: "indigo",
        name: "Indygo",
        primary: "#3730a3",
        soft: "#eef2ff",
        border: "#c7d2fe",
    },
    {
        id: "burgundy",
        name: "Bordo",
        primary: "#881337",
        soft: "#fff1f2",
        border: "#fecdd3",
    },
    {
        id: "plum",
        name: "Śliwka",
        primary: "#6b21a8",
        soft: "#faf5ff",
        border: "#e9d5ff",
    },
    {
        id: "terracotta",
        name: "Terakota",
        primary: "#9a3412",
        soft: "#fff7ed",
        border: "#fed7aa",
    },
];

export const HEADER_STYLES = [
    {
        id: "bar",
        name: "Belka z akcentem",
        desc: "Lekkie tło + pionowy pasek po lewej",
    },
    {
        id: "pill",
        name: "Etykieta + linia",
        desc: "Tytuł w kolorowym bloku z linią (styl FlowCV)",
    },
    {
        id: "accent-left",
        name: "Lewy pasek",
        desc: "Minimalistyczny pionowy akcent bez tła",
    },
    {
        id: "underline",
        name: "Kolorowa linia",
        desc: "Klasyczne podkreślenie pod nagłówkiem",
    },
    {
        id: "minimal",
        name: "Czysta typografia",
        desc: "Stonowany układ z cienką szarą linią",
    },
];

export const TECH_STYLES = [
    {
        id: "inline",
        name: "Czysty tekst",
        desc: "Nuxt · Vue.js · Tailwind (najwięcej oddechu)",
    },
    { id: "soft", name: "Delikatne tagi", desc: "Subtelne tło bez ramki" },
    {
        id: "outline",
        name: "Pastylki z ramką",
        desc: "Kompaktowe obramowane etykiety",
    },
];

export const FONT_PRESETS = [
    {
        id: "inter",
        name: "Inter",
        desc: "Nowoczesny, neutralny (IT)",
        stack: '"Inter", ui-sans-serif, system-ui, sans-serif',
    },
    {
        id: "jakarta",
        name: "Plus Jakarta Sans",
        desc: "Miękki, geometryczny",
        stack: '"Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
    },
    {
        id: "lora",
        name: "Lora",
        desc: "Elegancki, szeryfowy",
        stack: '"Lora", Georgia, serif',
    },
];

export const TEXT_ALIGN_OPTIONS = [
    {
        id: 'left',
        name: 'Do lewej',
        desc: 'Naturalne odstępy między wyrazami (najbezpieczniejsze dla ATS)',
    },
    {
        id: 'justify',
        name: 'Wyjustowany',
        desc: 'Równa prawa krawędź akapitów i list punktowanych',
    },
]

export const DEFAULT_THEME = {
    accentId: 'navy',
    headerStyle: 'bar',
    techStyle: 'inline',
    fontId: 'inter',
    textAlign: 'left',
}

export function resolveThemePreset(accentId) {
    return (
        ACCENT_PRESETS.find((preset) => preset.id === accentId) ||
        ACCENT_PRESETS[0]
    );
}

export function resolveFontPreset(fontId) {
    return FONT_PRESETS.find((font) => font.id === fontId) || FONT_PRESETS[0];
}
