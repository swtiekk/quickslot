export const devices = [
  {
    id: '1',
    name: 'Acer Aspire Go 15',
    specs: '8GB RAM | 256GB SSD | Intel i5',
    price: 50,
    category: 'Laptop',
    rating: 4.7,
    provider: 'Aligaso Gadgets',
  },
  {
    id: '2',
    name: 'Lenovo Ideapad Slim',
    specs: '8GB RAM | 512GB SSD | AMD Ryzen 5',
    price: 45,
    category: 'Laptop',
    rating: 4.5,
    provider: 'Goler Gadgets',
  },
];

export const users = [
  {
    id: '1',
    name: 'Aligaso Gadgets',
    bio: 'Hello everyone, I am Kent Aligaso. I\'m a 3rd-year college student here at USTP COO. I will be renting out my gadgets, and it\'s very affordable!',
    rating: 4.7,
    price: '₱50/hr',
  },
  {
    id: '2',
    name: 'Goler Gadgets',
    bio: 'Quality gadgets for rent at affordable prices. All devices are well-maintained and ready to use.',
    rating: 4.6,
    price: '₱45/hr',
  },
];

export const orders = [
  {
    id: '1',
    deviceName: 'Acer Aspire Go 15',
    specs: '8GB RAM | 256GB SSD | Intel i5',
    price: 50,
    status: 'active',
    remainingTime: '30 mins',
    date: 'Sept 28, 2:00 PM',
    orderId: '8DB-12345',
  },
  {
    id: '2',
    deviceName: 'Acer Aspire Go 15',
    specs: '8GB RAM | 256GB SSD | Intel i5',
    price: 50,
    status: 'history',
    date: 'Sept 28, 2:00 PM - 5:00 PM',
    orderId: '8DB-12346',
  },
];

export const categories = [
  { id: '1', name: 'Laptop', icon: 'laptop-outline' },
  { id: '2', name: 'Camera', icon: 'camera-outline' },
  { id: '3', name: 'Calculator', icon: 'calculator-outline' },
  { id: '4', name: 'Tablet', icon: 'tablet-portrait-outline' },
  { id: '5', name: 'Phone', icon: 'phone-portrait-outline' },
];