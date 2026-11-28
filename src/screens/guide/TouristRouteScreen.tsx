import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';
import { ArrowLeft, Clock, MapPin } from 'lucide-react-native';


export const TouristRouteScreen = ({ route, navigation }: any) => {
  const { booking } = route.params;
  const days = booking.type === 'tour' ? booking.item.days : [{ day: 1, locations: [booking.item] }];
  const stops = days.flatMap((day: any) => day.locations.map((loc: any) => ({ ...loc, day: day.day })));

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Маршрут туриста</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.tourName}>{booking.title}</Text>
        <Text style={styles.dates}>{booking.visitDate}</Text>

        <View style={styles.timeline}>
          {stops?.map((loc: any, idx: number) => (
            <View key={idx} style={styles.timelineItem}>
              <View style={styles.timelinePoint}>
                <View style={styles.dot} />
                {idx < stops.length - 1 && <View style={styles.line} />}
              </View>
              <View style={styles.timelineContent}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                  <Clock size={14} color="#2563eb" />
                  <Text style={styles.timeText}>День {loc.day}</Text>
                </View>
                <Text style={styles.locName}>{loc.name}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Instead of duplicating the entire Map component here, we can show a summary map using the generic MapScreen by passing points */}
        <TouchableOpacity 
          style={styles.mapBtn}
          onPress={() => navigation.navigate('Map', { points: stops, title: 'Маршрут туриста' })}
        >
          <MapPin size={24} color="#fff" />
          <Text style={styles.mapBtnText}>Открыть на карте</Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingTop: Platform.OS === 'ios' ? 50 : 20, borderBottomWidth: 1, borderBottomColor: '#f3f4f6' },
  backBtn: { padding: 8, marginLeft: -8 },
  headerTitle: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  content: { padding: 20 },
  tourName: { fontSize: 22, fontWeight: 'bold', color: '#111827' },
  dates: { fontSize: 16, color: '#6b7280', marginTop: 8, marginBottom: 24 },
  timeline: { marginBottom: 32 },
  timelineItem: { flexDirection: 'row', marginBottom: 20 },
  timelinePoint: { width: 30, alignItems: 'center' },
  dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#d1d5db', zIndex: 1 },
  myExcursionDot: { backgroundColor: '#2563eb', width: 16, height: 16, borderRadius: 8 },
  line: { width: 2, flex: 1, backgroundColor: '#e5e7eb', marginTop: 4, marginBottom: -20 },
  timelineContent: { flex: 1, paddingLeft: 12, paddingBottom: 10 },
  myExcursionContent: { backgroundColor: '#eff6ff', padding: 12, borderRadius: 12, paddingLeft: 12, borderWidth: 1, borderColor: '#bfdbfe' },
  timeText: { fontSize: 13, color: '#6b7280', fontWeight: '500' },
  locName: { fontSize: 16, fontWeight: 'bold', color: '#111827' },
  highlightBadge: { backgroundColor: '#2563eb', alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginTop: 8 },
  highlightText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  mapBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: '#111827', padding: 16, borderRadius: 16, gap: 10 },
  mapBtnText: { color: '#fff', fontSize: 16, fontWeight: 'bold' }
});
