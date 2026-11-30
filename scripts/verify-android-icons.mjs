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

function xmlAttribute(tag, attribute) {
  const escaped = attribute.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = tag.match(new RegExp(`\\b${escaped}\\s*=\\s*["']([^"']+)["']`));
  return match?.[1] ?? null;
}

function adaptiveDrawable(xml, elementName) {
  // Android adaptive-icon XML may put android:drawable directly on the
  // element, or inside a nested <inset> element. Support both layouts.
  const elementMatch = xml.match(new RegExp(
    `<${elementName}\\b([^>]*?)(?:\\s*/>|>([\\s\\S]*?)<\\/${elementName}\\s*>)`,
    'i'
  ));
  if (!elementMatch) return null;

  const openingTag = `<${elementName}${elementMatch[1]}>`;
  const directReference = xmlAttribute(openingTag, 'android:drawable');
  if (directReference) return directReference;

  const inner = elementMatch[2] ?? '';
  const drawableMatches = [...inner.matchAll(/<[^>]+\bandroid:drawable\s*=\s*["']([^"']+)["'][^>]*>/gi)];
  return drawableMatches[0]?.[1] ?? null;
}

function requireResourceReference(reference, owner) {
  if (reference.startsWith('@color/')) {
    const resourceName = reference.slice('@color/'.length);
    const candidates = [
      path.join(resPath, 'values', `${resourceName}.xml`),
      path.join(resPath, 'values-night', `${resourceName}.xml`),
    ];
    if (!candidates.some(file => fs.existsSync(file))) {
      throw new Error(`${owner} references ${reference}, but its Android color resource is missing.`);
    }
    return;
  }

  if (reference.startsWith('@mipmap/') || reference.startsWith('@drawable/')) {
    const [type, resourceName] = reference.slice(1).split('/');
    const folders = type === 'mipmap' ? densities.map(d => `mipmap-${d}`) : ['drawable', ...densities.map(d => `drawable-${d}`)];
    const candidates = folders.flatMap(folder => ['.png', '.xml', ''].map(extension =>
      path.join(resPath, folder, `${resourceName}${extension}`)
    ));
    if (!candidates.some(file => fs.existsSync(file))) {
      throw new Error(`${owner} references ${reference}, but no matching Android resource exists.`);
    }
    return;
  }

  throw new Error(`${owner} uses an unsupported adaptive icon resource reference: ${reference}`);
}

for (const name of adaptiveFiles) {
  const file = path.join(adaptiveDir, name);
  if (!fs.existsSync(file)) {
    throw new Error(`Adaptive launcher resource is missing: ${path.relative(root, file)}`);
  }

  const xml = fs.readFileSync(file, 'utf8');
  const foregroundRef = adaptiveDrawable(xml, 'foreground');
  if (!foregroundRef || !foregroundRef.includes('ic_launcher_foreground')) {
    throw new Error(`${name} does not reference the generated launcher foreground.`);
  }
  requireResourceReference(foregroundRef, name);

  const backgroundRef = adaptiveDrawable(xml, 'background');
  if (!backgroundRef) {
    throw new Error(`${name} has no adaptive icon background drawable reference.`);
  }
  requireResourceReference(backgroundRef, name);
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
