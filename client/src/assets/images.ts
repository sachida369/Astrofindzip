// Import all generated images for proper bundling
import cosmicLogo from '@assets/generated_images/Cosmic_astrology_logo_design_17a94c53.png';
import birthChart from '@assets/generated_images/Birth_chart_constellation_wheel_a111bdce.png';
import pastLifeSymbol from '@assets/generated_images/Past_life_regression_symbol_f2bd26b6.png';
import loveCompatibility from '@assets/generated_images/Love_compatibility_cosmic_hearts_45b01feb.png';

export const images = {
  cosmicLogo,
  birthChart,
  pastLifeSymbol,
  loveCompatibility
};

export const getServiceImage = (serviceId: string) => {
  const imageMap = {
    horoscope: images.cosmicLogo,
    kundli: images.birthChart,
    pastlife: images.pastLifeSymbol,
    compatibility: images.loveCompatibility
  };
  return imageMap[serviceId as keyof typeof imageMap] || images.cosmicLogo;
};