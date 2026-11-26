'use client'

import Image from 'next/image';
import type { CSSProperties, FormEvent } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { RiArrowDownSLine, RiCheckLine, RiCloseLine, RiSearchLine } from 'react-icons/ri';
import { Eyebrow, LIME, Lime } from './UI';

/** Point any link or button here to open the waitlist */
export const WAITLIST_HREF = '#waitlist';

/* ================================================================
   WAITLIST MODAL
   Opens when any link pointing to "#waitlist" is clicked.
   Closes with the X button or the Escape key.
================================================================ */

/**
 * Waitlist API (POST, JSON body):
 *   { email, name, phone_number }
 * phone_number is sent in international format, e.g. "+2348031234567".
 */
const WAITLIST_URL = 'https://api.betaminds.online/api/v1/waitlist/join/';

type WaitlistField = 'fullName' | 'email' | 'confirmEmail' | 'phone';

/* ───────── Validation helpers ───────── */

type Country = {
    iso: string;
    name: string;
    dial: string;
    /** min/max length of the national number (no country code, no leading 0) */
    min: number;
    max: number;
    /** optional stricter pattern for the national number */
    pattern?: RegExp;
    example: string;
};

const COUNTRIES: Country[] = [
    { iso: 'NG', name: 'Nigeria', dial: '+234', min: 10, max: 10, pattern: /^[789]\d{9}$/, example: '803 123 4567' },
    { iso: 'GH', name: 'Ghana', dial: '+233', min: 9, max: 9, pattern: /^[235]\d{8}$/, example: '24 123 4567' },
    { iso: 'KE', name: 'Kenya', dial: '+254', min: 9, max: 9, pattern: /^[17]\d{8}$/, example: '712 345 678' },
    { iso: 'ZA', name: 'South Africa', dial: '+27', min: 9, max: 9, pattern: /^[1-8]\d{8}$/, example: '82 123 4567' },
    { iso: 'US', name: 'United States', dial: '+1', min: 10, max: 10, pattern: /^[2-9]\d{9}$/, example: '415 555 0123' },
    { iso: 'CA', name: 'Canada', dial: '+1', min: 10, max: 10, pattern: /^[2-9]\d{9}$/, example: '416 555 0123' },
    { iso: 'GB', name: 'United Kingdom', dial: '+44', min: 9, max: 10, example: '7400 123456' },
    { iso: 'AE', name: 'United Arab Emirates', dial: '+971', min: 9, max: 9, example: '50 123 4567' },
    { iso: 'IN', name: 'India', dial: '+91', min: 10, max: 10, pattern: /^[6-9]\d{9}$/, example: '98765 43210' },

    // Africa
    { iso: 'AO', name: 'Angola', dial: '+244', min: 9, max: 9, example: '923 123 456' },
    { iso: 'BJ', name: 'Benin', dial: '+229', min: 8, max: 10, example: '01 90 12 34 56' },
    { iso: 'BW', name: 'Botswana', dial: '+267', min: 7, max: 8, example: '71 234 567' },
    { iso: 'BF', name: 'Burkina Faso', dial: '+226', min: 8, max: 8, example: '70 12 34 56' },
    { iso: 'CM', name: 'Cameroon', dial: '+237', min: 9, max: 9, example: '6 71 23 45 67' },
    { iso: 'CI', name: "Côte d'Ivoire", dial: '+225', min: 10, max: 10, example: '01 23 45 67 89' },
    { iso: 'DZ', name: 'Algeria', dial: '+213', min: 9, max: 9, example: '551 23 45 67' },
    { iso: 'EG', name: 'Egypt', dial: '+20', min: 10, max: 10, example: '100 123 4567' },
    { iso: 'ET', name: 'Ethiopia', dial: '+251', min: 9, max: 9, example: '91 123 4567' },
    { iso: 'GM', name: 'Gambia', dial: '+220', min: 7, max: 7, example: '301 2345' },
    { iso: 'LR', name: 'Liberia', dial: '+231', min: 7, max: 9, example: '77 012 3456' },
    { iso: 'MA', name: 'Morocco', dial: '+212', min: 9, max: 9, example: '612 345 678' },
    { iso: 'ML', name: 'Mali', dial: '+223', min: 8, max: 8, example: '65 01 23 45' },
    { iso: 'MZ', name: 'Mozambique', dial: '+258', min: 9, max: 9, example: '82 123 4567' },
    { iso: 'NA', name: 'Namibia', dial: '+264', min: 9, max: 9, example: '81 123 4567' },
    { iso: 'NE', name: 'Niger', dial: '+227', min: 8, max: 8, example: '93 12 34 56' },
    { iso: 'RW', name: 'Rwanda', dial: '+250', min: 9, max: 9, example: '788 123 456' },
    { iso: 'SD', name: 'Sudan', dial: '+249', min: 9, max: 9, example: '91 123 1234' },
    { iso: 'SL', name: 'Sierra Leone', dial: '+232', min: 8, max: 8, example: '25 123456' },
    { iso: 'SN', name: 'Senegal', dial: '+221', min: 9, max: 9, example: '77 123 45 67' },
    { iso: 'TG', name: 'Togo', dial: '+228', min: 8, max: 8, example: '90 12 34 56' },
    { iso: 'TN', name: 'Tunisia', dial: '+216', min: 8, max: 8, example: '20 123 456' },
    { iso: 'TZ', name: 'Tanzania', dial: '+255', min: 9, max: 9, example: '712 345 678' },
    { iso: 'UG', name: 'Uganda', dial: '+256', min: 9, max: 9, example: '712 345 678' },
    { iso: 'ZM', name: 'Zambia', dial: '+260', min: 9, max: 9, example: '95 123 4567' },
    { iso: 'ZW', name: 'Zimbabwe', dial: '+263', min: 9, max: 10, example: '71 234 5678' },

    // Europe
    { iso: 'BE', name: 'Belgium', dial: '+32', min: 8, max: 9, example: '470 12 34 56' },
    { iso: 'CH', name: 'Switzerland', dial: '+41', min: 9, max: 9, example: '78 123 45 67' },
    { iso: 'DE', name: 'Germany', dial: '+49', min: 10, max: 11, example: '1512 3456789' },
    { iso: 'ES', name: 'Spain', dial: '+34', min: 9, max: 9, example: '612 34 56 78' },
    { iso: 'FR', name: 'France', dial: '+33', min: 9, max: 9, example: '6 12 34 56 78' },
    { iso: 'IE', name: 'Ireland', dial: '+353', min: 8, max: 9, example: '85 123 4567' },
    { iso: 'IT', name: 'Italy', dial: '+39', min: 9, max: 10, example: '312 345 6789' },
    { iso: 'NL', name: 'Netherlands', dial: '+31', min: 9, max: 9, example: '6 12345678' },
    { iso: 'NO', name: 'Norway', dial: '+47', min: 8, max: 8, example: '412 34 567' },
    { iso: 'PT', name: 'Portugal', dial: '+351', min: 9, max: 9, example: '912 345 678' },
    { iso: 'SE', name: 'Sweden', dial: '+46', min: 7, max: 9, example: '70 123 45 67' },

    // Middle East, Asia & Pacific
    { iso: 'AU', name: 'Australia', dial: '+61', min: 9, max: 9, example: '412 345 678' },
    { iso: 'BD', name: 'Bangladesh', dial: '+880', min: 10, max: 10, example: '1812 345678' },
    { iso: 'CN', name: 'China', dial: '+86', min: 11, max: 11, example: '131 2345 6789' },
    { iso: 'ID', name: 'Indonesia', dial: '+62', min: 9, max: 12, example: '812 3456 789' },
    { iso: 'JP', name: 'Japan', dial: '+81', min: 10, max: 10, example: '90 1234 5678' },
    { iso: 'KR', name: 'South Korea', dial: '+82', min: 9, max: 10, example: '10 1234 5678' },
    { iso: 'MY', name: 'Malaysia', dial: '+60', min: 9, max: 10, example: '12 345 6789' },
    { iso: 'NZ', name: 'New Zealand', dial: '+64', min: 8, max: 10, example: '21 123 4567' },
    { iso: 'PH', name: 'Philippines', dial: '+63', min: 10, max: 10, example: '917 123 4567' },
    { iso: 'PK', name: 'Pakistan', dial: '+92', min: 10, max: 10, example: '301 2345678' },
    { iso: 'QA', name: 'Qatar', dial: '+974', min: 8, max: 8, example: '3312 3456' },
    { iso: 'SA', name: 'Saudi Arabia', dial: '+966', min: 9, max: 9, example: '51 234 5678' },
    { iso: 'SG', name: 'Singapore', dial: '+65', min: 8, max: 8, example: '8123 4567' },
    { iso: 'TR', name: 'Türkiye', dial: '+90', min: 10, max: 10, example: '501 234 56 78' },

    // Americas
    { iso: 'AR', name: 'Argentina', dial: '+54', min: 10, max: 10, example: '11 2345 6789' },
    { iso: 'BR', name: 'Brazil', dial: '+55', min: 10, max: 11, example: '11 91234 5678' },
    { iso: 'CO', name: 'Colombia', dial: '+57', min: 10, max: 10, example: '321 1234567' },
    { iso: 'MX', name: 'Mexico', dial: '+52', min: 10, max: 10, example: '222 123 4567' },
];

