export const DEFAULT_AI_RULES = `1. DANE NIETYKALNE: NIGDY nie zmieniaj imienia, nazwiska, lokalizacji, e-maila, telefonu, linków, nazw firm, dat ani poziomów języków z profilu kandydata.
2. ZAKAZ ZMYŚLANIA I DOPISYWANIA NARZĘDZI: Nie pisz „Absolwent”, jeśli w wykształceniu widnieje „obecnie” (napisz „Student”). NIGDY nie dopisuj do umiejętności ani projektów technologii, narzędzi czy pojęć (np. Vite, TypeScript, Core Web Vitals), których nie ma wprost w profilu lub notatkach — nawet jeśli są powiązane z używanym frameworkiem.
3. OSTRZEŻENIA O ROZBIEŻNOŚCIACH (fitAlerts): Jeśli oferta wymaga innego miasta/trybu pracy, wyższego poziomu doświadczenia (np. mid/senior) albo konkretnej daty dostępności niezgodnej z profilem — NIE fałszuj danych w CV, tylko wypisz krótką uwagę w fitAlerts.
4. JĘZYK: Wykryj język oferty (pl lub en) i wygeneruj całe CV (wraz z tytułami customSections i klauzulą RODO) w tym języku.
5. CO OPTYMALIZOWAĆ: Dopasuj targetRole do ogłoszenia, przepisz summary (maks. 320 znaków), posortuj kategorie i umiejętności od najważniejszych dla oferty oraz ustaw najtrafniejsze projekty na górze.
6. ZACHOWAJ KONKRETY I METRYKI: Przy przepisywaniu doświadczenia i projektów NIE usuwaj twardych liczb, wyników (np. Lighthouse 98/100) ani nazw konkretnych integracji (np. Apaczka, BarcodeDetector).
7. FILTROWANIE DODATKOWYCH SEKCJI: Z customSections zostaw tylko pozycje/kursy mające sens w branży z ogłoszenia. Wykształcenie zostaw wiernie bez skracania faktów.
8. ZWIĘZŁOŚĆ: Pisz konkretnie, aby dokument nie przerzucał pojedynczych 2–3 linijek na kolejną stronę A4.`;

export const GEMINI_MODELS = [
    { id: "gemini-3.8-flash", label: "Gemini 3.8 Flash (domyślny)" },
    {
        id: "gemini-3.5-flash-lite",
        label: "Gemini 3.5 Flash-Lite (szybki / lekki)",
    },
];

export const DEFAULT_SETTINGS = {
    apiKey: "",
    model: "gemini-3.8-flash",
    extraContext: "",
    customRules: DEFAULT_AI_RULES,
};
