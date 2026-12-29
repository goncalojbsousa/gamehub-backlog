/**
 * The ready-made starters of Chip's chat (docs/nghiep-vu/152-ban-do-ky-nang-cung-chip.md).
 * One of them is a skill: the player's lowest one when `/api/player/skills` has
 * enough play to name it, otherwise Logic. Client-safe.
 */
import type { AskValue } from '@/src/lib/search/ask';
import type { Skill } from '@/src/lib/player/skillMeta';
import { SKILLS } from '@/src/lib/player/skillMeta';

export function chatStarters(weakest?: Skill | null): AskValue[] {
    const skill: Skill = weakest && SKILLS.includes(weakest) ? weakest : 'LOGIC';
    return ['mood.chill', 'time.short', 'company.two', `skill.${skill}`, 'mood.thrill', 'company.kid'];
}
