require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');

// FA24-BCS-061 -> N = 61, P = (61 mod 5) + 8 = 9 products
const products = [
  {
    stubId: 'headphone-gen-2',
    name: 'Headphone Gen 2',
    price: 3499,
    category: 'Audio',
    image: '/images/1.jpg',
    description: 'Over-ear wireless headphones with active noise cancellation, 40-hour battery life, and quick USB-C charging.',
    stock: 15
  },
  {
    stubId: 'smart-watch',
    name: 'Smart Watch',
    price: 1899,
    category: 'Wearables',
    image: '/images/2.jpg',
    description: 'Everyday fitness smartwatch featuring heart-rate monitoring, step tracking, notifications, and 7-day battery backup.',
    stock: 12
  },
  {
    stubId: 'headphone-gen-1',
    name: 'Headphone Gen 1',
    price: 8999,
    category: 'Audio',
    image: '/images/3.jpg',
    description: 'Studio-tuned Bluetooth headphones with plush memory-foam cushions, deep bass response, and detachable aux cable.',
    stock: 8
  },
  {
    stubId: 'wireless-mouse',
    name: 'Wireless Mouse',
    price: 1200,
    category: 'Peripherals',
    image: '/images/4.jpg',
    description: 'Ergonomic silent-click wireless mouse with adjustable DPI settings and a compact 2.4 GHz USB receiver.',
    stock: 20
  },
  {
    stubId: 'smart-watch-gen-2',
    name: 'Smart Watch Gen 2',
    price: 12500,
    category: 'Wearables',
    image: '/images/5.jpg',
    description: 'AMOLED display smartwatch with Bluetooth calling, water resistance, multi-sport modes, and metallic strap.',
    stock: 2
  },
  {
    stubId: 'mechanical-keyboard',
    name: 'Mechanical Keyboard',
    price: 3200,
    category: 'Peripherals',
    image: '/images/6.jpg',
    description: 'Compact tactile mechanical keyboard built for study and work, with subtle backlighting and durable double-shot keycaps.',
    stock: 10
  },
  {
    stubId: 'fast-charge-powerbank',
    name: 'Fast Charge Powerbank',
    price: 2500,
    category: 'Power & Charging',
    image: '/images/7.jpg',
    description: '20,000 mAh dual-output powerbank supporting 22.5W fast charging and built-in surge protection.',
    stock: 18
  },
  {
    stubId: 'portable-monitor',
    name: 'Portable Monitor',
    price: 14999,
    category: 'Displays',
    image: '/images/8.jpg',
    description: 'Slim 15.6-inch Full HD IPS portable display with USB-C and mini-HDMI inputs for dual-screen productivity on the go.',
    stock: 0
  },
  {
    stubId: 'studio-wireless-earbuds',
    name: 'Studio Wireless Earbuds',
    price: 4200,
    category: 'Audio',
    image: '/images/3.jpg',
    description: 'Low-latency wireless earbuds with environmental noise cancellation, touch controls, and pocket-sized charging case.',
    stock: 14
  }
];

async function seedDatabase() {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri) {
    console.error('Failed to seed database: MONGO_URI is not defined in .env');
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    await Product.deleteMany({});
    const inserted = await Product.insertMany(products);
    console.log(`Seeded ${inserted.length} products successfully.`);
  } catch (err) {
    console.error('Database seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seedDatabase();
