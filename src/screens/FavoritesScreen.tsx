import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { ArrowLeft, Filter, Heart } from 'lucide-react-native';
import { useAppStore } from '../store/useStore';
import { tourService } from '../services/tourService';
import { TouristLocation } from '../types';

export function FavoritesScreen({ navigation }: any) {
  const { favorites, toggleFavorite } = useAppStore();
  const [locations, setLocations] = useState<TouristLocation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    tourService.getPopularLocations()
      .then(data => {
        const favoriteLocations = data.filter(loc => favorites.includes(loc.id));
        setLocations(favoriteLocations);
      })
      .finally(() => setLoading(false));
  }, [favorites]);

  const pluralize = (n: number, singular: string, few: string, many: string) => {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return `${n} ${singular}`;
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${n} ${few}`;
    return `${n} ${many}`;
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconButton}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Избранное</Text>
        <TouchableOpacity style={[styles.iconButton, { backgroundColor: '#f3f4f6' }]}>
          <Filter size={20} color="#2563eb" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        {/* Subheader */}
        <View style={styles.subheader}>
          <Text style={styles.mainTitle}>Сохраненные места</Text>
          <Text style={styles.subtitle}>{pluralize(locations.length, 'место', 'места', 'мест')} в избранном</Text>
        </View>

        {loading ? (
          <ActivityIndicator color="#2563eb" size="large" style={{ marginTop: 40 }} />
        ) : locations.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>У вас пока нет избранных мест.</Text>
          </View>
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
                    size={16} 
                    color="#ef4444" 
                    fill="#ef4444" 
                  />
                </TouchableOpacity>

                <View style={styles.cardOverlay}>
                  <Text style={styles.cardTitle} numberOfLines={2}>{loc.name}</Text>
                  <Text style={styles.cardDuration}>{loc.avg_visit_time_hours || 2}ч посещение</Text>
                  <Text style={styles.cardPrice}>от {loc.avg_price || 0} BYN</Text>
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
  container: { flex: 1, backgroundColor: '#fff' },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
    paddingHorizontal: 20, 
    paddingTop: 24, 
    paddingBottom: 16,
    backgroundColor: '#fff',
  },
  iconButton: { 
    width: 40, 
    height: 40, 
    borderRadius: 20, 
    alignItems: 'center', 
    justifyContent: 'center',
    backgroundColor: '#fff'
  },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  content: { padding: 20, paddingTop: 0, paddingBottom: 100 },
  subheader: {
    marginBottom: 24,
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13,
    color: '#6b7280',
  },
  emptyState: { alignItems: 'center', marginTop: 40, padding: 24 },
  emptyText: { fontSize: 16, color: '#6b7280', textAlign: 'center', marginTop: 16 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: { 
    width: '48%', 
    height: 240, 
    borderRadius: 20, 
    marginBottom: 16, 
    overflow: 'hidden',
    backgroundColor: '#eee',
  },
  image: { width: '100%', height: '100%' },
  favoriteBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: '#fff',
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
    zIndex: 10,
  },
  cardOverlay: {
    position: 'absolute',
    bottom: 0, left: 0, right: 0,
    top: 0, // Fill entire card to add gradient at bottom
    justifyContent: 'flex-end',
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.3)', // Simple linear overlay replacing gradient for now
  },
  cardTitle: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
    marginBottom: 4,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  cardDuration: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 11,
    marginBottom: 6,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  cardPrice: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 13,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});
