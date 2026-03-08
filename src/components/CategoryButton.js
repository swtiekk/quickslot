import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { colors } from '../utils/constants';

const CategoryButton = ({ icon, label, active, onPress }) => {
  return (
    <TouchableOpacity 
      style={[styles.button, active && styles.activeButton]} 
      onPress={onPress}
    >
      <View style={[styles.iconContainer, active && styles.activeIconContainer]}>
        {typeof icon === 'string' ? (
          <Text style={[styles.iconText, active && styles.activeIconText]}>{icon}</Text>
        ) : (
          <Image source={icon} style={styles.iconImage} />
        )}
      </View>
      <Text style={[styles.label, active && styles.activeLabel]}>{label}</Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    marginHorizontal: 10,
    paddingVertical: 5,
  },
  activeButton: {
    backgroundColor: 'rgba(31, 63, 62, 0.1)', // Light teal background
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 20,
  },
  iconContainer: {
    width: 50,
    height: 50,
    backgroundColor: colors.light,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 5,
  },
  activeIconContainer: {
    backgroundColor: colors.primary, // Teal background
  },
  iconText: {
    fontSize: 24,
  },
  activeIconText: {
    color: '#FFF',
  },
  iconImage: {
    width: 30,
    height: 30,
    resizeMode: 'contain',
  },
  label: {
    fontSize: 12,
    color: colors.gray,
    fontWeight: '500',
  },
  activeLabel: {
    color: colors.primary, // Teal text
    fontWeight: 'bold',
  },
});

export default CategoryButton;