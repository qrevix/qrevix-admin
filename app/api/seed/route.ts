import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { connectToDatabase } from '@/lib/mongodb';
import { Category } from '@/lib/models/Category';
import { Product } from '@/lib/models/Product';

export const dynamic = 'force-dynamic';

const CATEGORIES = [
  {
    name: 'Fruits',
    slug: 'fruits',
    description: 'Seasonal fruits, harvested at peak ripeness',
    imageUrl:
      'https://images.pexels.com/photos/1132047/pexels-photo-1132047.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    name: 'Vegetables',
    slug: 'vegetables',
    description: 'Farm-fresh vegetables, delivered daily',
    imageUrl:
      'https://images.pexels.com/photos/1414651/pexels-photo-1414651.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    name: 'Leafy Greens',
    slug: 'leafy-greens',
    description: 'Crisp greens for salads and sides',
    imageUrl:
      'https://images.pexels.com/photos/2255935/pexels-photo-2255935.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
  {
    name: 'Herbs',
    slug: 'herbs',
    description: 'Aromatic herbs picked this morning',
    imageUrl:
      'https://images.pexels.com/photos/1002140/pexels-photo-1002140.jpeg?auto=compress&cs=tinysrgb&w=800',
  },
];

type ProductSeed = {
  name: string;
  description: string;
  price: number;
  stock: number;
  featured: boolean;
  categorySlug: string;
  images: string[];
};

const PRODUCTS: ProductSeed[] = [
  {
    name: 'Alphonso Mangoes',
    description:
      'The king of mangoes. Sourced from Ratnagiri orchards and hand-picked at peak ripeness. Priced per kilogram.',
    price: 499,
    stock: 80,
    featured: true,
    categorySlug: 'fruits',
    images: [
      'https://images.pexels.com/photos/918643/pexels-photo-918643.jpeg?auto=compress&cs=tinysrgb&w=1200',
    ],
  },
  {
    name: 'Baby Spinach',
    description:
      'Tender baby spinach leaves, triple-washed and ready to eat. Ideal for salads, smoothies, and light sautés. Sold by the bunch (~250g).',
    price: 79,
    stock: 150,
    featured: true,
    categorySlug: 'leafy-greens',
    images: [
      'https://images.pexels.com/photos/2255925/pexels-photo-2255925.jpeg?auto=compress&cs=tinysrgb&w=1200',
    ],
  },
  {
    name: 'Vine-Ripened Tomatoes',
    description:
      'Plump, red vine-ripened tomatoes with balanced acidity and natural sweetness. Perfect for sauces, salads, and sandwiches. Priced per kilogram.',
    price: 59,
    stock: 220,
    featured: false,
    categorySlug: 'vegetables',
    images: [
      'https://images.pexels.com/photos/533280/pexels-photo-533280.jpeg?auto=compress&cs=tinysrgb&w=1200',
    ],
  },
  {
    name: 'Cavendish Bananas',
    description:
      'Golden-yellow Cavendish bananas with a creamy texture and classic sweetness. Great for breakfast bowls and baking. Sold by the dozen.',
    price: 49,
    stock: 300,
    featured: true,
    categorySlug: 'fruits',
    images: [
      'https://images.pexels.com/photos/2872755/pexels-photo-2872755.jpeg?auto=compress&cs=tinysrgb&w=1200',
    ],
  },
  {
    name: 'Red Onions',
    description:
      'Firm, sharp red onions with a vibrant purple skin. A pantry staple for curries, salads, and stir-fries. Priced per kilogram.',
    price: 39,
    stock: 400,
    featured: false,
    categorySlug: 'vegetables',
    images: [
      'https://images.pexels.com/photos/1435903/pexels-photo-1435903.jpeg?auto=compress&cs=tinysrgb&w=1200',
    ],
  },
  {
    name: 'Rainbow Carrots',
    description:
      'A colourful mix of orange, purple, and yellow carrots. Crisp, sweet, and full of beta-carotene — perfect roasted or raw. Priced per kilogram.',
    price: 69,
    stock: 120,
    featured: true,
    categorySlug: 'vegetables',
    images: [
      'https://images.pexels.com/photos/143133/pexels-photo-143133.jpeg?auto=compress&cs=tinysrgb&w=1200',
    ],
  },
];

export async function POST() {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await connectToDatabase();

    // Upsert categories, keyed by slug
    const slugToCategory = new Map<string, { id: string; name: string }>();
    for (const cat of CATEGORIES) {
      const doc = await Category.findOneAndUpdate(
        { slug: cat.slug },
        {
          $set: {
            name: cat.name,
            description: cat.description,
            imageUrl: cat.imageUrl,
          },
          $setOnInsert: { slug: cat.slug },
        },
        { upsert: true, new: true }
      );
      slugToCategory.set(cat.slug, {
        id: doc._id.toString(),
        name: doc.name,
      });
    }

    const slugify = (name: string) =>
      name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

    // Upsert products, keyed by name
    let productCount = 0;
    for (const p of PRODUCTS) {
      const cat = slugToCategory.get(p.categorySlug);
      if (!cat) continue;

      await Product.findOneAndUpdate(
        { name: p.name },
        {
          $set: {
            description: p.description,
            price: p.price,
            stock: p.stock,
            featured: p.featured,
            images: p.images,
            categoryId: cat.id,
            categoryName: cat.name,
            slug: slugify(p.name),
          },
          $setOnInsert: { name: p.name },
        },
        { upsert: true, new: true }
      );
      productCount += 1;
    }

    // Backfill slug on any existing docs missing it
    const missingSlug = await Product.find({
      $or: [{ slug: { $exists: false } }, { slug: null }, { slug: '' }],
    }).lean();
    let backfilled = 0;
    for (const doc of missingSlug as any[]) {
      if (!doc.name) continue;
      await Product.updateOne({ _id: doc._id }, { $set: { slug: slugify(doc.name) } });
      backfilled += 1;
    }

    return NextResponse.json({
      categories: slugToCategory.size,
      products: productCount,
      backfilled,
    });
  } catch (err: any) {
    console.error('[POST /api/seed]', err);
    return NextResponse.json(
      { error: err.message ?? 'Seed failed' },
      { status: 500 }
    );
  }
}
