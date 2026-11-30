import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { AdminUser } from '../models/AdminUser.js';
import { Product } from '../models/Product.js';
import { Discount } from '../models/Discount.js';
import { Customer } from '../models/Customer.js';
import { Order } from '../models/Order.js';
import { StoreSettings } from '../models/StoreSettings.js';
import { seedProducts, seedDiscounts, seedCustomers, seedOrders } from './seedData.js';

const importData = async () => {
  try {
    await connectDB();

    await Promise.all([
      AdminUser.deleteMany(),
      Product.deleteMany(),
      Discount.deleteMany(),
      Customer.deleteMany(),
      Order.deleteMany(),
      StoreSettings.deleteMany(),
    ]);

    await AdminUser.create({
      name: process.env.ADMIN_NAME || 'Estkhar Ansari',
      email: process.env.ADMIN_EMAIL || 'admin@nepalfashionktm.com',
      password: process.env.ADMIN_PASSWORD || 'admin123',
      role: 'Super Admin',
    });

    await StoreSettings.create({ key: 'default' });
    const createdProducts = await Product.insertMany(seedProducts);

    // Link productId references on seeded orders
    const productBySlug = Object.fromEntries(createdProducts.map((p) => [p.slug, p._id]));
    const enrichedOrders = seedOrders.map((order) => ({
      ...order,
      items: order.items.map((item) => ({
        ...item,
        productId: productBySlug[item.slug],
      })),
    }));

    await Discount.insertMany(seedDiscounts);
    for (const cust of seedCustomers) {
      await Customer.create(cust);
    }
    await Order.insertMany(enrichedOrders);

    console.log('Seed data imported successfully!');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`Seed import error: ${error.message}`);
    process.exit(1);
  }
};

const destroyData = async () => {
  try {
    await connectDB();

    await Promise.all([
      AdminUser.deleteMany(),
      Product.deleteMany(),
      Discount.deleteMany(),
      Customer.deleteMany(),
      Order.deleteMany(),
      StoreSettings.deleteMany(),
    ]);

    console.log('All collections cleared.');
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error(`Seed destroy error: ${error.message}`);
    process.exit(1);
  }
};

if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
