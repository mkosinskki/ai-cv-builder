<script setup>
const cv = defineModel({ required: true })

defineProps({
    isOpen: { type: Boolean, default: false },
})

const emit = defineEmits(['toggle'])

const CONTACT_TYPES = [
    { value: 'location', label: 'Lokalizacja', placeholder: 'Np. Białystok / Zdalnie' },
    { value: 'email', label: 'E-mail', placeholder: 'jan@example.com' },
    { value: 'phone', label: 'Telefon', placeholder: '+48 000 000 000' },
    { value: 'github', label: 'GitHub', placeholder: 'https://github.com/...' },
    { value: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/...' },
    { value: 'web', label: 'Portfolio / WWW', placeholder: 'https://...' },
    { value: 'text', label: 'Inne (tekst)', placeholder: 'Np. Prawo jazdy kat. B' },
]

function getContactPlaceholder(type) {
    return CONTACT_TYPES.find((item) => item.value === type)?.placeholder || ''
}

function addContact(type = 'email') {
    if (!cv.value.header.contacts) cv.value.header.contacts = []
    cv.value.header.contacts.push({ type, value: '' })
}

function removeContact(index) {
    cv.value.header.contacts.splice(index, 1)
}

function togglePhoto() {
    if (!cv.value.photo) {
        cv.value.photo = { enabled: true, url: '' }
        return
    }
    cv.value.photo.enabled = !cv.value.photo.enabled
}

function handlePhotoUpload(event) {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
        cv.value.photo = { enabled: true, url: String(reader.result || '') }
    }
    reader.readAsDataURL(file)
    event.target.value = ''
}

function removePhoto() {
    cv.value.photo = { enabled: false, url: '' }
}
</script>

<template>
    <section class="overflow-hidden rounded-xl border bg-white transition"
        :class="isOpen ? 'border-slate-300 shadow-xs' : 'border-slate-200'">
        <button type="button"
            class="flex w-full items-center justify-between px-4 py-3.5 text-left transition hover:bg-slate-50"
            @click="emit('toggle')">
            <div>
                <h2 class="text-sm font-semibold text-slate-900">Nagłówek, kontakt i zdjęcie</h2>
                <p class="text-xs text-slate-500">{{ cv.header.fullName || 'Uzupełnij dane' }}</p>
            </div>
            <span class="text-xs font-medium text-slate-500">
                {{ isOpen ? 'Zwiń ▲' : 'Edytuj ▼' }}
            </span>
        </button>

        <div v-if="isOpen" class="space-y-5 border-t border-slate-100 bg-slate-50/40 p-5">
            <div class="rounded-lg border border-slate-200 bg-white p-3.5">
                <div class="flex items-center justify-between gap-4">
                    <div>
                        <p class="text-xs font-semibold text-slate-800">Zdjęcie profilowe</p>
                        <p class="text-[11px] text-slate-500">Opcjonalnie w prawym rogu nagłówka</p>
                    </div>
                    <button type="button" role="switch" :aria-checked="Boolean(cv.photo?.enabled)"
                        class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors"
                        :class="cv.photo?.enabled ? 'bg-slate-900' : 'bg-slate-300'" @click="togglePhoto">
                        <span
                            class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition"
                            :class="cv.photo?.enabled ? 'translate-x-5' : 'translate-x-0'" />
                    </button>
                </div>

                <div v-if="cv.photo?.enabled" class="mt-3 flex items-center gap-3 border-t border-slate-100 pt-3">
                    <img v-if="cv.photo.url" :src="cv.photo.url" alt="Podgląd zdjęcia"
                        class="h-12 w-12 rounded-lg border border-slate-200 object-cover object-top">
                    <div v-else
                        class="flex h-12 w-12 items-center justify-center rounded-lg border border-dashed border-slate-300 text-[10px] text-slate-400">
                        Brak
                    </div>
                    <label
                        class="cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                        <span>{{ cv.photo.url ? 'Zmień plik' : 'Wgraj zdjęcie' }}</span>
                        <input type="file" accept="image/*" class="hidden" @change="handlePhotoUpload">
                    </label>
                    <button v-if="cv.photo.url" type="button" class="text-xs font-medium text-red-600 hover:underline"
                        @click="removePhoto">
                        Usuń
                    </button>
                </div>
            </div>

            <div class="space-y-3">
                <div class="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_165px]">
                    <div>
                        <label class="mb-1 block text-xs font-medium text-slate-700">Imię i nazwisko</label>
                        <input v-model="cv.header.fullName" type="text" placeholder="Imię i nazwisko"
                            :class="EDITOR_INPUT_CLASS">
                    </div>
                    <div>
                        <label class="mb-1 block text-xs font-medium text-slate-700">Język nagłówków</label>
                        <select v-model="cv.language" :class="EDITOR_INPUT_CLASS">
                            <option value="pl">Polski (PL)</option>
                            <option value="en">English (EN)</option>
                        </select>
                    </div>
                </div>

                <div>
                    <label class="mb-1 block text-xs font-medium text-slate-700">Stanowisko (opcjonalnie)</label>
                    <input v-model="cv.header.targetRole" type="text"
                        placeholder="Np. Full-Stack Web Developer (zostaw puste, aby ukryć)"
                        :class="EDITOR_INPUT_CLASS">
                </div>
            </div>

            <div class="space-y-2.5 border-t border-slate-200 pt-4">
                <span class="block text-xs font-semibold text-slate-700">Dane kontaktowe i linki</span>

                <div v-for="(contact, index) in cv.header.contacts" :key="index"
                    class="group flex flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-white p-2.5 sm:flex-nowrap sm:border-0 sm:bg-transparent sm:p-0">
                    <select v-model="contact.type"
                        class="order-1 min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-800 focus:border-slate-900 focus:outline-none sm:w-36 sm:flex-none">
                        <option v-for="ct in CONTACT_TYPES" :key="ct.value" :value="ct.value">
                            {{ ct.label }}
                        </option>
                    </select>

                    <div
                        class="order-2 flex shrink-0 items-center gap-0.5 sm:order-3 sm:opacity-50 sm:transition sm:group-hover:opacity-100">
                        <button type="button" title="Przesuń w górę" :disabled="index === 0"
                            class="rounded px-1.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200 disabled:opacity-25"
                            @click="moveItem(cv.header.contacts, index, -1)">
                            ↑
                        </button>
                        <button type="button" title="Przesuń w dół" :disabled="index === cv.header.contacts.length - 1"
                            class="rounded px-1.5 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-200 disabled:opacity-25"
                            @click="moveItem(cv.header.contacts, index, 1)">
                            ↓
                        </button>
                        <button type="button" title="Usuń pole"
                            class="rounded px-1.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-50"
                            @click="removeContact(index)">
                            ×
                        </button>
                    </div>

                    <input v-model="contact.value" :placeholder="getContactPlaceholder(contact.type)"
                        class="order-3 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-slate-900 focus:outline-none sm:order-2 sm:min-w-0 sm:flex-1">
                </div>

                <div class="flex flex-wrap gap-1.5 pt-1.5">
                    <button type="button"
                        class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        @click="addContact('location')">
                        + Lokalizacja
                    </button>
                    <button type="button"
                        class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        @click="addContact('email')">
                        + E-mail
                    </button>
                    <button type="button"
                        class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        @click="addContact('phone')">
                        + Telefon
                    </button>
                    <button type="button"
                        class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        @click="addContact('linkedin')">
                        + Link / Inne
                    </button>
                </div>
            </div>
        </div>
    </section>
</template>