import React, { useState } from 'react';
import {
  SafeAreaView,
  ScrollView,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Alert,
  Modal,
  TextInput,
} from 'react-native';
import InfoSection from '../components/InfoSection';
import { colors } from '../utils/constants';
import { useDevices } from '../context/DeviceContext';
import { useAuth } from '../context/AuthContext';
import { calculateRemainingTime, formatDate } from '../utils/helpers';

const OrderDetailScreen = ({ route, navigation }) => {
  const { 
    cancelOrder, 
    extendOrder, 
    updateOrderStatus,
    completeOrder,
    addReview,
    getDeviceById,
  } = useDevices();
  
  const { user } = useAuth();
  
  const order = route.params?.order || {
    id: 'ORD-12345',
    deviceName: 'Acer Aspire Go 15',
    specs: '8GB RAM | 256GB SSD | Intel i5',
    price: 50,
    remainingTime: '30 mins',
    date: 'Sept 28, 2:00 PM',
    endDate: 'Sept 28, 5:00 PM',
    orderId: '8DB-12345',
    location: 'LRC Building, E-Library',
    provider: 'Aiden Dinh Cruz',
    status: 'active',
    deviceId: '1',
    device: { id: '1', price: 50 },
    total: 150,
    hours: 3,
    paymentMethod: 'GCash',
  };

  const [showPickupModal, setShowPickupModal] = useState(false);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [showExtendModal, setShowExtendModal] = useState(false);
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [customHours, setCustomHours] = useState('');
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');

  const device = getDeviceById(order.deviceId) || order.device;

  const deviceInfo = [
    { label: 'Device name', value: order.deviceName || device.name },
    { label: 'Quick specs', value: order.specs || device.specs },
    { label: 'Status', value: order.status === 'active' ? 'Active Rental' : 
                           order.status === 'pending' ? 'Pending Pickup' : 
                           order.status === 'completed' ? 'Completed' : 'Cancelled' },
  ];

  const rentalDetails = [
    { label: 'Booking ID', value: order.orderId || order.id },
    { label: 'Start Time', value: formatDate(order.date) || 'Not set' },
    { label: 'End Time', value: formatDate(order.endDate) || 'Not set' },
    { label: 'Remaining Time', value: order.remainingTime || calculateRemainingTime(order.endTime) || 'Not set' },
    { label: 'Pickup/Return Location', value: order.location || 'Not specified' },
    { label: 'Rental Hours', value: `${order.hours || 3} hour${(order.hours || 3) > 1 ? 's' : ''}` },
  ];

  const paymentInfo = [
    { label: 'Rental Fee', value: `₱${order.price || device.price}.00/hr x ${order.hours || 3} hrs = ₱${order.total || 150}.00` },
    { label: 'Deposit', value: '₱500.00 (refundable)' },
    { label: 'Total Paid', value: `₱${(order.total || 150) + 500}.00` },
    { label: 'Payment Method', value: order.paymentMethod || 'GCash' },
  ];

  const providerInfo = [
    { label: 'Provider Name', value: order.provider || 'Not specified' },
    { label: 'Provider Contact', value: order.providerContact || 'Not available' },
  ];

  const personalInfo = [
    { label: 'FULL NAME', value: 'Name Surname' },
    { label: 'EMAIL', value: 'email@gmail.com' },
    { label: 'PHONE NUMBER', value: '09271234567' },
  ];

  // Function to handle Cancel Order
  const handleCancelOrder = () => {
    Alert.alert(
      'Cancel Order',
      'Are you sure you want to cancel this order? This action cannot be undone.',
      [
        { 
          text: 'No', 
          style: 'cancel',
        },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelOrder(order.id);
              Alert.alert(
                'Order Cancelled',
                'Your order has been successfully cancelled and removed.',
                [
                  { 
                    text: 'OK', 
                    onPress: () => navigation.goBack()
                  }
                ]
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to cancel order. Please try again.');
            }
          },
        },
      ]
    );
  };

  // Function to handle Pickup
  const handlePickup = async () => {
    try {
      await updateOrderStatus(order.id, 'active');
      setShowPickupModal(false);
      Alert.alert(
        'Success!', 
        'Device marked as picked up. Your rental period has started.',
        [
          { 
            text: 'OK', 
            onPress: () => {
              navigation.navigate({
                name: 'Orders',
                params: { autoSwitchTab: 'active' },
                merge: true,
              });
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to mark as picked up');
    }
  };

  // Function to handle Return with rating option
  const handleReturn = async () => {
    setShowReturnModal(false);
    setShowRatingModal(true);
  };

  // Submit rating and complete order
  const handleSubmitRating = async () => {
    try {
      // First complete the order
      await completeOrder(order.id);
      
      // Then add review if rating is provided
      if (rating > 0) {
        const review = {
          rating: rating,
          comment: reviewText.trim(),
          userId: user?.id,
          userName: user?.name,
          date: new Date().toISOString(),
        };
        
        await addReview(order.deviceId || order.device.id, review);
        
        Alert.alert(
          'Success!', 
          'Device returned successfully! Thank you for your rating.',
          [
            { 
              text: 'OK', 
              onPress: () => {
                setShowRatingModal(false);
                setRating(5);
                setReviewText('');
                navigation.navigate({
                  name: 'Orders',
                  params: { autoSwitchTab: 'completed' },
                  merge: true,
                });
              }
            }
          ]
        );
      } else {
        Alert.alert(
          'Success!', 
          'Device returned successfully!',
          [
            { 
              text: 'OK', 
              onPress: () => {
                setShowRatingModal(false);
                setRating(5);
                setReviewText('');
                navigation.navigate({
                  name: 'Orders',
                  params: { autoSwitchTab: 'completed' },
                  merge: true,
                });
              }
            }
          ]
        );
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to complete return process');
    }
  };

  // Function to handle Extend Rental
  const handleExtendRental = (hours) => {
    setShowExtendModal(false);
    Alert.alert(
      'Confirm Extension',
      `Extend rental by ${hours} hour${hours > 1 ? 's' : ''}?\nAdditional charge: ₱${order.price * hours}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Extend',
          onPress: async () => {
            try {
              await extendOrder(order.id, hours);
              Alert.alert(
                'Success', 
                `Rental extended by ${hours} hour${hours > 1 ? 's' : ''}`,
                [
                  { 
                    text: 'OK', 
                    onPress: () => navigation.goBack()
                  }
                ]
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to extend rental. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleCustomExtend = () => {
    const hours = parseInt(customHours);
    if (hours && hours > 0) {
      handleExtendRental(hours);
    } else {
      Alert.alert('Error', 'Please enter a valid number of hours');
    }
  };

  // Function to handle Message Provider
  const handleMessageProvider = () => {
    Alert.alert(
      'Message Provider',
      'This would open a chat with the provider. For demo, we\'ll simulate sending a message.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Send Message',
          onPress: () => {
            Alert.alert('Message Sent', 'Your message has been sent to the provider.');
          },
        },
      ]
    );
  };

  // Function to handle Edit Personal Info
  const handleEditPersonalInfo = () => {
    Alert.prompt(
      'Edit Personal Info',
      'Which information would you like to edit?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Name', 
          onPress: () => handleEditField('Name')
        },
        { 
          text: 'Email', 
          onPress: () => handleEditField('Email')
        },
        { 
          text: 'Phone', 
          onPress: () => handleEditField('Phone')
        },
      ]
    );
  };

  const handleEditField = (field) => {
    Alert.prompt(
      `Edit ${field}`,
      `Enter new ${field.toLowerCase()}:`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Save',
          onPress: (newValue) => {
            Alert.alert('Success', `${field} updated successfully.`);
          },
        },
      ],
      'plain-text'
    );
  };

  // Handle skip rating
  const handleSkipRating = () => {
    Alert.alert(
      'Skip Rating',
      'Are you sure you want to skip rating this device?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Skip',
          onPress: async () => {
            try {
              await completeOrder(order.id);
              setShowRatingModal(false);
              Alert.alert(
                'Success!', 
                'Device returned successfully!',
                [
                  { 
                    text: 'OK', 
                    onPress: () => {
                      navigation.navigate({
                        name: 'Orders',
                        params: { autoSwitchTab: 'completed' },
                        merge: true,
                      });
                    }
                  }
                ]
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to complete return');
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          {/* Status Banner */}
          <View style={[
            styles.statusBanner,
            order.status === 'active' && styles.activeBanner,
            order.status === 'pending' && styles.pendingBanner,
            order.status === 'completed' && styles.completedBanner,
          ]}>
            <Text style={styles.statusBannerText}>
              {order.status === 'active' ? '🔄 ACTIVE RENTAL' : 
               order.status === 'pending' ? '⏰ PENDING PICKUP' : 
               '✅ RENTAL COMPLETED'}
            </Text>
          </View>

          {/* Device Info */}
          <InfoSection title="Device Info" items={deviceInfo} />

          {/* Rental Details */}
          <InfoSection title="Rental Details" items={rentalDetails} />

          {/* Payment Info */}
          <InfoSection title="Payment Info" items={paymentInfo} />

          {/* Provider Info */}
          <InfoSection title="Provider Info" items={providerInfo} />

          {/* Message Provider Button */}
          <TouchableOpacity 
            style={styles.messageButton}
            onPress={handleMessageProvider}
          >
            <Text style={styles.messageIcon}>💬</Text>
            <Text style={styles.messageButtonText}>Message Provider</Text>
          </TouchableOpacity>

          {/* Personal Info */}
          <InfoSection 
            title="Personal Info" 
            items={personalInfo}
            editable
            onEdit={handleEditPersonalInfo}
          />

          {/* Extend Info (if already extended) */}
          {order.extendedHours > 0 && (
            <View style={styles.extendedInfo}>
              <Text style={styles.extendedTitle}>Extended Rental</Text>
              <Text style={styles.extendedText}>
                This rental has been extended by {order.extendedHours} hour{order.extendedHours > 1 ? 's' : ''}
              </Text>
            </View>
          )}
        </View>

        <View style={styles.bottomSpacing} />
      </ScrollView>

      {/* Action Buttons - Only show for active/pending orders */}
      {(order.status === 'active' || order.status === 'pending') && (
        <View style={styles.actionContainer}>
          <TouchableOpacity 
            style={styles.cancelButton}
            onPress={handleCancelOrder}
          >
            <Text style={styles.cancelButtonText}>
              {order.status === 'pending' ? 'Cancel Order' : 'Cancel Rental'}
            </Text>
          </TouchableOpacity>
          
          {order.status === 'active' && (
            <>
              <TouchableOpacity 
                style={styles.extendButton}
                onPress={() => setShowExtendModal(true)}
              >
                <Text style={styles.extendButtonText}>Extend Rental</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.returnButton}
                onPress={() => setShowReturnModal(true)}
              >
                <Text style={styles.returnButtonText}>Return Device</Text>
              </TouchableOpacity>
            </>
          )}
          
          {order.status === 'pending' && (
            <TouchableOpacity 
              style={styles.pickupButton}
              onPress={() => setShowPickupModal(true)}
            >
              <Text style={styles.pickupButtonText}>Mark as Picked Up</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Pickup Modal */}
      <Modal
        visible={showPickupModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowPickupModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Mark as Picked Up</Text>
            <Text style={styles.modalText}>
              Have you picked up the device "{order.deviceName}"?
            </Text>
            <Text style={styles.modalWarning}>
              This will start your rental period. You cannot cancel after pickup.
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.modalCancelButton}
                onPress={() => setShowPickupModal(false)}
              >
                <Text style={styles.modalCancelText}>Not Yet</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalConfirmButton}
                onPress={handlePickup}
              >
                <Text style={styles.modalConfirmText}>Yes, Picked Up</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Return Modal */}
      <Modal
        visible={showReturnModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowReturnModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Return Device</Text>
            <Text style={styles.modalText}>
              Have you returned the device "{order.deviceName}" in good condition?
            </Text>
            <Text style={styles.modalWarning}>
              Your ₱500 deposit will be refunded upon verification.
            </Text>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={styles.modalCancelButton}
                onPress={() => setShowReturnModal(false)}
              >
                <Text style={styles.modalCancelText}>Not Yet</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.modalConfirmButton}
                onPress={handleReturn}
              >
                <Text style={styles.modalConfirmText}>Yes, Returned</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Extend Modal */}
      <Modal
        visible={showExtendModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowExtendModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Extend Rental</Text>
            <Text style={styles.modalText}>
              How many additional hours would you like to add?
            </Text>
            
            <View style={styles.hourButtons}>
              {[1, 2, 3, 4, 6].map(hours => (
                <TouchableOpacity
                  key={hours}
                  style={styles.hourButton}
                  onPress={() => handleExtendRental(hours)}
                >
                  <Text style={styles.hourButtonText}>{hours} hr{hours > 1 ? 's' : ''}</Text>
                  <Text style={styles.hourPrice}>+₱{order.price * hours}</Text>
                </TouchableOpacity>
              ))}
            </View>
            
            <View style={styles.customExtend}>
              <Text style={styles.customLabel}>Custom hours:</Text>
              <View style={styles.customInputContainer}>
                <TextInput
                  style={styles.customInput}
                  placeholder="Enter hours"
                  keyboardType="numeric"
                  value={customHours}
                  onChangeText={setCustomHours}
                  placeholderTextColor="#8E8E93"
                />
                <TouchableOpacity 
                  style={styles.customButton}
                  onPress={handleCustomExtend}
                >
                  <Text style={styles.customButtonText}>Extend</Text>
                </TouchableOpacity>
              </View>
            </View>
            
            <TouchableOpacity 
              style={styles.modalCancelButton}
              onPress={() => setShowExtendModal(false)}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Rating Modal */}
      <Modal
        visible={showRatingModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => {
          setShowRatingModal(false);
          setRating(5);
          setReviewText('');
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.ratingModalContent}>
            <Text style={styles.ratingModalTitle}>Rate Your Experience</Text>
            <Text style={styles.ratingModalSubtitle}>
              How was your experience with "{order.deviceName}"?
            </Text>
            
            {/* Star Rating */}
            <View style={styles.starRatingContainer}>
              <Text style={styles.starRatingLabel}>Rating:</Text>
              <View style={styles.starsContainer}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <TouchableOpacity
                    key={star}
                    onPress={() => setRating(star)}
                    style={styles.starButton}
                  >
                    <Text style={styles.starIcon}>
                      {star <= rating ? '⭐' : '☆'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <Text style={styles.ratingText}>{rating}/5</Text>
            </View>
            
            {/* Review Text Input */}
            <View style={styles.reviewInputContainer}>
              <Text style={styles.reviewLabel}>Your Review (Optional):</Text>
              <View style={styles.textInputContainer}>
                <TextInput
                  style={styles.reviewInput}
                  placeholder="Share your experience with this device..."
                  value={reviewText}
                  onChangeText={setReviewText}
                  multiline
                  numberOfLines={4}
                  placeholderTextColor={colors.gray}
                />
              </View>
            </View>
            
            <View style={styles.ratingModalButtons}>
              <TouchableOpacity 
                style={styles.ratingModalCancelButton}
                onPress={handleSkipRating}
              >
                <Text style={styles.ratingModalCancelText}>Skip Rating</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.ratingModalSubmitButton}
                onPress={handleSubmitRating}
              >
                <Text style={styles.ratingModalSubmitText}> Complete Return</Text>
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
  content: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  statusBanner: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
    alignItems: 'center',
  },
  activeBanner: {
    backgroundColor: 'rgba(255, 107, 53, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 107, 53, 0.3)',
  },
  pendingBanner: {
    backgroundColor: 'rgba(255, 193, 7, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 193, 7, 0.3)',
  },
  completedBanner: {
    backgroundColor: 'rgba(46, 204, 113, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(46, 204, 113, 0.3)',
  },
  statusBannerText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  messageButton: {
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 15,
    borderRadius: 12,
    marginBottom: 20,
  },
  messageIcon: {
    fontSize: 18,
    color: '#FFF',
  },
  messageButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  extendedInfo: {
    backgroundColor: 'rgba(139, 197, 63, 0.1)',
    padding: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(139, 197, 63, 0.3)',
    marginBottom: 20,
  },
  extendedTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.success,
    marginBottom: 5,
  },
  extendedText: {
    fontSize: 14,
    color: colors.gray,
  },
  bottomSpacing: {
    height: 30,
  },
  actionContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFF',
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
    gap: 10,
  },
  cancelButton: {
    flex: 1,
    backgroundColor: '#FFF',
    paddingVertical: 15,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.danger,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: colors.danger,
    fontSize: 16,
    fontWeight: '600',
  },
  extendButton: {
    flex: 1,
    backgroundColor: colors.warning,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  extendButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  returnButton: {
    flex: 1,
    backgroundColor: colors.success,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  returnButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  pickupButton: {
    flex: 2,
    backgroundColor: colors.primary,
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
  },
  pickupButtonText: {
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
    width: '85%',
    maxWidth: 400,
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
    marginBottom: 12,
    lineHeight: 22,
  },
  modalWarning: {
    fontSize: 14,
    color: colors.danger,
    marginBottom: 24,
    fontWeight: '500',
  },
  modalButtons: {
    flexDirection: 'row',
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
    marginTop: 10,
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
  hourButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 20,
  },
  hourButton: {
    flex: 1,
    minWidth: '30%',
    backgroundColor: colors.light,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  hourButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.dark,
    marginBottom: 4,
  },
  hourPrice: {
    fontSize: 12,
    color: colors.primary,
  },
  customExtend: {
    marginBottom: 20,
  },
  customLabel: {
    fontSize: 14,
    color: colors.gray,
    marginBottom: 8,
  },
  customInputContainer: {
    flexDirection: 'row',
    gap: 10,
  },
  customInput: {
    flex: 2,
    backgroundColor: colors.light,
    borderWidth: 1,
    borderColor: colors.lightGray,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: colors.dark,
  },
  customButton: {
    flex: 1,
    backgroundColor: colors.primary,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  // Rating Modal Styles
  ratingModalContent: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 24,
    width: '90%',
    maxWidth: 400,
  },
  ratingModalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.dark,
    marginBottom: 8,
    textAlign: 'center',
  },
  ratingModalSubtitle: {
    fontSize: 16,
    color: colors.gray,
    marginBottom: 24,
    textAlign: 'center',
  },
  starRatingContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  starRatingLabel: {
    fontSize: 16,
    color: colors.dark,
    marginBottom: 12,
    fontWeight: '500',
  },
  starsContainer: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  starButton: {
    padding: 5,
  },
  starIcon: {
    fontSize: 32,
  },
  ratingText: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: 'bold',
  },
  reviewInputContainer: {
    marginBottom: 24,
  },
  reviewLabel: {
    fontSize: 16,
    color: colors.dark,
    marginBottom: 8,
    fontWeight: '500',
  },
  textInputContainer: {
    borderWidth: 1,
    borderColor: colors.lightGray,
    borderRadius: 8,
    backgroundColor: '#FFF',
  },
  reviewInput: {
    minHeight: 100,
    padding: 12,
    fontSize: 16,
    color: colors.dark,
    textAlignVertical: 'top',
  },
  ratingModalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  ratingModalCancelButton: {
    flex: 1,
    backgroundColor: '#FFF',
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray,
    alignItems: 'center',
  },
  ratingModalCancelText: {
    color: colors.gray,
    fontSize: 16,
    fontWeight: '600',
  },
  ratingModalSubmitButton: {
    flex: 2,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  ratingModalSubmitText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default OrderDetailScreen;