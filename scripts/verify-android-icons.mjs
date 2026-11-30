import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const manifestPath = path.join(root, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
const resPath = path.join(root, 'android', 'app', 'src', 'main', 'res');
const sourceFiles = ['icon-only.png', 'icon-foreground.png', 'icon-background.png'];
for (const file of sourceFiles) {
  const fullPath = path.join(root, 'assets', file);
  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).size < 1024) {
    throw new Error(`Missing or invalid Capacitor icon source: assets/${file}`);
  }
}
if (!fs.existsSync(manifestPath)) throw new Error('AndroidManifest.xml was not generated.');

const densities = ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi'];
const required = densities.flatMap((density) => [
  `mipmap-${density}/ic_launcher.png`,
  `mipmap-${density}/ic_launcher_foreground.png`,
  `mipmap-${density}/ic_launcher_background.png`,
]);
const missing = required.filter((file) => {
  const fullPath = path.join(resPath, file);
  return !fs.existsSync(fullPath) || fs.statSync(fullPath).size < 512;
});
if (missing.length) {
  throw new Error(`Generated Android icon resources are incomplete: ${missing.join(', ')}.`);
}

const adaptiveIconPath = path.join(resPath, 'mipmap-anydpi-v26', 'ic_launcher.xml');
if (!fs.existsSync(adaptiveIconPath)) {
  throw new Error('Adaptive launcher icon is missing: mipmap-anydpi-v26/ic_launcher.xml');
}
const adaptiveXml = fs.readFileSync(adaptiveIconPath, 'utf8');
if (!adaptiveXml.includes('ic_launcher_foreground') || !adaptiveXml.includes('ic_launcher_background')) {
  throw new Error('Adaptive launcher XML does not reference both generated icon layers.');
}

let xml = fs.readFileSync(manifestPath, 'utf8');
let foundApplication = false;
xml = xml.replace(/<application\b([^>]*)>/, (match, attrs) => {
  foundApplication = true;
  const next = attrs
    .replace(/\s+android:icon="[^"]*"/g, '')
    .replace(/\s+android:roundIcon="[^"]*"/g, '');
  return `<application${next} android:icon="@mipmap/ic_launcher" android:roundIcon="@mipmap/ic_launcher_round">`;
});
if (!foundApplication) throw new Error('Could not locate the application element in AndroidManifest.xml.');
fs.writeFileSync(manifestPath, xml);
console.log('Verified legacy icons, adaptive foreground/background layers, and manifest launcher icon references.');
