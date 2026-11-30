import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const assetsPath = path.join(root, 'assets');
const resPath = path.join(root, 'android', 'app', 'src', 'main', 'res');
const manifestPath = path.join(root, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');

function pngDimensions(file) {
  const data = fs.readFileSync(file);
  if (data.length < 24 || data.toString('hex', 0, 8) !== '89504e470d0a1a0a') return null;
  return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
}

function requirePng(file, minSize = 512) {
  if (!fs.existsSync(file) || fs.statSync(file).size < minSize) {
    throw new Error(`Required generated Android icon is missing or too small: ${path.relative(root, file)}`);
  }
  const dimensions = pngDimensions(file);
  if (!dimensions || dimensions.width < 1 || dimensions.height < 1) {
    throw new Error(`Generated Android icon is not a valid PNG: ${path.relative(root, file)}`);
  }
  return dimensions;
}

// Capacitor Assets custom mode requires these three 1024px source images.
for (const name of ['icon-only.png', 'icon-foreground.png', 'icon-background.png']) {
  const file = path.join(assetsPath, name);
  if (!fs.existsSync(file)) throw new Error(`Missing Capacitor icon source: assets/${name}`);
  const size = pngDimensions(file);
  if (!size || size.width < 1024 || size.height < 1024) {
    throw new Error(`Capacitor icon source must be a PNG of at least 1024x1024: assets/${name}`);
  }
}

if (!fs.existsSync(manifestPath)) {
  throw new Error('AndroidManifest.xml was not generated.');
}

// Verify the actual launcher bitmaps and foreground layers in every Android density.
// Capacitor Assets represents the adaptive icon background as a shared Android color
// resource on this output format; it is NOT required to create per-density background PNGs.
const densities = ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi'];
for (const density of densities) {
  requirePng(path.join(resPath, `mipmap-${density}`, 'ic_launcher.png'));
  requirePng(path.join(resPath, `mipmap-${density}`, 'ic_launcher_foreground.png'));
}

const adaptiveDir = path.join(resPath, 'mipmap-anydpi-v26');
const adaptiveFiles = ['ic_launcher.xml', 'ic_launcher_round.xml'];
for (const name of adaptiveFiles) {
  const file = path.join(adaptiveDir, name);
  if (!fs.existsSync(file)) {
    throw new Error(`Adaptive launcher resource is missing: ${path.relative(root, file)}`);
  }
  const xml = fs.readFileSync(file, 'utf8');
  if (!xml.includes('ic_launcher_foreground')) {
    throw new Error(`${name} does not reference the generated launcher foreground.`);
  }
  const backgroundMatch = xml.match(/<background\s+android:drawable="([^"]+)"/);
  if (!backgroundMatch) throw new Error(`${name} has no adaptive icon background reference.`);
  const backgroundRef = backgroundMatch[1];
  if (backgroundRef.startsWith('@color/')) {
    const colorName = backgroundRef.slice('@color/'.length);
    const colorFile = path.join(resPath, 'values', `${colorName}.xml`);
    if (!fs.existsSync(colorFile)) {
      throw new Error(`${name} references ${backgroundRef}, but ${path.relative(root, colorFile)} is missing.`);
    }
  } else if (backgroundRef.startsWith('@mipmap/')) {
    const resourceName = backgroundRef.slice('@mipmap/'.length);
    const candidates = densities.map(d => path.join(resPath, `mipmap-${d}`, `${resourceName}.png`));
    if (!candidates.some(file => fs.existsSync(file))) {
      throw new Error(`${name} references ${backgroundRef}, but no matching density PNG exists.`);
    }
  } else {
    throw new Error(`${name} uses an unsupported adaptive background reference: ${backgroundRef}`);
  }
}

// Make the generated launcher resource explicit in the manifest without changing other attributes.
let manifest = fs.readFileSync(manifestPath, 'utf8');
let foundApplication = false;
manifest = manifest.replace(/<application\b([^>]*)>/, (match, attrs) => {
  foundApplication = true;
  const next = attrs
    .replace(/\s+android:icon="[^"]*"/g, '')
    .replace(/\s+android:roundIcon="[^"]*"/g, '');
  return `<application${next} android:icon="@mipmap/ic_launcher" android:roundIcon="@mipmap/ic_launcher_round">`;
});
if (!foundApplication) throw new Error('Could not locate the application element in AndroidManifest.xml.');
fs.writeFileSync(manifestPath, manifest);

console.log('Verified supplied 1024px source artwork, launcher PNGs at all five densities, adaptive foreground/background references, and manifest icon references.');