const DEFAULT_COUNTRY = COUNTRIES[0];

const normalizeName = (v: string) => v.trim().replace(/\s+/g, ' ');

// Each part of a name: starts with a letter, then letters, apostrophes, dots or hyphens
const NAME_PART = /^\p{L}[\p{L}'’.-]*$/u;

const validateName = (v: string): string | undefined => {
    const name = normalizeName(v);
    if (!name) return 'Please enter your full name.';
    if (name.length < 6) return 'Full name must be at least 6 characters.';
    const parts = name.split(' ');
    if (parts.length < 2 || parts.filter((p) => p.length >= 2).length < 2) {
        return 'Please enter your first and last name.';
    }
    if (!parts.every((p) => NAME_PART.test(p))) {
        return 'Names can only contain letters, hyphens and apostrophes.';
    }
    return undefined;
};

const EMAIL_RE =
    /^[A-Za-z0-9](?:[A-Za-z0-9._%+-]*[A-Za-z0-9])?@(?:[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?\.)+[A-Za-z]{2,}$/;

const validateEmail = (v: string): string | undefined => {
    const email = v.trim();
    if (!email) return 'Please enter your email address.';
    if (email.length > 254 || email.includes('..') || !EMAIL_RE.test(email)) {
        return 'Please enter a valid email address.';
    }
    return undefined;
};

const validateConfirmEmail = (email: string, confirm: string): string | undefined => {
    if (!confirm.trim()) return 'Please confirm your email address.';
    if (email.trim().toLowerCase() !== confirm.trim().toLowerCase()) {
        return 'Email addresses do not match.';
    }
    return undefined;
};

/**
 * Reduces whatever the user typed to just the national number:
 *   "0803 123 4567"      -> "8031234567"
 *   "+234 803 123 4567"  -> "8031234567"
 *   "2348031234567"      -> "8031234567"
 */
const normalizePhone = (raw: string, country: Country): string => {
    const trimmed = raw.trim();
    const dialDigits = country.dial.replace('+', '');
    let digits = trimmed.replace(/\D/g, '');

    if (trimmed.startsWith('00')) digits = digits.slice(2);

    const typedWithPrefix = trimmed.startsWith('+') || trimmed.startsWith('00');
    const looksPrefixed = digits.startsWith(dialDigits) && digits.length === dialDigits.length + country.max;
    if ((typedWithPrefix && digits.startsWith(dialDigits)) || looksPrefixed) {
        digits = digits.slice(dialDigits.length);
    }

    // Drop the local trunk prefix (the leading 0 in 0803...)
    return digits.replace(/^0+/, '');
};

const validatePhone = (raw: string, country: Country): string | undefined => {
    if (!raw.trim()) return 'Please enter your phone number.';
    const national = normalizePhone(raw, country);
    const badLength = national.length < country.min || national.length > country.max;
    const badPattern = country.pattern ? !country.pattern.test(national) : false;
    if (badLength || badPattern) {
        return `Enter a valid ${country.name} phone number, e.g. ${country.example}.`;
    }
    return undefined;
};

/** Full international number, e.g. "+2348031234567" */
const toInternational = (raw: string, country: Country) => `${country.dial}${normalizePhone(raw, country)}`;

/* ───────── API error mapping ───────── */

const API_FIELD_MAP: Record<string, WaitlistField> = {
    name: 'fullName',
    email: 'email',
    phone_number: 'phone',
};

const parseApiError = async (
    res: Response,
): Promise<{ message: string; fields: Partial<Record<WaitlistField, string>> }> => {
    const out: { message: string; fields: Partial<Record<WaitlistField, string>> } = { message: '', fields: {} };
    try {
        const data = await res.json();
        if (typeof data === 'string') {
            out.message = data;
        } else if (data && typeof data === 'object') {
            const source: Record<string, unknown> = {
                ...data,
                ...(data.errors && typeof data.errors === 'object' ? data.errors : {}),
            };
            for (const [key, value] of Object.entries(source)) {
                const text = Array.isArray(value) ? String(value[0] ?? '') : typeof value === 'string' ? value : '';
                if (!text) continue;
                const field = API_FIELD_MAP[key];
                if (field) out.fields[field] = text;
                else if (!out.message && ['detail', 'message', 'error', 'non_field_errors'].includes(key)) out.message = text;
            }
        }
    } catch {
        /* response wasn't JSON */
    }
    if (!out.message && Object.keys(out.fields).length === 0) {
        out.message = 'Something went wrong. Please try again.';
    }
    return out;
};

// 14 little dots that burst out of the success badge
const BURST = Array.from({ length: 14 }, (_, i) => {
    const angle = (i / 14) * Math.PI * 2;
    const dist = 74 + (i % 3) * 14;
    return {
        x: Math.round(Math.cos(angle) * dist),
        y: Math.round(Math.sin(angle) * dist),
        size: 5 + (i % 3) * 2,
        delay: (i % 5) * 40,
        color: i % 3 === 0 ? '#ffffff' : LIME,
    };
});

/* ───────── Country code dropdown ───────── */

/**
 * Custom dropdown that shows only the dial code on the button (e.g. "+234")
 * and the full country list (name + code, searchable) in the panel.
 * The panel is rendered in a portal so the modal's overflow/transform can't clip it.
 *
 * Mobile fixes:
 *  - the search box is NOT auto-focused on touch devices (the keyboard used to
 *    resize the viewport and close the panel immediately)
 *  - resize events only close the panel when the WIDTH changes (keyboard only changes height)
 *  - scroll events caused by focusing the search box / right after opening are ignored
 *  - inputs are 16px on mobile so iOS Safari doesn't zoom in
 */
const CountrySelect = ({
    value,
    onChange,
    disabled,
    invalid,
}: {
    value: string;
    onChange: (iso: string) => void;
    disabled?: boolean;
    invalid?: boolean;
}) => {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [pos, setPos] = useState<{ left: number; width: number; top?: number; bottom?: number }>({ left: 0, width: 288 });
    const btnRef = useRef<HTMLButtonElement>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    const openedAt = useRef(0);

    const selected = COUNTRIES.find((c) => c.iso === value) ?? DEFAULT_COUNTRY;

    const q = query.trim().toLowerCase().replace(/^\+/, '');
    const filtered = q
        ? COUNTRIES.filter((c) => c.name.toLowerCase().includes(q) || c.dial.replace('+', '').startsWith(q))
        : COUNTRIES;

    const openPanel = () => {
        const r = btnRef.current?.getBoundingClientRect();
        if (!r) return;
        const width = Math.min(300, window.innerWidth - 24);
        const left = Math.max(12, Math.min(r.left, window.innerWidth - width - 12));
        const spaceBelow = window.innerHeight - r.bottom;
        // Open upwards when there isn't enough room below
        setPos(
            spaceBelow < 340 && r.top > spaceBelow
                ? { left, width, bottom: window.innerHeight - r.top + 8 }
                : { left, width, top: r.bottom + 8 },
        );
        openedAt.current = Date.now();
        setQuery('');
        setOpen(true);
    };

    const pick = (iso: string) => {
        onChange(iso);
        setOpen(false);
        btnRef.current?.focus();
    };

    useEffect(() => {
        if (!open) return;

        const isTouch = window.matchMedia('(pointer: coarse)').matches;
        let lastWidth = window.innerWidth;

        const onPointerDown = (e: PointerEvent) => {
            const t = e.target as Node;
            if (panelRef.current?.contains(t) || btnRef.current?.contains(t)) return;
            setOpen(false);
        };

        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                e.stopPropagation(); // close only the dropdown, not the whole modal
                setOpen(false);
                btnRef.current?.focus();
            }
        };

        const onScroll = (e: Event) => {
            if (panelRef.current?.contains(e.target as Node)) return;
            // Ignore scrolls caused by the keyboard / focusing the search box
            if (document.activeElement === searchRef.current) return;
            if (Date.now() - openedAt.current < 500) return;
            setOpen(false);
        };

        const onResize = () => {
            // The mobile keyboard only changes the height. Only close on real width changes (rotation, etc.)
            if (window.innerWidth === lastWidth) return;
            lastWidth = window.innerWidth;
            setOpen(false);
        };

        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKey);
        window.addEventListener('scroll', onScroll, true);
        window.addEventListener('resize', onResize);

        // Don't auto-focus search on touch devices: it pops the keyboard over the list
        const t = isTouch ? undefined : window.setTimeout(() => searchRef.current?.focus({ preventScroll: true }), 30);

        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKey);
            window.removeEventListener('scroll', onScroll, true);
            window.removeEventListener('resize', onResize);
            if (t) window.clearTimeout(t);
        };
    }, [open]);

    return (
        <>
            <button
                ref={btnRef}
                type="button"
                onClick={() => (open ? setOpen(false) : openPanel())}
                disabled={disabled}
                aria-label={`Country code, ${selected.name} ${selected.dial}`}
                aria-haspopup="listbox"
                aria-expanded={open}
                className="flex w-[104px] shrink-0 items-center justify-between gap-1 rounded-xl border bg-white/[0.05] pl-3.5 pr-2.5 text-base font-medium text-white outline-none transition-colors hover:bg-white/[0.08] focus-visible:bg-white/[0.08] disabled:cursor-not-allowed disabled:opacity-70 sm:text-[15px]"
                style={{ borderColor: invalid ? '#f87171' : open ? LIME : 'rgba(255,255,255,0.1)' }}
            >
                <span>{selected.dial}</span>
                <RiArrowDownSLine
                    className={`text-xl text-white/50 transition-transform duration-200 ${open ? 'rotate-180 text-white' : ''}`}
                />
            </button>

            {open &&
                createPortal(
                    <div
                        ref={panelRef}
                        role="listbox"
                        aria-label="Select country code"
                        className="wl-dd fixed z-[300] overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/95 shadow-[0_20px_60px_-10px_rgba(0,0,0,0.9)] backdrop-blur-xl"
                        style={{ left: pos.left, width: pos.width, top: pos.top, bottom: pos.bottom }}
                    >
                        <div className="flex items-center gap-2 border-b border-white/10 px-3.5 py-3">
                            <RiSearchLine className="shrink-0 text-base text-white/40" />
                            <input
                                ref={searchRef}
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && filtered[0]) {
                                        e.preventDefault();
                                        pick(filtered[0].iso);
                                    }
                                }}
                                placeholder="Search country or code"
                                className="w-full bg-transparent text-base text-white outline-none placeholder:text-white/30 sm:text-sm"
                            />
                        </div>

                        <ul className="max-h-56 overflow-y-auto p-1.5 [scrollbar-width:thin] [scrollbar-color:rgba(255,255,255,0.2)_transparent]">
                            {filtered.length === 0 && <li className="px-3 py-6 text-center text-sm text-white/40">No country found</li>}
                            {filtered.map((c) => {
                                const isSel = c.iso === selected.iso;
                                return (
                                    <li key={c.iso}>
                                        <button
                                            type="button"
                                            role="option"
                                            aria-selected={isSel}
                                            onClick={() => pick(c.iso)}
                                            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm transition-colors hover:bg-white/10 ${isSel ? 'bg-white/[0.07] text-white' : 'text-white/80'
                                                }`}
                                        >
                                            <span className="flex-1 truncate">{c.name}</span>
                                            <span className="shrink-0 tabular-nums text-white/50">{c.dial}</span>
                                            <span className="flex h-4 w-4 shrink-0 items-center justify-center" style={{ color: LIME }}>
                                                {isSel && <RiCheckLine className="text-base" />}
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>,
                    document.body,
                )}
        </>
    );
};

// text-base on mobile (16px) prevents iOS Safari from zooming in on focus
const waitlistInput =
    'w-full rounded-xl border bg-white/[0.05] px-4 py-3 text-base text-white outline-none transition-colors placeholder:text-white/30 focus:bg-white/[0.08] sm:text-[15px]';

const WaitlistModal = ({ onClose }: { onClose: () => void }) => {
    const [form, setForm] = useState<Record<WaitlistField, string>>({ fullName: '', email: '', confirmEmail: '', phone: '' });
    const [countryIso, setCountryIso] = useState(DEFAULT_COUNTRY.iso);
    const [errors, setErrors] = useState<Partial<Record<WaitlistField, string>>>({});
    const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');
    const [submitError, setSubmitError] = useState('');
    const [visible, setVisible] = useState(false);
    const firstFieldRef = useRef<HTMLInputElement>(null);

    const country = COUNTRIES.find((c) => c.iso === countryIso) ?? DEFAULT_COUNTRY;

    // Fade in on open, lock page scroll while the modal is up
    useEffect(() => {
        const id = requestAnimationFrame(() => setVisible(true));
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const focusTimer = window.setTimeout(() => firstFieldRef.current?.focus({ preventScroll: true }), 350);
        return () => {
            cancelAnimationFrame(id);
            window.clearTimeout(focusTimer);
            document.body.style.overflow = prevOverflow;
        };
    }, []);

    // Close on Escape
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const setField = (key: WaitlistField, value: string) => {
        setForm((f) => ({ ...f, [key]: value }));
        if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
        // Editing the email makes any "doesn't match" message on the confirm field stale
        if (key === 'email' && errors.confirmEmail) setErrors((e) => ({ ...e, confirmEmail: undefined }));
        if (submitError) setSubmitError('');
    };

    const validateField = (key: WaitlistField, value: string, c: Country = country) => {
        if (key === 'fullName') return validateName(value);
        if (key === 'email') return validateEmail(value);
        if (key === 'confirmEmail') return validateConfirmEmail(form.email, value);
        return validatePhone(value, c);
    };

    // Show the error for a field as soon as the user leaves it (only if they typed something)
    const handleBlur = (key: WaitlistField) => {
        if (!form[key].trim()) return;
        setErrors((e) => {
            const next = { ...e, [key]: validateField(key, form[key]) };
            // If they fix the email after typing the confirmation, re-check the match
            if (key === 'email' && form.confirmEmail.trim()) {
                next.confirmEmail = validateConfirmEmail(form.email, form.confirmEmail);
            }
            return next;
        });
    };

    const handleCountryChange = (iso: string) => {
        setCountryIso(iso);
        setErrors((e) => ({ ...e, phone: undefined }));
        if (submitError) setSubmitError('');
    };

    const validate = () => {
        const next: Partial<Record<WaitlistField, string>> = {
            fullName: validateName(form.fullName),
            email: validateEmail(form.email),
            confirmEmail: validateConfirmEmail(form.email, form.confirmEmail),
            phone: validatePhone(form.phone, country),
        };
        setErrors(next);

        const firstInvalid = (['fullName', 'email', 'confirmEmail', 'phone'] as WaitlistField[]).find((k) => next[k]);
        if (firstInvalid) {
            const ids: Record<WaitlistField, string> = {
                fullName: 'wl-name',
                email: 'wl-email',
                confirmEmail: 'wl-confirm-email',
                phone: 'wl-phone',
            };
            document.getElementById(ids[firstInvalid])?.focus();
            return false;
        }
        return true;
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        if (status === 'loading' || !validate()) return;

        setStatus('loading');
        setSubmitError('');

        try {
            const res = await fetch(WAITLIST_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: form.email.trim().toLowerCase(),
                    name: normalizeName(form.fullName),
                    phone_number: toInternational(form.phone, country),
                }),
            });

            if (!res.ok) {
                const { message, fields } = await parseApiError(res);
                setStatus('idle');
                if (Object.keys(fields).length) setErrors((prev) => ({ ...prev, ...fields }));
                setSubmitError(message);
                return;
            }

            setStatus('success');
        } catch {
            // Network failure or CORS block
            setStatus('idle');
            setSubmitError('Could not reach the server. Check your connection and try again.');
        }
    };

    const firstName = normalizeName(form.fullName).split(' ')[0] || 'there';
    const phoneIsValid = !!form.phone.trim() && !validatePhone(form.phone, country);

    return (
        <div
            className="fixed inset-0 z-[200] flex items-center justify-center p-4 pt-24 transition-opacity duration-500 sm:pt-28"
            style={{
                background: 'rgba(0,0,0,0.6)',
                backdropFilter: 'blur(14px)',
                WebkitBackdropFilter: 'blur(14px)',
                opacity: visible ? 1 : 0,
            }}
        >
            {/* Simple navbar (same capsule style as the real one). Decorative: it has no links */}
            <header
                className="absolute inset-x-0 top-4 flex justify-center px-4 transition-all duration-700"
                style={{ opacity: visible ? 1 : 0, transform: visible ? 'translateY(0)' : 'translateY(-16px)' }}
            >
                <nav className="flex w-full max-w-5xl items-center justify-between rounded-full border border-white/10 bg-black/55 py-2 pl-6 pr-2 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.8)] backdrop-blur-xl">
                    <Image
                        src="/assets/betamindlogo.png"
                        alt="Betamind logo"
                        width={112}
                        height={30}
                        priority
                        unoptimized
                        className="h-auto w-[112px] object-contain"
                    />
                    <span className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-black" style={{ background: LIME }}>
                        <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-black/60 opacity-70" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-black" />
                        </span>
                        Waitlist open
                    </span>
                </nav>
            </header>

            <div
                role="dialog"
                aria-modal="true"
                aria-label="Join the Betamind waitlist"
                className="relative max-h-[calc(100vh-7rem)] w-full max-w-md overflow-y-auto rounded-[20px] border border-white/5 bg-black/80 p-6 shadow-2xl transition-all duration-500 supports-[height:100dvh]:max-h-[calc(100dvh-7rem)] sm:p-8 lg:max-w-xl lg:p-10"
                style={{
                    opacity: visible ? 1 : 0,
                    transform: visible ? 'translateY(0) scale(1)' : 'translateY(24px) scale(0.97)',
                    transitionTimingFunction: 'cubic-bezier(0.32, 0.72, 0, 1)',
                }}
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close waitlist"
                    className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/[0.07] text-white transition-colors hover:bg-white/15"
                >
                    <RiCloseLine className="text-xl" />
                </button>

                {/* soft lime glow behind the card content */}
                <div
                    aria-hidden
                    className="pointer-events-none absolute -top-24 left-1/2 h-48 w-72 -translate-x-1/2 rounded-full opacity-25 blur-3xl"
                    style={{ background: LIME }}
                />

                {status === 'success' ? (
                    /* ───────── Success state ───────── */
                    <div className="wl-fade-up relative flex flex-col items-center py-6 text-center">
                        <div className="relative flex h-28 w-28 items-center justify-center">
                            {/* expanding rings */}
                            <span className="wl-ring absolute inset-0 rounded-full" style={{ border: `2px solid ${LIME}` }} />
                            <span className="wl-ring wl-ring-2 absolute inset-0 rounded-full" style={{ border: `2px solid ${LIME}` }} />

                            {/* burst dots */}
                            {BURST.map((d, i) => (
                                <span
                                    key={i}
                                    className="wl-burst absolute left-1/2 top-1/2 rounded-full"
                                    style={
                                        {
                                            width: d.size,
                                            height: d.size,
                                            marginLeft: -d.size / 2,
                                            marginTop: -d.size / 2,
                                            background: d.color,
                                            animationDelay: `${300 + d.delay}ms`,
                                            '--x': `${d.x}px`,
                                            '--y': `${d.y}px`,
                                        } as CSSProperties
                                    }
                                />
                            ))}

                            {/* badge + drawn check */}
                            <span
                                className="wl-pop relative flex h-24 w-24 items-center justify-center rounded-full"
                                style={{ background: LIME, boxShadow: `0 0 50px ${LIME}66` }}
                            >
                                <svg viewBox="0 0 52 52" className="h-12 w-12" fill="none" stroke="#000" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
                                    <path className="wl-check" d="M14 27l8 8 16-17" />
                                </svg>
                            </span>
                        </div>

                        <h3 className="wl-fade-up mt-8 text-3xl font-semibold tracking-tight" style={{ animationDelay: '450ms' }}>
                            You&apos;re on the list, {firstName}!
                        </h3>
                        <p className="wl-fade-up mt-3 max-w-xs text-[15px] leading-relaxed text-white/65" style={{ animationDelay: '600ms' }}>
                            Thanks for joining the Betamind waitlist. We&apos;ll reach out to <span className="font-medium text-white">{form.email.trim().toLowerCase()}</span> as
                            soon as we&apos;re ready for you.
                        </p>

                        <div
                            className="wl-fade-up mt-7 inline-flex items-center gap-2 rounded-full bg-white/[0.07] px-4 py-2 text-xs font-medium text-white/70"
                            style={{ animationDelay: '750ms' }}
                        >
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-70" style={{ background: LIME }} />
                                <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: LIME }} />
                            </span>
                            Early access, coming soon
                        </div>
                    </div>
                ) : (
                    /* ───────── Form state ───────── */
                    <div className="relative">
                        <Eyebrow>Waitlist</Eyebrow>
                        <h2 className="text-3xl font-semibold leading-[1.05] tracking-tight sm:text-4xl">
                            Be first in the <Lime>room</Lime>.
                        </h2>
                        <p className="mt-3 text-[15px] leading-relaxed text-white/65">
                            Join the Betamind waitlist and we&apos;ll let you know the moment we open the doors.
                        </p>

                        <form onSubmit={handleSubmit} noValidate className="mt-7 space-y-4">
                            <div>
                                <label htmlFor="wl-name" className="mb-1.5 block text-xs font-medium text-white/60">Full name</label>
                                <input
                                    ref={firstFieldRef}
                                    id="wl-name"
                                    type="text"
                                    autoComplete="name"
                                    maxLength={80}
                                    value={form.fullName}
                                    onChange={(e) => setField('fullName', e.target.value)}
                                    onBlur={() => handleBlur('fullName')}
                                    placeholder="e.g. Amara Nwosu"
                                    disabled={status === 'loading'}
                                    aria-invalid={!!errors.fullName}
                                    className={waitlistInput}
                                    style={{ borderColor: errors.fullName ? '#f87171' : 'rgba(255,255,255,0.1)' }}
                                />
                                {errors.fullName && <p className="mt-1.5 text-xs text-red-400">{errors.fullName}</p>}
                            </div>

                            <div>
                                <label htmlFor="wl-email" className="mb-1.5 block text-xs font-medium text-white/60">Email</label>
                                <input
                                    id="wl-email"
                                    type="email"
                                    inputMode="email"
                                    autoComplete="email"
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    maxLength={254}
                                    value={form.email}
                                    onChange={(e) => setField('email', e.target.value)}
                                    onBlur={() => handleBlur('email')}
                                    placeholder="you@example.com"
                                    disabled={status === 'loading'}
                                    aria-invalid={!!errors.email}
                                    className={waitlistInput}
                                    style={{ borderColor: errors.email ? '#f87171' : 'rgba(255,255,255,0.1)' }}
                                />
                                {errors.email && <p className="mt-1.5 text-xs text-red-400">{errors.email}</p>}
                            </div>

                            <div>
                                <label htmlFor="wl-confirm-email" className="mb-1.5 block text-xs font-medium text-white/60">Confirm email</label>
                                <input
                                    id="wl-confirm-email"
                                    type="email"
                                    inputMode="email"
                                    autoComplete="off"
                                    autoCapitalize="none"
                                    spellCheck={false}
                                    maxLength={254}
                                    value={form.confirmEmail}
                                    onChange={(e) => setField('confirmEmail', e.target.value)}
                                    onBlur={() => handleBlur('confirmEmail')}
                                    placeholder="Re-enter your email"
                                    disabled={status === 'loading'}
                                    aria-invalid={!!errors.confirmEmail}
                                    className={waitlistInput}
                                    style={{ borderColor: errors.confirmEmail ? '#f87171' : 'rgba(255,255,255,0.1)' }}
                                />
                                {errors.confirmEmail && <p className="mt-1.5 text-xs text-red-400">{errors.confirmEmail}</p>}
                            </div>

                            <div>
                                <label htmlFor="wl-phone" className="mb-1.5 block text-xs font-medium text-white/60">Phone number</label>
                                <div className="flex gap-2">
                                    <CountrySelect
                                        value={countryIso}
                                        onChange={handleCountryChange}
                                        disabled={status === 'loading'}
                                        invalid={!!errors.phone}
                                    />
                                    <input
                                        id="wl-phone"
                                        type="tel"
                                        inputMode="tel"
                                        autoComplete="tel-national"
                                        maxLength={20}
                                        value={form.phone}
                                        onChange={(e) => setField('phone', e.target.value.replace(/[^\d+\s()-]/g, ''))}
                                        onBlur={() => handleBlur('phone')}
                                        placeholder={country.example}
                                        disabled={status === 'loading'}
                                        aria-invalid={!!errors.phone}
                                        className={waitlistInput}
                                        style={{ borderColor: errors.phone ? '#f87171' : 'rgba(255,255,255,0.1)' }}
                                    />
                                </div>
                                {errors.phone ? (
                                    <p className="mt-1.5 text-xs text-red-400">{errors.phone}</p>
                                ) : phoneIsValid ? (
                                    <p className="mt-1.5 text-xs text-white/40">We&apos;ll save this as {toInternational(form.phone, country)}</p>
                                ) : null}
                            </div>

                            {submitError && (
                                <p className="rounded-xl border border-red-500/25 bg-red-500/10 px-4 py-3 text-xs text-red-300">{submitError}</p>
                            )}

                            <button
                                type="submit"
                                disabled={status === 'loading'}
                                className="mt-2 flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-[15px] font-semibold text-black transition-all hover:opacity-90 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-70"
                            >
                                {status === 'loading' ? (
                                    <>
                                        <span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                                        Joining...
                                    </>
                                ) : (
                                    'Join the waitlist'
                                )}
                            </button>

                            <p className="text-center text-[11px] text-white/35">No spam. We&apos;ll only contact you about Betamind.</p>
                        </form>
                    </div>
                )}
            </div>

            {/* Animations for the success UI + country dropdown */}
            <style>{`
        @keyframes wl-pop { 0% { transform: scale(0); } 60% { transform: scale(1.12); } 100% { transform: scale(1); } }
        @keyframes wl-draw { from { stroke-dashoffset: 40; } to { stroke-dashoffset: 0; } }
        @keyframes wl-ring { 0% { transform: scale(0.7); opacity: 0.7; } 100% { transform: scale(1.7); opacity: 0; } }
        @keyframes wl-burst { 0% { transform: translate(0,0) scale(0); opacity: 1; } 70% { opacity: 1; } 100% { transform: translate(var(--x), var(--y)) scale(1); opacity: 0; } }
        @keyframes wl-fade-up { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes wl-dd-in { from { opacity: 0; transform: translateY(-6px) scale(0.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
        .wl-pop { animation: wl-pop 600ms cubic-bezier(0.34, 1.56, 0.64, 1) both; }
        .wl-check { stroke-dasharray: 40; stroke-dashoffset: 40; animation: wl-draw 500ms 350ms ease-out forwards; }
        .wl-ring { animation: wl-ring 1.8s 300ms ease-out infinite; }
        .wl-ring-2 { animation-delay: 1.1s; }
        .wl-burst { opacity: 0; animation: wl-burst 900ms ease-out both; }
        .wl-fade-up { opacity: 0; animation: wl-fade-up 600ms ease-out forwards; }
        .wl-dd { animation: wl-dd-in 160ms ease-out both; }
        @media (prefers-reduced-motion: reduce) {
          .wl-pop, .wl-check, .wl-ring, .wl-burst, .wl-fade-up, .wl-dd { animation: none !important; opacity: 1; stroke-dashoffset: 0; }
          .wl-ring, .wl-burst { display: none; }
        }
      `}</style>
        </div>
    );
};

/* ───────── Host: mounted once (inside the Navbar) ───────── */

const WaitlistHost = () => {
    const [open, setOpen] = useState(false);
    const close = useCallback(() => setOpen(false), []);

    // Catch clicks on any "#waitlist" link and open the modal instead of navigating
    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            if (!(e.target as Element).closest(`a[href$="${WAITLIST_HREF}"]`)) return;
            e.preventDefault();
            // Wait a tick so an open menu or popup can close and release the page scroll first
            window.setTimeout(() => setOpen(true), 0);
        };
        window.addEventListener('click', onClick, true);
        return () => window.removeEventListener('click', onClick, true);
    }, []);

    return open ? <WaitlistModal onClose={close} /> : null;
};

export default WaitlistHost;