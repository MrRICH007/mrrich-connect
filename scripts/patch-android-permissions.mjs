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

// Give every CI build a monotonically increasing versionCode so Android accepts it as an update.
const gradlePath = path.join(process.cwd(), 'android', 'app', 'build.gradle');
if (!fs.existsSync(gradlePath)) throw new Error(`Android Gradle file not found: ${gradlePath}`);
let gradle = fs.readFileSync(gradlePath, 'utf8');
const versionCode = Math.max(2, Number.parseInt(process.env.ANDROID_VERSION_CODE || '2', 10) || 2);
gradle = gradle.replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
gradle = gradle.replace(/versionName\s+['"][^'"]+['"]/, 'versionName "1.0.' + versionCode + '"');
fs.writeFileSync(gradlePath, gradle);
console.log(`Added Android permissions and set versionCode ${versionCode}.`);
