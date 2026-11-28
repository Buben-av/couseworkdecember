import React, { useState } from 'react';
import { Image, View, type ImageStyle, type StyleProp, type ViewStyle } from 'react-native';
import { MapPin } from 'lucide-react-native';

export function PlacePhoto({ uri, style, name }: { uri?: string | null; style: StyleProp<ImageStyle>; name: string }) {
  const [failed, setFailed] = useState<string | null>(null);
  return uri && failed !== uri
    ? <Image source={{ uri }} style={style} resizeMode="cover" accessibilityLabel={name} onError={() => setFailed(uri)} />
    : <View style={[style as StyleProp<ViewStyle>, { backgroundColor: '#e7edf1', alignItems: 'center', justifyContent: 'center' }]}
        accessibilityLabel="Фотография отсутствует"><MapPin size={28} color="#64748b" /></View>;
}
