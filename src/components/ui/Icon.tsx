import { HugeiconsIcon, type HugeiconsIconProps } from '@hugeicons/react';
import type { IconSvgElement } from '@hugeicons/react';

interface IconProps extends Omit<HugeiconsIconProps, 'icon'> {
  icon: IconSvgElement;
}

const Icon = ({ icon, size = 20, className, ...props }: IconProps) => {
  return (
    <HugeiconsIcon
      icon={icon}
      size={size}
      className={className}
      {...props}
    />
  );
};

export default Icon;
export type { IconProps };
