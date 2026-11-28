import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, deleteDoc } from 'firebase/firestore';
import firebaseConfig from './firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const locations = [
  { name: "Mir Castle", city: "Mir", category: "history", latitude: 53.4514, longitude: 26.4728, avg_price: 15, avg_visit_time_hours: 3, rating: 4.9, description: "A UNESCO World Heritage site, one of the most beautiful castles in Europe." },
  { name: "Nesvizh Palace", city: "Nesvizh", category: "history", latitude: 53.2228, longitude: 26.6917, avg_price: 16, avg_visit_time_hours: 4, rating: 4.8, description: "Residential Castle of the Radziwiłł Family." },
  { name: "Brest Fortress", city: "Brest", category: "history", latitude: 52.0825, longitude: 23.6558, avg_price: 0, avg_visit_time_hours: 5, rating: 4.9, description: "A complex of fortifications and monuments dedicated to World War II." },
  { name: "Belovezhskaya Pushcha", city: "Kamenyuki", category: "nature", latitude: 52.5714, longitude: 23.8014, avg_price: 20, avg_visit_time_hours: 8, rating: 4.7, description: "Ancient forest home to the European bison." },
  { name: "Old Castle Grodno", city: "Grodno", category: "history", latitude: 53.6761, longitude: 23.8219, avg_price: 10, avg_visit_time_hours: 2, rating: 4.6, description: "A historic castle complex overlooking the Neman River." },
  { name: "Saint Sophia Cathedral", city: "Polotsk", category: "architecture", latitude: 55.4858, longitude: 28.7589, avg_price: 8, avg_visit_time_hours: 1.5, rating: 4.8, description: "One of the oldest churches in Belarus." },
  { name: "Upper Town Minsk", city: "Minsk", category: "history", latitude: 53.9039, longitude: 27.5556, avg_price: 0, avg_visit_time_hours: 3, rating: 4.7, description: "The historic heart of the capital with many cafes and churches." },
  { name: "National Library of Belarus", city: "Minsk", category: "architecture", latitude: 53.9314, longitude: 27.6464, avg_price: 5, avg_visit_time_hours: 1, rating: 4.5, description: "A unique diamond-shaped building with an observation deck." },
  { name: "Braslav Lakes", city: "Braslav", category: "nature", latitude: 55.6333, longitude: 27.0333, avg_price: 0, avg_visit_time_hours: 24, rating: 4.9, description: "National park with hundreds of pristine lakes." },
  { name: "Dudutki", city: "Ptich", category: "gastro", latitude: 53.5964, longitude: 27.6833, avg_price: 30, avg_visit_time_hours: 5, rating: 4.6, description: "Museum of ancient folk crafts and technologies." },
  { name: "Vyaliki Gostinets", city: "Maladzyechna", category: "active", latitude: 54.3121, longitude: 26.8576, avg_price: 10, avg_visit_time_hours: 2, rating: 4.4, description: "Parks and recreational areas in the outskirts." },
  { name: "Lida Castle", city: "Lida", category: "history", latitude: 53.8872, longitude: 25.3028, avg_price: 12, avg_visit_time_hours: 2, rating: 4.5, description: "Gothic style castle built by Grand Duke Gediminas." },
  { name: "Berezinsky Biosphere Reserve", city: "Domzheritsy", category: "nature", latitude: 54.7333, longitude: 28.3, avg_price: 15, avg_visit_time_hours: 6, rating: 4.8, description: "Pristine nature reserve with bear watching." },
  { name: "Marc Chagall Museum", city: "Vitebsk", category: "museum", latitude: 55.1914, longitude: 30.2017, avg_price: 10, avg_visit_time_hours: 2, rating: 4.7, description: "The childhood home of the famous artist." },
  { name: "Kolozha Church", city: "Grodno", category: "architecture", latitude: 53.6783, longitude: 23.8186, avg_price: 0, avg_visit_time_hours: 1, rating: 4.9, description: "12th-century church with unique brick patterns." },
  { name: "Victory Square", city: "Minsk", category: "history", latitude: 53.9083, longitude: 27.575, avg_price: 0, avg_visit_time_hours: 0.5, rating: 4.6, description: "Monumental square dedicated to WWII victory." },
  { name: "Trinity Suburb", city: "Minsk", category: "history", latitude: 53.9078, longitude: 27.5564, avg_price: 0, avg_visit_time_hours: 2, rating: 4.7, description: "Picturesque old quarter on the bank of the Svislach River." },
  { name: "Khatyn Memorial", city: "Logoysk", category: "history", latitude: 54.3333, longitude: 27.9419, avg_price: 5, avg_visit_time_hours: 2, rating: 4.9, description: "Poignant monument to the villages destroyed in WWII." },
  { name: "Stalin Line", city: "Loshan", category: "active", latitude: 54.0583, longitude: 27.2917, avg_price: 25, avg_visit_time_hours: 4, rating: 4.5, description: "Historical complex featuring WWII bunkers and tanks." },
  { name: "Museum of the Great Patriotic War", city: "Minsk", category: "museum", latitude: 53.9167, longitude: 27.5375, avg_price: 12, avg_visit_time_hours: 4, rating: 4.9, description: "Modern museum with extensive WWII exhibits." },
  { name: "Ozernaya Street", city: "Naroč", category: "nature", latitude: 54.91, longitude: 26.71, avg_price: 0, avg_visit_time_hours: 12, rating: 4.7, description: "The largest lake in Belarus, resort area." },
  { name: "Mogilev Town Hall", city: "Mogilev", category: "architecture", latitude: 53.8944, longitude: 30.3314, avg_price: 5, avg_visit_time_hours: 1.5, rating: 4.6, description: "Reconstructed symbol of the city with a museum." },
  { name: "Gomel Palace and Park Ensemble", city: "Gomel", category: "history", latitude: 52.4222, longitude: 31.0167, avg_price: 12, avg_visit_time_hours: 5, rating: 4.8, description: "Elegant palace of Rumyantsev-Paskevich." },
  { name: "St. Nicholas Monastery", city: "Mogilev", category: "architecture", latitude: 53.8883, longitude: 30.3467, avg_price: 0, avg_visit_time_hours: 1, rating: 4.7, description: "UNESCO-listed site with unique wooden carvings." },
  { name: "Pripyatsky National Park", city: "Lyaskavichy", category: "nature", latitude: 52.1167, longitude: 28.15, avg_price: 10, avg_visit_time_hours: 8, rating: 4.8, description: "Flooded forests of the Pripyat River." },
  { name: "Kossovo Castle", city: "Kossovo", category: "architecture", latitude: 52.7664, longitude: 25.1219, avg_price: 10, avg_visit_time_hours: 2, rating: 4.6, description: "The 'fairytale' castle of Puslovskys." },
  { name: "Ruzhany Palace", city: "Ruzhany", category: "history", latitude: 52.8603, longitude: 24.8958, avg_price: 5, avg_visit_time_hours: 2, rating: 4.5, description: "Ruins of the grand Sapieha palace." },
  { name: "Vitebsk Amphitheatre", city: "Vitebsk", category: "active", latitude: 55.1917, longitude: 30.2, avg_price: 0, avg_visit_time_hours: 1, rating: 4.6, description: "Main stage for the Slavianski Bazaar festival." },
  { name: "Polotsk Red Bridge", city: "Polotsk", category: "history", latitude: 55.485, longitude: 28.761, avg_price: 0, avg_visit_time_hours: 0.5, rating: 4.4, description: "Site of a fierce battle during the 1812 war." },
  { name: "Minsk Sea", city: "Zaslawye", category: "nature", latitude: 53.97, longitude: 27.38, avg_price: 0, avg_visit_time_hours: 6, rating: 4.5, description: "Large reservoir near Minsk for water activities." }
];

async function seed() {
  console.log('Seeding locations...');
  const colRef = collection(db, 'locations');
  
  // Clear existing (optional, but good for idempotent seed)
  const existing = await getDocs(colRef);
  for (const d of existing.docs) {
    await deleteDoc(d.ref);
  }

  for (const loc of locations) {
    await addDoc(colRef, loc);
    console.log(`Added ${loc.name}`);
  }
  console.log('Seed complete!');
}

seed().catch(console.error);
