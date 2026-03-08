import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { colors } from '../utils/constants';

const OrderCard = ({ order, type, onPress }) => {
  const getStatusColor = () => {
    if (type === 'active') return colors.success; // Green
    if (type === 'pending') return colors.warning; // Orange (kept from warning)
    return colors.gray; // Cool gray for completed
  };

  const getStatusText = () => {
    if (type === 'active') return 'Active Rental';
    if (type === 'pending') return 'Pending Pickup';
    return 'Completed';
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <View style={styles.deviceInfo}>
          <Text style={styles.deviceIcon}>💻</Text>
          <View style={styles.deviceDetails}>
            <Text style={styles.deviceName}>{order.deviceName}</Text>
            <Text style={styles.deviceSpecs}>{order.specs}</Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor() + '15' }]}>
          <Text style={[styles.statusText, { color: getStatusColor() }]}>
            {getStatusText()}
          </Text>
        </View>
      </View>
      
      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Text style={styles.price}>₱{order.price}/hr</Text>
          {type === 'active' ? (
            <View style={styles.timeRemaining}>
              <Text style={styles.timeIcon}>⏰</Text>
              <Text style={styles.timeText}>Remaining: {order.remainingTime}</Text>
            </View>
          ) : (
            <Text style={styles.dateText}>{order.date}</Text>
          )}
        </View>
        
        {type === 'history' && (
          <TouchableOpacity style={styles.rateButton}>
            <Text style={styles.rateButtonText}>Rate & Review</Text>
          </TouchableOpacity>
        )}
      </View>
      
      <TouchableOpacity style={styles.detailsButton} onPress={onPress}>
        <Text style={styles.detailsButtonText}>See Details</Text>
        <Text style={styles.arrowIcon}>▶️</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  deviceInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  deviceIcon: {
    fontSize: 24,
  },
  deviceDetails: {
    marginLeft: 10,
    flex: 1,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.dark,
    marginBottom: 2,
  },
  deviceSpecs: {
    fontSize: 12,
    color: colors.gray,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  details: {
    marginBottom: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary,
  },
  timeRemaining: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeIcon: {
    fontSize: 14,
  },
  timeText: {
    fontSize: 12,
    color: colors.primary,
    marginLeft: 4,
    fontWeight: '500',
  },
  dateText: {
    fontSize: 12,
    color: colors.gray,
  },
  rateButton: {
    backgroundColor: 'rgba(31, 63, 62, 0.1)',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  rateButtonText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: '600',
  },
  detailsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: colors.lightGray,
  },
  detailsButtonText: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
  arrowIcon: {
    fontSize: 12,
  },
});

export default OrderCard;