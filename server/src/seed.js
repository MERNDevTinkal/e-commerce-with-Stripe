import 'dotenv/config';
import mongoose from 'mongoose';
import Product from './models/Product.js';

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/stripe-ecommerce';
  await mongoose.connect(uri);
  await Product.deleteMany({});

  await Product.insertMany([
    {
      name: 'Minimal Backpack',
      description: 'Water-resistant, laptop sleeve, daily carry.',
      priceInCents: 4999,
      imageUrl: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
    },
    {
      name: 'Ceramic Mug',
      description: 'Matte finish, 12oz.',
      priceInCents: 1299,
      imageUrl: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400',
    },
    {
      name: 'Wireless Earbuds',
      description: 'ANC, 24h case battery.',
      priceInCents: 7999,
      imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12168a874?w=400',
    },
  ]);

  console.log('Seeded products.');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
