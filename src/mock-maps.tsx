import React from 'react';
import { View, Text, ViewStyle } from 'react-native';

interface MockMapProps {
  style?: ViewStyle | ViewStyle[];
}

const MockMap: React.FC<MockMapProps> = (props) => (
  <View style={[{ backgroundColor: '#e2e8f0', alignItems: 'center', justifyContent: 'center' }, props.style as ViewStyle]}>
    <Text>Карта (Веб-заглушка)</Text>
  </View>
);

export default MockMap;
export const Marker = () => null;
export const Polyline = () => null;
export const PROVIDER_GOOGLE = 'google';
