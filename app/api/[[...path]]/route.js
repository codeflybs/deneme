import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { v4 as uuidv4 } from 'uuid';
import { heroSlides, categories, products, testimonials } from '@/lib/seed';
import { hashPassword, verifyPassword, createToken, getUserFromRequest } from '@/lib/auth';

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

    // ---- AUTH: REGISTER ----
    if (path === 'auth/register' && method === 'POST') {
      const body = await request.json();
      const { firstName, lastName, email, password } = body;
      if (!email || !password || !firstName) return errorResponse('Vorname, E-Mail und Passwort sind erforderlich', 400);
      const existing = await db.collection('users').findOne({ email: email.toLowerCase() });
      if (existing) return errorResponse('Diese E-Mail-Adresse ist bereits registriert', 409);
      const hashedPw = await hashPassword(password);
      const user = {
        id: uuidv4(), firstName, lastName: lastName || '', email: email.toLowerCase(),
        password: hashedPw, role: 'customer', addresses: [], createdAt: new Date(),
      };
      await db.collection('users').insertOne(user);
      const token = createToken(user);
      const { password: _, ...safeUser } = user;
      return jsonResponse({ user: safeUser, token }, 201);
    }

    // ---- AUTH: LOGIN ----
    if (path === 'auth/login' && method === 'POST') {
      const body = await request.json();
      const { email, password } = body;
      if (!email || !password) return errorResponse('E-Mail und Passwort sind erforderlich', 400);
      const user = await db.collection('users').findOne({ email: email.toLowerCase() });
      if (!user) return errorResponse('Ungültige Anmeldedaten', 401);
      const valid = await verifyPassword(password, user.password);
      if (!valid) return errorResponse('Ungültige Anmeldedaten', 401);
      const token = createToken(user);
      const { password: _, ...safeUser } = user;
      return jsonResponse({ user: safeUser, token });
    }

    // ---- AUTH: ME ----
    if (path === 'auth/me' && method === 'GET') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const user = await db.collection('users').findOne({ id: authUser.id });
      if (!user) return errorResponse('Benutzer nicht gefunden', 404);
      const { password: _, ...safeUser } = user;
      return jsonResponse(safeUser);
    }

    // ---- AUTH: UPDATE PROFILE ----
    if (path === 'auth/profile' && method === 'PUT') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const body = await request.json();
      const update = {};
      if (body.firstName) update.firstName = body.firstName;
      if (body.lastName) update.lastName = body.lastName;
      if (body.phone) update.phone = body.phone;
      if (body.addresses) update.addresses = body.addresses;
      await db.collection('users').updateOne({ id: authUser.id }, { $set: update });
      return jsonResponse({ success: true, message: 'Profil aktualisiert' });
    }

    // ---- ORDERS: CREATE ----
    if (path === 'orders' && method === 'POST') {
      const body = await request.json();
      const { items, shipping, billing, paymentMethod, couponCode, couponDiscount, guestEmail, notes } = body;
      if (!items || items.length === 0) return errorResponse('Keine Artikel im Warenkorb', 400);
      if (!shipping?.firstName || !shipping?.email) return errorResponse('Versandadresse erforderlich', 400);

      const authUser = getUserFromRequest(request);
      const subtotal = items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
      const discount = couponDiscount ? Math.round(subtotal * (couponDiscount / 100)) : 0;
      const shippingCost = subtotal >= 500 ? 0 : 29;
      const tax = Math.round((subtotal - discount) * 0.081);
      const total = subtotal - discount + shippingCost + tax;

      const order = {
        id: uuidv4(),
        orderNumber: 'VR-' + Date.now().toString(36).toUpperCase(),
        userId: authUser?.id || null,
        guestEmail: guestEmail || shipping.email,
        items,
        shipping,
        billing: billing || shipping,
        paymentMethod: paymentMethod || 'invoice',
        couponCode: couponCode || null,
        couponDiscount: couponDiscount || 0,
        subtotal, discount, shippingCost, tax, total,
        status: 'pending',
        paymentStatus: 'pending',
        notes: notes || '',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      await db.collection('orders').insertOne(order);
      return jsonResponse({ success: true, order }, 201);
    }

    // ---- ORDERS: LIST (user) ----
    if (path === 'orders' && method === 'GET') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const orders = await db.collection('orders').find({ userId: authUser.id }).sort({ createdAt: -1 }).toArray();
      return jsonResponse(orders);
    }

    // ---- ORDERS: DETAIL ----
    if (pathSegments[0] === 'orders' && pathSegments[1] && method === 'GET') {
      const order = await db.collection('orders').findOne({ id: pathSegments[1] });
      if (!order) return errorResponse('Bestellung nicht gefunden', 404);
      return jsonResponse(order);
    }

    // ---- ADMIN: DASHBOARD ----
    if (path === 'admin/dashboard' && method === 'GET') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const totalOrders = await db.collection('orders').countDocuments();
      const totalCustomers = await db.collection('users').countDocuments({ role: 'customer' });
      const totalProducts = await db.collection('products').countDocuments();
      const totalContacts = await db.collection('contacts').countDocuments();
      const totalNewsletter = await db.collection('newsletter').countDocuments();
      const orders = await db.collection('orders').find({}).toArray();
      const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
      const pendingOrders = orders.filter(o => o.status === 'pending').length;
      const recentOrders = await db.collection('orders').find({}).sort({ createdAt: -1 }).limit(10).toArray();
      return jsonResponse({ totalOrders, totalCustomers, totalProducts, totalRevenue, pendingOrders, totalContacts, totalNewsletter, recentOrders });
    }

    // ---- ADMIN: ALL ORDERS ----
    if (path === 'admin/orders' && method === 'GET') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const orders = await db.collection('orders').find({}).sort({ createdAt: -1 }).toArray();
      return jsonResponse(orders);
    }

    // ---- ADMIN: UPDATE ORDER STATUS ----
    if (pathSegments[0] === 'admin' && pathSegments[1] === 'orders' && pathSegments[2] && method === 'PUT') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const body = await request.json();
      await db.collection('orders').updateOne({ id: pathSegments[2] }, { $set: { status: body.status, paymentStatus: body.paymentStatus || undefined, updatedAt: new Date() } });
      return jsonResponse({ success: true });
    }

    // ---- ADMIN: ALL CUSTOMERS ----
    if (path === 'admin/customers' && method === 'GET') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const users = await db.collection('users').find({}, { projection: { password: 0 } }).sort({ createdAt: -1 }).toArray();
      return jsonResponse(users);
    }

    // ---- ADMIN: CREATE PRODUCT ----
    if (path === 'admin/products' && method === 'POST') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const body = await request.json();
      const product = { id: uuidv4(), ...body, createdAt: new Date() };
      await db.collection('products').insertOne(product);
      return jsonResponse({ success: true, product }, 201);
    }

    // ---- ADMIN: UPDATE PRODUCT ----
    if (pathSegments[0] === 'admin' && pathSegments[1] === 'products' && pathSegments[2] && method === 'PUT') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const body = await request.json();
      const { _id, ...updateData } = body;
      await db.collection('products').updateOne({ id: pathSegments[2] }, { $set: { ...updateData, updatedAt: new Date() } });
      return jsonResponse({ success: true });
    }

    // ---- ADMIN: DELETE PRODUCT ----
    if (pathSegments[0] === 'admin' && pathSegments[1] === 'products' && pathSegments[2] && method === 'DELETE') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      await db.collection('products').deleteOne({ id: pathSegments[2] });
      return jsonResponse({ success: true });
    }

    // ---- ADMIN: SEED ADMIN USER ----
    if (path === 'admin/seed' && method === 'POST') {
      const existing = await db.collection('users').findOne({ email: 'admin@voltride.ch' });
      if (existing) return jsonResponse({ message: 'Admin existiert bereits', email: 'admin@voltride.ch' });
      const hashedPw = await hashPassword('admin123');
      const admin = {
        id: uuidv4(), firstName: 'Admin', lastName: 'VOLTRIDE', email: 'admin@voltride.ch',
        password: hashedPw, role: 'admin', addresses: [], createdAt: new Date(),
      };
      await db.collection('users').insertOne(admin);
      return jsonResponse({ message: 'Admin erstellt', email: 'admin@voltride.ch', password: 'admin123' }, 201);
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
