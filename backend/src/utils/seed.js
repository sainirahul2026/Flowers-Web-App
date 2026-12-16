import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import Banner from '../models/Banner.js';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import CustomOrder from '../models/CustomOrder.js';
import { connectDB } from '../config/db.js';

const CATEGORIES = [
  {
    name: 'Fresh Flowers',
    slug: 'fresh-flowers',
    description: 'Daily farm-harvested seasonal stems arranged for effortless home elegance.',
    image: '/images/fresh-flowers.jpg',
    displayOrder: 1,
  },
  {
    name: 'Rose Flowers',
    slug: 'rose-flowers',
    description: 'Velvet garden roses, Ecuadorian stems, and blush David Austin varieties.',
    image: '/images/bouquet-roses.jpg',
    displayOrder: 2,
  },
  {
    name: 'Flower Bouquets',
    slug: 'flower-bouquets',
    description: 'Signature hand-tied couture bouquets wrapped in French linen & silk.',
    image: '/images/hero-floral.jpg',
    displayOrder: 3,
  },
  {
    name: 'Wedding Varmala',
    slug: 'wedding-varmala',
    description: 'Hand-strung heirloom Varmalas crafted from fragrant mogra, roses, and lotus.',
    image: '/images/wedding-varmala.jpg',
    displayOrder: 4,
  },
  {
    name: 'Bridal Garlands',
    slug: 'bridal-garlands',
    description: 'Auspicious bridal hair venis, jaimala pairs, and mandap floral garlands.',
    image: '/images/wedding-varmala.jpg',
    displayOrder: 5,
  },
  {
    name: 'Wedding Flower Jewellery',
    slug: 'wedding-flower-jewellery',
    description: 'Artisanal floral haathphool, maang tikka, jhumkas, and kaleere sets.',
    image: '/images/bridal-jewellery.jpg',
    displayOrder: 6,
  },
  {
    name: 'Birthday Flowers',
    slug: 'birthday-flowers',
    description: 'Joyful, vibrant floral gifts curated to celebrate another luminous year.',
    image: '/images/fresh-flowers.jpg',
    displayOrder: 7,
  },
  {
    name: 'Anniversary Flowers',
    slug: 'anniversary-flowers',
    description: 'Romantic long-stem roses and keepsake hatboxes for timeless milestones.',
    image: '/images/bouquet-roses.jpg',
    displayOrder: 8,
  },
  {
    name: 'Artificial Flowers',
    slug: 'artificial-flowers',
    description: 'Real-touch botanical silk orchids and peonies designed for lasting grace.',
    image: '/images/fresh-flowers.jpg',
    displayOrder: 9,
  },
  {
    name: 'Customized Flower Arrangements',
    slug: 'customized-flower-arrangements',
    description: 'Bespoke floral compositions tailored to your palette, vessel, and sentiment.',
    image: '/images/hero-floral.jpg',
    displayOrder: 10,
  },
  {
    name: 'Festival Decorations',
    slug: 'festival-decorations',
    description: 'Luminous marigold torans, jasmine curtains, and urli lotus installations.',
    image: '/images/festival-decor.jpg',
    displayOrder: 11,
  },
];

