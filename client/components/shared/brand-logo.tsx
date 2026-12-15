type BrandLogoProps = {
  className?: string;
};

/**
 * Switches between the light and dark lockups with a media query,
 * so no JavaScript is needed to choose the right file.
 */
export function BrandLogo({ className }: BrandLogoProps) {
  return (
    <picture>
      <source srcSet="/brand/nexora_logo_dark.svg" media="(prefers-color-scheme: dark)" />
      <img src="/brand/nexora_logo_light.svg" alt="Nexora" className={className} />
    </picture>
  );
}
