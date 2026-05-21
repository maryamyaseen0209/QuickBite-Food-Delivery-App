import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Alert, SafeAreaView, ActivityIndicator, Image, TouchableOpacity, RefreshControl, Platform } from 'react-native';
import { auth, database } from '../../firebaseConfig';
import { ref, onValue, remove, get } from 'firebase/database';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const OrdersScreen = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { colors } = useTheme();

  useEffect(() => {
    if (!auth.currentUser) return;
    
    const ordersRef = ref(database, `orders/${auth.currentUser.uid}`);
    
    // Setup real-time listener
    const unsubscribe = onValue(ordersRef, (snapshot) => {
      setLoading(false);
      const data = snapshot.val();
      if (data) {
        // Convert object into array and sort by time descending
        const ordersArray = Object.keys(data).map(key => ({
          id: key,
          ...data[key]
        })).sort((a, b) => {
          return (b.orderTime || 0) - (a.orderTime || 0);
        });
        setOrders(ordersArray);
      } else {
        setOrders([]);
      }
    }, (error) => {
      setLoading(false);
      Alert.alert('Error', error.message);
    });

    return () => unsubscribe();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    if (auth.currentUser) {
      try {
        const ordersRef = ref(database, `orders/${auth.currentUser.uid}`);
        const snapshot = await get(ordersRef);
        // data processing will be handled by the onValue listener anyway
      } catch (error) {
        console.error(error);
      }
    }
    setTimeout(() => setRefreshing(false), 800); // Artificial delay to show spinner
  };

  const handleDeleteOrder = async (orderId) => {
    if (Platform.OS === 'web') {
      const confirmDelete = window.confirm('Are you sure you want to delete this order history?');
      if (confirmDelete) {
        try {
          const orderRef = ref(database, `orders/${auth.currentUser.uid}/${orderId}`);
          await remove(orderRef);
        } catch (error) {
          window.alert('Failed to delete order.');
        }
      }
    } else {
      Alert.alert(
        'Delete Order',
        'Are you sure you want to delete this order history?',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Delete', 
            style: 'destructive',
            onPress: async () => {
              try {
                const orderRef = ref(database, `orders/${auth.currentUser.uid}/${orderId}`);
                await remove(orderRef);
              } catch (error) {
                Alert.alert('Error', 'Failed to delete order.');
              }
            }
          }
        ]
      );
    }
  };

  const handleViewOrder = (item) => {
    let message = `Total Items: ${item.quantity}\nTotal Price: $${item.price}\nPayment: ${item.paymentMethod || 'N/A'}`;
    
    if (item.items && item.items.length > 0) {
      message += '\n\nItems Ordered:\n';
      item.items.forEach(i => {
        message += `- ${i.quantity}x ${i.name} ($${i.price})\n`;
      });
    }

    if (Platform.OS === 'web') {
      window.alert(`Order Details\n\n${message}`);
    } else {
      Alert.alert('Order Details', message);
    }
  };

  const renderOrderItem = ({ item }) => {
    const date = item.orderTime ? new Date(item.orderTime).toLocaleDateString() : 'Just now';
    const time = item.orderTime ? new Date(item.orderTime).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '';
    
    return (
      <TouchableOpacity 
        style={[styles.orderCard, { backgroundColor: colors.card, shadowColor: colors.cardShadow }]}
        onPress={() => handleViewOrder(item)}
      >
        <Image source={{ uri: item.foodImage || 'https://via.placeholder.com/100' }} style={styles.orderImage} />
        
        <View style={styles.orderInfo}>
          <Text style={[styles.foodName, { color: colors.text }]} numberOfLines={1}>{item.foodName}</Text>
          <Text style={[styles.orderDetail, { color: colors.subtext }]}>Qty: {item.quantity}  •  ${item.price}</Text>
          <Text style={styles.orderDate}>{date} at {time}</Text>
        </View>
        
        <TouchableOpacity style={styles.deleteButton} onPress={() => handleDeleteOrder(item.id)}>
          <Ionicons name="trash-outline" size={24} color="#FF6B6B" />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Your Orders</Text>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#FF6B6B" />
        </View>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={['#FF6B6B']} />}
          renderItem={renderOrderItem}
          ListEmptyComponent={() => (
            <View style={styles.emptyContainer}>
              <Ionicons name="receipt-outline" size={80} color={colors.subtext} />
              <Text style={[styles.emptyText, { color: colors.text }]}>No orders yet!</Text>
              <Text style={[styles.emptySubtext, { color: colors.subtext }]}>Looks like you haven't placed any orders. Let's find you some delicious food!</Text>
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
    padding: 20,
    paddingTop: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
  },
  listContainer: {
    padding: 20,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  orderCard: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 15,
    marginBottom: 15,
    padding: 10,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  orderImage: {
    width: 70,
    height: 70,
    borderRadius: 10,
    backgroundColor: '#F0F0F0',
  },
  orderInfo: {
    flex: 1,
    marginLeft: 15,
  },
  foodName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  orderDetail: {
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
  },
  orderDate: {
    fontSize: 12,
    color: '#888',
  },
  deleteButton: {
    padding: 10,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 80,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 20,
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 15,
    color: '#888',
    textAlign: 'center',
    lineHeight: 22,
  }
});

export default OrdersScreen;
