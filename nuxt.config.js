import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
    compatibilityDate: "2026-01-01",
    devtools: { enabled: true },
    css: ["~/assets/main.css"],
    vite: {
        plugins: [tailwindcss()],
    },

    app: {
        head: {
            link: [
                { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' },
            ],
        },
    },

    runtimeConfig: {
        geminiApiKey: process.env.GEMINI_API_KEY || "",
        geminiModel: process.env.GEMINI_MODEL || "gemini-3.8-flash",
    },
});
