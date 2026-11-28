import { FirebaseError, initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, setDoc, doc } from 'firebase/firestore';
import { getAuth, signInAnonymously } from 'firebase/auth';

import { readFileSync } from 'node:fs';

const sourceConfig = JSON.parse(readFileSync('./firebase-source-config.json', 'utf8'));
const targetConfig = JSON.parse(readFileSync('./firebase-applet-config.json', 'utf8'));
const email = process.env.MIGRATION_EMAIL;
const password = process.env.MIGRATION_PASSWORD;

const sourceApp = initializeApp(sourceConfig, 'source');
const sourceDb = getFirestore(sourceApp);
const sourceAuth = getAuth(sourceApp);

const targetApp = initializeApp(targetConfig, 'target');
const targetDb = getFirestore(targetApp);
const targetAuth = getAuth(targetApp);

const collectionsToMigrate = ['locations', 'tours', 'users'];

async function migrate() {
  if (!email || !password) throw new Error("Задайте MIGRATION_EMAIL и MIGRATION_PASSWORD.");
  console.log("Signing in anonymously to source...");
  try {
    await signInAnonymously(sourceAuth);
    console.log("Signed in to source.");
  } catch (e) {
    console.error("Failed to sign in to source:", e instanceof Error ? e.message : e);
  }

  console.log("Creating user on target...");
  try {
    const { createUserWithEmailAndPassword, signInWithEmailAndPassword } = require('firebase/auth');
    try {
      await createUserWithEmailAndPassword(targetAuth, email, password);
      console.log("Created migrator user.");
    } catch(e) {
      if (e instanceof FirebaseError && e.code === 'auth/email-already-in-use') {
         await signInWithEmailAndPassword(targetAuth, email, password);
         console.log("Signed in as migrator user.");
      } else {
         throw e;
      }
    }
  } catch (e) {
    console.error("Failed to sign in to target:", e instanceof Error ? e.message : e);
  }

  for (const collectionName of collectionsToMigrate) {
    console.log(`\nMigrating ${collectionName}...`);
    try {
      console.log(`Reading from source ${collectionName}...`);
      const snapshot = await getDocs(collection(sourceDb, collectionName));
      console.log(`Found ${snapshot.docs.length} documents. Writing to target...`);
      let count = 0;
      for (const d of snapshot.docs) {
        try {
          await setDoc(doc(targetDb, collectionName, d.id), d.data());
          count++;
        } catch (e) {
          console.error(`Failed to write doc ${d.id}:`, e instanceof Error ? e.message : e);
        }
      }
      console.log(`Migrated ${count} documents for ${collectionName}.`);
    } catch (e) {
      console.error(`Error reading ${collectionName}:`, e instanceof Error ? e.message : e);
    }
  }
}

migrate().then(() => {
  console.log('Migration finished.');
  process.exit(0);
}).catch((e) => {
  console.error(e);
  process.exit(1);
});
