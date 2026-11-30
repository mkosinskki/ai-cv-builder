# AI CV Builder

[English](./README.md) · **Polski**

AI CV Builder to aplikacja webowa typu _local-first_ do tworzenia CV przyjaznych systemom ATS oraz dopasowywania ich pod konkretne oferty pracy z użyciem Google Gemini API. Oddziela główny profil kandydata (**Moja Baza**) od wersji roboczych pod ogłoszenia, analizuje procent dopasowania i brakujące słowa kluczowe oraz generuje na żywo paginowany podgląd A4 gotowy do zapisu jako PDF — bez zewnętrznej bazy danych.

## Główne funkcje

- **Praca w 3 krokach:** Moja Baza (pełny profil) → Dopasowanie pod ofertę z oceną zgodności i poprawkami AI → Wygląd (kolor akcentu, styl nagłówków, tagi technologii, wyrównanie tekstu, kroje pisma).
- **Wsparcie AI:** Import gotowego CV z pliku PDF, proponowanie wpisów z luźnych notatek oraz iteracyjne poprawianie wersji pod ofertę bez naruszania danych w Bazie.
- **Podgląd A4 na żywo i responsywność:** Automatyczne łamanie stron A4 (`ResizeObserver`), zmiana kolejności sekcji metodą drag & drop, automatyczne skalowanie arkusza A4 na telefonie z przełącznikiem Edytor/Podgląd oraz eksport do PDF.
- **Prywatność (_local-first_):** Dane profilu, wersje robocze i klucz API Gemini są zapisywane wyłącznie w `localStorage` przeglądarki z możliwością eksportu i importu kopii zapasowej JSON.

## Stack technologiczny

- **Frontend:** Nuxt 4, Vue 3 (Composition API, `<script setup>`), Tailwind CSS 4 (czysty JavaScript)
- **Serwer / AI:** Nitro (`server/api/`) + Google Gemini API (ustrukturyzowane odpowiedzi JSON)
- **Dane:** `localStorage` + eksport/import kopii zapasowej JSON

## Struktura

```text
ai-cv-builder/
├── app/
│   ├── components/
│   │   └── editor/        # Modularne sekcje formularza (Nagłówek, Standardowe, Własne)
│   ├── composables/       # Stan aplikacji (useCvWorkspace) i akcje AI (useCvAiActions)
│   ├── utils/             # Motywy, helpery edytora, generowanie nazw plików ATS
│   └── app.vue
└── server/
    └── api/               # Endpointy Nitro do komunikacji z Gemini API i parsowania PDF
```

## Uruchomienie lokalne

1. Instalacja zależności:
   ```bash
   npm install
   ```
2. Tryb deweloperski:
   ```bash
   npm run dev
   ```
3. Build produkcyjny i podgląd:
   ```bash
   npm run build
   npm run preview
   ```
4. Po uruchomieniu otwórz **Ustawienia** w górnym pasku i wklej swój klucz API z Google AI Studio (Gemini), aby odblokować funkcje AI.
