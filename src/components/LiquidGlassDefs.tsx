import React from 'react';

/**
 * Global optical SVG displacement & refraction filter definitions
 * used selectively by Liquid Glass surfaces for subtle edge distortion.
 */
export const LiquidGlassDefs: React.FC = () => {
  return (
    <svg
      width="0"
      height="0"
      className="fixed top-0 left-0 pointer-events-none"
      style={{ position: 'fixed', width: 0, height: 0, overflow: 'hidden' }}
      aria-hidden="true"
    >
      <defs>
        <filter
          id="liquid-glass-refract"
          x="-10%"
          y="-10%"
          width="120%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.012 0.018"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feGaussianBlur in="noise" stdDeviation="2.4" result="smoothNoise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="smoothNoise"
            scale="10"
            xChannelSelector="R"
            yChannelSelector="G"
            result="displaced"
          />
          <feSpecularLighting
            in="smoothNoise"
            surfaceScale="2.2"
            specularConstant="0.45"
            specularExponent="18"
            lightingColor="#e8f4ff"
            result="spec"
          >
            <fePointLight x="180" y="60" z="140" />
          </feSpecularLighting>
          <feComposite in="spec" in2="SourceAlpha" operator="in" result="specClip" />
          <feBlend in="displaced" in2="specClip" mode="screen" />
        </filter>

        <filter
          id="liquid-glass-subtle"
          x="-5%"
          y="-5%"
          width="110%"
          height="110%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.008 0.012"
            numOctaves="1"
            seed="3"
            result="noise"
          />
          <feGaussianBlur in="noise" stdDeviation="1.6" result="soft" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="soft"
            scale="3.2"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
};
