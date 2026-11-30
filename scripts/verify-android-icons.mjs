import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const manifestPath = path.join(root, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
const resPath = path.join(root, 'android', 'app', 'src', 'main', 'res');
const sourcePath = path.join(root, 'assets', 'icon-only.png');
if (!fs.existsSync(sourcePath)) throw new Error('Missing assets/icon-only.png; Android launcher icon cannot be generated.');
if (!fs.existsSync(manifestPath)) throw new Error('AndroidManifest.xml was not generated.');

// Capacitor Assets creates the density-specific launcher images from icon-only.png.
const required = ['mipmap-mdpi/ic_launcher.png','mipmap-hdpi/ic_launcher.png','mipmap-xhdpi/ic_launcher.png','mipmap-xxhdpi/ic_launcher.png','mipmap-xxxhdpi/ic_launcher.png'];
const missing = required.filter(file => !fs.existsSync(path.join(resPath, file)) || fs.statSync(path.join(resPath, file)).size < 1024);
if (missing.length) throw new Error(`Android launcher icon generation is incomplete: ${missing.join(', ')}. Check assets/icon-only.png and capacitor-assets output.`);

let xml = fs.readFileSync(manifestPath, 'utf8');
xml = xml.replace(/<application\b([^>]*)>/, (match, attrs) => {
  let next = attrs.replace(/\s+android:icon="[^"]*"/g, '').replace(/\s+android:roundIcon="[^"]*"/g, '');
  next += ' android:icon="@mipmap/ic_launcher"';
  if (fs.existsSync(path.join(resPath, 'mipmap-mdpi/ic_launcher_round.png'))) next += ' android:roundIcon="@mipmap/ic_launcher_round"';
  return `<application${next}>`;
});
fs.writeFileSync(manifestPath, xml);
console.log('Verified generated launcher icon densities and set AndroidManifest.xml to @mipmap/ic_launcher.');
