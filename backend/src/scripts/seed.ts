import "dotenv/config";

import { connectMongo } from "../db";
import { hashPassword } from "../lib/auth";
import { User } from "../models/User";
import { Product } from "../models/Product";
import { ImageAsset } from "../models/ImageAsset";
import { Order } from "../models/Order";
import mongoose from "mongoose";

const CREATOR = {
  name: "Alex Creator",
  email: "creator@marketmint.test",
  password: "password123",
};

const BUYER = {
  name: "Sam Buyer",
  email: "buyer@marketmint.test",
  password: "password123",
};

type SeedProduct = {
  title: string;
  slug: string;
  description: string;
  price: number;
  visibility: "draft" | "published";
  images: { seed: string; filename: string }[];
};

const PRODUCTS: SeedProduct[] = [
  {
    title: "Mountain Wallpaper Pack",
    slug: "mountain-wallpaper-pack",
    description:
      "12 high-resolution mountain wallpapers for desktop and mobile. Perfect for nature lovers.",
    price: 299,
    visibility: "published",
    images: [
      { seed: "mountain-1", filename: "peak-sunrise.jpg" },
      { seed: "mountain-2", filename: "alpine-lake.jpg" },
      { seed: "mountain-3", filename: "snow-ridge.jpg" },
    ],
  },
  {
    title: "UI Icon Set Vol.1",
    slug: "ui-icon-set-vol-1",
    description:
      "200+ minimal line icons for web and mobile apps. SVG and PNG included.",
    price: 499,
    visibility: "published",
    images: [
      { seed: "icons-1", filename: "icons-grid.png" },
      { seed: "icons-2", filename: "icons-social.png" },
      { seed: "icons-3", filename: "icons-commerce.png" },
      { seed: "icons-4", filename: "icons-nav.png" },
    ],
  },
  {
    title: "Lightroom Presets Bundle",
    slug: "lightroom-presets-bundle",
    description:
      "Professional color grading presets for portraits and travel photography.",
    price: 799,
    visibility: "published",
    images: [
      { seed: "preset-1", filename: "warm-portrait.jpg" },
      { seed: "preset-2", filename: "cool-urban.jpg" },
      { seed: "preset-3", filename: "golden-hour.jpg" },
    ],
  },
  {
    title: "Notion Productivity Templates",
    slug: "notion-productivity-templates",
    description:
      "Ready-to-use Notion dashboards for tasks, habits, and project planning.",
    price: 349,
    visibility: "published",
    images: [
      { seed: "notion-1", filename: "dashboard.png" },
      { seed: "notion-2", filename: "habit-tracker.png" },
    ],
  },
  {
    title: "Draft E-Book (Unpublished)",
    slug: "draft-ebook-unpublished",
    description: "Work in progress — not visible on discover yet.",
    price: 199,
    visibility: "draft",
    images: [],
  },
];

function placeholderUrl(seed: string, index: number) {
  return `https://picsum.photos/seed/${seed}-${index}/800/800`;
}

async function seed() {
  await connectMongo();

  const seedEmails = [CREATOR.email, BUYER.email];

  await Order.deleteMany({});
  await ImageAsset.deleteMany({});
  await Product.deleteMany({});
  await User.deleteMany({ email: { $in: seedEmails } });

  const creatorHash = await hashPassword(CREATOR.password);
  const buyerHash = await hashPassword(BUYER.password);

  const creator = await User.create({
    name: CREATOR.name,
    email: CREATOR.email,
    passwordHash: creatorHash,
    isCreator: true,
  });

  const buyer = await User.create({
    name: BUYER.name,
    email: BUYER.email,
    passwordHash: buyerHash,
    isCreator: false,
  });

  const publishedProducts: mongoose.Types.ObjectId[] = [];

  for (const item of PRODUCTS) {
    const product = await Product.create({
      creatorId: creator._id,
      title: item.title,
      description: item.description,
      price: item.price,
      currency: "INR",
      visibility: item.visibility,
      slug: item.slug,
      coverImageAssetId: null,
      stats: { assetCount: 0, soldCount: 0 },
    });

    if (!item.images.length) continue;

    const assetIds: mongoose.Types.ObjectId[] = [];

    for (let i = 0; i < item.images.length; i++) {
      const img = item.images[i];
      const folder = `marketmint/products/${String(product._id)}`;

      const asset = await ImageAsset.create({
        productId: product._id,
        creatorId: creator._id,
        source: {
          sourceUrl: placeholderUrl(img.seed, i),
          sourcePageUrl: "https://marketmint.test/seed",
        },
        cloudinary: {
          publicId: `${folder}/${img.filename.replace(/\.[^.]+$/, "")}`,
          secureUrl: placeholderUrl(img.seed, i),
          folder,
        },
        meta: {
          filename: img.filename,
          contentType: img.filename.endsWith(".png")
            ? "image/png"
            : "image/jpeg",
          sizeBytes: 120_000 + i * 10_000,
          width: 800,
          height: 800,
        },
        orderIndex: i,
      });

      assetIds.push(asset._id as mongoose.Types.ObjectId);
    }

    await Product.updateOne(
      { _id: product._id },
      {
        coverImageAssetId: assetIds[0],
        stats: { assetCount: assetIds.length, soldCount: 0 },
      }
    );

    if (item.visibility === "published") {
      publishedProducts.push(product._id as mongoose.Types.ObjectId);
    }
  }

  const [wallpaper, icons] = publishedProducts;

  await Order.create({
    buyerId: buyer._id,
    productId: wallpaper,
    amount: 299,
    currency: "INR",
    status: "paid",
    provider: "razorpay",
    providerOrderId: "seed_order_wallpaper",
    providerPaymentId: "seed_pay_wallpaper",
    paidAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
  });

  await Order.create({
    buyerId: buyer._id,
    productId: icons,
    amount: 499,
    currency: "INR",
    status: "paid",
    provider: "razorpay",
    providerOrderId: "seed_order_icons",
    providerPaymentId: "seed_pay_icons",
    paidAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
  });

  await Product.updateOne({ _id: wallpaper }, { $inc: { "stats.soldCount": 1 } });
  await Product.updateOne({ _id: icons }, { $inc: { "stats.soldCount": 1 } });

  console.log("\nSeed complete!\n");
  console.log("Test accounts:");
  console.log(`  Creator  ${CREATOR.email} / ${CREATOR.password}`);
  console.log(`  Buyer    ${BUYER.email} / ${BUYER.password}`);
  console.log(`\nPublished products: ${publishedProducts.length}`);
  console.log(`Paid orders for buyer: 2 (library has content)\n`);

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
