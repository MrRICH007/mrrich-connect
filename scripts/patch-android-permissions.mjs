import fs from 'node:fs';
import path from 'node:path';

const manifestPath = path.join(process.cwd(), 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
if (!fs.existsSync(manifestPath)) throw new Error(`Android manifest not found: ${manifestPath}`);
let xml = fs.readFileSync(manifestPath, 'utf8');
const permissions = [
  'android.permission.RECORD_AUDIO',
  'android.permission.CAMERA',
  'android.permission.MODIFY_AUDIO_SETTINGS',
  'android.permission.POST_NOTIFICATIONS'
];
for (const permission of permissions) {
  if (!xml.includes(`android:name="${permission}"`)) {
    xml = xml.replace('<application', `    <uses-permission android:name="${permission}" />\n    <application`);
  }
}
for (const [feature, required] of [['android.hardware.microphone', 'false'], ['android.hardware.camera', 'false']]) {
  if (!xml.includes(`android:name="${feature}"`)) {
    xml = xml.replace('<application', `    <uses-feature android:name="${feature}" android:required="${required}" />\n    <application`);
  }
}
fs.writeFileSync(manifestPath, xml);
console.log('Added optional camera/microphone and notification permissions to Android manifest.');
