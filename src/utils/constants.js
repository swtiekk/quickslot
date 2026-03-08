export const categories = [
  { id: '1', name: 'Laptop', icon: '💻' },
  { id: '2', name: 'Camera', icon: '📷' },
  { id: '3', name: 'Calculator', icon: '🧮' },
  { id: '4', name: 'Tablet', icon: '📱' },
  { id: '5', name: 'Phone', icon: '📱' },
  { id: '6', name: 'Printer', icon: '🖨️' },
  { id: '7', name: 'Speaker', icon: '🔊' },
  { id: '8', name: 'Headphones', icon: '🎧' },
];

export const paymentMethods = [
  { id: 'gcash', name: 'GCash', icon: '💳' },
  { id: 'paymaya', name: 'PayMaya', icon: '💳' },
  { id: 'cash', name: 'Cash on Pickup', icon: '💰' },
  { id: 'bank', name: 'Bank Transfer', icon: '🏦' },
];

export const orderStatus = {
  PENDING: 'pending',
  ACTIVE: 'active',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
};

export const API_URL = 'http://localhost:3000';

export const colors = {
  primary: '#1F3F3E',      // Deep teal from "Quick"
  secondary: '#2FA4E7',    // Blue from arrow
  success: '#8BC53F',      // Light green accent
  warning: '#FF9F43',      // Keeping for alerts
  danger: '#FF6B6B',       // Soft red for errors
  light: '#F8FAFB',        // Light background
  dark: '#1F3F3E',         // Dark text using teal
  gray: '#7A8A8F',         // Cool gray from "Slot"
  lightGray: '#E1E8ED',    // Lighter gray for borders
};