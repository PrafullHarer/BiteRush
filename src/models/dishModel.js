const mongoose = require('mongoose');

const SPICE_LEVELS = ['Mild', 'Medium', 'Spicy', 'Extra Spicy'];

const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  cuisine: { type: String, required: true },
  rating: { type: Number, default: 4.5 },
  deliveryTime: { type: String, default: '25-30 mins' },
  priceForTwo: { type: Number, default: 400 },
  location: { type: String, default: 'City Center' },
  emoji: { type: String, default: '🍽️' },
  image: { type: String, default: '' },
  offer: { type: String, default: '20% OFF up to ₹100' },
  isPureVeg: { type: Boolean, default: false }
}, { bufferCommands: false });

const dishSchema = new mongoose.Schema({
  restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: false },
  restaurantName: { type: String, default: 'BiteRush Kitchen' },
  name: { type: String, required: true },
  description: { type: String, default: 'Freshly prepared with authentic spices.' },
  emoji: { type: String, default: '🍛' },
  image: { type: String, default: '' },
  price: { type: Number, required: true },
  category: { type: String, default: 'Recommended' },
  isVeg: { type: Boolean, default: true },
  defaultSpiceLevel: { type: String, enum: SPICE_LEVELS, default: 'Medium' }
}, { bufferCommands: false });

const orderSchema = new mongoose.Schema({
  userId: { type: String, required: true, index: true },
  userEmail: { type: String, lowercase: true, trim: true, default: '' },
  restaurantName: { type: String, default: 'BiteRush' },
  items: [{
    dishId: String,
    restaurantName: String,
    name: String,
    price: Number,
    spiceLevel: { type: String, default: 'Medium' },
    quantity: { type: Number, default: 1 }
  }],
  totalAmount: { type: Number, required: true },
  deliveryAddress: {
    label: { type: String, default: 'Home' },
    street: { type: String, required: true },
    city: { type: String, required: true },
    pincode: { type: String, required: true },
    landmark: { type: String, default: '' }
  },
  orderNote: { type: String, trim: true, default: '' },
  status: { type: String, default: 'Placed' }
}, {
  timestamps: true,
  bufferCommands: false
});

const Restaurant = mongoose.models.Restaurant || mongoose.model('Restaurant', restaurantSchema);
const Dish = mongoose.models.Dish || mongoose.model('Dish', dishSchema);
const Order = mongoose.models.Order || mongoose.model('Order', orderSchema);

const PHOTOS = {
  butterChicken: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=600&q=80',
  paneer: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=600&q=80',
  dal: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=600&q=80',
  tandoori: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=600&q=80',
  biryani: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=600&q=80',
  vegBiryani: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=600&q=80',
  dosa: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=600&q=80',
  idli: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=600&q=80',
  coffee: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80',
  chole: 'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=600&q=80',
  momos: 'https://images.unsplash.com/photo-1534422298391-e4f8c172dddb?auto=format&fit=crop&w=600&q=80',
  samosa: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=600&q=80',
  pavBhaji: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?auto=format&fit=crop&w=600&q=80',
  pizza: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
  burger: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
  tacos: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=600&q=80',
  fries: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=600&q=80',
  thali: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=600&q=80',
  seafood: 'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=600&q=80',
  noodles: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?auto=format&fit=crop&w=600&q=80',
  rolls: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=600&q=80',
  sweets: 'https://images.unsplash.com/photo-1605197161470-5d2a9af0ac7e?auto=format&fit=crop&w=600&q=80',
  chai: 'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=600&q=80',
  salad: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80',
  pasta: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=600&q=80',
  kebab: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=600&q=80',
  paratha: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?auto=format&fit=crop&w=600&q=80',
  sandwich: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=600&q=80'
};

