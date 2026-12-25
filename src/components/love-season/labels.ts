import type { TranslationKey } from '@/src/constants/translations';
import type { ChapterKey } from '@/src/lib/love-season/campaign';

export const TITLE: Record<ChapterKey, TranslationKey> = { light: 'love.ch1.title', love: 'love.ch2.title', star: 'love.ch3.title' };
export const DAYS: Record<ChapterKey, TranslationKey> = { light: 'love.ch1.days', love: 'love.ch2.days', star: 'love.ch3.days' };
export const MESSAGE: Record<ChapterKey, TranslationKey> = { light: 'love.ch1.message', love: 'love.ch2.message', star: 'love.ch3.message' };
export const CHIP: Record<ChapterKey, TranslationKey> = { light: 'love.ch1.chip', love: 'love.ch2.chip', star: 'love.ch3.chip' };
