import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, Alert, ScrollView, Platform } from 'react-native';
import { useCart } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';
import { Ionicons } from '@expo/vector-icons';
import CustomButton from '../components/CustomButton';
import { auth, database } from '../../firebaseConfig';
import { ref, push, serverTimestamp } from 'firebase/database';

const CheckoutScreen = ({ navigation }) => {
  const { cartItems, cartTotal, clearCart } = useCart();
  const { colors } = useTheme();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card'); // 'card' or 'cash'

  const handleCheckout = async () => {
    if (!auth.currentUser) {
      Alert.alert('Error', 'You must be logged in to order.');
      return;
    }

    setLoading(true);
    try {
      const orderRef = ref(database, `orders/${auth.currentUser.uid}`);
      
      // Store all cart items as a single order or multiple orders
      // We will push a single combined order record for simplicity
      const orderPayload = {
        items: cartItems.map(item => ({
          name: item.strMeal,
          quantity: item.quantity,
          price: item.cartPrice
        })),
        foodName: cartItems.length === 1 ? cartItems[0].strMeal : `${cartItems.length} items`,
        foodImage: cartItems[0]?.strMealThumb || '',
        quantity: cartItems.reduce((acc, i) => acc + i.quantity, 0),
        price: cartTotal.toFixed(2),
        paymentMethod,
        orderTime: serverTimestamp()
      };

      await push(orderRef, orderPayload);
      clearCart();
      
      if (Platform.OS === 'web') {
        window.alert('Your order has been placed successfully!');
        navigation.navigate('Orders');
      } else {
        Alert.alert('Success!', 'Your order has been placed successfully.', [
          { text: 'View Orders', onPress: () => navigation.navigate('Orders') },
          { text: 'Back to Home', onPress: () => navigation.navigate('Home') }
        ]);
      }
    } catch (error) {
      Alert.alert('Checkout Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.title, { color: colors.text }]}>Checkout</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Order Summary</Text>
          {cartItems.map((item, index) => (
            <View key={index} style={styles.summaryItem}>
              <Text style={[styles.summaryText, { color: colors.text, flex: 1 }]} numberOfLines={1}>
                {item.quantity}x {item.strMeal}
              </Text>
              <Text style={[styles.summaryText, { color: colors.primary }]}>
                ${(item.cartPrice * item.quantity).toFixed(2)}
              </Text>
            </View>
          ))}
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryItem}>
            <Text style={[styles.totalText, { color: colors.text }]}>Total to Pay:</Text>
            <Text style={[styles.totalText, { color: colors.primary }]}>${cartTotal.toFixed(2)}</Text>
          </View>
        </View>

        <View style={[styles.section, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Payment Method</Text>
          
          <TouchableOpacity 
            style={[styles.paymentOption, paymentMethod === 'card' && styles.paymentActive, { borderColor: colors.border }]}
            onPress={() => setPaymentMethod('card')}
          >
            <Ionicons name="card-outline" size={24} color={paymentMethod === 'card' ? '#FF6B6B' : colors.subtext} />
            <Text style={[styles.paymentText, { color: paymentMethod === 'card' ? '#FF6B6B' : colors.text }]}>
              Credit / Debit Card
            </Text>
            {paymentMethod === 'card' && <Ionicons name="checkmark-circle" size={24} color="#FF6B6B" />}
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.paymentOption, paymentMethod === 'cash' && styles.paymentActive, { borderColor: colors.border }]}
            onPress={() => setPaymentMethod('cash')}
          >
            <Ionicons name="cash-outline" size={24} color={paymentMethod === 'cash' ? '#FF6B6B' : colors.subtext} />
            <Text style={[styles.paymentText, { color: paymentMethod === 'cash' ? '#FF6B6B' : colors.text }]}>
              Cash on Delivery
            </Text>
            {paymentMethod === 'cash' && <Ionicons name="checkmark-circle" size={24} color="#FF6B6B" />}
          </TouchableOpacity>
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { backgroundColor: colors.card, borderTopColor: colors.border }]}>
        <CustomButton 
          title={`Pay $${cartTotal.toFixed(2)}`} 
          onPress={handleCheckout} 
          loading={loading}
        />
      </View>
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
  content: { padding: 20 },
  section: {
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
  },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryText: { fontSize: 16 },
  divider: { height: 1, marginVertical: 15 },
  totalText: { fontSize: 18, fontWeight: 'bold' },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 10,
  },
  paymentActive: { borderColor: '#FF6B6B', backgroundColor: '#FFF0F0' },
  paymentText: { flex: 1, fontSize: 16, marginLeft: 15, fontWeight: '500' },
  bottomBar: {
    padding: 20,
    borderTopWidth: 1,
  }
});

export default CheckoutScreen;
