import React from 'react';
import type { SVGProps } from 'react';

export function MenuOpen(props: SVGProps<SVGSVGElement>) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" className="fill-color_icons" width="2em" height="2em" viewBox="0 0 24 24" {...props}>
            <path d="M6.4 19L5 17.6l5.6-5.6L5 6.4L6.4 5l5.6 5.6L17.6 5L19 6.4L13.4 12l5.6 5.6l-1.4 1.4l-5.6-5.6z" />
        </svg>
    );
}