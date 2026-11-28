import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { Sparkles, ArrowLeft, Calendar, Tag, Banknote, Users } from 'lucide-react-native';
import { generateTourWithAI } from '../services/geminiService';
import { tourService } from '../services/tourService';
import { MicButton } from '../components/Button';

interface TourFormScreenProps {
  onBack: () => void;
  onGenerate: (prefs: any) => void;
}

const INTERESTS = [
  { id: 'history', label: 'История и Замки', icon: '🏰' },
  { id: 'nature', label: 'Природа и Заповедники', icon: '🌲' },
  { id: 'gastro', label: 'Гастрономия', icon: '🥘' },
  { id: 'architecture', label: 'Архитектура', icon: '🏛️' },
  { id: 'active', label: 'Активный отдых', icon: '🚵' },
  { id: 'museum', label: 'Музеи', icon: '🖼️' },
];

export function TourFormScreen({ route, navigation }: any) {
  const returnToTour = route?.params?.returnToTour;
  
  const handleBack = () => {
    if (returnToTour) {
      navigation.navigate('TourResult', { tour: returnToTour });
    } else {
      navigation.goBack();
    }
  };

  const [duration, setDuration] = useState(3);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [budget, setBudget] = useState(1000);
  const [format, setFormat] = useState('individual');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (returnToTour && returnToTour.days) {
      setDuration(returnToTour.days.length || 3);
      // Optional: Could parse other params if they were saved in the tour object
      // For now, at least duration matches the generated tour
    }
  }, [returnToTour]);

  const toggleInterest = (id: string) => {
    setSelectedInterests(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      let locations = await tourService.getPopularLocations();
      
      // Fallback if db is empty so that the feature can still be tested
      if (!locations || locations.length === 0) {
        locations = [
          { name: "Мирский замок", description: "Исторический памятник", avg_price: 20 },
          { name: "Несвижский замок", description: "Памятник архитектуры", avg_price: 25 },
          { name: "Беловежская пуща", description: "Национальный парк", avg_price: 40 },
          { name: "Брестская крепость", description: "Мемориальный комплекс", avg_price: 15 },
          { name: "Коложская церковь", description: "Древнейшая церковь", avg_price: 5 },
        ] as any;
      }

      const prefs = {
        duration_days: duration,
        interests: selectedInterests,
        budget,
        travel_format: format
      };

      const tour = await generateTourWithAI(prefs, locations);
      navigation.navigate('TourResult', { tour });
    } catch (err: any) {
      console.error(err);
      alert("Ошибка при генерации: " + (err.message || 'попробуйте позже'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <ArrowLeft size={24} color="#111827" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Параметры тура</Text>
      </View>

      {/* Duration */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Calendar size={20} color="#2563eb" />
          <Text style={styles.sectionLabel}>На сколько дней?</Text>
        </View>
        <View style={styles.durationControl}>
          <TouchableOpacity 
            onPress={() => setDuration(Math.max(1, duration - 1))}
            style={styles.durationBtn}
          >
            <Text style={styles.durationBtnText}>-</Text>
          </TouchableOpacity>
          <Text style={styles.durationValue}>{duration} дней</Text>
          <TouchableOpacity 
            onPress={() => setDuration(Math.min(14, duration + 1))}
            style={[styles.durationBtn, styles.durationBtnActive]}
          >
            <Text style={[styles.durationBtnText, styles.durationBtnTextActive]}>+</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Interests */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Tag size={20} color="#2563eb" />
          <Text style={styles.sectionLabel}>Что вам интересно?</Text>
        </View>
        <View style={styles.interestsGrid}>
          {INTERESTS.map((item) => {
            const isSelected = selectedInterests.includes(item.id);
            return (
              <TouchableOpacity
                key={item.id}
                onPress={() => toggleInterest(item.id)}
                style={[
                  styles.interestItem,
                  isSelected && styles.interestItemSelected
                ]}
              >
                <Text style={styles.interestIcon}>{item.icon}</Text>
                <Text style={[styles.interestLabel, isSelected && styles.interestLabelActive]}>
                  {item.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Budget */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Banknote size={20} color="#2563eb" />
          <Text style={styles.sectionLabel}>Ваш бюджет (BYN)</Text>
        </View>
        <View style={styles.budgetCard}>
          <View style={styles.budgetInfo}>
            <Text style={styles.budgetValue}>{budget} BYN</Text>
            <Text style={styles.budgetMax}>макс 10,000 BYN</Text>
          </View>
          <TextInput
            style={styles.budgetInput}
            keyboardType="numeric"
            value={String(budget)}
            onChangeText={(text) => setBudget(Number(text.replace(/[^0-9]/g, '')))}
          />
          <Text style={styles.inputHint}>Введите примерный бюджет выше</Text>
        </View>
      </View>

      {/* Format */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Users size={20} color="#2563eb" />
          <Text style={styles.sectionLabel}>Формат поездки</Text>
        </View>
        <View style={styles.formatGroup}>
          {[
            { id: 'individual', label: 'Индив.' },
            { id: 'family', label: 'Семья' },
            { id: 'group', label: 'Группа' }
          ].map((f) => {
            const isSelected = format === f.id;
            return (
              <TouchableOpacity
                key={f.id}
                onPress={() => setFormat(f.id)}
                style={[
                  styles.formatBtn,
                  isSelected && styles.formatBtnActive
                ]}
              >
                <Text style={[styles.formatBtnText, isSelected && styles.formatBtnTextActive]}>
                  {f.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <TouchableOpacity 
        onPress={handleSubmit} 
        disabled={selectedInterests.length === 0 || loading}
        style={[styles.generateBtn, (selectedInterests.length === 0 || loading) && styles.generateBtnDisabled]}
      >
        <Text style={styles.generateBtnText}>{loading ? 'Генерация...' : 'Сгенерировать тур'}</Text>
        <Sparkles size={20} color="#fff" style={{ marginLeft: 8 }} />
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  content: {
    padding: 24,
    paddingBottom: 60,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
    gap: 16,
  },
  backButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: '#f9fafb',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  durationControl: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  durationBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#f9fafb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  durationBtnActive: {
    backgroundColor: '#eff6ff',
  },
  durationBtnText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  durationBtnTextActive: {
    color: '#2563eb',
  },
  durationValue: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: 'bold',
    color: '#111827',
  },
  interestsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  interestItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    backgroundColor: '#fff',
  },
  interestItemSelected: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  interestIcon: {
    fontSize: 20,
  },
  interestLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  interestLabelActive: {
    color: '#fff',
  },
  budgetCard: {
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  budgetInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  budgetValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2563eb',
  },
  budgetMax: {
    fontSize: 12,
    color: '#9ca3af',
  },
  budgetInput: {
    borderBottomWidth: 2,
    borderBottomColor: '#eff6ff',
    fontSize: 18,
    paddingVertical: 8,
    color: '#111827',
    fontWeight: 'bold',
  },
  inputHint: {
    fontSize: 10,
    color: '#9ca3af',
    marginTop: 8,
    textAlign: 'center',
  },
  formatGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  formatBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  formatBtnActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  formatBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6b7280',
  },
  formatBtnTextActive: {
    color: '#fff',
  },
  generateBtn: {
    backgroundColor: '#2563eb',
    borderRadius: 24,
    paddingVertical: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
  },
  generateBtnDisabled: {
    backgroundColor: '#9ca3af',
    shadowOpacity: 0,
  },
  generateBtnText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
});
