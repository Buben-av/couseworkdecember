import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Mic } from 'lucide-react-native';

interface MicButtonProps {
  onPressIn:    () => void;
  onPressOut:   () => void;
  isListening:  boolean;
  isProcessing: boolean;
  size?:        number;
}

export function MicButton({
  onPressIn,
  onPressOut,
  isListening,
  isProcessing,
  size = 42,
}: MicButtonProps) {
  const bgAnim   = useRef(new Animated.Value(0)).current;
  const loopRef  = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (isListening) {
      loopRef.current = Animated.loop(
        Animated.sequence([
          Animated.timing(bgAnim, { toValue: 1, duration: 600, useNativeDriver: false }),
          Animated.timing(bgAnim, { toValue: 0.6, duration: 600, useNativeDriver: false }),
        ])
      );
      loopRef.current.start();
    } else {
      loopRef.current?.stop();
      loopRef.current = null;
      Animated.timing(bgAnim, { toValue: 0, duration: 150, useNativeDriver: false }).start();
    }
  }, [isListening]);

  const backgroundColor = bgAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: ['#f3f4f6', '#fee2e2'],
  });

  const iconColor = isListening ? '#ef4444' : '#6b7280';

  return (
    <Pressable
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      disabled={isProcessing}
    >
      <Animated.View
        style={[
          styles.btn,
          {
            width:           size,
            height:          size,
            borderRadius:    size / 2,
            backgroundColor,
          },
        ]}
      >
        {isProcessing ? (
          <ActivityIndicator color="#6b7280" size={Math.round(size * 0.42)} />
        ) : (
          <Mic size={Math.round(size * 0.42)} color={iconColor} />
        )}
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: {
    alignItems:     'center',
    justifyContent: 'center',
  },
});
