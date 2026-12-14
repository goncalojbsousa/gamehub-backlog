import type { SVGProps } from 'react';

/**
 * A play triangle that matches the mark's arrow, drawn in the same 24-unit grid
 * as the other navigation icons so it optically matches HomeIcon and SearchIcon.
 */
export function PlayIcon(props: SVGProps<SVGSVGElement>) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" {...props} width="1em" height="1em" viewBox="0 0 24 24">
            <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11-6.86a1 1 0 0 0 0-1.7l-11-6.86A1 1 0 0 0 8 5.14Z" />
        </svg>
    );
}
