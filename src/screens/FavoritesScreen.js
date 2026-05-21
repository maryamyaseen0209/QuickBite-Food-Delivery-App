import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, SafeAreaView, TouchableOpacity, RefreshControl, Platform } from 'react-native';
import FoodCard from '../components/FoodCard';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';

const FavoritesScreen = ({ navigation }) => {
  const [favorites, setFavorites] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const { colors } = useTheme();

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
    } finally {
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadFavorites();
  };

  const removeFavorite = async (item) => {
    try {
      const newFavorites = favorites.filter(fav => fav.idMeal !== item.idMeal);
      setFavorites(newFavorites);
      await AsyncStorage.setItem('quickbite_favorites', JSON.stringify(newFavorites));
    } catch (error) {
      Alert.alert('Error', 'Failed to remove favorite.');
    }
  };

  const clearAllFavorites = () => {
    if (favorites.length === 0) return;
    
    if (Platform.OS === 'web') {
      const confirmClear = window.confirm('Are you sure you want to remove all your favorite items?');
      if (confirmClear) {
        AsyncStorage.removeItem('quickbite_favorites')
          .then(() => setFavorites([]))
          .catch(() => window.alert('Failed to clear favorites.'));
      }
    } else {
      Alert.alert(
        'Clear All Favorites',
        'Are you sure you want to remove all your favorite items?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Clear All', 
            style: 'destructive',
            onPress: async () => {
              try {
                await AsyncStorage.removeItem('quickbite_favorites');
                setFavorites([]);
              } catch (error) {
                Alert.alert('Error', 'Failed to clear favorites.');
              }
            }
          }
        ]
      );
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Your Favorites</Text>
        {favorites.length > 0 && (
          <TouchableOpacity onPress={clearAllFavorites}>
            <Text style={styles.clearText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={favorites}
        keyExtractor={(item) => item.idMeal}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF6B6B']} />}
        renderItem={({ item }) => (
          <FoodCard 
            item={item} 
            onPress={(food) => navigation.navigate('FoodDetails', { food })}
            isFavorite={true}
            onFavoriteToggle={() => removeFavorite(item)}
          />
        )}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, { color: colors.text }]}>You haven't added any favorites yet!</Text>
            <Text style={[styles.emptySubtext, { color: colors.subtext }]}>Find a delicious meal and tap the heart icon to save it here.</Text>
          </View>
        )}
      />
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
    padding: 20,
    paddingTop: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  clearText: {
    color: '#FF6B6B',
    fontSize: 16,
    fontWeight: '600',
  },
  listContainer: {
    padding: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 100,
    paddingHorizontal: 30,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#888',
    textAlign: 'center',
    lineHeight: 22,
  }
});

export default FavoritesScreen;
