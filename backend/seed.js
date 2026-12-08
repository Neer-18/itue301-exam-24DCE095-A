require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const Hub = require('./models/Hub');
const Customer = require('./models/Customer');

const HUBS = [
  { name: 'Anand Central Hub', city: 'Anand', pincode: '388001', isOperational: true },
  { name: 'Ahmedabad West Hub', city: 'Ahmedabad', pincode: '380015', isOperational: true },
  { name: 'Vadodara Maintenance Hub', city: 'Vadodara', pincode: '390001', isOperational: false },
  { name: 'Surat Express Hub', city: 'Surat', pincode: '395003', isOperational: true },
];

const seed = async () => {
  await connectDB();

  for (const hubData of HUBS) {
    await Hub.findOneAndUpdate(
      { name: hubData.name },
      { $set: hubData },
      { upsert: true, returnDocument: 'after', runValidators: true }
    );
  }

  const agentEmail = 'agent@swiftparcel.com';
  const existingAgent = await Customer.findOne({ email: agentEmail });
  if (!existingAgent) {
    const hashedPassword = await bcrypt.hash('Agent@123', 10);
    await Customer.create({
      name: 'SwiftParcel Agent',
      email: agentEmail,
      password: hashedPassword,
      phone: '9876543210',
      role: 'agent',
    });
  }

  const customerEmail = 'customer@swiftparcel.com';
  const existingCustomer = await Customer.findOne({ email: customerEmail });
  if (!existingCustomer) {
    const hashedPassword = await bcrypt.hash('Customer@123', 10);
    await Customer.create({
      name: 'Demo Customer',
      email: customerEmail,
      password: hashedPassword,
      phone: '9123456780',
      role: 'customer',
    });
  }

  console.log('Seed completed: Hubs, Agent (agent@swiftparcel.com / Agent@123), and Demo Customer created.');
  await mongoose.disconnect();
};

seed().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await mongoose.disconnect();
  process.exit(1);
});
