'use client';

import dynamic from 'next/dynamic';

/** The parent section's wording loads after the page, so /family's first download does not grow. */
export const ChipTalkFamily = dynamic(() => import('./family-section').then((m) => m.ChipTalkFamilySection), { ssr: false });
