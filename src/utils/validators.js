export const validateLogin = (email, password) => {
  const errors = {};
  
  if (!email) {
    errors.email = 'Email is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.email = 'Email is invalid';
  }
  
  if (!password) {
    errors.password = 'Password is required';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateRegister = (userData) => {
  const errors = {};
  
  if (!userData.name) {
    errors.name = 'Name is required';
  }
  
  if (!userData.email) {
    errors.email = 'Email is required';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userData.email)) {
    errors.email = 'Email is invalid';
  }
  
  if (!userData.phone) {
    errors.phone = 'Phone number is required';
  } else if (!/^09\d{9}$/.test(userData.phone)) {
    errors.phone = 'Phone number is invalid (must be 09XXXXXXXXX)';
  }
  
  if (!userData.password) {
    errors.password = 'Password is required';
  } else if (userData.password.length < 6) {
    errors.password = 'Password must be at least 6 characters';
  }
  
  if (!userData.confirmPassword) {
    errors.confirmPassword = 'Please confirm your password';
  } else if (userData.password !== userData.confirmPassword) {
    errors.confirmPassword = 'Passwords do not match';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

export const validateCheckout = (cart, paymentMethod) => {
  const errors = {};
  
  if (!cart || cart.length === 0) {
    errors.cart = 'Cart is empty';
  }
  
  if (!paymentMethod) {
    errors.paymentMethod = 'Please select a payment method';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};