require('dotenv').config();
const mongoose = require('mongoose');
const productModel = require('../src/models/product.model.js');

const foodProducts = [
    {
        name: "Oreo Biscuits",
        price: 200,
        image: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=500&auto=format&fit=crop&q=60"
    },
    {
        name: "Potato Chips",
        price: 150,
        image: "https://images.unsplash.com/photo-1566478431376-787040fd1728?w=500&auto=format&fit=crop&q=60"
    },
    {
        name: "Orange Juice",
        price: 250,
        image: "https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=500&auto=format&fit=crop&q=60"
    },
    {
        name: "Chocolate Bar",
        price: 300,
        image: "https://images.unsplash.com/photo-1549007994-cb92ca818bc6?w=500&auto=format&fit=crop&q=60"
    },
    {
        name: "Healthy Muesli",
        price: 450,
        image: "https://images.unsplash.com/photo-1517881917431-1355499739c7?w=500&auto=format&fit=crop&q=60"
    },
    {
        name: "Organic Honey",
        price: 600,
        image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=500&auto=format&fit=crop&q=60"
    }
];

async function seedProducts() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log("Connected to DB successfully.");

        // Clear existing products
        const deleteRes = await productModel.deleteMany({});
        console.log(`Cleared ${deleteRes.deletedCount} existing products.`);

        // Insert new products
        const insertRes = await productModel.insertMany(foodProducts);
        console.log(`Successfully seeded ${insertRes.length} new food products!`);

        await mongoose.disconnect();
        process.exit(0);
    } catch (err) {
        console.error("Error seeding products:", err);
        process.exit(1);
    }
}

seedProducts();