const RESTAURANTS_SEED = [
  {
    name: 'Spice Garden',
    cuisine: 'North Indian, Mughlai, Tandoor',
    rating: 4.6,
    deliveryTime: '25-30 mins',
    priceForTwo: 500,
    location: 'Indiranagar',
    emoji: '🍛',
    image: PHOTOS.butterChicken,
    offer: 'FLAT ₹100 OFF above ₹399',
    isPureVeg: false,
    dishes: [
      { name: 'Butter Chicken', description: 'Creamy tomato gravy with tender char-grilled chicken.', emoji: '🍗', image: PHOTOS.butterChicken, price: 329, category: 'Main Course', isVeg: false, defaultSpiceLevel: 'Medium' },
      { name: 'Paneer Tikka Masala', description: 'Smoky cottage cheese cubes simmered in spiced onion-tomato gravy.', emoji: '🧀', image: PHOTOS.paneer, price: 279, category: 'Main Course', isVeg: true, defaultSpiceLevel: 'Medium' },
      { name: 'Dal Makhani & Garlic Naan', description: 'Slow-cooked black lentils finished with butter, served with 2 garlic naans.', emoji: '🍲', image: PHOTOS.dal, price: 249, category: 'Combos', isVeg: true, defaultSpiceLevel: 'Mild' },
      { name: 'Tandoori Chicken (Half)', description: 'Classic yogurt and spice marinated chicken roasted in clay oven.', emoji: '🍖', image: PHOTOS.tandoori, price: 289, category: 'Starters', isVeg: false, defaultSpiceLevel: 'Spicy' }
    ]
  },
  {
    name: "Nizam's Biryani House",
    cuisine: 'Hyderabadi, Biryani, Kebabs',
    rating: 4.7,
    deliveryTime: '30-35 mins',
    priceForTwo: 450,
    location: 'Koramangala',
    emoji: '🥘',
    image: PHOTOS.biryani,
    offer: '20% OFF up to ₹120',
    isPureVeg: false,
    dishes: [
      { name: 'Hyderabadi Chicken Biryani', description: 'Aromatic basmati rice layered with saffron and dum-cooked chicken.', emoji: '🍛', image: PHOTOS.biryani, price: 299, category: 'Biryani', isVeg: false, defaultSpiceLevel: 'Spicy' },
      { name: 'Veg Dum Biryani', description: 'Long-grain basmati rice slow cooked with garden vegetables and mint.', emoji: '🍚', image: PHOTOS.vegBiryani, price: 239, category: 'Biryani', isVeg: true, defaultSpiceLevel: 'Medium' },
      { name: 'Chicken 65', description: 'Crispy curry-leaf tossed spicy southern fried chicken bites.', emoji: '🌶️', image: PHOTOS.tandoori, price: 249, category: 'Starters', isVeg: false, defaultSpiceLevel: 'Extra Spicy' },
      { name: 'Mirchi Ka Salan & Raita', description: 'Traditional peanut-sesame chili curry paired with cooling raita.', emoji: '🥣', image: PHOTOS.dal, price: 89, category: 'Sides', isVeg: true, defaultSpiceLevel: 'Medium' }
    ]
  },
  {
    name: 'Dakshin Express',
    cuisine: 'South Indian, Dosa, Filter Coffee',
    rating: 4.5,
    deliveryTime: '20-25 mins',
    priceForTwo: 300,
    location: 'Jayanagar',
    emoji: '🥞',
    image: PHOTOS.dosa,
    offer: 'FREE Delivery on ₹199+',
    isPureVeg: true,
    dishes: [
      { name: 'Masala Dosa', description: 'Crispy golden crepe stuffed with spiced potato masala, coconut chutney & sambar.', emoji: '🥞', image: PHOTOS.dosa, price: 149, category: 'Dosa', isVeg: true, defaultSpiceLevel: 'Medium' },
      { name: 'Ghee Roast Podi Dosa', description: 'Crisp dosa roasted in pure cow ghee and dusted with gun-powder podi.', emoji: '🧈', image: PHOTOS.dosa, price: 179, category: 'Dosa', isVeg: true, defaultSpiceLevel: 'Spicy' },
      { name: 'Idli Sambar (4 pcs)', description: 'Steamed fluffy rice cakes served with piping hot tiffin sambar.', emoji: '⚪', image: PHOTOS.idli, price: 109, category: 'Tiffins', isVeg: true, defaultSpiceLevel: 'Mild' },
      { name: 'Madras Filter Coffee', description: 'Authentic frothy South Indian decoction coffee.', emoji: '☕', image: PHOTOS.coffee, price: 69, category: 'Beverages', isVeg: true, defaultSpiceLevel: 'Mild' }
    ]
  },
  {
    name: 'Dilli Street Kitchen',
    cuisine: 'Street Food, Chaat, Momos',
    rating: 4.4,
    deliveryTime: '20-25 mins',
    priceForTwo: 250,
    location: 'HSR Layout',
    emoji: '🥟',
    image: PHOTOS.chole,
    offer: 'FLAT ₹50 OFF above ₹249',
    isPureVeg: true,
    dishes: [
      { name: 'Chole Bhature', description: 'Fluffy puffed bhaturas paired with tangy Amritsari chickpea curry.', emoji: '🫓', image: PHOTOS.chole, price: 169, category: 'North Street', isVeg: true, defaultSpiceLevel: 'Spicy' },
      { name: 'Veg Momos (8 pcs)', description: 'Steamed dumplings filled with seasoned veggies and fiery red chutney.', emoji: '🥟', image: PHOTOS.momos, price: 129, category: 'Momos', isVeg: true, defaultSpiceLevel: 'Spicy' },
      { name: 'Samosa Chaat', description: 'Crushed crispy samosas topped with yogurt, tamarind, and mint chutneys.', emoji: '🔺', image: PHOTOS.samosa, price: 99, category: 'Chaat', isVeg: true, defaultSpiceLevel: 'Medium' },
      { name: 'Mumbai Pav Bhaji', description: 'Buttery mashed vegetable bhaji served with 2 toasted ladi pavs.', emoji: '🍞', image: PHOTOS.pavBhaji, price: 159, category: 'Street Specials', isVeg: true, defaultSpiceLevel: 'Medium' }
    ]
  },
  {
    name: 'Crust & Patty Co.',
    cuisine: 'Pizzas, Burgers, Fast Food',
    rating: 4.5,
    deliveryTime: '25-30 mins',
    priceForTwo: 400,
    location: 'MG Road',
    emoji: '🍕',
    image: PHOTOS.pizza,
    offer: 'Buy 1 Get 1 on Sides',
    isPureVeg: false,
    dishes: [
      { name: 'Cheesy Pizza', description: 'Stone-baked crust loaded with mozzarella, herbs, and tangy marinara.', emoji: '🍕', image: PHOTOS.pizza, price: 299, category: 'Pizzas', isVeg: true, defaultSpiceLevel: 'Mild' },
      { name: 'Double Burger', description: 'Double smash patty with melted cheddar, crisp lettuce, and house sauce.', emoji: '🍔', image: PHOTOS.burger, price: 199, category: 'Burgers', isVeg: false, defaultSpiceLevel: 'Medium' },
      { name: 'Crispy Tacos', description: 'Crunchy corn shells stuffed with spiced beans, salsa, and cheese.', emoji: '🌮', image: PHOTOS.tacos, price: 149, category: 'Sides', isVeg: true, defaultSpiceLevel: 'Spicy' },
      { name: 'Peri Peri Fries', description: 'Golden fries tossed in zesty African peri-peri seasoning.', emoji: '🍟', image: PHOTOS.fries, price: 119, category: 'Sides', isVeg: true, defaultSpiceLevel: 'Spicy' }
    ]
  },
  {
    name: 'Royal Rajputana',
    cuisine: 'Rajasthani, Thali, North Indian',
    rating: 4.6,
    deliveryTime: '30-35 mins',
    priceForTwo: 550,
    location: 'Whitefield',
    emoji: '👑',
    image: PHOTOS.thali,
    offer: '15% OFF on Thalis',
    isPureVeg: true,
    dishes: [
      { name: 'Dal Baati Churma', description: 'Baked wheat baatis dipped in pure ghee with panchmel dal and sweet churma.', emoji: '🥣', image: PHOTOS.thali, price: 299, category: 'Specials', isVeg: true, defaultSpiceLevel: 'Medium' },
      { name: 'Gatte Ki Sabzi & Roti', description: 'Gram flour dumplings simmered in spiced yogurt gravy with 2 rotis.', emoji: '🫓', image: PHOTOS.dal, price: 229, category: 'Main Course', isVeg: true, defaultSpiceLevel: 'Spicy' },
      { name: 'Ker Sangri', description: 'Traditional Rajasthani desert beans & berries stir-fried with spices.', emoji: '🌶️', image: PHOTOS.paneer, price: 249, category: 'Main Course', isVeg: true, defaultSpiceLevel: 'Spicy' },
      { name: 'Kesar Lassi', description: 'Thick churned yogurt drink topped with saffron strands and pistachios.', emoji: '🥛', image: PHOTOS.chai, price: 89, category: 'Beverages', isVeg: true, defaultSpiceLevel: 'Mild' }
    ]
  },
  {
    name: 'Coastal Curry Co.',
    cuisine: 'Seafood, Mangalorean, Kerala',
    rating: 4.7,
    deliveryTime: '30-35 mins',
    priceForTwo: 650,
    location: 'Bellandur',
    emoji: '🐟',
    image: PHOTOS.seafood,
    offer: 'FLAT ₹120 OFF above ₹499',
    isPureVeg: false,
    dishes: [
      { name: 'Malabar Fish Curry & Appam', description: 'Tangy coconut-tamarind fish curry paired with 2 lacy appams.', emoji: '🐟', image: PHOTOS.seafood, price: 369, category: 'Seafood', isVeg: false, defaultSpiceLevel: 'Spicy' },
      { name: 'Prawn Ghee Roast', description: 'Juicy prawns roasted in aromatic Mangalorean red chilli ghee masala.', emoji: '🍤', image: PHOTOS.seafood, price: 419, category: 'Starters', isVeg: false, defaultSpiceLevel: 'Extra Spicy' },
      { name: 'Chicken Sukka & Neer Dosa', description: 'Dry roasted spiced chicken served with 3 soft rice-crepe neer dosas.', emoji: '🍗', image: PHOTOS.butterChicken, price: 319, category: 'Combos', isVeg: false, defaultSpiceLevel: 'Spicy' },
      { name: 'Veg Stew & Appam', description: 'Mildly spiced coconut milk vegetable stew with 2 appams.', emoji: '🥥', image: PHOTOS.dosa, price: 239, category: 'Main Course', isVeg: true, defaultSpiceLevel: 'Mild' }
    ]
  },
  {
    name: 'Wok & Dragon',
    cuisine: 'Chinese, Asian, Noodles',
    rating: 4.4,
    deliveryTime: '25-30 mins',
    priceForTwo: 400,
    location: 'Marathahalli',
    emoji: '🥡',
    image: PHOTOS.noodles,
    offer: '20% OFF up to ₹100',
    isPureVeg: false,
    dishes: [
      { name: 'Schezwan Hakka Noodles', description: 'Wok-tossed noodles with crunchy veggies and fiery Schezwan sauce.', emoji: '🍜', image: PHOTOS.noodles, price: 199, category: 'Noodles', isVeg: true, defaultSpiceLevel: 'Spicy' },
      { name: 'Chilli Chicken Dry', description: 'Crispy chicken tossed with bell peppers, green chillies, and soy glaze.', emoji: '🍗', image: PHOTOS.tandoori, price: 269, category: 'Starters', isVeg: false, defaultSpiceLevel: 'Extra Spicy' },
      { name: 'Veg Manchurian Gravy', description: 'Crispy vegetable balls simmered in savory garlic-soy Manchurian sauce.', emoji: '🥢', image: PHOTOS.noodles, price: 209, category: 'Main Course', isVeg: true, defaultSpiceLevel: 'Medium' },
      { name: 'Crispy Honey Chilli Potato', description: 'Golden potato fingers glazed in sweet and spicy sesame honey sauce.', emoji: '🍟', image: PHOTOS.fries, price: 179, category: 'Starters', isVeg: true, defaultSpiceLevel: 'Medium' }
    ]
  },
  {
    name: 'Kathi & Kebab Junction',
    cuisine: 'Rolls, Kebabs, Mughlai',
    rating: 4.5,
    deliveryTime: '20-25 mins',
    priceForTwo: 300,
    location: 'BTM Layout',
    emoji: '🌯',
    image: PHOTOS.rolls,
    offer: 'FREE Roll on ₹399+',
    isPureVeg: false,
    dishes: [
      { name: 'Double Chicken Kathi Roll', description: 'Flaky paratha wrapped around double-stuffed smoky tikka chicken and mint chutney.', emoji: '🌯', image: PHOTOS.rolls, price: 189, category: 'Rolls', isVeg: false, defaultSpiceLevel: 'Spicy' },
      { name: 'Paneer Tikka Roll', description: 'Char-grilled paneer tikka rolled with pickled onions and tangy sauce.', emoji: '🧀', image: PHOTOS.rolls, price: 169, category: 'Rolls', isVeg: true, defaultSpiceLevel: 'Medium' },
      { name: 'Mutton Seekh Kebab (4 pcs)', description: 'Juicy minced lamb skewers grilled over charcoal with aromatic spices.', emoji: '🍢', image: PHOTOS.kebab, price: 299, category: 'Kebabs', isVeg: false, defaultSpiceLevel: 'Spicy' },
      { name: 'Mint Chaas', description: 'Refreshing spiced buttermilk tempered with roasted cumin and mint.', emoji: '🥤', image: PHOTOS.chai, price: 59, category: 'Beverages', isVeg: true, defaultSpiceLevel: 'Mild' }
    ]
  },
  {
    name: 'Mithai & Chai Mahal',
    cuisine: 'Sweets, Desserts, Snacks',
    rating: 4.8,
    deliveryTime: '20-25 mins',
    priceForTwo: 250,
    location: 'Malleshwaram',
    emoji: '🍮',
    image: PHOTOS.sweets,
    offer: '10% OFF on Sweet Boxes',
    isPureVeg: true,
    dishes: [
      { name: 'Hot Gulab Jamun (4 pcs)', description: 'Soft khoya dumplings soaked in warm cardamom-rose sugar syrup.', emoji: '🍮', image: PHOTOS.sweets, price: 99, category: 'Desserts', isVeg: true, defaultSpiceLevel: 'Mild' },
      { name: 'Rasmalai (2 pcs)', description: 'Delicate cottage cheese patties chilled in saffron-pistachio milk.', emoji: '🍨', image: PHOTOS.sweets, price: 129, category: 'Desserts', isVeg: true, defaultSpiceLevel: 'Mild' },
      { name: 'Kaju Katli Box (250g)', description: 'Classic diamond-cut cashew fudge topped with edible silver leaf.', emoji: '💎', image: PHOTOS.sweets, price: 299, category: 'Sweets', isVeg: true, defaultSpiceLevel: 'Mild' },
      { name: 'Masala Kulhad Chai', description: 'Aromatic ginger-cardamom milk tea served hot.', emoji: '☕', image: PHOTOS.chai, price: 49, category: 'Beverages', isVeg: true, defaultSpiceLevel: 'Mild' }
    ]
  },
  {
    name: 'Tandoor Nights',
    cuisine: 'Mughlai, Kebabs, North Indian',
    rating: 4.6,
    deliveryTime: '25-30 mins',
    priceForTwo: 550,
    location: 'HSR Layout',
    emoji: '🔥',
    image: PHOTOS.kebab,
    offer: 'FLAT ₹100 OFF above ₹499',
    isPureVeg: false,
    dishes: [
      { name: 'Mutton Rogan Josh', description: 'Slow-braised Kashmiri lamb curry with aromatic whole spices.', emoji: '🍖', image: PHOTOS.butterChicken, price: 369, category: 'Main Course', isVeg: false, defaultSpiceLevel: 'Spicy' },
      { name: 'Chicken Malai Tikka', description: 'Melt-in-mouth cream and cheese marinated chicken skewers.', emoji: '🍢', image: PHOTOS.kebab, price: 299, category: 'Kebabs', isVeg: false, defaultSpiceLevel: 'Mild' },
      { name: 'Garlic Butter Naan (2 pcs)', description: 'Tandoor-baked leavened flatbread brushed with garlic butter.', emoji: '🫓', image: PHOTOS.paratha, price: 89, category: 'Breads', isVeg: true, defaultSpiceLevel: 'Mild' },
      { name: 'Jeera Rice', description: 'Fragrant basmati rice tempered with roasted cumin seeds.', emoji: '🍚', image: PHOTOS.vegBiryani, price: 149, category: 'Rice', isVeg: true, defaultSpiceLevel: 'Mild' }
    ]
  },
  {
    name: 'Bombay Pav & Vada',
    cuisine: 'Mumbai Street Food, Snacks',
    rating: 4.5,
    deliveryTime: '20-25 mins',
    priceForTwo: 200,
    location: 'Indiranagar',
    emoji: '🍔',
    image: PHOTOS.pavBhaji,
    offer: 'FREE Vada Pav on ₹299+',
    isPureVeg: true,
    dishes: [
      { name: 'Classic Vada Pav (2 pcs)', description: 'Crispy spiced potato batata vada tucked in soft pav with garlic chutney.', emoji: '🍔', image: PHOTOS.pavBhaji, price: 79, category: 'Street Food', isVeg: true, defaultSpiceLevel: 'Spicy' },
      { name: 'Cheese Burst Pav Bhaji', description: 'Rich vegetable bhaji topped with melted mozzarella and buttered pav.', emoji: '🧀', image: PHOTOS.pavBhaji, price: 189, category: 'Specials', isVeg: true, defaultSpiceLevel: 'Medium' },
      { name: 'Kutchi Dabeli (2 pcs)', description: 'Sweet and spicy potato-filled pav garnished with pomegranate and sev.', emoji: '🥙', image: PHOTOS.samosa, price: 89, category: 'Street Food', isVeg: true, defaultSpiceLevel: 'Medium' },
      { name: 'Kokum Sharbat', description: 'Cooling coastal kokum cooler with roasted cumin.', emoji: '🥤', image: PHOTOS.coffee, price: 59, category: 'Beverages', isVeg: true, defaultSpiceLevel: 'Mild' }
    ]
  },
  {
    name: 'Punjabi Dhaba Express',
    cuisine: 'Punjabi, Parathas, Lassi',
    rating: 4.6,
    deliveryTime: '25-30 mins',
    priceForTwo: 350,
    location: 'Koramangala',
    emoji: '🫓',
    image: PHOTOS.paratha,
    offer: '20% OFF on Combos',
    isPureVeg: true,
    dishes: [
      { name: 'Aloo Paratha with Curd', description: 'Stuffed spiced potato flatbread served with white butter, curd & pickle.', emoji: '🫓', image: PHOTOS.paratha, price: 129, category: 'Parathas', isVeg: true, defaultSpiceLevel: 'Medium' },
      { name: 'Paneer Paratha', description: 'Generously stuffed grated paneer paratha cooked on tawa with ghee.', emoji: '🧀', image: PHOTOS.paratha, price: 159, category: 'Parathas', isVeg: true, defaultSpiceLevel: 'Medium' },
      { name: 'Sarson Da Saag & Makki Roti', description: 'Winter-special mustard greens curry paired with 2 cornmeal rotis.', emoji: '🥬', image: PHOTOS.thali, price: 259, category: 'Main Course', isVeg: true, defaultSpiceLevel: 'Medium' },
      { name: 'Patiala Sweet Lassi', description: 'Rich creamy Punjabi lassi topped with malai.', emoji: '🥛', image: PHOTOS.chai, price: 99, category: 'Beverages', isVeg: true, defaultSpiceLevel: 'Mild' }
    ]
  },
  {
    name: 'Chettinad Spice Kitchen',
    cuisine: 'Chettinad, South Indian',
    rating: 4.7,
    deliveryTime: '30-35 mins',
    priceForTwo: 500,
    location: 'JP Nagar',
    emoji: '🌶️',
    image: PHOTOS.tandoori,
    offer: 'FLAT ₹75 OFF above ₹349',
    isPureVeg: false,
    dishes: [
      { name: 'Chicken Chettinad Curry', description: 'Fiery roasted-coconut and black peppercorn chicken curry.', emoji: '🍗', image: PHOTOS.butterChicken, price: 319, category: 'Main Course', isVeg: false, defaultSpiceLevel: 'Extra Spicy' },
      { name: 'Mutton Pepper Fry', description: 'Tender boneless mutton tossed with crushed black pepper and curry leaves.', emoji: '🍖', image: PHOTOS.kebab, price: 379, category: 'Starters', isVeg: false, defaultSpiceLevel: 'Extra Spicy' },
      { name: 'Malabar Parotta & Salna', description: '2 flaky layered parottas served with aromatic Chettinad salna.', emoji: '🫓', image: PHOTOS.paratha, price: 149, category: 'Combos', isVeg: true, defaultSpiceLevel: 'Spicy' },
      { name: 'Egg Kothu Parotta', description: 'Minced parotta stir-fried on iron griddle with eggs, onions, and spices.', emoji: '🍳', image: PHOTOS.noodles, price: 199, category: 'Specials', isVeg: false, defaultSpiceLevel: 'Spicy' }
    ]
  },
  {
    name: 'Kolkata Kathi & Biryani',
    cuisine: 'Bengali, Rolls, Biryani',
    rating: 4.5,
    deliveryTime: '30-35 mins',
    priceForTwo: 450,
    location: 'Electronic City',
    emoji: '🍛',
    image: PHOTOS.vegBiryani,
    offer: '15% OFF up to ₹90',
    isPureVeg: false,
    dishes: [
      { name: 'Kolkata Chicken Biryani', description: 'Fragrant rice with saffron, tender chicken, and classic spiced aloo.', emoji: '🍛', image: PHOTOS.biryani, price: 279, category: 'Biryani', isVeg: false, defaultSpiceLevel: 'Medium' },
      { name: 'Kosha Mangsho', description: 'Slow-cooked Bengali mutton curry caramelized with onions and mustard oil.', emoji: '🍖', image: PHOTOS.butterChicken, price: 369, category: 'Main Course', isVeg: false, defaultSpiceLevel: 'Spicy' },
      { name: 'Egg Chicken Roll', description: 'Crispy egg-coated paratha stuffed with spiced chicken and onions.', emoji: '🌯', image: PHOTOS.rolls, price: 169, category: 'Rolls', isVeg: false, defaultSpiceLevel: 'Medium' },
      { name: 'Mishti Doi', description: 'Traditional caramelized sweet yogurt set in earthen pot.', emoji: '🍮', image: PHOTOS.sweets, price: 79, category: 'Desserts', isVeg: true, defaultSpiceLevel: 'Mild' }
    ]
  },
  {
    name: 'Green Bowl Salads',
    cuisine: 'Healthy, Salads, Smoothies',
    rating: 4.6,
    deliveryTime: '20-25 mins',
    priceForTwo: 450,
    location: 'Sadashivanagar',
    emoji: '🥗',
    image: PHOTOS.salad,
    offer: 'FREE Smoothie on ₹499+',
    isPureVeg: true,
    dishes: [
      { name: 'Paneer Quinoa Power Bowl', description: 'Grilled herb paneer over quinoa, greens, roasted peppers, and tahini.', emoji: '🥗', image: PHOTOS.salad, price: 259, category: 'Bowls', isVeg: true, defaultSpiceLevel: 'Mild' },
      { name: 'Mediterranean Chickpea Salad', description: 'Crisp cucumbers, olives, cherry tomatoes, chickpeas, and lemon dressing.', emoji: '🥙', image: PHOTOS.salad, price: 229, category: 'Salads', isVeg: true, defaultSpiceLevel: 'Mild' },
      { name: 'Avocado Peanut Smoothie', description: 'Creamy protein-rich blend of avocado, roasted peanut butter, and dates.', emoji: '🥑', image: PHOTOS.coffee, price: 169, category: 'Beverages', isVeg: true, defaultSpiceLevel: 'Mild' },
      { name: 'Roasted Pumpkin Soup', description: 'Velvety roasted pumpkin soup finished with toasted pumpkin seeds.', emoji: '🥣', image: PHOTOS.dal, price: 149, category: 'Soups', isVeg: true, defaultSpiceLevel: 'Mild' }
    ]
  },
  {
    name: 'Napoli Woodfired Pizzeria',
    cuisine: 'Italian, Woodfired Pizza, Pasta',
    rating: 4.7,
    deliveryTime: '25-30 mins',
    priceForTwo: 600,
    location: 'Lavelle Road',
    emoji: '🍕',
    image: PHOTOS.pasta,
    offer: 'FLAT ₹150 OFF above ₹599',
    isPureVeg: true,
    dishes: [
      { name: 'Margherita Burrata Pizza', description: 'San Marzano tomato base topped with fresh basil and creamy burrata.', emoji: '🍕', image: PHOTOS.pizza, price: 349, category: 'Pizzas', isVeg: true, defaultSpiceLevel: 'Mild' },
      { name: 'Peri Peri Paneer Pizza', description: 'Woodfired crust with spicy peri-peri paneer, bell peppers, and jalapenos.', emoji: '🍕', image: PHOTOS.pizza, price: 379, category: 'Pizzas', isVeg: true, defaultSpiceLevel: 'Spicy' },
      { name: 'Creamy Alfredo Penne', description: 'Al dente penne pasta tossed in parmesan garlic cream sauce with olives.', emoji: '🍝', image: PHOTOS.pasta, price: 289, category: 'Pasta', isVeg: true, defaultSpiceLevel: 'Mild' },
      { name: 'Garlic Breadsticks', description: 'Warm oven-baked breadsticks brushed with herb garlic butter.', emoji: '🥖', image: PHOTOS.sandwich, price: 139, category: 'Sides', isVeg: true, defaultSpiceLevel: 'Mild' }
    ]
  },
  {
    name: 'The Momos Factory',
    cuisine: 'Tibetan, Momos, Thukpa',
    rating: 4.4,
    deliveryTime: '20-25 mins',
    priceForTwo: 280,
    location: 'Kammanahalli',
    emoji: '🥟',
    image: PHOTOS.momos,
    offer: '20% OFF up to ₹80',
    isPureVeg: false,
    dishes: [
      { name: 'Tandoori Chicken Momos (8 pcs)', description: 'Char-grilled smoky chicken momos coated in tandoori masala.', emoji: '🥟', image: PHOTOS.momos, price: 189, category: 'Momos', isVeg: false, defaultSpiceLevel: 'Spicy' },
      { name: 'Kurkure Veg Momos (8 pcs)', description: 'Crunchy crumb-fried vegetable momos served with spicy mayo.', emoji: '🥟', image: PHOTOS.momos, price: 159, category: 'Momos', isVeg: true, defaultSpiceLevel: 'Medium' },
      { name: 'Himalayan Veg Thukpa', description: 'Hearty Tibetan noodle soup loaded with fresh vegetables and ginger.', emoji: '🍜', image: PHOTOS.noodles, price: 179, category: 'Soups', isVeg: true, defaultSpiceLevel: 'Medium' },
      { name: 'Chilli Garlic Dip Bowl', description: 'Signature fiery Tibetan red chilli garlic dipping sauce.', emoji: '🌶️', image: PHOTOS.tacos, price: 49, category: 'Sides', isVeg: true, defaultSpiceLevel: 'Extra Spicy' }
    ]
  },
  {
    name: 'Biryani Blues & Co.',
    cuisine: 'Awadhi, Lucknowi Biryani, Kebabs',
    rating: 4.6,
    deliveryTime: '25-30 mins',
    priceForTwo: 500,
    location: 'Marathahalli',
    emoji: '🥘',
    image: PHOTOS.vegBiryani,
    offer: 'FLAT ₹100 OFF above ₹449',
    isPureVeg: false,
    dishes: [
      { name: 'Lucknowi Mutton Biryani', description: 'Subtly spiced Awadhi dum biryani with tender mutton and rose water.', emoji: '🍛', image: PHOTOS.biryani, price: 359, category: 'Biryani', isVeg: false, defaultSpiceLevel: 'Medium' },
      { name: 'Paneer Subz Biryani', description: 'Saffron basmati rice layered with marinated paneer and seasonal veggies.', emoji: '🍚', image: PHOTOS.vegBiryani, price: 259, category: 'Biryani', isVeg: true, defaultSpiceLevel: 'Medium' },
      { name: 'Galouti Kebab (4 pcs)', description: 'Melt-in-mouth spiced minced kebabs served on ulte tawe ka paratha.', emoji: '🍢', image: PHOTOS.kebab, price: 319, category: 'Kebabs', isVeg: false, defaultSpiceLevel: 'Medium' },
      { name: 'Shahi Tukda', description: 'Crisp fried bread soaked in saffron rabri and topped with nuts.', emoji: '🍮', image: PHOTOS.sweets, price: 129, category: 'Desserts', isVeg: true, defaultSpiceLevel: 'Mild' }
    ]
  },
  {
    name: 'Chai & Samosa Point',
    cuisine: 'Snacks, Tea, Sandwiches',
    rating: 4.5,
    deliveryTime: '15-20 mins',
    priceForTwo: 180,
    location: 'Rajajinagar',
    emoji: '☕',
    image: PHOTOS.samosa,
    offer: 'FREE Chai on ₹199+',
    isPureVeg: true,
    dishes: [
      { name: 'Punjabi Samosa (2 pcs)', description: 'Flaky golden pastry filled with spiced potatoes and green peas.', emoji: '🔺', image: PHOTOS.samosa, price: 59, category: 'Snacks', isVeg: true, defaultSpiceLevel: 'Medium' },
      { name: 'Bombay Masala Sandwich', description: 'Triple-layer grilled sandwich with potato masala, chutney, and cheese.', emoji: '🥪', image: PHOTOS.sandwich, price: 119, category: 'Sandwiches', isVeg: true, defaultSpiceLevel: 'Medium' },
      { name: 'Bun Maska & Irani Chai', description: 'Soft sweet bun slathered with butter paired with hot Irani chai.', emoji: '☕', image: PHOTOS.chai, price: 89, category: 'Combos', isVeg: true, defaultSpiceLevel: 'Mild' },
      { name: 'Ginger Adrak Chai', description: 'Freshly brewed crushed ginger tea in a travel-safe flask.', emoji: '🍵', image: PHOTOS.chai, price: 45, category: 'Beverages', isVeg: true, defaultSpiceLevel: 'Mild' }
    ]
  }
];

