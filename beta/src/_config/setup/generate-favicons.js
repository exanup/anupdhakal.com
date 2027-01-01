import fs from 'node:fs';
import sharp from 'sharp';
import {sharpsToIco} from 'sharp-ico';
import {pathToSvgLogo, themeLight} from '../../_data/meta.js';

async function createFavicons() {
  const outputDir = 'src/assets/images/favicon';
  fs.mkdirSync(outputDir, {recursive: true});

  // Get the SVG logo
  const svgBuffer = fs.readFileSync(pathToSvgLogo);

  // SVG icon
  fs.writeFileSync(`${outputDir}/favicon.svg`, svgBuffer);

  // PNG icons
  await sharp(svgBuffer).resize(192, 192).toFile(`${outputDir}/icon-192x192.png`);
  await sharp(svgBuffer).resize(512, 512).toFile(`${outputDir}/icon-512x512.png`);
  await sharp(svgBuffer).resize(180, 180).toFile(`${outputDir}/apple-touch-icon.png`);

  // maskable icon: 512px in all, with the logo inside the safe middle and a solid background
  await sharp(svgBuffer)
    .resize(352, 352)
    .extend({
      top: 80,
      bottom: 80,
      left: 80,
      right: 80,
      background: themeLight
    })
    .flatten({background: themeLight})
    .toFile(`${outputDir}/maskable-icon.png`);

  // ICO icon
  const iconSharp = sharp(svgBuffer);
  await sharpsToIco([iconSharp], `${outputDir}/favicon.ico`, {sizes: [32]});

  console.log('All favicons generated.');
}

createFavicons();
