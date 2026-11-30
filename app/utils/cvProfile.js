export const STANDARD_SECTION_KEYS = [
    "summary",
    "skills",
    "experience",
    "projects",
    "education",
    "languages",
];

export function moveItem(list, index, direction) {
    if (!Array.isArray(list)) return;
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= list.length) return;

    const [moved] = list.splice(index, 1);
    list.splice(targetIndex, 0, moved);
}

export function ensureProfileSection(profile, sectionKey, initialValue) {
    if (profile[sectionKey] === null || profile[sectionKey] === undefined) {
        profile[sectionKey] = initialValue;
    }
    if (!profile.sectionOrder) {
        profile.sectionOrder = [];
    }
    if (sectionKey !== "clause" && !profile.sectionOrder.includes(sectionKey)) {
        profile.sectionOrder.push(sectionKey);
    }
}

export function formatCurrentTime() {
    return new Date().toLocaleTimeString("pl-PL", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
    });
}

export function createEmptyCv(theme) {
    return {
        language: "pl",
        theme: theme ? structuredClone(theme) : { ...DEFAULT_THEME },
        photo: { enabled: false, url: "" },
        header: {
            fullName: "",
            targetRole: "",
            contacts: [],
        },
        sectionOrder: [],
        summary: null,
        skills: null,
        experience: null,
        projects: null,
        education: null,
        languages: null,
        customSections: [],
        clause: null,
        matchedKeywords: [],
        missingKeywords: [],
        fitAlerts: [],
        matchScore: 0,
        matchVerdict: "",
        generatedAt: "",
    };
}

function detectLinkType(link) {
    const combined = `${link.label || ""} ${link.url || ""}`.toLowerCase();
    if (combined.includes("github")) return "github";
    if (combined.includes("linkedin")) return "linkedin";
    return "web";
}

function migrateHeader(rawHeader) {
    const header = rawHeader || {};

    if (Array.isArray(header.contacts)) {
        return {
            fullName: header.fullName || "",
            targetRole: header.targetRole || "",
            contacts: header.contacts.map((item) => ({
                type: item.type || "text",
                value: item.value || "",
            })),
        };
    }

    const contacts = [];
    if (header.location?.trim())
        contacts.push({ type: "location", value: header.location.trim() });
    if (header.email?.trim())
        contacts.push({ type: "email", value: header.email.trim() });
    if (header.phone?.trim())
        contacts.push({ type: "phone", value: header.phone.trim() });
    (header.links || []).forEach((link) => {
        if (link?.url?.trim()) {
            contacts.push({
                type: detectLinkType(link),
                value: link.url.trim(),
            });
        }
    });

    return {
        fullName: header.fullName || "",
        targetRole: header.targetRole || "",
        contacts,
    };
}

function clampScore(value) {
    if (typeof value !== "number") return 0;
    return Math.max(0, Math.min(100, Math.round(value)));
}

export function normalizeProfile(raw, options = {}) {
    const {
        fallbackPhoto = { enabled: false, url: "" },
        fallbackTheme = { ...DEFAULT_THEME },
        preferredOrder = null,
        dropEmptySections = false,
    } = options;

    const customSections = (raw.customSections || []).map((section, index) => ({
        id: section.id || `custom-${Date.now()}-${index}`,
        title: section.title || "Sekcja",
        layout: section.layout === "entries" ? "entries" : "bullets",
        items: section.items || [],
        entries: section.entries || [],
    }));

    const profile = {
        language: raw.language === "en" ? "en" : "pl",
        theme: raw.theme
            ? { ...DEFAULT_THEME, ...raw.theme }
            : { ...fallbackTheme },
        photo: raw.photo ? { ...raw.photo } : { ...fallbackPhoto },
        header: migrateHeader(raw.header),
        summary: dropEmptySections
            ? raw.summary?.trim()
                ? raw.summary
                : null
            : (raw.summary ?? null),
        skills: dropEmptySections
            ? raw.skills?.length
                ? raw.skills
                : null
            : (raw.skills ?? null),
        experience: dropEmptySections
            ? raw.experience?.length
                ? raw.experience
                : null
            : (raw.experience ?? null),
        projects: dropEmptySections
            ? raw.projects?.length
                ? raw.projects
                : null
            : (raw.projects ?? null),
        education: dropEmptySections
            ? raw.education?.length
                ? raw.education
                : null
            : (raw.education ?? null),
        languages: dropEmptySections
            ? raw.languages?.length
                ? raw.languages
                : null
            : (raw.languages ?? null),
        customSections,
        clause: dropEmptySections
            ? raw.clause?.trim()
                ? raw.clause
                : null
            : (raw.clause ?? null),
        matchedKeywords: raw.matchedKeywords || [],
        missingKeywords: raw.missingKeywords || [],
        fitAlerts: raw.fitAlerts || [],
        matchScore: clampScore(raw.matchScore),
        matchVerdict: raw.matchVerdict || "",
        generatedAt: raw.generatedAt || "",
        sectionOrder: [],
    };

    const activeIds = new Set();
    STANDARD_SECTION_KEYS.forEach((key) => {
        if (profile[key] !== null && profile[key] !== undefined) {
            activeIds.add(key);
        }
    });
    customSections.forEach((section) => activeIds.add(section.id));

    const baseOrder =
        Array.isArray(raw.sectionOrder) && raw.sectionOrder.length
            ? raw.sectionOrder
            : Array.isArray(preferredOrder)
              ? preferredOrder
              : [...STANDARD_SECTION_KEYS];

    const finalOrder = [];
    baseOrder.forEach((id) => {
        if (activeIds.has(id) && !finalOrder.includes(id)) {
            finalOrder.push(id);
        }
    });
    activeIds.forEach((id) => {
        if (!finalOrder.includes(id)) {
            finalOrder.push(id);
        }
    });

    profile.sectionOrder = finalOrder;
    return profile;
}

export function applyBaseIdentityLock(targetProfile, baseProfile) {
    targetProfile.header.fullName = baseProfile.header.fullName;
    targetProfile.header.contacts = structuredClone(
        toRaw(baseProfile.header.contacts),
    );
    targetProfile.generatedAt = formatCurrentTime();
    return targetProfile;
}

export function buildAtsFilename(cv) {
    const sanitize = (text) =>
        String(text || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/ł/g, "l")
            .replace(/Ł/g, "L")
            .replace(/[^a-zA-Z0-9]+/g, "_")
            .replace(/^_+|_+$/g, "");

    const namePart = sanitize(cv?.header?.fullName) || "CV";
    const rolePart = sanitize(cv?.header?.targetRole);

    return rolePart ? `${namePart}_${rolePart}_CV` : `${namePart}_CV`;
}
