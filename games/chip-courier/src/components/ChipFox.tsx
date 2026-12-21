import React from 'react';
import { CHIP_ART } from '../chipArt';

/** Chip, cáo hoa tiêu của Game9K, vẽ từ bản chuẩn (chip-kit.js). */
export const ChipFox: React.FC<{ pose?: keyof typeof CHIP_ART; className?: string }> = ({
  pose = 'wave',
  className,
}) => (
  <span
    className={`inline-block [&>svg]:w-full [&>svg]:h-full ${className ?? ''}`}
    aria-hidden="true"
    dangerouslySetInnerHTML={{ __html: CHIP_ART[pose] }}
  />
);
