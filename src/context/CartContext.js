import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CartContext = createContext({});

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    try {
      const cartData = await AsyncStorage.getItem('cart');
      if (cartData) {
        setCart(JSON.parse(cartData));
      }
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveCart = async (cartData) => {
    try {
      await AsyncStorage.setItem('cart', JSON.stringify(cartData));
    } catch (error) {
      console.error('Error saving cart:', error);
    }
  };

  const addToCart = async (device, hours = 1) => {
    const existingItemIndex = cart.findIndex(item => item.device.id === device.id);
    let newCart;
    
    if (existingItemIndex >= 0) {
      newCart = [...cart];
      newCart[existingItemIndex].hours += hours;
    } else {
      newCart = [...cart, {
        id: Date.now().toString(),
        device,
        hours,
        addedAt: new Date().toISOString(),
      }];
    }
    
    setCart(newCart);
    await saveCart(newCart);
    return newCart;
  };

  const removeFromCart = async (cartItemId) => {
    const newCart = cart.filter(item => item.id !== cartItemId);
    setCart(newCart);
    await saveCart(newCart);
    return newCart;
  };

  const updateCartItemHours = async (cartItemId, hours) => {
    const newCart = cart.map(item => 
      item.id === cartItemId ? { ...item, hours } : item
    );
    setCart(newCart);
    await saveCart(newCart);
    return newCart;
  };

  const clearCart = async () => {
    setCart([]);
    await AsyncStorage.removeItem('cart');
  };

  const getCartTotal = () => {
    return cart.reduce((total, item) => {
      return total + (item.device.price * item.hours);
    }, 0);
  };

  const getCartCount = () => {
    return cart.reduce((count, item) => count + item.hours, 0);
  };

  return (
    <CartContext.Provider value={{
      cart,
      isLoading,
      addToCart,
      removeFromCart,
      updateCartItemHours,
      clearCart,
      getCartTotal,
      getCartCount,
      cartCount: cart.length,
    }}>
      {children}
    </CartContext.Provider>
  );
};