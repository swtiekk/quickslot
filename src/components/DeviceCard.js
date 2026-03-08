import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { colors } from '../utils/constants';

const DeviceCard = ({ device, onPress, isFavorite, onToggleFavorite, compact = false }) => {
  // Get the first image or use a placeholder
  const deviceImage = device.images && device.images.length > 0 
    ? device.images[0] 
    : null;

  // Get category icon
  const getCategoryIcon = (category) => {
    const icons = {
      'Laptop': '💻',
      'Camera': '📷',
      'Calculator': '🧮',
      'Tablet': '📱',
      'Phone': '📱',
      'Printer': '🖨️',
      'Speaker': '🔊',
      'Headphones': '🎧'
    };
    return icons[category] || '💻';
  };

  return (
    <TouchableOpacity 
      style={[styles.card, compact && styles.compactCard]} 
      onPress={onPress}
    >
      <View style={styles.imageContainer}>
        {/* Device Image */}
        {deviceImage ? (
          <Image 
            source={deviceImage} 
            style={[styles.deviceImage, compact && styles.compactDeviceImage]} 
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.imagePlaceholder, compact && styles.compactImagePlaceholder]}>
            <Text style={styles.iconText}>{getCategoryIcon(device.category)}</Text>
          </View>
        )}
        
        <View style={[styles.ratingBadge, compact && styles.compactRatingBadge]}>
          <Text style={styles.starIcon}>★</Text>
          <Text style={[styles.ratingText, compact && styles.compactRatingText]}>
            {device.rating}
          </Text>
        </View>
        <TouchableOpacity 
          style={[styles.favoriteButton, compact && styles.compactFavoriteButton]}
          onPress={(e) => {
            e.stopPropagation();
            onToggleFavorite && onToggleFavorite();
          }}
        >
          <Text style={styles.heartIcon}>
            {isFavorite ? '❤️' : '🤍'}
          </Text>
        </TouchableOpacity>
      </View>
      <View style={styles.details}>
        <Text style={[styles.name, compact && styles.compactName]} numberOfLines={1}>
          {device.name}
        </Text>
        <Text style={[styles.specs, compact && styles.compactSpecs]} numberOfLines={2}>
          {device.specs}
        </Text>
        <View style={styles.priceRow}>
          <Text style={[styles.price, compact && styles.compactPrice]}>
            ₱{device.price}/hr
          </Text>
          <View style={[styles.categoryTag, compact && styles.compactTag]}>
            <Text style={[styles.categoryText, compact && styles.compactCategoryText]}>
              {device.category}
            </Text>
          </View>
        </View>
        {!compact && (
          <View style={styles.providerRow}>
            <Text style={styles.personIcon}>👤</Text>
            <Text style={styles.providerName}>{device.provider.name}</Text>
          </View>
        )}
      </View>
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
    flexDirection: 'row',
  },
  compactCard: {
    padding: 10,
    marginBottom: 10,
  },
  imageContainer: {
    position: 'relative',
    marginRight: 15,
  },
  deviceImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  compactDeviceImage: {
    width: 60,
    height: 60,
  },
  imagePlaceholder: {
    width: 80,
    height: 80,
    backgroundColor: colors.light,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.lightGray,
  },
  compactImagePlaceholder: {
    width: 60,
    height: 60,
  },
  iconText: {
    fontSize: 32,
  },
  ratingBadge: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: colors.secondary, // Changed to blue
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  compactRatingBadge: {
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  starIcon: {
    color: '#FFF',
    fontSize: 10,
  },
  ratingText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 2,
  },
  compactRatingText: {
    fontSize: 8,
  },
  favoriteButton: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  compactFavoriteButton: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  heartIcon: {
    fontSize: 16,
  },
  details: {
    flex: 1,
    justifyContent: 'space-between',
  },
  name: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.dark, // Changed to teal
    marginBottom: 4,
  },
  compactName: {
    fontSize: 14,
  },
  specs: {
    fontSize: 12,
    color: colors.gray, // Changed to cool gray
    marginBottom: 8,
    lineHeight: 16,
  },
  compactSpecs: {
    fontSize: 11,
    lineHeight: 14,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.primary, // Changed to teal
  },
  compactPrice: {
    fontSize: 16,
  },
  categoryTag: {
    backgroundColor: '#E9F7EF',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  compactTag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  categoryText: {
    fontSize: 11,
    color: colors.success, // Changed to green
    fontWeight: '600',
  },
  compactCategoryText: {
    fontSize: 10,
  },
  providerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  personIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  providerName: {
    fontSize: 11,
    color: colors.gray, // Changed to cool gray
  },
});

export default DeviceCard;