const seed = async () => {
  await connectDB();

  console.log('Clearing existing seed collections...');
  await Promise.all([
    Category.deleteMany({}),
    Product.deleteMany({}),
    Coupon.deleteMany({}),
    Banner.deleteMany({}),
    Review.deleteMany({}),
  ]);

  // Ensure demo accounts exist
  let admin = await User.findOne({ email: 'admin@bloomandbliss.com' });
  if (!admin) {
    admin = await User.create({
      name: 'Aria Kapoor (Atelier Admin)',
      email: 'admin@bloomandbliss.com',
      password: 'Admin@123',
      phone: '+91 98201 44550',
      role: 'admin',
    });
  }

  let customer = await User.findOne({ email: 'ananya@example.com' });
  if (!customer) {
    customer = await User.create({
      name: 'Ananya Sharma',
      email: 'ananya@example.com',
      password: 'Customer@123',
      phone: '+91 98765 43210',
      role: 'customer',
      addresses: [
        {
          label: 'Home',
          recipientName: 'Ananya Sharma',
          phone: '+91 98765 43210',
          street: '14 Gulmohar Enclave, Bandra West',
          city: 'Mumbai',
          state: 'Maharashtra',
          postalCode: '400050',
          country: 'India',
          isDefault: true,
        },
      ],
    });
  }

  const createdCategories = await Category.insertMany(CATEGORIES);
  const catMap = new Map(createdCategories.map((c) => [c.slug, c._id]));

  const productsData = [
    {
      name: 'Blush Garden Peony & Rose Atelier Bouquet',
      slug: 'blush-garden-peony-rose-atelier',
      sku: 'BB-BQT-001',
      shortDescription: '24 lush David Austin blush roses paired with white peonies and silver dollar eucalyptus.',
      description:
        'Hand-tied in our Mumbai atelier, this signature couture bouquet celebrates soft blush garden roses, ruffled white peonies, and fragrant eucalyptus stems, wrapped in heavyweight French linen paper with a rose-gold satin ribbon.',
      category: catMap.get('flower-bouquets'),
      price: 3499,
      compareAtPrice: 4199,
      images: [
        { url: '/images/bouquet-roses.jpg', alt: 'Blush rose hand-tied bouquet' },
        { url: '/images/hero-floral.jpg', alt: 'Peonies and garden roses' },
      ],
      stock: 28,
      occasions: ['Anniversary', 'Birthday', 'Romantic', 'Housewarming'],
      flowerTypes: ['Garden Roses', 'Peonies', 'Eucalyptus'],
      colors: ['Blush Pink', 'Cream White', 'Sage Green'],
      stemCount: '24 Luxury Stems',
      dimensions: '42 cm H × 34 cm W',
      isBestSeller: true,
      isFeatured: true,
      isTrending: true,
      isCustomizable: true,
      ratingAverage: 4.9,
      ratingCount: 2,
    },
    {
      name: 'Royal Ivory Mogra & Blush Rose Varmala (Pair)',
      slug: 'royal-ivory-mogra-blush-rose-varmala',
      sku: 'BB-VRM-002',
      shortDescription: 'Heirloom wedding Varmala pair woven with chilled jasmine buds, blush rose petals, and gold tissue.',
      description:
        'Designed for unforgettable pheras, our Royal Ivory Varmala pair is handcrafted at dawn using velvety blush rose petals, sweet-scented ivory mogra buds, and delicate rose-gold gota accents. Delivered in temperature-controlled floral boxes.',
      category: catMap.get('wedding-varmala'),
      price: 6899,
      compareAtPrice: 7999,
      images: [
        { url: '/images/wedding-varmala.jpg', alt: 'Ivory mogra and blush rose wedding varmala' },
        { url: '/images/bridal-jewellery.jpg', alt: 'Matching bridal floral details' },
      ],
      stock: 15,
      occasions: ['Wedding', 'Engagement', 'Jaimala'],
      flowerTypes: ['Mogra Jasmine', 'Blush Roses', 'Baby Breath'],
      colors: ['Ivory', 'Blush Pink', 'Rose Gold'],
      stemCount: '2 Matching Garlands (34 in)',
      dimensions: '34 inches length each',
      careInstructions: 'Store refrigerated at 6°C in misted muslin cloth until the ceremony.',
      isBestSeller: true,
      isFeatured: true,
      isCustomizable: true,
      ratingAverage: 5.0,
      ratingCount: 1,
    },
    {
      name: 'Maharani Lotus & Rose Petal Jaimala Set',
      slug: 'maharani-lotus-rose-petal-jaimala',
      sku: 'BB-VRM-003',
      shortDescription: 'Sculptural pink lotus medallions nestled in double-woven blush rose garlands.',
      description:
        'An editorial wedding statement featuring hand-folded pastel lotus medallions spaced along a dense garland of blush Dutch roses and fresh gypsophila.',
      category: catMap.get('wedding-varmala'),
      price: 8499,
      compareAtPrice: 9500,
      images: [
        { url: '/images/wedding-varmala.jpg', alt: 'Maharani lotus varmala garland' },
      ],
      stock: 10,
      occasions: ['Wedding', 'Sangeet'],
      flowerTypes: ['Pink Lotus', 'Dutch Roses', 'Gypsophila'],
      colors: ['Blush Pink', 'Ivory', 'Soft Gold'],
      stemCount: '2 Garlands',
      dimensions: '36 inches length each',
      isTrending: true,
      isFeatured: true,
      isCustomizable: true,
      ratingAverage: 4.9,
      ratingCount: 1,
    },
    {
      name: 'Pearl & Baby’s Breath Bridal Floral Jewellery Suite',
      slug: 'pearl-babys-breath-bridal-floral-jewellery',
      sku: 'BB-JWL-004',
      shortDescription: 'Complete Haldi & Mehendi set: 2 haathphools, maang tikka, jhumkas, and floral kamarbandh.',
      description:
        'Feather-light and breathable for all-day Haldi and Mehendi celebrations. Hand-wired using fresh gypsophila clouds, miniature blush rosebuds, and faux freshwater pearls.',
      category: catMap.get('wedding-flower-jewellery'),
      price: 2999,
      compareAtPrice: 3699,
      images: [
        { url: '/images/bridal-jewellery.jpg', alt: 'Bridal floral haathphool and maang tikka' },
      ],
      stock: 24,
      occasions: ['Haldi', 'Mehendi', 'Bridal Shower'],
      flowerTypes: ['Baby Breath', 'Miniature Rosebuds'],
      colors: ['Cream White', 'Blush Pink', 'Pearl'],
      stemCount: '5-Piece Jewellery Set',
      isBestSeller: true,
      isTrending: true,
      isFeatured: true,
      ratingAverage: 4.9,
      ratingCount: 1,
    },
    {
      name: 'Mogra & Golden Tagar Bridal Hair Veni Garland',
      slug: 'mogra-golden-tagar-bridal-garland',
      sku: 'BB-BGR-005',
      shortDescription: 'Fragrant triple-strand South Indian bridal jadai veni with baby rose highlights.',
      description:
        'Woven seamlessly to drape effortlessly around bridal braids and buns, blending intoxicating jasmine mogra scent with delicate blush rosebud borders.',
      category: catMap.get('bridal-garlands'),
      price: 1899,
      compareAtPrice: 2299,
      images: [
        { url: '/images/wedding-varmala.jpg', alt: 'Fragrant bridal floral garland' },
      ],
      stock: 30,
      occasions: ['Wedding', 'Muhurtham', 'Reception'],
      flowerTypes: ['Mogra Jasmine', 'Tagar', 'Rosebuds'],
      colors: ['Ivory', 'Blush'],
      stemCount: '3 Interwoven Strands',
      isFeatured: true,
      ratingAverage: 4.8,
      ratingCount: 0,
    },
    {
      name: 'Dutch Tulip & Hydrangea Ceramic Vessel',
      slug: 'dutch-tulip-hydrangea-ceramic-vessel',
      sku: 'BB-FRS-006',
      shortDescription: 'Morning-fresh blush tulips, buttercream ranunculus, and white hydrangeas in a matte stoneware vase.',
      description:
        'Curated for sunlit dining tables and serene living spaces, this ready-to-display arrangement arrives already hydrated inside our signature reusable travertine-toned ceramic vase.',
      category: catMap.get('fresh-flowers'),
      price: 2799,
      compareAtPrice: 3299,
      images: [
        { url: '/images/fresh-flowers.jpg', alt: 'Dutch tulips and white hydrangeas in cream ceramic vase' },
      ],
      stock: 19,
      occasions: ['Housewarming', 'Thank You', 'Birthday'],
      flowerTypes: ['Dutch Tulips', 'Ranunculus', 'Hydrangea'],
      colors: ['Buttercream', 'Blush', 'Sage'],
      stemCount: '18 Stems + Ceramic Vase',
      isBestSeller: true,
      isTrending: true,
      ratingAverage: 4.9,
      ratingCount: 1,
    },
    {
      name: '25 Long-Stem Velvet Blush Ecuadorian Roses',
      slug: 'velvet-blush-ecuadorian-roses',
      sku: 'BB-ROS-007',
      shortDescription: 'Extra-long 60cm velvety blush and dusty mauve roses wrapped in signature linen.',
      description:
        'Grown at high altitude for large, slow-opening blooms and lingering fragrance. Presented with floral food, linen wrap, and custom wax-sealed note card.',
      category: catMap.get('rose-flowers'),
      price: 2499,
      compareAtPrice: 2999,
      images: [
        { url: '/images/bouquet-roses.jpg', alt: '25 blush long-stem roses' },
      ],
      stock: 35,
      occasions: ['Anniversary', 'Romance', 'Proposal'],
      flowerTypes: ['Ecuadorian Roses'],
      colors: ['Blush Pink', 'Dusty Rose'],
      stemCount: '25 Stems',
      isBestSeller: true,
      isFeatured: true,
      ratingAverage: 4.9,
      ratingCount: 0,
    },
    {
      name: 'Champagne Morning Birthday Hatbox',
      slug: 'champagne-morning-birthday-hatbox',
      sku: 'BB-BDY-008',
      shortDescription: 'Peach spray roses, champagne lisianthus, and white anemones in a keepsake linen hatbox.',
      description:
        'A joyful architectural box arrangement crafted to delight on birthdays—no vase needed, hydrated in eco-friendly floral foam.',
      category: catMap.get('birthday-flowers'),
      price: 2299,
      compareAtPrice: 2699,
      images: [
        { url: '/images/hero-floral.jpg', alt: 'Champagne and blush birthday floral arrangement' },
      ],
      stock: 22,
      occasions: ['Birthday', 'Congratulations'],
      flowerTypes: ['Spray Roses', 'Lisianthus', 'Anemones'],
      colors: ['Peach', 'Champagne', 'Cream'],
      stemCount: '20 Stems in Keepsake Box',
      isTrending: true,
      ratingAverage: 4.8,
      ratingCount: 0,
    },
    {
      name: 'Eternal Romance 50-Rose Anniversary Box',
      slug: 'eternal-romance-50-rose-anniversary-box',
      sku: 'BB-ANN-009',
      shortDescription: '50 hand-selected blush & crimson roses arranged in a velvet-ribboned Parisian hatbox.',
      description:
        'An unforgettable milestone gift celebrating enduring love. Includes complimentary wax-sealed calligraphy card and midnight or same-day courier.',
      category: catMap.get('anniversary-flowers'),
      price: 4999,
      compareAtPrice: 5799,
      images: [
        { url: '/images/bouquet-roses.jpg', alt: '50-rose luxury anniversary arrangement' },
      ],
      stock: 16,
      occasions: ['Anniversary', 'Valentine', 'Proposal'],
      flowerTypes: ['Heritage Roses'],
      colors: ['Blush Pink', 'Rose Gold'],
      stemCount: '50 Roses',
      isBestSeller: true,
      ratingAverage: 5.0,
      ratingCount: 0,
    },
    {
      name: 'Real-Touch Silk Phalaenopsis Orchid Centerpiece',
      slug: 'real-touch-silk-orchid-centerpiece',
      sku: 'BB-ART-010',
      shortDescription: 'Botanically accurate white silk orchids & faux moss in a fluted travertine planter.',
      description:
        'Crafted from real-touch Japanese botanical silk, bringing year-round calm to executive suites, foyers, and sunlit living spaces without maintenance.',
      category: catMap.get('artificial-flowers'),
      price: 3899,
      compareAtPrice: 4499,
      images: [
        { url: '/images/fresh-flowers.jpg', alt: 'Botanical silk centerpiece' },
      ],
      stock: 14,
      occasions: ['Housewarming', 'Corporate Gift', 'Interior Decor'],
      flowerTypes: ['Silk Orchids', 'Preserved Moss'],
      colors: ['Cream White', 'Sage'],
      stemCount: '3 Cascading Orchid Spikes',
      careInstructions: 'Dust gently with a soft dry brush; avoid prolonged direct harsh sunlight.',
      ratingAverage: 4.7,
      ratingCount: 0,
    },
    {
      name: 'Bespoke Atelier Floral Composition',
      slug: 'bespoke-atelier-floral-composition',
      sku: 'BB-CST-011',
      shortDescription: 'Personalized seasonal bouquet designed by our lead florist to your palette & sentiment.',
      description:
        'Let our master floral designers compose a one-of-a-kind bouquet from the day’s rarest blooms, complete with custom linen wrap and handwritten silk-ribbon card.',
      category: catMap.get('customized-flower-arrangements'),
      price: 3299,
      compareAtPrice: null,
      images: [
        { url: '/images/hero-floral.jpg', alt: 'Custom designer floral bouquet' },
      ],
      stock: 50,
      occasions: ['Custom Gift', 'Anniversary', 'Bridal'],
      flowerTypes: ['Seasonal Designer Selection'],
      colors: ['Custom Palette'],
      stemCount: '22–28 Seasonal Stems',
      isCustomizable: true,
      isFeatured: true,
      ratingAverage: 4.9,
      ratingCount: 0,
    },
    {
      name: 'Utsav Marigold, Jasmine & Lotus Entryway Decor Kit',
      slug: 'utsav-marigold-jasmine-lotus-decor-kit',
      sku: 'BB-FST-012',
      shortDescription: '10 fresh marigold-jasmine garlands, 6 pink lotus blooms, and brass urli styling kit.',
      description:
        'Transform your home entryway or mandap for Diwali, Puja, or housewarmings with auspicious golden marigolds, fragrant jasmine strands, and fresh pink lotus blossoms.',
      category: catMap.get('festival-decorations'),
      price: 4299,
      compareAtPrice: 4999,
      images: [
        { url: '/images/festival-decor.jpg', alt: 'Indian festival marigold jasmine and lotus floral decor' },
      ],
      stock: 18,
      occasions: ['Diwali', 'Puja', 'Griha Pravesh', 'Wedding'],
      flowerTypes: ['Marigold', 'Jasmine', 'Pink Lotus'],
      colors: ['Saffron Gold', 'Ivory', 'Lotus Pink'],
      stemCount: '10 Garlands + 6 Lotus Blooms',
      isBestSeller: true,
      isTrending: true,
      ratingAverage: 4.9,
      ratingCount: 1,
    },
  ];

  const createdProducts = await Product.insertMany(productsData);

  // Coupons
  const futureDate = new Date();
  futureDate.setMonth(futureDate.getMonth() + 6);

  await Coupon.insertMany([
    {
      code: 'BLOOM15',
      description: '15% off your luxury floral order above ₹1,500',
      discountType: 'percentage',
      discountValue: 15,
      minOrderAmount: 1500,
      maxDiscountAmount: 1200,
      expiresAt: futureDate,
    },
    {
      code: 'ROYAL20',
      description: '20% off curated bouquets & wedding collections above ₹4,000',
      discountType: 'percentage',
      discountValue: 20,
      minOrderAmount: 4000,
      maxDiscountAmount: 2500,
      expiresAt: futureDate,
    },
    {
      code: 'VARMALA10',
      description: 'Flat ₹750 off Wedding Varmala & Bridal Floral Jewellery',
      discountType: 'fixed',
      discountValue: 750,
      minOrderAmount: 3000,
      expiresAt: futureDate,
    },
  ]);

  // Banners
  await Banner.insertMany([
    {
      title: 'Where Fresh Petals Meet Timeless Luxury',
      subtitle:
        'Couture garden bouquets, heirloom Wedding Varmalas, and bespoke botanical arrangements delivered with morning dew.',
      eyebrow: 'AUTUMN / BRIDAL ATELIER 2026',
      ctaText: 'Shop Signature Blooms',
      ctaLink: '/shop',
      image: '/images/hero-floral.jpg',
      placement: 'hero',
      displayOrder: 1,
    },
    {
      title: 'Heirloom Wedding Varmalas & Bridal Jewellery',
      subtitle: 'Hand-strung at dawn with ivory mogra, blush Dutch roses, and pearl accents.',
      eyebrow: 'THE BRIDAL EDIT',
      ctaText: 'Explore Bridal Collection',
      ctaLink: '/shop?category=wedding-varmala',
      image: '/images/wedding-varmala.jpg',
      placement: 'varmala',
      displayOrder: 2,
    },
  ]);

  // Reviews
  await Review.insertMany([
    {
      user: customer._id,
      product: createdProducts[0]._id,
      rating: 5,
      title: 'Smelled like an English rose garden',
      comment:
        'The blush peonies arrived completely fresh in linen wrapping. My mother was speechless—easily the finest florist presentation in the city.',
    },
    {
      user: admin._id,
      product: createdProducts[0]._id,
      rating: 5,
      title: 'Exquisite ribbon & stem longevity',
      comment: 'Lasted over eight days in cool water and elevated the entire living room.',
    },
    {
      user: customer._id,
      product: createdProducts[1]._id,
      rating: 5,
      title: 'Our dream wedding varmala!',
      comment:
        'Light on the neck, zero wilting during a 3-hour outdoor ceremony, and photographed so gracefully against ivory silk.',
    },
    {
      user: customer._id,
      product: createdProducts[3]._id,
      rating: 5,
      title: 'Delicate perfection for my Haldi',
      comment: 'The pearl and baby breath haathphool felt weightless and stayed fresh all afternoon.',
    },
    {
      user: customer._id,
      product: createdProducts[5]._id,
      rating: 5,
      title: 'Stunning ceramic vessel & crisp tulips',
      comment: 'Arrived right in the morning slot and looks straight out of an editorial magazine.',
    },
    {
      user: customer._id,
      product: createdProducts[11]._id,
      rating: 5,
      title: 'Made our Diwali entrance glow',
      comment: 'Fresh fragrance of jasmine and vibrant lotus blooms impressed every guest.',
    },
  ]);

  // Sample orders for realistic Admin analytics if none exist
  const existingOrders = await Order.countDocuments();
  if (existingOrders === 0) {
    const yesterday = new Date(Date.now() - 86400000 * 2);
    const lastWeek = new Date(Date.now() - 86400000 * 12);
    await Order.insertMany([
      {
        orderNumber: 'BB-261201-4821',
        user: customer._id,
        items: [
          {
            product: createdProducts[0]._id,
            name: createdProducts[0].name,
            image: createdProducts[0].images[0].url,
            price: createdProducts[0].price,
            quantity: 1,
          },
        ],
        shippingAddress: customer.addresses[0],
        deliveryDate: new Date(Date.now() + 86400000),
        deliveryTimeSlot: '08:00 AM - 11:00 AM (Morning Dew)',
        giftMessage: 'Wishing you endless warmth and joy.',
        subtotal: 3499,
        discount: 525,
        deliveryFee: 0,
        tax: 149,
        totalAmount: 3123,
        couponCode: 'BLOOM15',
        paymentMethod: 'cod',
        paymentStatus: 'paid',
        orderStatus: 'delivered',
        createdAt: lastWeek,
      },
      {
        orderNumber: 'BB-261206-9104',
        user: customer._id,
        items: [
          {
            product: createdProducts[1]._id,
            name: createdProducts[1].name,
            image: createdProducts[1].images[0].url,
            price: createdProducts[1].price,
            quantity: 1,
          },
        ],
        shippingAddress: customer.addresses[0],
        deliveryDate: new Date(Date.now() + 86400000 * 3),
        deliveryTimeSlot: '11:00 AM - 02:00 PM (Midday Bloom)',
        giftMessage: 'For our sacred wedding ceremony.',
        subtotal: 6899,
        discount: 0,
        deliveryFee: 0,
        tax: 345,
        totalAmount: 7244,
        paymentMethod: 'cod',
        paymentStatus: 'pending',
        orderStatus: 'crafting',
        createdAt: yesterday,
      },
    ]);
  }

  const existingCustom = await CustomOrder.countDocuments();
  if (existingCustom === 0) {
    await CustomOrder.create({
      user: customer._id,
      customerName: 'Ananya Sharma',
      customerEmail: 'ananya@example.com',
      customerPhone: '+91 98765 43210',
      arrangementType: 'Wedding Varmala',
      selectedFlowers: ['Ivory Mogra', 'Blush Garden Roses', 'Baby Breath'],
      colorPalette: 'Blush Pink & Ivory',
      wrappingStyle: 'Silk Muslin Keep-Box',
      size: 'Royal Bespoke',
      occasion: 'Wedding Ceremony',
      eventDate: new Date(Date.now() + 86400000 * 14),
      budget: 8500,
      estimatedPrice: 8500,
      notes: 'Please keep the garland lightweight with rose-gold ribbon ties.',
      status: 'requested',
    });
  }

  console.log(`Seeded ${createdCategories.length} categories and ${createdProducts.length} luxury products.`);
  await mongoose.disconnect();
};

seed()
  .then(() => {
    console.log('Database seeding completed successfully.');
    process.exit(0);
  })
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
