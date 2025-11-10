process.env.NODE_ENV = 'test'; // Set NODE_ENV to 'test' for conditional logic in src/index.ts

import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import app from '../src/index.ts'; // Assuming your express app is exported from src/index.ts
import 'dotenv/config'; // Load environment variables for tests

let mongo: MongoMemoryServer;

// Before all tests, start the in-memory MongoDB server
before(async () => {
  // Set a test specific JWT_SECRET if not already set
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret';
  process.env.PORT = process.env.PORT || '3001'; // Use a different port for tests

  mongo = await MongoMemoryServer.create();
  const mongoUri = mongo.getUri();
  console.log(`MongoDB Memory Server URI: ${mongoUri}`);

  // Ensure Mongoose is disconnected from any previous connections
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  
  await mongoose.connect(mongoUri);
});

// Note: Do not clear DB before each test; tests depend on persisted state across cases.

// After all tests, stop the in-memory MongoDB server
after(async () => {
  if (mongo) {
    await mongo.stop();
  }
  await mongoose.connection.close();
});

export { app };
