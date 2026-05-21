import React, { useRef } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Animated, Pressable } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const FoodCard = ({ item, onPress, onFavoriteToggle, isFavorite }) => {
  const { colors } = useTheme();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const name = item.strMeal || item.name || 'Delicious Meal';
  const category = item.strCategory || item.category || 'Food';
  const imageUrl = item.strMealThumb || item.image || 'https://via.placeholder.com/150';
  const price = item.price ? `$${item.price}` : '$12.99';

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.97,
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
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable 
        style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.cardShadow }]} 
        onPress={() => onPress(item)}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Image source={{ uri: imageUrl }} style={styles.image} />
        
        <View style={styles.infoContainer}>
          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>{name}</Text>
            <TouchableOpacity onPress={() => onFavoriteToggle(item)} style={styles.favoriteBtn}>
              <Ionicons 
                name={isFavorite ? "heart" : "heart-outline"} 
                size={24} 
                color={isFavorite ? colors.primary : colors.subtext} 
              />
            </TouchableOpacity>
          </View>
          
          <Text style={[styles.category, { color: colors.subtext }]}>{category}</Text>
          
          <View style={styles.bottomRow}>
            <Text style={[styles.price, { color: colors.primary }]}>{price}</Text>
            <View style={[styles.addButton, { backgroundColor: colors.text }]}>
              <Ionicons name="add" size={18} color={colors.background} />
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    marginBottom: 20,
    elevation: 4,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 180,
    backgroundColor: '#F0F0F0',
  },
  infoContainer: {
    padding: 15,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    flex: 1,
    marginRight: 10,
  },
  favoriteBtn: {
    padding: 2,
  },
  category: {
    fontSize: 14,
    marginTop: 4,
    marginBottom: 12,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  addButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
  }
});

export default FoodCard;
