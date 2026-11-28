import React from 'react';
import { PlacePhoto } from '../components/PlacePhoto';
import { View, Text, StyleSheet, ScrollView, Linking, TouchableOpacity } from 'react-native';
import { ArrowLeft, Star, Heart, MapPin, Clock, Banknote, ShoppingCart } from 'lucide-react-native';
import { useAppStore } from '../store/useStore';

export function LocationDetailScreen({ route, navigation }: any) {
  const { location } = route.params;
  const { favorites, toggleFavorite } = useAppStore();
  const isFav = favorites.includes(location.id);

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
      {/* Header Image & Back Button */}
      <View style={styles.imageContainer}>
        <PlacePhoto uri={location.imageUrl} style={styles.image} name={location.name} />
        <View style={styles.topActions}>
          <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.goBack()}>
            <ArrowLeft size={24} color="#111827" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconBtn} onPress={() => toggleFavorite(location.id)}>
            <Heart size={20} color={isFav ? "#ef4444" : "#111827"} fill={isFav ? "#ef4444" : "transparent"} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{location.name}</Text>
          {typeof location.rating === 'number' && <View style={styles.ratingBadge}>
            <Star size={14} color="#eab308" fill="#eab308" />
            <Text style={styles.ratingText}>{location.rating}</Text>
          </View>}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 24, paddingRight: 20 }}>
          <MapPin size={16} color="#6b7280" /> 
          <Text style={{ fontSize: 16, color: '#6b7280', marginLeft: 4 }}>
            {location.city || 'Беларусь'}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <Clock size={20} color="#2563eb" />
            <View>
              <Text style={styles.metaLabel}>Продолжительность</Text>
              <Text style={styles.metaValue}>{location.avg_visit_time_hours ? `~${location.avg_visit_time_hours} ч.` : 'Уточняется'}</Text>
            </View>
          </View>
          <View style={styles.metaItem}>
            <Banknote size={20} color="#2563eb" />
            <View>
              <Text style={styles.metaLabel}>Стоимость</Text>
              <Text style={styles.metaValue}>{typeof location.avg_price === 'number' ? `${location.avg_price} BYN` : 'Уточняется'}</Text>
            </View>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Описание</Text>
        <Text style={styles.description}>{location.description || 'Описание пока отсутствует.'}</Text>
        {location.sourceUpdated ? <Text style={styles.description}>Обновлено в путеводителе · {location.sourceUpdated}</Text> : null}
        {location.website ? <Text accessibilityRole="link" style={styles.source} onPress={() => Linking.openURL(location.website)}>Сайт заведения</Text> : null}
        {location.openingHours ? <Text style={styles.description}>Часы работы · {location.openingHours}</Text> : null}
        {location.sourceUrl ? <Text style={styles.source} accessibilityRole="link" onPress={() => Linking.openURL(location.sourceUrl)}>{location.sourceName} · открыть источник</Text> : null}
        {location.imageCreditUrl ? <Text style={styles.source} accessibilityRole="link" onPress={() => Linking.openURL(location.imageCreditUrl)}>{location.imageCredit ? 'Фото · ' + location.imageCredit : 'Фотография · автор и лицензия'}</Text> : null}
        {Number.isFinite(location.latitude) && Number.isFinite(location.longitude) ? <TouchableOpacity
          onPress={() => navigation.navigate('Map', { location })}><Text style={styles.source}>Открыть в Google Картах</Text></TouchableOpacity> : null}
      </View>

      {/* Footer Booking Button */}
      <View style={styles.footer}>
        <View style={styles.footerPriceInfo}>
          <Text style={styles.footerPriceLabel}>Цена</Text>
          <Text style={styles.footerPrice}>{typeof location.avg_price === 'number' ? `${location.avg_price} BYN` : 'Уточняется'}</Text>
        </View>
        <TouchableOpacity 
          style={styles.bookBtn}
          onPress={() => navigation.navigate('Booking', { item: location, type: 'location' })}
        >
          <ShoppingCart size={18} color="#fff" />
          <Text style={styles.bookBtnText}>Забронировать</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  source: { color: '#2563eb', marginVertical: 8, fontWeight: '600' },
  container: { flex: 1, backgroundColor: '#fff' },
  imageContainer: {
    height: 300,
    width: '100%',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  topActions: {
    position: 'absolute',
    top: 40,
    left: 20,
    right: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  content: {
    padding: 24,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -30,
    backgroundColor: '#fff',
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  title: {
    flex: 1,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginRight: 16,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fef3c7',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 4,
  },
  ratingText: {
    fontWeight: 'bold',
    color: '#b45309',
    fontSize: 14,
  },
  locationCity: {
    fontSize: 16,
    color: '#6b7280',
    marginBottom: 24,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 32,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  metaLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  metaValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#111827',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    lineHeight: 24,
    color: '#4b5563',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    flexDirection: 'row',
    padding: 24,
    borderTopWidth: 1,
    borderColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footerPriceInfo: {
    flex: 1,
  },
  footerPriceLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  footerPrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  bookBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2563eb',
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
  },
  bookBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
