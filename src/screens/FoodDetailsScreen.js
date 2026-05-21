import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity, Alert, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import CustomButton from '../components/CustomButton';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

const FoodDetailsScreen = ({ route, navigation }) => {
  const { food } = route.params;
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const { addToCart } = useCart();
  const { colors } = useTheme();

  const priceNum = parseFloat(food.price || 12.99);
  const totalPrice = (priceNum * quantity).toFixed(2);

  useEffect(() => {
    checkFavoriteStatus();
  }, []);

  const checkFavoriteStatus = async () => {
    try {
      const storedFavs = await AsyncStorage.getItem('quickbite_favorites');
      if (storedFavs) {
        const favs = JSON.parse(storedFavs);
        setIsFavorite(favs.some(fav => fav.idMeal === food.idMeal));
      }
    } catch (error) {
      console.log('Error checking favorite:', error);
    }
  };

  const toggleFavorite = async () => {
    try {
      const storedFavs = await AsyncStorage.getItem('quickbite_favorites');
      let favs = storedFavs ? JSON.parse(storedFavs) : [];
      
      if (isFavorite) {
        favs = favs.filter(fav => fav.idMeal !== food.idMeal);
      } else {
        favs.push(food);
      }
      
      await AsyncStorage.setItem('quickbite_favorites', JSON.stringify(favs));
      setIsFavorite(!isFavorite);
    } catch (error) {
      Alert.alert('Error', 'Failed to update favorites.');
    }
  };

  const handleAddToCart = () => {
    addToCart(food, quantity, priceNum);
    
    if (Platform.OS === 'web') {
      window.alert(`${quantity}x ${food.strMeal} added to cart successfully!`);
      navigation.goBack();
    } else {
      Alert.alert('Added to Cart', `${quantity}x ${food.strMeal} added successfully!`, [
        { text: 'Keep Shopping', onPress: () => navigation.goBack() },
        { text: 'View Cart', onPress: () => navigation.navigate('Cart') }
      ]);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        <Image source={{ uri: food.strMealThumb }} style={styles.image} />
        
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#FFF" />
        </TouchableOpacity>

        <TouchableOpacity style={[styles.favoriteButton, { backgroundColor: colors.card }]} onPress={toggleFavorite}>
          <Ionicons name={isFavorite ? "heart" : "heart-outline"} size={24} color={isFavorite ? "#FF6B6B" : colors.text} />
        </TouchableOpacity>

        <View style={styles.detailsContainer}>
          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: colors.text }]}>{food.strMeal}</Text>
            <Text style={[styles.price, { color: colors.primary }]}>${priceNum.toFixed(2)}</Text>
          </View>
          
          <Text style={[styles.category, { color: colors.subtext }]}>{food.strCategory} | {food.strArea}</Text>
          
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Instructions</Text>
          <Text style={[styles.instructions, { color: colors.subtext }]}>{food.strInstructions}</Text>
          
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <View style={[styles.quantityContainer, { backgroundColor: colors.inputBg }]}>
          <TouchableOpacity 
            style={[styles.qtyButton, { backgroundColor: colors.card }]} 
            onPress={() => setQuantity(Math.max(1, quantity - 1))}
          >
            <Ionicons name="remove" size={20} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.qtyText, { color: colors.text }]}>{quantity}</Text>
          <TouchableOpacity 
            style={[styles.qtyButton, { backgroundColor: colors.card }]} 
            onPress={() => setQuantity(quantity + 1)}
          >
            <Ionicons name="add" size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        <View style={styles.orderAction}>
          <CustomButton 
            title={`Add to Cart - $${totalPrice}`}
            onPress={handleAddToCart}
            style={styles.orderButton}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
  },
  image: {
    width: '100%',
    height: 350,
  },
  backButton: {
    position: 'absolute',
    top: 50,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  favoriteButton: {
    position: 'absolute',
    top: 320,
    right: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  detailsContainer: {
    padding: 20,
    paddingTop: 30,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  title: {
    flex: 1,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginRight: 10,
  },
  price: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FF6B6B',
  },
  category: {
    fontSize: 16,
    color: '#888',
    marginTop: 8,
  },
  divider: {
    height: 1,
    backgroundColor: '#EEE',
    marginVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  instructions: {
    fontSize: 15,
    color: '#666',
    lineHeight: 24,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFF',
    flexDirection: 'row',
    padding: 15,
    paddingBottom: 25,
    borderTopWidth: 1,
    borderTopColor: '#EEE',
    alignItems: 'center',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    padding: 5,
    marginRight: 15,
  },
  qtyButton: {
    width: 35,
    height: 35,
    borderRadius: 17.5,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  qtyText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 15,
  },
  orderAction: {
    flex: 1,
  },
  orderButton: {
    marginVertical: 0,
    height: 50,
  }
});

export default FoodDetailsScreen;
