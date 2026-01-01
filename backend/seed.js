const mongoose = require('mongoose');
const Product = require('./models/Product');
const User = require('./models/User');
const { initializeInventory } = require('./utils/inventoryService');

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/pizza-app');
    console.log('Connected to MongoDB');

    // Clear existing data
    await Product.deleteMany({});
    await User.deleteMany({});

    // Create admin user
    const adminUser = new User({
      name: 'Admin',
      email: 'admin@pizzaapp.com',
      password: 'admin123',
      role: 'admin',
      isEmailVerified: true
    });
    await adminUser.save();

    // Create pizza bases
    const bases = [
      { name: 'Thin Crust', category: 'base', price: 80, description: 'Classic thin and crispy base' },
      { name: 'Thick Crust', category: 'base', price: 90, description: 'Soft and thick base' },
      { name: 'Cheese Burst', category: 'base', price: 120, description: 'Base filled with cheese' },
      { name: 'Whole Wheat', category: 'base', price: 100, description: 'Healthy whole wheat base' },
      { name: 'Stuffed Crust', category: 'base', price: 110, description: 'Crust stuffed with cheese' }
    ];

    // Create sauces
    const sauces = [
      { name: 'Tomato Sauce', category: 'sauce', price: 30, description: 'Classic tomato sauce' },
      { name: 'BBQ Sauce', category: 'sauce', price: 35, description: 'Smoky BBQ sauce' },
      { name: 'White Sauce', category: 'sauce', price: 40, description: 'Creamy white sauce' },
      { name: 'Pesto Sauce', category: 'sauce', price: 45, description: 'Fresh basil pesto' },
      { name: 'Spicy Red Sauce', category: 'sauce', price: 35, description: 'Hot and spicy tomato sauce' }
    ];

    // Create cheeses
    const cheeses = [
      { name: 'Mozzarella', category: 'cheese', price: 50, description: 'Classic mozzarella cheese' },
      { name: 'Cheddar', category: 'cheese', price: 55, description: 'Sharp cheddar cheese' },
      { name: 'Parmesan', category: 'cheese', price: 60, description: 'Aged parmesan cheese' },
      { name: 'Feta', category: 'cheese', price: 65, description: 'Greek feta cheese' },
      { name: 'Ricotta', category: 'cheese', price: 55, description: 'Creamy ricotta cheese' }
    ];

    // Create veggies
    const veggies = [
      { name: 'Bell Peppers', category: 'veggie', price: 20, description: 'Fresh bell peppers' },
      { name: 'Onions', category: 'veggie', price: 15, description: 'Fresh onions' },
      { name: 'Mushrooms', category: 'veggie', price: 25, description: 'Fresh mushrooms' },
      { name: 'Olives', category: 'veggie', price: 30, description: 'Black olives' },
      { name: 'Tomatoes', category: 'veggie', price: 20, description: 'Fresh tomatoes' },
      { name: 'Jalapenos', category: 'veggie', price: 25, description: 'Spicy jalapenos' },
      { name: 'Corn', category: 'veggie', price: 20, description: 'Sweet corn kernels' },
      { name: 'Spinach', category: 'veggie', price: 25, description: 'Fresh spinach leaves' }
    ];

    // Create meats
    const meats = [
      { name: 'Pepperoni', category: 'meat', price: 40, description: 'Classic pepperoni' },
      { name: 'Chicken', category: 'meat', price: 45, description: 'Grilled chicken pieces' },
      { name: 'Bacon', category: 'meat', price: 50, description: 'Crispy bacon bits' },
      { name: 'Sausage', category: 'meat', price: 45, description: 'Italian sausage' },
      { name: 'Ham', category: 'meat', price: 40, description: 'Diced ham' }
    ];

    // Insert all products
    await Product.insertMany([...bases, ...sauces, ...cheeses, ...veggies, ...meats]);

    // Initialize inventory
    await initializeInventory();

    console.log('Database seeded successfully!');
    console.log('Admin login: admin@pizzaapp.com / admin123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
