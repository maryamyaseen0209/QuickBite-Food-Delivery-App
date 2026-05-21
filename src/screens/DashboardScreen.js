import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Alert, SafeAreaView, TouchableOpacity, RefreshControl } from 'react-native';
import FoodCard from '../components/FoodCard';
import SearchBar from '../components/SearchBar';
import { auth } from '../../firebaseConfig';
import { signOut } from 'firebase/auth';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

const DashboardScreen = ({ navigation }) => {
  const [foods, setFoods] = useState([]);
  const [filteredFoods, setFilteredFoods] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const { cartCount } = useCart();
  const { colors, isDarkMode, toggleTheme } = useTheme();

  useEffect(() => {
    fetchFoods();
    loadFavorites();
  }, []);

  // Listen for focus to reload favorites in case they changed in another tab
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadFavorites();
    });
    return unsubscribe;
  }, [navigation]);

  const loadFavorites = async () => {
    try {
      const storedFavs = await AsyncStorage.getItem('quickbite_favorites');
      if (storedFavs) {
        setFavorites(JSON.parse(storedFavs));
      } else {
        setFavorites([]);
      }
    } catch (error) {
      console.log('Error loading favorites:', error);
    }
  };

  const fetchFoods = async () => {
    setLoading(true);
    try {
      // Using TheMealDB API
      const response = await fetch('https://www.themealdb.com/api/json/v1/1/search.php?s=');
      const data = await response.json();
      
      if (data.meals) {
        // Add random price to meals for display
        const mealsWithPrice = data.meals.map(meal => ({
          ...meal,
          price: ((parseInt(meal.idMeal) % 15) + 5.99).toFixed(2)
        }));
        setFoods(mealsWithPrice);
        setFilteredFoods(mealsWithPrice);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch food items. Please check your internet connection.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchFoods();
    loadFavorites();
  };

  const handleSearch = (text) => {
    setSearchQuery(text);
    if (text) {
      const filtered = foods.filter(item => 
        (item.strMeal || '').toLowerCase().includes(text.toLowerCase()) || 
        (item.strCategory || '').toLowerCase().includes(text.toLowerCase())
      );
      setFilteredFoods(filtered);
    } else {
      setFilteredFoods(foods);
    }
  };

  const toggleFavorite = async (item) => {
    try {
      const isFav = favorites.some(fav => fav.idMeal === item.idMeal);
      let newFavorites = [];
      
      if (isFav) {
        newFavorites = favorites.filter(fav => fav.idMeal !== item.idMeal);
      } else {
        newFavorites = [...favorites, item];
      }
      
      setFavorites(newFavorites);
      await AsyncStorage.setItem('quickbite_favorites', JSON.stringify(newFavorites));
    } catch (error) {
      Alert.alert('Error', 'Failed to update favorites.');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      Alert.alert('Error', 'Failed to log out.');
    }
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <View>
        <Text style={[styles.greeting, { color: colors.text }]}>Hello, {auth.currentUser?.displayName || auth.currentUser?.email?.split('@')[0] || 'User'}! 👋</Text>
        <Text style={[styles.subGreeting, { color: colors.subtext }]}>What would you like to eat today?</Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <TouchableOpacity onPress={toggleTheme} style={styles.iconButton}>
          <Ionicons name={isDarkMode ? "sunny" : "moon"} size={24} color={colors.text} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('Cart')} style={styles.iconButton}>
          <Ionicons name="cart-outline" size={26} color={colors.text} />
          {cartCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{cartCount}</Text>
            </View>
          )}
        </TouchableOpacity>
        <TouchableOpacity onPress={handleLogout} style={styles.iconButton}>
          <Ionicons name="log-out-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {renderHeader()}
      
      <View style={styles.searchContainer}>
        <SearchBar 
          value={searchQuery}
          onChangeText={handleSearch}
          onClear={() => handleSearch('')}
        />
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#FF6B6B" />
        </View>
      ) : (
        <FlatList
          data={filteredFoods}
          keyExtractor={(item) => item.idMeal}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF6B6B']} />}
          renderItem={({ item }) => (
            <FoodCard 
              item={item} 
              onPress={(food) => navigation.navigate('FoodDetails', { food })}
              isFavorite={favorites.some(fav => fav.idMeal === item.idMeal)}
              onFavoriteToggle={toggleFavorite}
            />
          )}
          ListEmptyComponent={() => (
            <View style={styles.centerContainer}>
              <Text style={styles.emptyText}>No food items found.</Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  greeting: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
  },
  subGreeting: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
  iconButton: {
    marginLeft: 15,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -5,
    right: -8,
    backgroundColor: '#FF6B6B',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  searchContainer: {
    paddingHorizontal: 20,
  },
  listContainer: {
    padding: 20,
    paddingBottom: 80,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#888',
  }
});

export default DashboardScreen;
