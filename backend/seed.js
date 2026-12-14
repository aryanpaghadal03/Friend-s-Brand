import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import Category from "./models/category.js";
import Collection from "./models/collection.js";
import Product from "./models/product.js";
import User from "./models/user.js";
import Order from "./models/order.js";
import Cart from "./models/cart.js";
import Coupon from "./models/coupon.js";
import Review from "./models/review.js";
import Contact from "./models/contact.js";
import Wishlist from "./models/wishlist.js";
import RefreshToken from "./models/refreshToken.js";

const MONGODB_URI = process.env.DATABASE_URL || "mongodb://localhost:27017/clothing-shop";

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB");

    // Clear existing data
    await Promise.all([
      Category.deleteMany({}),
      Collection.deleteMany({}),
      Product.deleteMany({}),
      User.deleteMany({}),
      Order.deleteMany({}),
      Cart.deleteMany({}),
      Coupon.deleteMany({}),
      Review.deleteMany({}),
      Contact.deleteMany({}),
      Wishlist.deleteMany({}),
      RefreshToken.deleteMany({}),
    ]);
    console.log("Cleared existing data");

    // Create categories
    const categories = await Category.insertMany([
      {
        name: "Kurtas & Sets",
        slug: "kurtas-sets",
        description: "Fine Chanderi, mulmul and organic cotton suits.",
        imageUrl: "/images/marigold-kurta.jpg",
        isActive: true,
      },
      {
        name: "Soft Tailoring",
        slug: "soft-tailoring",
        description: "Relaxed jackets, structured tunics, and linen overlayers.",
        imageUrl: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=85",
        isActive: true,
      },
      {
        name: "Occasion Wear",
        slug: "occasion-wear",
        description: "Handcrafted festive silhouettes with subtle zari luster.",
        imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=85",
        isActive: true,
      },
      {
        name: "Everyday Essentials",
        slug: "everyday-essentials",
        description: "Breathable coordinates and easy everyday tunics.",
        imageUrl: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=85",
        isActive: true,
      },
      {
        name: "Sarees & Drapes",
        slug: "sarees-drapes",
        description: "Handwoven Chanderi, Tussar silk, and tissue linen sarees.",
        imageUrl: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=800&q=85",
        isActive: true,
      },
      {
        name: "Festive Co-ords",
        slug: "festive-coords",
        description: "Modern two-piece ethnic coordinates with delicate accents.",
        imageUrl: "/images/khadi-textiles.jpg",
        isActive: true,
      },
      {
        name: "Handspun Khadi",
        slug: "handspun-khadi",
        description: "Artisanal handspun cottons made in remote weaver clusters.",
        imageUrl: "/images/marigold-kurta.jpg",
        isActive: true,
      },
      {
        name: "Dupattas & Stoles",
        slug: "dupattas-stoles",
        description: "Lightweight Kota Doria, organza and silk stoles.",
        imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=85",
        isActive: true,
      },
      {
        name: "Linen Overlayers",
        slug: "linen-overlayers",
        description: "Summer dusters and textured open-front kimonos.",
        imageUrl: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=85",
        isActive: true,
      },
      {
        name: "Lounge & Sleep",
        slug: "lounge-sleep",
        description: "Airy mulmul loungewear and relaxed robes.",
        imageUrl: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=85",
        isActive: true,
      },
    ]);
    console.log(`Created ${categories.length} categories`);

    // Create collections
    const collections = await Collection.insertMany([
      {
        name: "New Arrivals / 2026",
        slug: "new-arrivals",
        description: "The freshest modern expressions of Indian craftsmanship.",
        imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85",
        isActive: true,
      },
      {
        name: "The Everyday Edit",
        slug: "everyday-edit",
        description: "Mindful coordinates designed to be worn on repeat.",
        imageUrl: "/images/marigold-kurta.jpg",
        isActive: true,
      },
      {
        name: "Quiet Luxury",
        slug: "quiet-luxury",
        description: "Tactile textures, soft tailoring, and understated elegance.",
        imageUrl: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=85",
        isActive: true,
      },
      {
        name: "Morning Dawn",
        slug: "morning-dawn",
        description: "Warm pastel tones and airy mulmul silhouettes.",
        imageUrl: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=900&q=85",
        isActive: true,
      },
      {
        name: "Artisan Indigo",
        slug: "artisan-indigo",
        description: "Naturally extracted indigo resist-dyes on breathable cottons.",
        imageUrl: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=85",
        isActive: true,
      },
      {
        name: "Festive Luminance",
        slug: "festive-luminance",
        description: "Celebratory pieces with soft zari borders and lustrous silks.",
        imageUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85",
        isActive: true,
      },
      {
        name: "Earthy Foundations",
        slug: "earthy-foundations",
        description: "Raw terracotta, olive and sandstone hued staples.",
        imageUrl: "/images/khadi-textiles.jpg",
        isActive: true,
      },
      {
        name: "Monotone Silhouettes",
        slug: "monotone-silhouettes",
        description: "Minimalist black, ivory and slate monochromatic outfits.",
        imageUrl: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=85",
        isActive: true,
      },
      {
        name: "Summer in Jaipur",
        slug: "summer-jaipur",
        description: "Hand block-printed breezy floral ensembles.",
        imageUrl: "/images/marigold-kurta.jpg",
        isActive: true,
      },
      {
        name: "Heirloom Silks",
        slug: "heirloom-silks",
        description: "Timeless raw silk and tissue Chanderi garments.",
        imageUrl: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=900&q=85",
        isActive: true,
      },
    ]);
    console.log(`Created ${collections.length} collections`);

    // Create users
    const hashedPassword = await bcrypt.hash("password123", 10);
    const adminHashedPassword = await bcrypt.hash("admin123456", 10);

    const users = await User.insertMany([
      {
        name: "Savan Admin",
        email: "admin@friendsbrand.com",
        phone: "+91 98765 43210",
        passwordHash: adminHashedPassword,
        role: "admin",
        isActive: true,
      },
      {
        name: "Asha Rao",
        email: "customer@example.com",
        phone: "+91 98234 56789",
        passwordHash: hashedPassword,
        role: "customer",
        isActive: true,
      },
      {
        name: "Priya Sharma",
        email: "priya.sharma@example.com",
        phone: "+91 99887 76655",
        passwordHash: hashedPassword,
        role: "customer",
        isActive: true,
      },
      {
        name: "Rohan Varma",
        email: "rohan.varma@example.com",
        phone: "+91 98111 22334",
        passwordHash: hashedPassword,
        role: "customer",
        isActive: true,
      },
      {
        name: "Ananya Iyer",
        email: "ananya.iyer@example.com",
        phone: "+91 97444 55667",
        passwordHash: hashedPassword,
        role: "customer",
        isActive: true,
      },
      {
        name: "Vikram Mehta",
        email: "vikram.mehta@example.com",
        phone: "+91 91234 56780",
        passwordHash: hashedPassword,
        role: "customer",
        isActive: true,
      },
      {
        name: "Meera Kapoor",
        email: "meera.kapoor@example.com",
        phone: "+91 98333 44556",
        passwordHash: hashedPassword,
        role: "customer",
        isActive: true,
      },
      {
        name: "Kabir Sen",
        email: "kabir.sen@example.com",
        phone: "+91 98222 33445",
        passwordHash: hashedPassword,
        role: "customer",
        isActive: true,
      },
      {
        name: "Sunita Menon",
        email: "sunita.menon@example.com",
        phone: "+91 97111 88990",
        passwordHash: hashedPassword,
        role: "customer",
        isActive: true,
      },
      {
        name: "Devika Staff",
        email: "staff@friendsbrand.com",
        phone: "+91 98999 11223",
        passwordHash: hashedPassword,
        role: "staff",
        isActive: true,
      },
    ]);
    console.log(`Created ${users.length} users`);

    const categoryMap = {};
    categories.forEach((c) => (categoryMap[c.slug] = c._id));

    const collectionMap = {};
    collections.forEach((c) => (collectionMap[c.slug] = c._id));

    // Create products
    const products = await Product.insertMany([
      {
        name: "Dawn Pleat Kurta Set",
        slug: "dawn-pleat-kurta-set",
        description: "Airy two-piece set crafted from fine Chanderi silk with pin-tucks on the bodice and straight pants.",
        shortDescription: "Chanderi silk-cotton blend with delicate pleating and matching straight pants.",
        brand: "Friend's Brand",
        basePrice: 3850.00,
        salePrice: 3250.00,
        sku: "FB-DPK-001",
        gender: "women",
        isFeatured: true,
        isActive: true,
        categoryId: categoryMap["kurtas-sets"],
        collectionIds: [collectionMap["new-arrivals"], collectionMap["everyday-edit"]],
        images: [
          {
            url: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85",
            altText: "Dawn Pleat Kurta Set in Sand",
            sortOrder: 0,
            isPrimary: true,
          },
          {
            url: "/images/marigold-kurta.jpg",
            altText: "Dawn Pleat Kurta fabric closeup",
            sortOrder: 1,
            isPrimary: false,
          },
        ],
        variants: [
          { sku: "FB-DPK-SAND-S", size: "S", color: "Sand", price: 3850.00, salePrice: 3250.00, stockQuantity: 14, isActive: true },
          { sku: "FB-DPK-SAND-M", size: "M", color: "Sand", price: 3850.00, salePrice: 3250.00, stockQuantity: 12, isActive: true },
          { sku: "FB-DPK-SAND-L", size: "L", color: "Sand", price: 3850.00, salePrice: 3250.00, stockQuantity: 4, isActive: true },
        ],
        wishlistCount: 0,
        reviewCount: 0,
        averageRating: 0,
      },
      {
        name: "Marigold Studio Kurta",
        slug: "marigold-studio-kurta",
        description: "Handspun organic cotton kurta naturally dyed in warm saffron tones. Features a mandarin collar.",
        shortDescription: "Naturally dyed organic cotton kurta with hand-stitched detailing.",
        brand: "Friend's Brand",
        basePrice: 2850.00,
        salePrice: null,
        sku: "FB-MSK-002",
        gender: "women",
        isFeatured: true,
        isActive: true,
        categoryId: categoryMap["kurtas-sets"],
        collectionIds: [collectionMap["new-arrivals"], collectionMap["quiet-luxury"]],
        images: [
          {
            url: "/images/marigold-kurta.jpg",
            altText: "Marigold Studio Kurta in Saffron",
            sortOrder: 0,
            isPrimary: true,
          },
        ],
        variants: [
          { sku: "FB-MSK-SAFF-S", size: "S", color: "Saffron", price: 2850.00, salePrice: null, stockQuantity: 10, isActive: true },
          { sku: "FB-MSK-SAFF-M", size: "M", color: "Saffron", price: 2850.00, salePrice: null, stockQuantity: 15, isActive: true },
          { sku: "FB-MSK-SAFF-L", size: "L", color: "Saffron", price: 2850.00, salePrice: null, stockQuantity: 3, isActive: true },
        ],
        wishlistCount: 0,
        reviewCount: 0,
        averageRating: 0,
      },
      {
        name: "Indigo Evening Overlayer",
        slug: "indigo-evening-overlayer",
        description: "Structured yet soft linen jacket with deep pockets and an unstructured drape.",
        shortDescription: "Pure linen unstructured overlayer jacket in rich deep indigo.",
        brand: "Friend's Brand",
        basePrice: 4450.00,
        salePrice: 3950.00,
        sku: "FB-IEO-003",
        gender: "unisex",
        isFeatured: true,
        isActive: true,
        categoryId: categoryMap["soft-tailoring"],
        collectionIds: [collectionMap["everyday-edit"], collectionMap["quiet-luxury"]],
        images: [
          {
            url: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=85",
            altText: "Indigo Evening Overlayer jacket",
            sortOrder: 0,
            isPrimary: true,
          },
        ],
        variants: [
          { sku: "FB-IEO-IND-S", size: "S", color: "Midnight", price: 4450.00, salePrice: 3950.00, stockQuantity: 8, isActive: true },
          { sku: "FB-IEO-IND-M", size: "M", color: "Midnight", price: 4450.00, salePrice: 3950.00, stockQuantity: 9, isActive: true },
        ],
        wishlistCount: 0,
        reviewCount: 0,
        averageRating: 0,
      },
      {
        name: "Gulabi Silk Anarkali Set",
        slug: "gulabi-silk-anarkali-set",
        description: "Graceful flowy Anarkali kurta in raw silk blend with subtle zari border work, with Kota Doria dupatta.",
        shortDescription: "Raw silk blend Anarkali with zari details and handcrafted dupatta.",
        brand: "Friend's Brand",
        basePrice: 6200.00,
        salePrice: 5400.00,
        sku: "FB-GSA-004",
        gender: "women",
        isFeatured: true,
        isActive: true,
        categoryId: categoryMap["occasion-wear"],
        collectionIds: [collectionMap["new-arrivals"], collectionMap["festive-luminance"]],
        images: [
          {
            url: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=900&q=85",
            altText: "Gulabi Silk Anarkali Set in Rose",
            sortOrder: 0,
            isPrimary: true,
          },
        ],
        variants: [
          { sku: "FB-GSA-ROSE-S", size: "S", color: "Rose", price: 6200.00, salePrice: 5400.00, stockQuantity: 6, isActive: true },
          { sku: "FB-GSA-ROSE-M", size: "M", color: "Rose", price: 6200.00, salePrice: 5400.00, stockQuantity: 2, isActive: true },
        ],
        wishlistCount: 0,
        reviewCount: 0,
        averageRating: 0,
      },
      {
        name: "Earthy Khadi Co-ord Set",
        slug: "earthy-khadi-coord-set",
        description: "Relaxed silhouette tunic with cropped wide-leg trousers in handwoven khadi cotton.",
        shortDescription: "Handwoven khadi cotton relaxed top and wide-leg trouser set.",
        brand: "Friend's Brand",
        basePrice: 3100.00,
        salePrice: null,
        sku: "FB-EKC-005",
        gender: "women",
        isFeatured: false,
        isActive: true,
        categoryId: categoryMap["everyday-essentials"],
        collectionIds: [collectionMap["everyday-edit"], collectionMap["earthy-foundations"]],
        images: [
          {
            url: "/images/khadi-textiles.jpg",
            altText: "Earthy Khadi Co-ord Set in Olive",
            sortOrder: 0,
            isPrimary: true,
          },
        ],
        variants: [
          { sku: "FB-EKC-OLV-M", size: "M", color: "Olive", price: 3100.00, salePrice: null, stockQuantity: 11, isActive: true },
          { sku: "FB-EKC-OLV-L", size: "L", color: "Olive", price: 3100.00, salePrice: null, stockQuantity: 7, isActive: true },
        ],
        wishlistCount: 0,
        reviewCount: 0,
        averageRating: 0,
      },
      {
        name: "Chanderi Zari Angrakha Set",
        slug: "chanderi-zari-angrakha-set",
        description: "Royal Angrakha kurta in handwoven emerald Chanderi silk with antique gold accents.",
        shortDescription: "Emerald green Chanderi Angrakha set with antique zari borders.",
        brand: "Friend's Brand",
        basePrice: 4950.00,
        salePrice: 4250.00,
        sku: "FB-CZA-006",
        gender: "women",
        isFeatured: true,
        isActive: true,
        categoryId: categoryMap["occasion-wear"],
        collectionIds: [collectionMap["new-arrivals"], collectionMap["festive-luminance"]],
        images: [
          {
            url: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=85",
            altText: "Chanderi Zari Angrakha Set in Emerald",
            sortOrder: 0,
            isPrimary: true,
          },
        ],
        variants: [
          { sku: "FB-CZA-EMR-S", size: "S", color: "Emerald", price: 4950.00, salePrice: 4250.00, stockQuantity: 12, isActive: true },
          { sku: "FB-CZA-EMR-M", size: "M", color: "Emerald", price: 4950.00, salePrice: 4250.00, stockQuantity: 14, isActive: true },
        ],
        wishlistCount: 0,
        reviewCount: 0,
        averageRating: 0,
      },
      {
        name: "Ivory Block Print Tunic",
        slug: "ivory-block-print-tunic",
        description: "Hand-block printed floral motifs on pure mulmul with hand-stitched pearl buttons.",
        shortDescription: "Breathable ivory cotton tunic with natural botanical dye prints.",
        brand: "Friend's Brand",
        basePrice: 2450.00,
        salePrice: null,
        sku: "FB-IBT-007",
        gender: "women",
        isFeatured: false,
        isActive: true,
        categoryId: categoryMap["kurtas-sets"],
        collectionIds: [collectionMap["everyday-edit"], collectionMap["summer-jaipur"]],
        images: [
          {
            url: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=85",
            altText: "Ivory Block Print Tunic",
            sortOrder: 0,
            isPrimary: true,
          },
        ],
        variants: [
          { sku: "FB-IBT-IVR-M", size: "M", color: "Ivory", price: 2450.00, salePrice: null, stockQuantity: 18, isActive: true },
          { sku: "FB-IBT-IVR-L", size: "L", color: "Ivory", price: 2450.00, salePrice: null, stockQuantity: 5, isActive: true },
        ],
        wishlistCount: 0,
        reviewCount: 0,
        averageRating: 0,
      },
      {
        name: "Oatmeal Linen Duster",
        slug: "oatmeal-linen-duster",
        description: "Unlined, breezy linen duster with side slits and clean French seams.",
        shortDescription: "Longline pure linen summer coat in neutral oatmeal tone.",
        brand: "Friend's Brand",
        basePrice: 4100.00,
        salePrice: 3600.00,
        sku: "FB-OLD-008",
        gender: "unisex",
        isFeatured: true,
        isActive: true,
        categoryId: categoryMap["soft-tailoring"],
        collectionIds: [collectionMap["quiet-luxury"], collectionMap["monotone-silhouettes"]],
        images: [
          {
            url: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=85",
            altText: "Oatmeal Linen Duster model view",
            sortOrder: 0,
            isPrimary: true,
          },
        ],
        variants: [
          { sku: "FB-OLD-OAT-M", size: "M", color: "Oatmeal", price: 4100.00, salePrice: 3600.00, stockQuantity: 8, isActive: true },
        ],
        wishlistCount: 0,
        reviewCount: 0,
        averageRating: 0,
      },
      {
        name: "Midnight Tussar Saree",
        slug: "midnight-tussar-saree",
        description: "Handwoven textured Tussar silk saree with subtle copper zari palla and unstitched blouse.",
        shortDescription: "Handwoven Tussar silk saree in deep midnight blue with metallic palla.",
        brand: "Friend's Brand",
        basePrice: 7800.00,
        salePrice: 6900.00,
        sku: "FB-MTS-009",
        gender: "women",
        isFeatured: true,
        isActive: true,
        categoryId: categoryMap["sarees-drapes"],
        collectionIds: [collectionMap["festive-luminance"], collectionMap["heirloom-silks"]],
        images: [
          {
            url: "https://images.unsplash.com/photo-1609357605129-26f69add5d6e?auto=format&fit=crop&w=900&q=85",
            altText: "Midnight Tussar Saree drape",
            sortOrder: 0,
            isPrimary: true,
          },
        ],
        variants: [
          { sku: "FB-MTS-FREE", size: "Free Size", color: "Midnight", price: 7800.00, salePrice: 6900.00, stockQuantity: 4, isActive: true },
        ],
        wishlistCount: 0,
        reviewCount: 0,
        averageRating: 0,
      },
      {
        name: "Sage Mulmul Lounge Kaftan",
        slug: "sage-mulmul-lounge-kaftan",
        description: "Featherlight mulmul kaftan with adjustable drawstring waist and delicate tassels.",
        shortDescription: "Ultra-soft hand-dyed sage green mulmul kaftan dress.",
        brand: "Friend's Brand",
        basePrice: 2650.00,
        salePrice: null,
        sku: "FB-SMK-010",
        gender: "women",
        isFeatured: false,
        isActive: true,
        categoryId: categoryMap["lounge-sleep"],
        collectionIds: [collectionMap["morning-dawn"], collectionMap["earthy-foundations"]],
        images: [
          {
            url: "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=900&q=85",
            altText: "Sage Mulmul Lounge Kaftan",
            sortOrder: 0,
            isPrimary: true,
          },
        ],
        variants: [
          { sku: "FB-SMK-SAGE-M", size: "M", color: "Sage", price: 2650.00, salePrice: null, stockQuantity: 16, isActive: true },
          { sku: "FB-SMK-SAGE-L", size: "L", color: "Sage", price: 2650.00, salePrice: null, stockQuantity: 12, isActive: true },
        ],
        wishlistCount: 0,
        reviewCount: 0,
        averageRating: 0,
      },
    ]);
    console.log(`Created ${products.length} products`);

    // Create orders
    const userMap = {};
    users.forEach((u) => (userMap[u.email] = u._id));

    const productMap = {};
    products.forEach((p) => (productMap[p.slug] = p._id));

    // Get variant IDs
    const variantMap = {};
    products.forEach((p) => {
      p.variants.forEach((v) => {
        variantMap[v.sku] = v._id;
      });
    });

    const orders = await Order.insertMany([
      {
        userId: userMap["customer@example.com"],
        orderNumber: "ORD-2026-0001",
        status: "delivered",
        paymentStatus: "paid",
        subtotal: 3250.00,
        discount: 487.50,
        shippingCharge: 0.00,
        tax: 138.13,
        totalAmount: 2900.63,
        paymentMethod: "cod",
        transactionId: null,
        gatewayOrderId: null,
        shippingAddress: {
          fullName: "Asha Rao",
          phone: "+91 98234 56789",
          addressLine1: "402, Lotus Enclave, 12th Main",
          addressLine2: "Indiranagar",
          city: "Bengaluru",
          state: "Karnataka",
          postalCode: "560038",
          country: "India",
        },
        items: [
          {
            productVariantId: variantMap["FB-DPK-SAND-S"],
            productName: "Dawn Pleat Kurta Set",
            sku: "FB-DPK-SAND-S",
            price: 3250.00,
            quantity: 1,
            subtotal: 3250.00,
          },
        ],
      },
      {
        userId: userMap["priya.sharma@example.com"],
        orderNumber: "ORD-2026-0002",
        status: "shipped",
        paymentStatus: "paid",
        subtotal: 2850.00,
        discount: 285.00,
        shippingCharge: 0.00,
        tax: 128.25,
        totalAmount: 2693.25,
        paymentMethod: "razorpay",
        transactionId: "rzp_test_123",
        gatewayOrderId: "order_test_123",
        shippingAddress: {
          fullName: "Priya Sharma",
          phone: "+91 99887 76655",
          addressLine1: "C-14, Green Park Extension",
          addressLine2: "Near Uphaar Cinema",
          city: "New Delhi",
          state: "Delhi",
          postalCode: "110016",
          country: "India",
        },
        items: [
          {
            productVariantId: variantMap["FB-MSK-SAFF-S"],
            productName: "Marigold Studio Kurta",
            sku: "FB-MSK-SAFF-S",
            price: 2850.00,
            quantity: 1,
            subtotal: 2850.00,
          },
        ],
      },
      {
        userId: userMap["rohan.varma@example.com"],
        orderNumber: "ORD-2026-0003",
        status: "processing",
        paymentStatus: "paid",
        subtotal: 3950.00,
        discount: 500.00,
        shippingCharge: 0.00,
        tax: 172.50,
        totalAmount: 3622.50,
        paymentMethod: "razorpay",
        transactionId: "rzp_test_456",
        gatewayOrderId: "order_test_456",
        shippingAddress: {
          fullName: "Rohan Varma",
          phone: "+91 98111 22334",
          addressLine1: "74, Koregaon Park Road 3",
          addressLine2: "North Main Road",
          city: "Pune",
          state: "Maharashtra",
          postalCode: "411001",
          country: "India",
        },
        items: [
          {
            productVariantId: variantMap["FB-IEO-IND-S"],
            productName: "Indigo Evening Overlayer",
            sku: "FB-IEO-IND-S",
            price: 3950.00,
            quantity: 1,
            subtotal: 3950.00,
          },
        ],
      },
    ]);
    console.log(`Created ${orders.length} orders`);

    // Create coupons
    const coupons = await Coupon.insertMany([
      {
        code: "FIRSTLIGHT",
        discountType: "percentage",
        discountValue: 15,
        minimumOrderAmount: 2500,
        maximumDiscount: 1500,
        usageLimit: 500,
        usedCount: 1,
        isActive: true,
      },
      {
        code: "ATELIER500",
        discountType: "fixed",
        discountValue: 500,
        minimumOrderAmount: 3000,
        maximumDiscount: 500,
        usageLimit: 200,
        usedCount: 0,
        isActive: true,
      },
    ]);
    console.log(`Created ${coupons.length} coupons`);

    // Create sample reviews
    const reviews = await Review.insertMany([
      {
        productId: productMap["dawn-pleat-kurta-set"],
        userId: userMap["customer@example.com"],
        rating: 5,
        title: "Effortlessly breathable and rich drape",
        comment: "Wore this to a morning ceremony and stayed comfortable all day. The Chanderi luster is subtle and refined.",
        isApproved: true,
        isVerifiedPurchase: true,
      },
      {
        productId: productMap["marigold-studio-kurta"],
        userId: userMap["priya.sharma@example.com"],
        rating: 5,
        title: "Warm saffron hue looks even better in person",
        comment: "Love the mandarin collar and hand-stitched finish. True to size.",
        isApproved: true,
        isVerifiedPurchase: true,
      },
    ]);
    console.log(`Created ${reviews.length} reviews`);

    // Create sample wishlist & contact inquiry
    await Wishlist.create({
      userId: userMap["customer@example.com"],
      productId: productMap["gulabi-silk-anarkali-set"],
    });

    await Contact.create({
      name: "Meera Kapoor",
      email: "meera.kapoor@example.com",
      phone: "+91 98333 44556",
      subject: "Custom sleeve length request",
      message: "Hello, can the Dawn Pleat Kurta Set be customized with three-quarter sleeves?",
      status: "new",
    });

    console.log("\n✅ Seed completed successfully!");
    console.log("\nTest credentials:");
    console.log("Admin: admin@friendsbrand.com / admin123456");
    console.log("Customer: customer@example.com / password123");
    console.log("Staff: staff@friendsbrand.com / password123");

    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error);
    process.exit(1);
  }
}

seed();