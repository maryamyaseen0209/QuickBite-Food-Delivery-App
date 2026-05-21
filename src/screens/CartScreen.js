import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, SafeAreaView } from 'react-native';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import CustomButton from '../components/CustomButton';

const CartScreen = ({ navigation }) => {
  const { cartItems, removeFromCart, updateQuantity, cartTotal } = useCart();
  const { colors } = useTheme();

  const renderCartItem = ({ item }) => (
    <View style={[styles.cartItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
      <Image source={{ uri: item.strMealThumb || 'https://via.placeholder.com/100' }} style={styles.image} />
      
      <View style={styles.itemDetails}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>{item.strMeal}</Text>
        <Text style={[styles.price, { color: colors.primary }]}>${item.cartPrice.toFixed(2)}</Text>
        
        <View style={styles.qtyControls}>
          <TouchableOpacity 
            style={[styles.qtyButton, { backgroundColor: colors.inputBg }]}
            onPress={() => updateQuantity(item.idMeal, item.quantity - 1)}
          >
            <Ionicons name="remove" size={16} color={colors.text} />
          </TouchableOpacity>
          
          <Text style={[styles.qtyText, { color: colors.text }]}>{item.quantity}</Text>
          
          <TouchableOpacity 
            style={[styles.qtyButton, { backgroundColor: colors.inputBg }]}
            onPress={() => updateQuantity(item.idMeal, item.quantity + 1)}
          >
            <Ionicons name="add" size={16} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.deleteButton} 
        onPress={() => removeFromCart(item.idMeal)}
      >
        <Ionicons name="trash-outline" size={24} color="#FF6B6B" />
      </TouchableOpacity>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Shopping Cart</Text>
        <View style={{ width: 24 }} />
      </View>

      <FlatList
        data={cartItems}
        keyExtractor={item => item.idMeal}
        renderItem={renderCartItem}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Ionicons name="cart-outline" size={80} color={colors.subtext} />
            <Text style={[styles.emptyText, { color: colors.text }]}>Your cart is empty</Text>
            <Text style={[styles.emptySubtext, { color: colors.subtext }]}>Add some delicious food to proceed</Text>
          </View>
        )}
      />

      {cartItems.length > 0 && (
        <View style={[styles.bottomBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
          <View style={styles.totalRow}>
            <Text style={[styles.totalLabel, { color: colors.subtext }]}>Total:</Text>
            <Text style={[styles.totalAmount, { color: colors.primary }]}>${cartTotal.toFixed(2)}</Text>
          </View>
          <CustomButton 
            title="Proceed to Checkout" 
            onPress={() => navigation.navigate('Checkout')} 
          />
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    paddingTop: 30,
  },
  title: { fontSize: 24, fontWeight: 'bold' },
  listContainer: { padding: 20 },
  cartItem: {
    flexDirection: 'row',
    borderRadius: 15,
    padding: 10,
    marginBottom: 15,
    borderWidth: 1,
    alignItems: 'center',
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 10,
  },
  itemDetails: {
    flex: 1,
    marginLeft: 15,
  },
  name: { fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
  price: { fontSize: 15, fontWeight: '600', marginBottom: 10 },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  qtyButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyText: { fontSize: 16, fontWeight: 'bold', marginHorizontal: 12 },
  deleteButton: { padding: 10 },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 100,
  },
  emptyText: { fontSize: 20, fontWeight: 'bold', marginTop: 20, marginBottom: 10 },
  emptySubtext: { fontSize: 15 },
  bottomBar: {
    padding: 20,
    borderTopWidth: 1,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  totalLabel: { fontSize: 18, fontWeight: '600' },
  totalAmount: { fontSize: 24, fontWeight: 'bold' },
});

export default CartScreen;
