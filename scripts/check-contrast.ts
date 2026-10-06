/**
 * Verifies that every text/background pairing declared in the theme meets
 * WCAG AA (4.5:1) in both light and dark mode. Run: `npm run check:contrast`.
 */
import { contrastPairs, palettes, type ColorScheme } from '../src/theme/colors';
import { contrastRatio, WCAG_AA_NORMAL } from '../src/utils/contrast';

let failures = 0;

for (const scheme of Object.keys(palettes) as ColorScheme[]) {
  const palette = palettes[scheme];
  console.log(`\n${scheme}`);
  for (const [fg, bg] of contrastPairs) {
    const ratio = contrastRatio(palette[fg], palette[bg]);
    const pass = ratio >= WCAG_AA_NORMAL;
    if (!pass) failures += 1;
    const label = `${fg} on ${bg}`.padEnd(34);
    console.log(`  ${pass ? '✓' : '✗'} ${label} ${ratio.toFixed(2)}:1`);
  }
}

if (failures > 0) {
  console.error(`\n${failures} pairing(s) fail WCAG AA.`);
  process.exit(1);
}
console.log('\nAll pairings meet WCAG AA.');
