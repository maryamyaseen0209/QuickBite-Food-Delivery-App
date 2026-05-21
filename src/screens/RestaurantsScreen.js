import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, Alert, SafeAreaView, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const RestaurantsScreen = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { colors } = useTheme();

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      // Using JSONPlaceholder Users API to simulate Restaurants
      const response = await fetch('https://jsonplaceholder.typicode.com/users');
      const data = await response.json();
      
      const formattedRestaurants = data.map(user => ({
        id: user.id,
        name: user.company.name + " Eatery",
        address: `${user.address.suite}, ${user.address.street}, ${user.address.city}`,
        rating: (3.5 + (user.id % 15) / 10).toFixed(1), // Generate pseudo rating
        openingHours: "09:00 AM - 10:00 PM",
        phone: user.phone.split(' ')[0]
      }));
      
      setRestaurants(formattedRestaurants);
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch restaurants.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchRestaurants();
  };

  const renderRestaurant = ({ item }) => (
    <View style={[styles.restaurantCard, { backgroundColor: colors.card, shadowColor: colors.cardShadow }]}>
      <View style={styles.imagePlaceholder}>
        <Ionicons name="restaurant" size={40} color="#FFF" />
      </View>
      <View style={styles.details}>
        <View style={styles.headerRow}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>{item.name}</Text>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={12} color="#FFF" />
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
        </View>
        
        <View style={styles.infoRow}>
          <Ionicons name="location" size={14} color={colors.subtext} />
          <Text style={[styles.infoText, { color: colors.subtext }]} numberOfLines={1}>{item.address}</Text>
        </View>
        
        <View style={styles.infoRow}>
          <Ionicons name="time" size={14} color={colors.subtext} />
          <Text style={[styles.infoText, { color: colors.subtext }]}>{item.openingHours}</Text>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Local Restaurants</Text>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#FF6B6B" />
        </View>
      ) : (
        <FlatList
          data={restaurants}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF6B6B']} />}
          renderItem={renderRestaurant}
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
    padding: 20,
    paddingTop: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 20,
  },
  restaurantCard: {
    backgroundColor: '#FFF',
    borderRadius: 20,
    marginBottom: 20,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    overflow: 'hidden',
  },
  imagePlaceholder: {
    width: '100%',
    height: 120,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  details: {
    padding: 15,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
    marginRight: 10,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFA000',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 12,
    marginLeft: 4,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
    flex: 1,
  }
});

export default RestaurantsScreen;
