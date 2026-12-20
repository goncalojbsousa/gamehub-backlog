'use client';

/** The rights half of the submission form: who holds the rights, why, what is borrowed, AI, player data, signature. */

import Link from '@/src/components/locale-link';
import { AI_USES, RIGHTS_BASES, SIGNER_KINDS, STUDIO_TERMS_VERSION, isRestrictiveLicence, type Declaration } from '@/src/lib/studio/declaration';
import { input } from '../studio-shared';
import { useStudioCopy } from '../copy';

export type RightsDraft = Omit<Declaration, 'noConflict' | 'acceptTerms' | 'termsVersion'> & { noConflict: boolean; acceptTerms: boolean };

export const EMPTY_RIGHTS: RightsDraft = {
    signerKind: 'INDIVIDUAL',
    legalName: '',
    country: 'Việt Nam',
    signerName: '',
    basis: 'OWN',
    licence: '',
    proofUrl: '',
    thirdParty: '',
    ai: 'NONE',
    aiNote: '',
    collectsData: false,
    privacyUrl: '',
    noConflict: false,
    acceptTerms: false,
};

/** Last time's answers, without the two boxes that must be ticked again. */
export function rightsFrom(saved: Partial<Declaration> | null | undefined): RightsDraft {
    const known = Object.fromEntries(Object.entries(saved ?? {}).filter(([k, v]) => k in EMPTY_RIGHTS && v !== undefined && v !== null));
    return { ...EMPTY_RIGHTS, ...known, noConflict: false, acceptTerms: false };
}

/** What is sent: answers hidden by another choice are left out. */
export function toDeclaration(d: RightsDraft) {
    return {
        ...d,
        licence: d.basis === 'OPEN_SOURCE' ? d.licence : '',
        proofUrl: d.basis === 'OWN' ? '' : d.proofUrl,
        aiNote: d.ai === 'NONE' ? '' : d.aiNote,
        privacyUrl: d.collectsData ? d.privacyUrl : '',
        termsVersion: STUDIO_TERMS_VERSION,
    };
}

const label = 'block text-[15px] font-medium text-color_text';
const hint = 'mt-1 block text-[13px] font-normal text-color_text_sec';
const tick = 'flex min-h-11 items-center gap-3 text-[15px] text-color_text';

