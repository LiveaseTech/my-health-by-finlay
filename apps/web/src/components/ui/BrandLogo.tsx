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
    src: '/brand/logo-mark.svg',
    width: 48,
    height: 34,
    alt: 'My Health by Finlay logo mark',
  },
  horizontal: {
    src: '/brand/logo-horizontal.svg',
    width: 196,
    height: 50,
    alt: 'My Health by Finlay',
  },
  stacked: {
    src: '/brand/logo-stacked.svg',
    width: 160,
    height: 114,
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
      className={`h-auto w-auto select-none ${className}`}
    />
  );
}
