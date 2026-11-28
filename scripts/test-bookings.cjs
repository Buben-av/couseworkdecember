// Run via firebase emulators:exec --only firestore --project demo-travelby "node scripts/test-bookings.cjs".
const assert = require('node:assert/strict');
const { initializeApp, deleteApp } = require('firebase/app');
const { getFirestore, connectFirestoreEmulator, collection, query, where, getDocsFromServer, doc, getDocFromServer,
  setDoc, runTransaction, serverTimestamp, onSnapshot } = require('firebase/firestore');

async function main() {
  const host = process.env.FIRESTORE_EMULATOR_HOST;
  assert.ok(host && /^(localhost|127\.0\.0\.1):\d+$/.test(host), 'Requires a local Firestore emulator');
  const projectId = 'demo-travelby';
  const apps = [];
  const suffix = Date.now().toString();
  const touristId = 'tourist-' + suffix, guideId = 'guide-' + suffix, otherId = 'other-' + suffix;
  function client(uid) {
    const app = initializeApp({ projectId, apiKey: 'demo', appId: 'demo' }, uid);
    apps.push(app);
    const db = getFirestore(app);
    const [ip, port] = host.split(':');
    connectFirestoreEmulator(db, ip, Number(port), { mockUserToken: { sub: uid } });
    return db;
  }
  const tourist = client(touristId), guide = client(guideId), other = client(otherId);
  try {
    for (const [uid, role] of [[guideId, 'guide'], [otherId, 'guide']]) {
      const seeded = await fetch(`http://${host}/v1/projects/${projectId}/databases/(default)/documents/users/${uid}`, {
        method: 'PATCH', headers: { Authorization: 'Bearer owner', 'Content-Type': 'application/json' },
        body: JSON.stringify({ fields: { role: { stringValue: role } } }),
      });
      assert.equal(seeded.status, 200);
    }
    await setDoc(doc(tourist, 'users', touristId), { role: 'tourist', name: 'Турист' });
    await setDoc(doc(guide, 'guideDirectory', guideId), { name: 'Гид' });
    assert.ok((await getDocsFromServer(collection(tourist, 'guideDirectory'))).docs.some(d => d.id === guideId));
    const requests = collection(tourist, 'bookingRequests');
    for (const decision of ['confirmed', 'cancelled']) {
      const ref = doc(requests);
      await setDoc(ref, { type: 'location', title: 'Мирский замок', item: { name: 'Мирский замок' },
        touristId, touristName: 'Турист', guideId, guideName: 'Гид', persons: 2, visitDate: '2027-05-11',
        price: 40, status: 'pending', createdAt: serverTimestamp() });
      const inbox = await getDocsFromServer(query(collection(guide, 'bookingRequests'), where('guideId', '==', guideId)));
      assert.equal(inbox.docs.find(d => d.id === ref.id).data().status, 'pending');
      const otherInbox = await getDocsFromServer(query(collection(other, 'bookingRequests'), where('guideId', '==', otherId)));
      assert.equal(otherInbox.size, 0);
      let unsubscribe;
      let timeout;
      const observed = new Promise((resolve, reject) => {
        timeout = setTimeout(() => reject(new Error('No live status update')), 6000);
        unsubscribe = onSnapshot(ref, snap => { if (snap.data()?.status === decision) resolve(); }, reject);
      });
      try {
        const incoming = doc(guide, 'bookingRequests', ref.id);
        await runTransaction(guide, async tx => {
          assert.equal((await tx.get(incoming)).data().status, 'pending');
          tx.update(incoming, { status: decision });
        });
        await observed;
        assert.equal((await getDocFromServer(ref)).data().status, decision);
      } finally { clearTimeout(timeout); unsubscribe(); }
    }
    console.log('PASS: booking, guide inbox isolation, confirmation, rejection and live tourist updates');
  } finally { await Promise.all(apps.map(deleteApp)); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
