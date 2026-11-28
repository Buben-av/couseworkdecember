import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { ArrowLeft, Sparkles, Heart } from 'lucide-react-native';
import { TouristLocation } from '../types';
import { tourService } from '../services/tourService';
import { useAppStore } from '../store/useStore';

export function PopularLocationsScreen({ navigation }: any) {
  const [locations, setLocations] = useState<TouristLocation[]>([]);
  const [loading, setLoading] = useState(true);
  const { favorites, toggleFavorite } = useAppStore();

  useEffect(() => {
    tourService.getPopularLocations()
      .then(data => {
        setLocations(data);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Популярные места</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {loading ? (
          <ActivityIndicator color="#2563eb" size="large" style={{ marginTop: 40 }} />
        ) : (
          <View style={styles.grid}>
            {locations.map((loc) => (
              <TouchableOpacity 
                key={loc.id} 
                style={styles.card}
                onPress={() => navigation.navigate('LocationDetail', { location: loc })}
              >
                <Image 
                  source={{ uri: loc.imageUrl }} 
                  style={styles.image}
                  resizeMode="cover"
                />
                <TouchableOpacity 
                  style={styles.favoriteBtn}
                  onPress={() => toggleFavorite(loc.id)}
                >
                  <Heart 
                    size={20} 
                    color={favorites.includes(loc.id) ? '#ef4444' : '#fff'} 
                    fill={favorites.includes(loc.id) ? '#ef4444' : 'transparent'} 
                  />
                </TouchableOpacity>
                <View style={styles.cardOverlay}>
                  <Text style={styles.cardTitle} numberOfLines={2}>{loc.name}</Text>
                  <View style={styles.cardFooter}>
                    <Text style={styles.cardPrice}>от {loc.avg_price} BYN</Text>
                    <View style={styles.ratingBox}>
                      <Sparkles size={12} color="#eab308" fill="#eab308" />
                      <Text style={styles.ratingText}>{loc.rating || '4.5'}</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f9fafb' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    paddingHorizontal: 24, 
    paddingTop: 24, 
    paddingBottom: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6'
  },
  backButton: { padding: 8, borderRadius: 20, backgroundColor: '#f9fafb' },
  headerTitle: { flex: 1, fontSize: 20, fontWeight: 'bold', color: '#111827', marginLeft: 16 },
  content: { padding: 16, paddingBottom: 100 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: { 
    width: '48%', 
    height: 220, 
    borderRadius: 24, 
    marginBottom: 16, 
    overflow: 'hidden',
    backgroundColor: '#eee'
  },
  image: { width: '100%', height: '100%' },
  favoriteBtn: { 
    position: 'absolute', 
    top: 12, 
    right: 12, 
    backgroundColor: 'rgba(0,0,0,0.3)', 
    padding: 8, 
    borderRadius: 16,
    zIndex: 10
  },
  cardOverlay: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    padding: 16,
    paddingTop: 40,
    backgroundColor: 'rgba(0,0,0,0.4)' // Fallback pseudo-gradient
  },
  cardTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 8,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardPrice: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  ratingText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  }
});
