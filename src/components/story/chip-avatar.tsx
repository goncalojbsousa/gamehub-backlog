import { Mascot } from '@/src/components/chat/mascot';

/** Chip beside a story or a journey stage: the same drawing as the chat, standing still. */
export function ChipAvatar({ size = 48, label }: { size?: number; label?: string }) {
    return <Mascot size={size} label={label} className="flex-none mascot-still" />;
}
