import Image from 'next/image';

export type BrandLogoVariant = 'mark' | 'horizontal' | 'stacked';

interface BrandLogoProps {
  variant?: BrandLogoVariant;
  className?: string;
  priority?: boolean;
}

const VARIANT_META: Record<
  BrandLogoVariant,
  { src: string; width: number; height: number; alt: string }
> = {
  mark: {
    src: '/brand/my-health-icon.jpg',
    width: 48,
    height: 48,
    alt: 'My Health by Finlay emblem',
  },
  horizontal: {
    src: '/brand/my-health-logo.jpg',
    width: 196,
    height: 68,
    alt: 'My Health by Finlay',
  },
  stacked: {
    src: '/brand/my-health-logo.jpg',
    width: 220,
    height: 76,
    alt: 'My Health by Finlay',
  },
};

export function BrandLogo({
  variant = 'horizontal',
  className = '',
  priority = false,
}: BrandLogoProps) {
  const meta = VARIANT_META[variant];

  return (
    <Image
      src={meta.src}
      alt={meta.alt}
      width={meta.width}
      height={meta.height}
      priority={priority}
      className={`h-auto w-auto select-none rounded-lg object-contain ${className}`}
    />
  );
}
