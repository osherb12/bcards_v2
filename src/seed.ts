import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.ts';
import Card from './models/Card.ts';

async function seed() {
  const mongoURI = process.env.MONGO_URI;
  if (!mongoURI) throw new Error('MONGO_URI is not defined');

  await mongoose.connect(mongoURI);

  // Users
  const users = [
    {
      name: { first: 'Normal', last: 'User' },
      phone: '7000000000',
      email: 'normal@example.com',
      password: 'password123',
      image: { url: 'http://example.com/normal.jpg', alt: 'Normal' },
      address: { country: 'USA', city: 'City', street: 'Street 1', houseNumber: 1, zip: 10000 },
      isBusiness: false,
      isAdmin: false,
    },
    {
      name: { first: 'Business', last: 'User' },
      phone: '7000000001',
      email: 'business@example.com',
      password: 'password123',
      image: { url: 'http://example.com/business.jpg', alt: 'Business' },
      address: { country: 'USA', city: 'City', street: 'Street 2', houseNumber: 2, zip: 10001 },
      isBusiness: true,
      isAdmin: false,
    },
    {
      name: { first: 'Admin', last: 'User' },
      phone: '7000000002',
      email: 'admin@example.com',
      password: 'password123',
      image: { url: 'http://example.com/admin.jpg', alt: 'Admin' },
      address: { country: 'USA', city: 'City', street: 'Street 3', houseNumber: 3, zip: 10002 },
      isBusiness: false,
      isAdmin: true,
    },
  ];

  // Upsert users (password hashing is handled in service normally; here we insert raw to keep simple demo)
  // Better approach would be to use service.createUser, but that requires changing env/test contexts.
  const existing = await User.find({ email: { $in: users.map(u => u.email) } }).lean();
  const existingEmails = new Set(existing.map(u => u.email));
  const toInsert = users.filter(u => !existingEmails.has(u.email));
  if (toInsert.length) await User.insertMany(toInsert);

  const admin = await User.findOne({ email: 'admin@example.com' }).lean();
  const business = await User.findOne({ email: 'business@example.com' }).lean();

  // Cards
  const cards = [
    {
      title: 'Card A', subtitle: 'Sub A', description: 'Desc A', phone: '1111111111', email: 'a@example.com', web: 'http://a.com',
      image: { url: 'http://example.com/a.jpg', alt: 'A' },
      address: { country: 'USA', city: 'City', street: 'Street 1', houseNumber: 1, zip: 10000 },
      userId: business?._id,
      bizNumber: Math.floor(Math.random() * 9000000) + 1000000,
      likes: [],
    },
    {
      title: 'Card B', subtitle: 'Sub B', description: 'Desc B', phone: '2222222222', email: 'b@example.com', web: 'http://b.com',
      image: { url: 'http://example.com/b.jpg', alt: 'B' },
      address: { country: 'USA', city: 'City', street: 'Street 2', houseNumber: 2, zip: 10001 },
      userId: business?._id,
      bizNumber: Math.floor(Math.random() * 9000000) + 1000000,
      likes: [],
    },
    {
      title: 'Card C', subtitle: 'Sub C', description: 'Desc C', phone: '3333333333', email: 'c@example.com', web: 'http://c.com',
      image: { url: 'http://example.com/c.jpg', alt: 'C' },
      address: { country: 'USA', city: 'City', street: 'Street 3', houseNumber: 3, zip: 10002 },
      userId: admin?._id,
      bizNumber: Math.floor(Math.random() * 9000000) + 1000000,
      likes: [],
    },
  ];

  const existingCards = await Card.find({ email: { $in: cards.map(c => c.email) } }).lean();
  const existingCardEmails = new Set(existingCards.map(c => c.email));
  const insertCards = cards.filter(c => !existingCardEmails.has(c.email));
  if (insertCards.length) await Card.insertMany(insertCards);

  console.log('Seed completed');
  await mongoose.disconnect();
}

seed().catch(err => {
  console.error('Seed failed', err);
  process.exit(1);
});

