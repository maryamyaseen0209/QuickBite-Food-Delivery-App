import React, { useRef } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, Animated, Pressable } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const CustomButton = ({ 
  title, 
  onPress, 
  type = 'primary', 
  loading = false, 
  disabled = false,
  style 
}) => {
  const { colors } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.95,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      tension: 40,
      useNativeDriver: true,
    }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }], width: '100%' }}>
      <Pressable 
        style={[
          styles.container, 
          type === 'primary' 
            ? { backgroundColor: colors.primary, shadowColor: colors.primary } 
            : { backgroundColor: colors.card, borderColor: colors.primary, borderWidth: 1.5, elevation: 0 },
          (disabled || loading) && styles.disabled,
          style
        ]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
      >
        {loading ? (
          <ActivityIndicator color={type === 'primary' ? '#fff' : colors.primary} />
        ) : (
          <Text style={[
            styles.text, 
            type === 'primary' ? styles.textPrimary : { color: colors.primary }
          ]}>
            {title}
          </Text>
        )}
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 55,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 10,
    flexDirection: 'row',
    elevation: 3,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  disabled: {
    opacity: 0.6,
  },
  text: {
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  textPrimary: {
    color: '#FFF',
  }
});

export default CustomButton;
