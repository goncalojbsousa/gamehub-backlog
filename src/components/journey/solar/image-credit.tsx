import { IMAGE_CREDIT, IMAGE_CREDIT_URL } from './surface-image';

/** Credit for the surface pictures (CC BY 4.0 asks for it), under every picture of the bodies. */
export function ImageCredit({ className = '' }: { className?: string }) {
    return (
        <p className={`text-[11px] leading-snug text-color_text_sec ${className}`}>
            <a href={IMAGE_CREDIT_URL} target="_blank" rel="noopener noreferrer license" className="hover:underline">
                {IMAGE_CREDIT}
            </a>
        </p>
    );
}
