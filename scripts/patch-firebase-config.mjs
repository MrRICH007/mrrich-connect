import fs from 'node:fs';
import path from 'node:path';

const projectRoot = process.cwd();
const androidDir = path.join(projectRoot, 'android');
const appDir = path.join(androidDir, 'app');
const rootGradlePath = path.join(androidDir, 'build.gradle');
const appGradlePath = path.join(appDir, 'build.gradle');
const googleServicesPath = path.join(appDir, 'google-services.json');
const pluginVersion = '4.4.2';
const expectedPackage = 'com.mrrich.connect';

function fail(message) {
  console.error(`Firebase Android configuration error: ${message}`);
  process.exit(1);
}

if (!fs.existsSync(androidDir) || !fs.existsSync(appDir)) {
  fail('The Android project has not been generated. Run "npx cap add android" first.');
}
if (!fs.existsSync(rootGradlePath) || !fs.existsSync(appGradlePath)) {
  fail('Expected Groovy Gradle files android/build.gradle and android/app/build.gradle were not found.');
}

const firebaseConfig = process.env.GOOGLE_SERVICES_JSON;
if (!firebaseConfig?.trim()) {
  fail('Missing GOOGLE_SERVICES_JSON. Add the complete Firebase google-services.json contents as a GitHub Actions repository secret.');
}

let parsedConfig;
try {
  parsedConfig = JSON.parse(firebaseConfig);
} catch {
  fail('GOOGLE_SERVICES_JSON is not valid JSON. Paste the complete, unmodified google-services.json file contents.');
}

const androidClients = Array.isArray(parsedConfig?.client) ? parsedConfig.client : [];
const hasExpectedPackage = androidClients.some(
  client => client?.client_info?.android_client_info?.package_name === expectedPackage,
);
if (!hasExpectedPackage) {
  const foundPackages = androidClients
    .map(client => client?.client_info?.android_client_info?.package_name)
    .filter(Boolean);
  fail(`The Firebase file must contain an Android client for ${expectedPackage}. Found: ${foundPackages.join(', ') || 'no Android package IDs'}.`);
}

// Install the Android client configuration without exposing it in build logs.
fs.writeFileSync(googleServicesPath, `${JSON.stringify(parsedConfig, null, 2)}\n`, { mode: 0o600 });

// Capacitor 6 generates Groovy Gradle files. Add the Google Services plugin
// to the root buildscript classpath and apply it to the Android app module.
let rootGradle = fs.readFileSync(rootGradlePath, 'utf8');
if (!rootGradle.includes('com.google.gms:google-services')) {
  const dependenciesPattern = /(buildscript\s*\{[\s\S]*?dependencies\s*\{)/;
  if (!dependenciesPattern.test(rootGradle)) {
    fail('Could not find the root buildscript dependencies block in android/build.gradle; no Gradle files were changed beyond google-services.json.');
  }
  rootGradle = rootGradle.replace(
    dependenciesPattern,
    `$1\n        classpath 'com.google.gms:google-services:${pluginVersion}'`,
  );
}

let appGradle = fs.readFileSync(appGradlePath, 'utf8');
if (!appGradle.includes('com.google.gms.google-services')) {
  const androidPluginPattern = /(apply\s+plugin:\s*['"]com\.android\.application['"])/;
  if (androidPluginPattern.test(appGradle)) {
    appGradle = appGradle.replace(
      androidPluginPattern,
      `$1\napply plugin: 'com.google.gms.google-services'`,
    );
  } else {
    // Some compatible generated templates use the plugins DSL instead.
    const pluginsBlockPattern = /(plugins\s*\{)/;
    if (!pluginsBlockPattern.test(appGradle)) {
      fail('Could not find an Android application plugin declaration in android/app/build.gradle.');
    }
    appGradle = appGradle.replace(
      pluginsBlockPattern,
      `$1\n    id 'com.google.gms.google-services'`,
    );
  }
}

fs.writeFileSync(rootGradlePath, rootGradle);
fs.writeFileSync(appGradlePath, appGradle);
console.log(`Configured Firebase Google Services for ${expectedPackage}.`);
