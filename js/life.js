// Real sizes. A browser does not know how big a screen is, so we start from a good
// guess and let the shopper match a bank card, which is the same size everywhere.

export const CARD = [85.6, 53.98];            // bank card, mm (ISO/IEC 7810 ID-1)
const HEEL = 9, TOE = 26;                     // mm of shoe behind the heel and past the toe

// Outside length of a shoe in mm, estimated from the foot it is made for.
export const shoeLength = size => size.cm * 10 + HEEL + TOE;
export const heel = HEEL;

// Pixels per mm before anyone has matched a card.
export const guess = ({ width, height, ratio, touch }) => {
  const short = Math.min(width, height);
  if (touch && short < 520) return short / 66; // phones: the picture is about 66 mm across
  if (touch) return 5.2;                       // tablets
  if (ratio === 1 && width >= 1600) return 3.8; // desk monitors, 22 to 27 inch
  return 4.4;                                  // laptops
};

// A match is kept in real screen dots, so it still holds after zooming the page. It is
// dropped when the screen itself is a different one.
export const remember = (perMm, { ratio, width, height }) => ({ dots: perMm * ratio, screen: Math.round(width * ratio) + 'x' + Math.round(height * ratio) });
export function scale(saved, screen) {
  const { ratio, width, height } = screen, dots = Number(saved?.dots);
  const same = dots > 0 && saved.screen === Math.round(width * ratio) + 'x' + Math.round(height * ratio);
  const perMm = same ? dots / ratio : guess(screen);
  return { perMm: Math.min(12, Math.max(1.5, perMm)), matched: same };
}
