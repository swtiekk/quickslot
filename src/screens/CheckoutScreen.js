import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useCart } from '../context/CartContext';
import { useDevices } from '../context/DeviceContext';
import { useAuth } from '../context/AuthContext';
import { colors } from '../utils/constants';

const CheckoutScreen = ({ navigation }) => {
  const { cart, getCartTotal, clearCart } = useCart();
  const { createOrder } = useDevices();
  const { user } = useAuth();
  
  const [selectedPayment, setSelectedPayment] = useState('gcash');
  const [isProcessing, setIsProcessing] = useState(false);

  const calculateSubtotal = () => {
    return getCartTotal();
  };

  const calculateServiceFee = () => {
    return Math.round(getCartTotal() * 0.05); // 5% service fee
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateServiceFee();
  };

  const handlePlaceOrder = async () => {
    if (!user) {
      Alert.alert('Error', 'Please login to place an order');
      return;
    }

    if (cart.length === 0) {
      Alert.alert('Error', 'Your cart is empty');
      return;
    }

    setIsProcessing(true);
    try {
      // Create orders for each cart item
      for (const item of cart) {
        await createOrder({
          userId: user.id,
          device: item.device,
          hours: item.hours,
          total: item.device.price * item.hours,
          paymentMethod: selectedPayment,
          status: 'pending',
        });
      }

      // Clear cart
      await clearCart();
      
      // Show success alert and automatically navigate to Home
      Alert.alert(
        'Order Placed!',
        'Your order has been placed successfully',
        [
          {
            text: 'OK',
            onPress: () => {
              // Navigate back to Home screen
              navigation.reset({
                index: 0,
                routes: [{ name: 'Home' }],
              });
            }
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to place order. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const paymentMethods = [
    { id: 'gcash', name: 'GCash', icon: '📱' },
    { id: 'paymaya', name: 'PayMaya', icon: '💳' },
    { id: 'cash', name: 'Cash on Pickup', icon: '💰' },
    { id: 'bank', name: 'Bank Transfer', icon: '🏦' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header - REMOVED CUSTOM HEADER */}
        {/* The header will be handled by navigation */}
        
        {/* Cart Items */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          {cart.map((item) => (
            <View key={item.id} style={styles.cartItem}>
              <View style={styles.cartItemLeft}>
                <View style={styles.deviceIcon}>
                  <Text style={styles.deviceIconText}>💻</Text>
                </View>
                <View style={styles.cartItemInfo}>
                  <Text style={styles.deviceName}>{item.device.name}</Text>
                  <Text style={styles.deviceSpecs}>{item.device.specs}</Text>
                </View>
              </View>
              <View style={styles.cartItemRight}>
                <Text style={styles.itemHours}>{item.hours} hrs</Text>
                <Text style={styles.itemPrice}>₱{item.device.price * item.hours}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Payment Method</Text>
          {paymentMethods.map((method) => (
            <TouchableOpacity
              key={method.id}
              style={[
                styles.paymentMethod,
                selectedPayment === method.id && styles.selectedPayment,
              ]}
              onPress={() => setSelectedPayment(method.id)}
            >
              <View style={styles.paymentLeft}>
                <Text style={styles.paymentIcon}>{method.icon}</Text>
                <Text style={styles.paymentName}>{method.name}</Text>
              </View>
              {selectedPayment === method.id && (
                <Text style={styles.selectedCheck}>✓</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Price Breakdown */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Price Details</Text>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Subtotal</Text>
            <Text style={styles.priceValue}>₱{calculateSubtotal()}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Service Fee (5%)</Text>
            <Text style={styles.priceValue}>₱{calculateServiceFee()}</Text>
          </View>
          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Deposit</Text>
            <Text style={styles.priceValue}>
              ₱{cart.reduce((sum, item) => sum + item.device.deposit, 0)}
            </Text>
          </View>
          <View style={[styles.priceRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total Amount</Text>
            <Text style={styles.totalValue}>₱{calculateTotal()}</Text>
          </View>
        </View>

        {/* Terms */}
        <View style={styles.termsContainer}>
          <Text style={styles.termsText}>
            By placing this order, you agree to our rental terms and conditions. 
            Deposit will be refunded upon safe return of devices.
          </Text>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Checkout Button */}
      <View style={styles.checkoutContainer}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalText}>Total:</Text>
          <Text style={styles.totalAmount}>₱{calculateTotal()}</Text>
        </View>
        <TouchableOpacity
          style={[styles.checkoutButton, isProcessing && styles.disabledButton]}
          onPress={handlePlaceOrder}
          disabled={isProcessing || cart.length === 0}
        >
          {isProcessing ? (
            <Text style={styles.checkoutButtonText}>Processing...</Text>
          ) : (
            <Text style={styles.checkoutButtonText}>Place Order</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light,
  },
  section: {
    backgroundColor: '#FFF',
    marginTop: 15,
    marginHorizontal: 20,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.dark,
    marginBottom: 15,
  },
  cartItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
  },
  cartItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  deviceIcon: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(31, 63, 62, 0.1)',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  deviceIconText: {
    fontSize: 20,
  },
  cartItemInfo: {
    flex: 1,
  },
  deviceName: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark,
    marginBottom: 2,
  },
  deviceSpecs: {
    fontSize: 12,
    color: colors.gray,
  },
  cartItemRight: {
    alignItems: 'flex-end',
  },
  itemHours: {
    fontSize: 12,
    color: colors.gray,
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
  },
  paymentMethod: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.lightGray,
  },
  selectedPayment: {
    backgroundColor: 'rgba(31, 63, 62, 0.1)',
    borderRadius: 8,
    paddingHorizontal: 12,
  },
  paymentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  paymentIcon: {
    fontSize: 22,
    width: 30,
  },
  paymentName: {
    fontSize: 16,
    color: colors.dark,
    marginLeft: 12,
    fontWeight: '500',
  },
  selectedCheck: {
    fontSize: 20,
    color: colors.success,
    fontWeight: 'bold',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  priceLabel: {
    fontSize: 14,
    color: colors.gray,
  },
  priceValue: {
    fontSize: 14,
    color: colors.dark,
    fontWeight: '500',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
    marginTop: 8,
    paddingTop: 16,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.dark,
  },
  totalValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.primary,
  },
  termsContainer: {
    paddingHorizontal: 20,
    marginTop: 20,
  },
  termsText: {
    fontSize: 12,
    color: colors.gray,
    textAlign: 'center',
    lineHeight: 18,
  },
  bottomSpacing: {
    height: 100,
  },
  checkoutContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
  },
  totalContainer: {
    flex: 1,
  },
  totalText: {
    fontSize: 14,
    color: colors.gray,
    marginBottom: 2,
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
  },
  checkoutButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 32,
    paddingVertical: 15,
    borderRadius: 12,
  },
  disabledButton: {
    backgroundColor: '#A6C5C5',
  },
  checkoutButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default CheckoutScreen;