const RUPEE_DISHES = RESTAURANTS_SEED.flatMap((r) =>
  r.dishes.map((d) => ({ ...d, restaurantName: r.name }))
);

const seedDishes = async () => {
  try {
    if (mongoose.connection.readyState !== 1) return;

    // Remove legacy orphan dishes without restaurantId so every dish belongs to a restaurant
    await Dish.deleteMany({ restaurantId: { $exists: false } });

    for (const rData of RESTAURANTS_SEED) {
      const restaurant = await Restaurant.findOneAndUpdate(
        { name: rData.name },
        {
          $set: {
            cuisine: rData.cuisine,
            rating: rData.rating,
            deliveryTime: rData.deliveryTime,
            priceForTwo: rData.priceForTwo,
            location: rData.location,
            emoji: rData.emoji,
            image: rData.image,
            offer: rData.offer,
            isPureVeg: rData.isPureVeg
          }
        },
        { upsert: true, returnDocument: 'after' }
      );

      for (const item of rData.dishes) {
        await Dish.findOneAndUpdate(
          { name: item.name, restaurantId: restaurant._id },
          {
            $set: {
              restaurantId: restaurant._id,
              restaurantName: restaurant.name,
              description: item.description,
              emoji: item.emoji,
              image: item.image,
              price: item.price,
              category: item.category,
              isVeg: item.isVeg,
              defaultSpiceLevel: item.defaultSpiceLevel
            }
          },
          { upsert: true, returnDocument: 'after' }
        );
      }
    }

    console.log(`[+] Synced ${RESTAURANTS_SEED.length} restaurants and ${RUPEE_DISHES.length} dishes in MongoDB.`);
  } catch (err) {
    console.error('[-] Seed Restaurants/Dishes Error:', err.message);
  }
};

module.exports = { Restaurant, Dish, Order, seedDishes, RESTAURANTS_SEED, RUPEE_DISHES, SPICE_LEVELS };
