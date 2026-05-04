/**
 * Generate PNG icons from SVG source files.
 *
 * Usage:
 *   npm install sharp --save-dev
 *   node scripts/generate-icons.js
 *
 * This generates all required icon sizes from assets/icon.svg:
 *   - icon.png (1024x1024) — iOS App Store icon
 *   - favicon.png (48x48) — Web favicon
 *   - splash-icon.png (200x200) — Splash screen symbol
 *   - android-icon-foreground.png (432x432) — Android adaptive icon foreground
 *   - android-icon-background.png (432x432) — Android adaptive icon background (solid color)
 *   - android-icon-monochrome.png (432x432) — Android monochrome icon
 */

import sharp from 'sharp';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const assetsDir = join(__dirname, '..', 'assets');

async function generate() {
  const iconSvg = readFileSync(join(assetsDir, 'icon.svg'));
  const splashSvg = readFileSync(join(assetsDir, 'splash-icon.svg'));

  // iOS App Store icon (1024x1024)
  await sharp(iconSvg)
    .resize(1024, 1024)
    .png()
    .toFile(join(assetsDir, 'icon.png'));
  console.log('Generated icon.png (1024x1024)');

  // Web favicon (48x48)
  await sharp(iconSvg)
    .resize(48, 48)
    .png()
    .toFile(join(assetsDir, 'favicon.png'));
  console.log('Generated favicon.png (48x48)');

  // Splash screen icon (200x200)
  await sharp(splashSvg)
    .resize(200, 200)
    .png()
    .toFile(join(assetsDir, 'splash-icon.png'));
  console.log('Generated splash-icon.png (200x200)');

  // Android adaptive icon foreground (432x432)
  await sharp(iconSvg)
    .resize(432, 432)
    .png()
    .toFile(join(assetsDir, 'android-icon-foreground.png'));
  console.log('Generated android-icon-foreground.png (432x432)');

  // Android adaptive icon background (solid brand bg)
  const bgSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="432" height="432"><rect width="432" height="432" fill="#FAFAF8"/></svg>`
  );
  await sharp(bgSvg)
    .resize(432, 432)
    .png()
    .toFile(join(assetsDir, 'android-icon-background.png'));
  console.log('Generated android-icon-background.png (432x432)');

  // Android monochrome icon (432x432, white on transparent)
  const monoSvg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="432" height="432" viewBox="0 0 1024 1024">
      <path d="M 512 192 A 320 320 0 1 1 192 512" fill="none" stroke="white" stroke-width="56" stroke-linecap="round"/>
      <polygon points="192,400 192,600 280,512" fill="white"/>
      <circle cx="512" cy="192" r="32" fill="white"/>
    </svg>`
  );
  await sharp(monoSvg)
    .resize(432, 432)
    .png()
    .toFile(join(assetsDir, 'android-icon-monochrome.png'));
  console.log('Generated android-icon-monochrome.png (432x432)');

  console.log('\nAll icons generated successfully.');
}

generate().catch(console.error);
