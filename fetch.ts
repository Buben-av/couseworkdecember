import { readFileSync } from 'node:fs';

function locationsUrl(configFile: string) {
  const { projectId, apiKey } = JSON.parse(readFileSync(configFile, 'utf8'));
  const url = new URL(`https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/locations`);
  url.searchParams.set('key', apiKey);
  return url;
}

async function run() {
  const sourceUrl = locationsUrl('./firebase-source-config.json');
  const targetUrl = locationsUrl('./firebase-applet-config.json');

  console.log("Fetching from source...");
  try {
    const res = await fetch(sourceUrl);
    console.log("Source status:", res.status, (await res.text()).substring(0, 100));
  } catch (e) {
    console.error(e);
  }

  console.log("Fetching from target...");
  try {
    const res = await fetch(targetUrl);
    console.log("Target status:", res.status, (await res.text()).substring(0, 100));
  } catch (e) {
    console.error(e);
  }
}
run();
