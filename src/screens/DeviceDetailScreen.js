import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
} from 'react-native';
import { useCart } from '../context/CartContext';
import { useDevices } from '../context/DeviceContext';
import { useAuth } from '../context/AuthContext';
import { colors } from '../utils/constants';

const DeviceDetailScreen = ({ route, navigation }) => {
  const { deviceId } = route.params;
  const { getDeviceById, toggleFavorite, isFavorite } = useDevices();
  const { addToCart, cart } = useCart();
  const { user } = useAuth();
  
  const device = getDeviceById(deviceId);
  const [selectedHours, setSelectedHours] = useState(1);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [isAddingToCart, setIsAddingToCart] = useState(false);

  if (!device) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Device not found</Text>
      </SafeAreaView>
    );
  }

  const isInCart = cart.some(item => item.device.id === device.id);
  const isFavorited = isFavorite(device.id);

  const handleAddToCart = async () => {
    setIsAddingToCart(true);
    try {
      await addToCart(device, selectedHours);
      Alert.alert('Success', 'Device added to cart!');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to add to cart');
    } finally {
      setIsAddingToCart(false);
    }
  };

  const handleBookNow = () => {
    if (!user) {
      Alert.alert('Login Required', 'Please login to book devices');
      return;
    }
    setShowBookingModal(true);
  };

  const handleQuickBook = async () => {
    if (!user) {
      Alert.alert('Login Required', 'Please login to book devices');
      return;
    }
    
    await addToCart(device, 1);
    navigation.navigate('Checkout');
  };

  const handleToggleFavorite = async () => {
    await toggleFavorite(device.id);
  };

  const calculateTotal = () => {
    return device.price * selectedHours;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header - REMOVED CUSTOM HEADER */}
        {/* The header will be handled by navigation */}
        
        {/* Device Image/Placeholder */}
        <View style={styles.imageContainer}>
          <View style={styles.imagePlaceholder}>
            <Text style={styles.deviceEmoji}>💻</Text>
          </View>
          <View style={styles.ratingBadge}>
            <Text style={styles.starIcon}>⭐</Text>
            <Text style={styles.ratingText}>{device.rating}</Text>
          </View>
        </View>

        {/* Device Info */}
        <View style={styles.content}>
          <Text style={styles.deviceName}>{device.name}</Text>
          <Text style={styles.deviceSpecs}>{device.specs}</Text>
          
          <View style={styles.priceContainer}>
            <Text style={styles.price}>₱{device.price}<Text style={styles.priceUnit}>/hour</Text></Text>
            <View style={styles.categoryTag}>
              <Text style={styles.categoryText}>{device.category}</Text>
            </View>
          </View>

          {/* Provider Info */}
          <View style={styles.providerSection}>
            <View style={styles.providerAvatar}>
              <Text style={styles.providerAvatarText}>
                {device.provider.name.charAt(0)}
              </Text>
            </View>
            <View style={styles.providerInfo}>
              <Text style={styles.providerName}>{device.provider.name}</Text>
              <View style={styles.providerRating}>
                <Text style={styles.providerStarIcon}>⭐</Text>
                <Text style={styles.providerRatingText}>{device.provider.rating}</Text>
              </View>
            </View>
            <TouchableOpacity style={styles.messageButton}>
              <Text style={styles.messageIcon}>💬</Text>
              <Text style={styles.messageButtonText}>Message</Text>
            </TouchableOpacity>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{device.description}</Text>
          </View>

          {/* Features */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Features</Text>
            <View style={styles.featuresContainer}>
              {device.features.map((feature, index) => (
                <View key={index} style={styles.featureTag}>
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Rental Details */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Rental Details</Text>
            <View style={styles.detailRow}>
              <View style={styles.detailItem}>
                <Text style={styles.detailIcon}>📍</Text>
                <Text style={styles.detailLabel}>Location</Text>
                <Text style={styles.detailValue}>{device.location}</Text>
              </View>
              <View style={styles.detailItem}>
                <Text style={styles.detailIcon}>🛡️</Text>
                <Text style={styles.detailLabel}>Deposit</Text>
                <Text style={styles.detailValue}>₱{device.deposit}</Text>
              </View>
            </View>
          </View>

          {/* Hours Selector */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select Hours</Text>
            <View style={styles.hoursSelector}>
              {[1, 2, 3, 4, 6, 8].map(hours => (
                <TouchableOpacity
                  key={hours}
                  style={[
                    styles.hourButton,
                    selectedHours === hours && styles.selectedHourButton,
                  ]}
                  onPress={() => setSelectedHours(hours)}
                >
                  <Text style={[
                    styles.hourButtonText,
                    selectedHours === hours && styles.selectedHourButtonText,
                  ]}>
                    {hours} {hours === 1 ? 'hour' : 'hours'}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.totalContainer}>
              <Text style={styles.totalLabel}>Total:</Text>
              <Text style={styles.totalAmount}>₱{calculateTotal()}</Text>
            </View>
          </View>
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Action Buttons */}
      <View style={styles.actionContainer}>
        <TouchableOpacity 
          style={styles.cartButton}
          onPress={handleAddToCart}
          disabled={isAddingToCart || isInCart}
        >
          <Text style={[styles.cartIcon, isInCart && styles.inCartIcon]}>
            {isInCart ? '✓' : '🛒'}
          </Text>
          <Text style={styles.cartButtonText}>
            {isInCart ? 'In Cart' : isAddingToCart ? 'Adding...' : 'Add to Cart'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={styles.bookButton}
          onPress={handleQuickBook}
        >
          <Text style={styles.bookButtonText}>Book Now</Text>
        </TouchableOpacity>
      </View>

      {/* Booking Modal */}
      <Modal
        visible={showBookingModal}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Confirm Booking</Text>
            <Text style={styles.modalText}>
              Book {device.name} for {selectedHours} {selectedHours === 1 ? 'hour' : 'hours'}?
            </Text>
            <Text style={styles.modalPrice}>Total: ₱{calculateTotal()}</Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.modalCancelButton}
                onPress={() => setShowBookingModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalConfirmButton}
                onPress={() => {
                  setShowBookingModal(false);
                  handleAddToCart();
                }}
              >
                <Text style={styles.modalConfirmText}>Confirm</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light,
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 20, // Added margin top since header is removed
  },
  imagePlaceholder: {
    width: 200,
    height: 200,
    backgroundColor: '#FFF',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: colors.primary,
  },
  deviceEmoji: {
    fontSize: 80,
  },
  ratingBadge: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: colors.secondary,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  starIcon: {
    fontSize: 16,
    color: '#FFF',
  },
  ratingText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 4,
  },
  content: {
    paddingHorizontal: 20,
  },
  deviceName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.dark,
    marginBottom: 8,
  },
  deviceSpecs: {
    fontSize: 16,
    color: colors.gray,
    marginBottom: 16,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  price: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.primary,
  },
  priceUnit: {
    fontSize: 16,
    color: colors.gray,
  },
  categoryTag: {
    backgroundColor: 'rgba(139, 197, 63, 0.15)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(139, 197, 63, 0.3)',
  },
  categoryText: {
    fontSize: 14,
    color: colors.success,
    fontWeight: '600',
  },
  providerSection: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  providerAvatar: {
    width: 50,
    height: 50,
    backgroundColor: colors.primary,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  providerAvatarText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  providerInfo: {
    flex: 1,
  },
  providerName: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.dark,
    marginBottom: 4,
  },
  providerRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  providerStarIcon: {
    fontSize: 14,
  },
  providerRatingText: {
    fontSize: 14,
    color: colors.gray,
    marginLeft: 4,
  },
  messageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(31, 63, 62, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  messageIcon: {
    fontSize: 18,
  },
  messageButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '500',
    marginLeft: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.dark,
    marginBottom: 12,
  },
  description: {
    fontSize: 14,
    color: colors.gray,
    lineHeight: 22,
  },
  featuresContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  featureTag: {
    backgroundColor: 'rgba(47, 164, 231, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(47, 164, 231, 0.2)',
  },
  featureText: {
    fontSize: 12,
    color: colors.secondary,
    fontWeight: '500',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailItem: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
    marginHorizontal: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  detailIcon: {
    fontSize: 20,
    marginBottom: 8,
    color: colors.gray,
  },
  detailLabel: {
    fontSize: 12,
    color: colors.gray,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark,
  },
  hoursSelector: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  hourButton: {
    backgroundColor: '#FFF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  selectedHourButton: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  hourButtonText: {
    fontSize: 14,
    color: colors.gray,
    fontWeight: '500',
  },
  selectedHourButtonText: {
    color: '#FFF',
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 12,
  },
  totalLabel: {
    fontSize: 16,
    color: colors.gray,
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
  },
  bottomSpacing: {
    height: 100,
  },
  actionContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
  },
  cartButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.secondary,
    paddingVertical: 15,
    borderRadius: 12,
    marginRight: 10,
  },
  cartIcon: {
    fontSize: 20,
    color: '#FFF',
  },
  inCartIcon: {
    color: colors.success,
  },
  cartButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  bookButton: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: 15,
    borderRadius: 12,
    marginLeft: 10,
    alignItems: 'center',
  },
  bookButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    width: '80%',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.dark,
    marginBottom: 16,
  },
  modalText: {
    fontSize: 16,
    color: colors.gray,
    textAlign: 'center',
    marginBottom: 8,
  },
  modalPrice: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
    backgroundColor: '#FFF',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: 'center',
  },
  modalCancelText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  modalConfirmButton: {
    flex: 1,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalConfirmText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default DeviceDetailScreen;