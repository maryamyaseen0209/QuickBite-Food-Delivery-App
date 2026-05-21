import React, { createContext, useState, useContext } from 'react';

const CartContext = createContext();

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);

  const addToCart = (food, quantity, price) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.idMeal === food.idMeal);
      if (existing) {
        return prev.map(item => 
          item.idMeal === food.idMeal 
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...prev, { ...food, quantity, cartPrice: parseFloat(price) }];
    });
  };

  const removeFromCart = (idMeal) => {
    setCartItems(prev => prev.filter(item => item.idMeal !== idMeal));
  };

  const updateQuantity = (idMeal, quantity) => {
    if (quantity <= 0) {
      removeFromCart(idMeal);
      return;
    }
    setCartItems(prev => 
      prev.map(item => item.idMeal === idMeal ? { ...item, quantity } : item)
    );
  };

  const clearCart = () => setCartItems([]);

  const cartTotal = cartItems.reduce((total, item) => total + (item.cartPrice * item.quantity), 0);
  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider value={{
      cartItems,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      cartTotal,
      cartCount
    }}>
      {children}
    </CartContext.Provider>
  );
};
