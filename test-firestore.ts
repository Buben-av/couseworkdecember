import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs } from 'firebase/firestore';
import * as fs from 'fs';

const config = JSON.parse(fs.readFileSync('./firebase-applet-config.json', 'utf8'));
const app = initializeApp(config);
const db = getFirestore(app);

async function run() {
  try {
    const querySnapshot = await getDocs(collection(db, 'locations'));
    console.log("Locations count:", querySnapshot.size);
    querySnapshot.forEach(doc => console.log(doc.id, doc.data().name));
  } catch (e) {
    console.error("Error:", e);
  }
}
run();