export function RightsFields({ value, onChange }: { value: RightsDraft; onChange: (next: RightsDraft) => void }) {
    const c = useStudioCopy();
    const set = <K extends keyof RightsDraft>(key: K, v: RightsDraft[K]) => onChange({ ...value, [key]: v });
    const restrictive = value.basis === 'OPEN_SOURCE' && isRestrictiveLicence(value.licence);

    return (
        <fieldset className="space-y-4 rounded-xl border border-border_detail bg-color_main p-4 sm:p-5 [&>legend+*]:clear-both">
            <legend className="float-left mb-1 w-full text-lg font-semibold text-color_text">{c.rightsTitle}</legend>

            <div>
                <p className={label}>{c.basis}</p>
                <div className="mt-1">
                    {RIGHTS_BASES.map((b) => (
                        <label key={b} className={tick}>
                            <input type="radio" name="basis" checked={value.basis === b} onChange={() => set('basis', b)} className="h-5 w-5 shrink-0" />
                            {c[b]}
                        </label>
                    ))}
                </div>
            </div>
            {value.basis === 'OPEN_SOURCE' && (
                <label className={label}>
                    {c.licence}
                    <input className={`${input} mt-1.5`} value={value.licence} onChange={(e) => set('licence', e.target.value)} maxLength={40} aria-invalid={restrictive} required />
                    <span className={restrictive ? 'mt-1 block text-[13px] font-normal text-color_error' : hint}>{restrictive ? c.restrictive : c.licenceHint}</span>
                </label>
            )}
            {value.basis !== 'OWN' && (
                <label className={label}>
                    {value.basis === 'LICENSED' ? c.proofLICENSED : c.proofOPEN_SOURCE}
                    <input type="url" inputMode="url" className={`${input} mt-1.5`} value={value.proofUrl} onChange={(e) => set('proofUrl', e.target.value)} pattern="https://.+" placeholder="https://" maxLength={500} required />
                    <span className={hint}>{value.basis === 'LICENSED' ? c.proofLICENSEDHint : c.proofOPEN_SOURCEHint}</span>
                </label>
            )}
            <label className={label}>
                {c.thirdParty}
                <textarea className={`${input} mt-1.5 min-h-20`} value={value.thirdParty} onChange={(e) => set('thirdParty', e.target.value)} minLength={2} maxLength={1000} required />
                <span className={hint}>{c.thirdPartyHint}</span>
            </label>
            <label className={label}>
                {c.ai}
                <select className={`${input} mt-1.5`} value={value.ai} onChange={(e) => set('ai', e.target.value as RightsDraft['ai'])}>
                    {AI_USES.map((a) => (
                        <option key={a} value={a}>
                            {c[a]}
                        </option>
                    ))}
                </select>
            </label>
            {value.ai !== 'NONE' && (
                <label className={label}>
                    {c.aiNote}
                    <textarea className={`${input} mt-1.5 min-h-16`} value={value.aiNote} onChange={(e) => set('aiNote', e.target.value)} minLength={2} maxLength={500} required />
                </label>
            )}
            <label className={tick}>
                <input type="checkbox" checked={value.collectsData} onChange={(e) => set('collectsData', e.target.checked)} className="h-5 w-5 shrink-0" />
                {c.collects}
            </label>
            {value.collectsData && (
                <label className={label}>
                    {c.privacyUrl}
                    <input type="url" inputMode="url" className={`${input} mt-1.5`} value={value.privacyUrl} onChange={(e) => set('privacyUrl', e.target.value)} pattern="https://.+" placeholder="https://" maxLength={500} required />
                </label>
            )}

            <div className="grid gap-4 border-t border-border_detail pt-4 sm:grid-cols-2">
                <label className={label}>
                    {c.signerKind}
                    <select className={`${input} mt-1.5`} value={value.signerKind} onChange={(e) => set('signerKind', e.target.value as RightsDraft['signerKind'])}>
                        {SIGNER_KINDS.map((k) => (
                            <option key={k} value={k}>
                                {c[k]}
                            </option>
                        ))}
                    </select>
                </label>
                <label className={label}>
                    {c.country}
                    <input className={`${input} mt-1.5`} value={value.country} onChange={(e) => set('country', e.target.value)} autoComplete="country-name" minLength={2} maxLength={60} required />
                </label>
                <label className={label}>
                    {c.legalName}
                    <input className={`${input} mt-1.5`} value={value.legalName} onChange={(e) => set('legalName', e.target.value)} minLength={2} maxLength={120} required />
                </label>
                <label className={label}>
                    {c.signerName}
                    <input className={`${input} mt-1.5`} value={value.signerName} onChange={(e) => set('signerName', e.target.value)} autoComplete="name" minLength={2} maxLength={120} required />
                </label>
            </div>
            <label className={tick}>
                <input type="checkbox" checked={value.noConflict} onChange={(e) => set('noConflict', e.target.checked)} className="h-5 w-5 shrink-0" required />
                {c.noConflict}
            </label>
            <label className={tick}>
                <input type="checkbox" checked={value.acceptTerms} onChange={(e) => set('acceptTerms', e.target.checked)} className="h-5 w-5 shrink-0" required />
                <span>
                    {c.accept}{' '}
                    <Link href="/studio/terms" target="_blank" className="font-medium text-color_accent underline underline-offset-4">
                        {c.acceptLink}
                    </Link>
                    .
                </span>
            </label>
            <p className="text-[13px] text-color_text_sec">{c.signNote}</p>
        </fieldset>
    );
}
