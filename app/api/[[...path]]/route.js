import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { v4 as uuidv4 } from 'uuid';
import { heroSlides, categories, products, testimonials } from '@/lib/seed';

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': process.env.CORS_ORIGINS || '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

function jsonResponse(data, status = 200) {
  return NextResponse.json(data, { status, headers: corsHeaders });
}

function errorResponse(message, status = 500) {
  return NextResponse.json({ error: message }, { status, headers: corsHeaders });
}

// Seed database with lock to prevent race conditions
let seedPromise = null;
async function seedDatabase(db) {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    try {
      // Create unique index on id field to prevent duplicates
      await db.collection('products').createIndex({ id: 1 }, { unique: true });
      await db.collection('categories').createIndex({ id: 1 }, { unique: true });
      await db.collection('hero_slides').createIndex({ id: 1 }, { unique: true });
      await db.collection('testimonials').createIndex({ id: 1 }, { unique: true });
      
      const existingProducts = await db.collection('products').countDocuments();
      if (existingProducts >= 6) return false;
      
      // Use ordered: false so duplicates are silently skipped
      try { await db.collection('products').insertMany(products.map(p => ({ ...p, createdAt: new Date() })), { ordered: false }); } catch(e) { /* ignore duplicate key errors */ }
      try { await db.collection('categories').insertMany(categories.map(c => ({ ...c, createdAt: new Date() })), { ordered: false }); } catch(e) {}
      try { await db.collection('hero_slides').insertMany(heroSlides.map(s => ({ ...s, createdAt: new Date() })), { ordered: false }); } catch(e) {}
      try { await db.collection('testimonials').insertMany(testimonials.map(t => ({ ...t, createdAt: new Date() })), { ordered: false }); } catch(e) {}
      return true;
    } catch(e) {
      console.error('Seed error:', e.message);
      return false;
    }
  })();
  return seedPromise;
}

// Route handler
async function handleRequest(request, { params }) {
  const { db } = await connectToDatabase();
  const resolvedParams = await params;
  const pathSegments = resolvedParams?.path || [];
  const path = pathSegments.join('/');
  const method = request.method;

  // Seed on first request
  await seedDatabase(db);

  try {
    // ---- HERO SLIDES ----
    if (path === 'hero-slides' && method === 'GET') {
      const slides = await db.collection('hero_slides').find({}).sort({ order: 1 }).toArray();
      return jsonResponse(slides);
    }

    // ---- CATEGORIES ----
    if (path === 'categories' && method === 'GET') {
      const cats = await db.collection('categories').find({}).sort({ order: 1 }).toArray();
      return jsonResponse(cats);
    }

    // ---- PRODUCTS ----
    if (path === 'products' && method === 'GET') {
      const url = new URL(request.url);
      const category = url.searchParams.get('category');
      const featured = url.searchParams.get('featured');
      const search = url.searchParams.get('search');
      const sort = url.searchParams.get('sort') || 'order';
      const limit = parseInt(url.searchParams.get('limit') || '50');

      let filter = {};
      if (category) filter.category = category;
      if (featured === 'true') filter.isFeatured = true;
      if (search) {
        filter.$or = [
          { name: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } },
        ];
      }

      let sortObj = { order: 1 };
      if (sort === 'price_asc') sortObj = { price: 1 };
      if (sort === 'price_desc') sortObj = { price: -1 };
      if (sort === 'newest') sortObj = { createdAt: -1 };
      if (sort === 'rating') sortObj = { rating: -1 };

      const prods = await db.collection('products').find(filter).sort(sortObj).limit(limit).toArray();
      return jsonResponse(prods);
    }

    if (pathSegments[0] === 'products' && pathSegments[1] && method === 'GET') {
      const identifier = pathSegments[1];
      const product = await db.collection('products').findOne({
        $or: [{ id: identifier }, { slug: identifier }]
      });
      if (!product) return errorResponse('Produkt nicht gefunden', 404);
      return jsonResponse(product);
    }

    // ---- TESTIMONIALS ----
    if (path === 'testimonials' && method === 'GET') {
      const tests = await db.collection('testimonials').find({}).toArray();
      return jsonResponse(tests);
    }

    // ---- CONTACT ----
    if (path === 'contact' && method === 'POST') {
      const body = await request.json();
      const { name, email, phone, subject, message, type } = body;

      if (!name || !email || !message) {
        return errorResponse('Name, E-Mail und Nachricht sind erforderlich', 400);
      }

      const contact = {
        id: uuidv4(),
        name,
        email,
        phone: phone || '',
        subject: subject || '',
        message,
        type: type || 'general',
        status: 'new',
        createdAt: new Date(),
      };

      await db.collection('contacts').insertOne(contact);
      return jsonResponse({ success: true, message: 'Nachricht erfolgreich gesendet', id: contact.id }, 201);
    }

    // ---- NEWSLETTER ----
    if (path === 'newsletter' && method === 'POST') {
      const body = await request.json();
      const { email } = body;

      if (!email) return errorResponse('E-Mail ist erforderlich', 400);

      const existing = await db.collection('newsletter').findOne({ email });
      if (existing) return jsonResponse({ success: true, message: 'Sie sind bereits angemeldet' });

      await db.collection('newsletter').insertOne({
        id: uuidv4(),
        email,
        subscribedAt: new Date(),
        active: true,
      });

      return jsonResponse({ success: true, message: 'Erfolgreich zum Newsletter angemeldet' }, 201);
    }

    // ---- CONFIGURATOR ----
    if (path === 'configure' && method === 'POST') {
      const body = await request.json();
      const config = {
        id: uuidv4(),
        ...body,
        createdAt: new Date(),
        status: 'saved',
      };

      await db.collection('configurations').insertOne(config);
      return jsonResponse({ success: true, config }, 201);
    }

    // ---- TEST RIDE REQUEST ----
    if (path === 'test-ride' && method === 'POST') {
      const body = await request.json();
      const { name, email, phone, product, preferredDate, message } = body;

      if (!name || !email || !product) {
        return errorResponse('Name, E-Mail und Produkt sind erforderlich', 400);
      }

      const testRide = {
        id: uuidv4(),
        name,
        email,
        phone: phone || '',
        product,
        preferredDate: preferredDate || '',
        message: message || '',
        status: 'pending',
        createdAt: new Date(),
      };

      await db.collection('test_rides').insertOne(testRide);
      return jsonResponse({ success: true, message: 'Probefahrt-Anfrage erfolgreich gesendet', id: testRide.id }, 201);
    }

    // ---- STATS ----
    if (path === 'stats' && method === 'GET') {
      const productCount = await db.collection('products').countDocuments();
      const contactCount = await db.collection('contacts').countDocuments();
      const newsletterCount = await db.collection('newsletter').countDocuments();
      const configCount = await db.collection('configurations').countDocuments();
      return jsonResponse({ products: productCount, contacts: contactCount, newsletter: newsletterCount, configurations: configCount });
    }

    // ---- HEALTH ----
    if (path === 'health' && method === 'GET') {
      return jsonResponse({ status: 'ok', timestamp: new Date().toISOString() });
    }

    return errorResponse('Route nicht gefunden', 404);
  } catch (error) {
    console.error('API Error:', error);
    return errorResponse('Interner Serverfehler: ' + error.message, 500);
  }
}

export async function GET(request, context) {
  return handleRequest(request, context);
}

export async function POST(request, context) {
  return handleRequest(request, context);
}

export async function PUT(request, context) {
  return handleRequest(request, context);
}

export async function DELETE(request, context) {
  return handleRequest(request, context);
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: corsHeaders });
}
