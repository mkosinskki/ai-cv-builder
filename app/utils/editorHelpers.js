export const EDITOR_INPUT_CLASS =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:ring-1 focus:ring-slate-900 focus:outline-none";

export const EDITOR_ICON_BTN_CLASS =
    "rounded px-1.5 py-1 text-xs font-semibold text-slate-500 transition hover:bg-slate-200/80 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-25";

export function arrayToLines(list) {
    return (list || []).join("\n");
}

export function linesToArray(text) {
    return text.split("\n");
}

export function arrayToComma(list) {
    return (list || []).join(", ");
}

export function commaToArray(text) {
    return text
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
}
