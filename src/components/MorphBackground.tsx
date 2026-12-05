import { useMemo } from 'react';
import MorphGallery, { type MorphItem } from '@/components/ui/morph-gallery';
import bgMolecularPhysics from '../assets/images/bg_molecular_physics_1796313090094.jpg';
import bgOpticsPrism from '../assets/images/bg_optics_prism_1796313089301.jpg';
import bgElectromagnetism from '../assets/images/bg_electromagnetism_1796313089767.jpg';
import bgAstrophysicsOrbit from '../assets/images/bg_astrophysics_orbit_1796313091808.jpg';
import { FizLabTheme } from '../types/fizlab';

interface MorphBackgroundProps {
  theme?: FizLabTheme;
  variant?: 'workspace' | 'login';
}

export default function MorphBackground({
  theme = 'dark',
  variant = 'workspace',
}: MorphBackgroundProps) {
  const items = useMemo<MorphItem[]>(
    () => [
      {
        src: '/orqa-fon.png',
        alt: 'Basic_Fizika universitet va fizika laboratoriyasi foni',
      },
      {
        src: bgMolecularPhysics,
        alt: 'Molekulyar fizika 3D kristall panjarasi',
      },
      {
        src: bgOpticsPrism,
        alt: 'Optika prizmasi va yorug‘lik dispersiyasi',
      },
      {
        src: bgElectromagnetism,
        alt: 'Elektromagnetizm va magnit maydon chiziqlari',
      },
      {
        src: bgAstrophysicsOrbit,
        alt: 'Orbital fizika va sayyoralar harakati',
      },
    ],
    []
  );

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none bg-[#060B18]"
    >
      <MorphGallery
        items={items}
        height="100%"
        autoplay={6500}
        duration={2200}
        noiseScale={3.4}
        edge={0.18}
        drift={0.36}
        loop
        arrows={false}
        thumbnails={false}
        backgroundOnly
        className="pointer-events-none h-full w-full"
      />
      <div
        className={
          variant === 'login'
            ? 'pointer-events-none absolute inset-0 bg-gradient-to-r from-[#060A14]/88 via-[#060A14]/55 to-[#060A14]/35'
            : theme === 'dark'
              ? 'pointer-events-none absolute inset-0 bg-gradient-to-b from-[#040A1A]/32 via-[#060E22]/22 to-[#040A1A]/38'
              : 'pointer-events-none absolute inset-0 bg-gradient-to-b from-[#06142E]/14 via-[#091C42]/08 to-[#06142E]/18'
        }
      />
    </div>
  );
}
