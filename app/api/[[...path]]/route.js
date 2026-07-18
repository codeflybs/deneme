import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { v4 as uuidv4 } from 'uuid';
import { heroSlides, categories, products, testimonials } from '@/lib/seed';
import { hashPassword, verifyPassword, createToken, getUserFromRequest } from '@/lib/auth';
import { seedCmsCollections } from '@/lib/cms';

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': process.env.CORS_ORIGINS || '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

async function saveRevision(db, collection, itemId, action, data, user) {
  await db.collection('revisions').insertOne({
    id: uuidv4(),
    collection,
    itemId,
    action,
    data,
    user: user ? { id: user.id, email: user.email, role: user.role } : null,
    createdAt: new Date(),
  });
}

async function logActivity(db, action, collection, itemId, details, user) {
  await db.collection('activity_logs').insertOne({
    id: uuidv4(),
    action,
    collection,
    itemId,
    details,
    user: user ? { id: user.id, email: user.email, role: user.role } : null,
    createdAt: new Date(),
  });
}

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
      await seedCmsCollections(db);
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

    // ---- HOMEPAGE SECTIONS ----
    if (path === 'homepage-sections' && method === 'GET') {
      const sections = await db.collection('homepage_sections').find({ deletedAt: { $exists: false } }).sort({ order: 1 }).toArray();
      return jsonResponse(sections);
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

    // ---- AUTH: CHANGE PASSWORD ----
    if (path === 'auth/change-password' && method === 'PUT') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const body = await request.json();
      const { currentPassword, newPassword } = body;
      if (!currentPassword || !newPassword) return errorResponse('Aktuelles und neues Passwort erforderlich', 400);
      const user = await db.collection('users').findOne({ id: authUser.id });
      if (!user) return errorResponse('Benutzer nicht gefunden', 404);
      const valid = await verifyPassword(currentPassword, user.password);
      if (!valid) return errorResponse('Aktuelles Passwort ist falsch', 401);
      const hashedPw = await hashPassword(newPassword);
      await db.collection('users').updateOne({ id: authUser.id }, { $set: { password: hashedPw, updatedAt: new Date() } });
      return jsonResponse({ success: true, message: 'Passwort erfolgreich geändert' });
    }

    // ---- ADDRESSES ----
    if (path === 'addresses' && method === 'GET') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const user = await db.collection('users').findOne({ id: authUser.id });
      return jsonResponse(user?.addresses || []);
    }

    if (path === 'addresses' && method === 'POST') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const body = await request.json();
      const address = { id: uuidv4(), ...body, createdAt: new Date(), updatedAt: new Date() };
      await db.collection('users').updateOne({ id: authUser.id }, { $push: { addresses: address } });
      return jsonResponse(address, 201);
    }

    if (pathSegments[0] === 'addresses' && pathSegments[1] && method === 'PUT') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const body = await request.json();
      const addressId = pathSegments[1];
      const update = {};
      Object.entries(body).forEach(([key, value]) => {
        if (key !== 'id') update[`addresses.$.${key}`] = value;
      });
      await db.collection('users').updateOne({ id: authUser.id, 'addresses.id': addressId }, { $set: update });
      return jsonResponse({ success: true });
    }

    if (pathSegments[0] === 'addresses' && pathSegments[1] && method === 'DELETE') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const addressId = pathSegments[1];
      await db.collection('users').updateOne({ id: authUser.id }, { $pull: { addresses: { id: addressId } } });
      return jsonResponse({ success: true });
    }

    // ---- PAYMENT METHODS ----
    if (path === 'payment-methods' && method === 'GET') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const user = await db.collection('users').findOne({ id: authUser.id });
      return jsonResponse(user?.paymentMethods || []);
    }

    if (path === 'payment-methods' && method === 'POST') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const body = await request.json();
      const paymentMethod = {
        id: uuidv4(),
        type: body.type || 'credit_card',
        provider: body.provider || 'Visa',
        last4: body.last4 || '0000',
        expiry: body.expiry || '',
        nickname: body.nickname || '',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      await db.collection('users').updateOne({ id: authUser.id }, { $push: { paymentMethods: paymentMethod } });
      return jsonResponse(paymentMethod, 201);
    }

    if (pathSegments[0] === 'payment-methods' && pathSegments[1] && method === 'PUT') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const paymentId = pathSegments[1];
      const body = await request.json();
      const update = {};
      Object.entries(body).forEach(([key, value]) => {
        if (key !== 'id') update[`paymentMethods.$.${key}`] = value;
      });
      await db.collection('users').updateOne({ id: authUser.id, 'paymentMethods.id': paymentId }, { $set: update });
      return jsonResponse({ success: true });
    }

    if (pathSegments[0] === 'payment-methods' && pathSegments[1] && method === 'DELETE') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const paymentId = pathSegments[1];
      await db.collection('users').updateOne({ id: authUser.id }, { $pull: { paymentMethods: { id: paymentId } } });
      return jsonResponse({ success: true });
    }

    // ---- SUPPORT TICKETS ----
    if (path === 'support-tickets' && method === 'GET') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const tickets = await db.collection('support_tickets').find({ userId: authUser.id }).sort({ updatedAt: -1, createdAt: -1 }).toArray();
      return jsonResponse(tickets);
    }

    if (path === 'support-tickets' && method === 'POST') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const body = await request.json();
      const ticket = {
        id: uuidv4(),
        userId: authUser.id,
        email: authUser.email,
        orderNumber: body.orderNumber || null,
        category: body.category || 'general',
        subject: body.subject || 'Support Anfrage',
        messages: [{ id: uuidv4(), author: authUser.firstName || authUser.email, role: authUser.role || 'customer', message: body.message || '', createdAt: new Date() }],
        status: 'new',
        priority: body.priority || 'normal',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      await db.collection('support_tickets').insertOne(ticket);
      return jsonResponse(ticket, 201);
    }

    if (pathSegments[0] === 'support-tickets' && pathSegments[1] && method === 'PUT') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const ticketId = pathSegments[1];
      const body = await request.json();
      const update = { updatedAt: new Date() };
      if (body.status) update.status = body.status;
      if (body.message) {
        await db.collection('support_tickets').updateOne({ id: ticketId, userId: authUser.id }, { $push: { messages: { id: uuidv4(), author: authUser.firstName || authUser.email, role: authUser.role || 'customer', message: body.message, createdAt: new Date() } }, $set: { updatedAt: new Date() } });
        return jsonResponse({ success: true });
      }
      await db.collection('support_tickets').updateOne({ id: ticketId, userId: authUser.id }, { $set: update });
      return jsonResponse({ success: true });
    }

    // ---- WARRANTY CLAIMS ----
    if (path === 'warranty-claims' && method === 'GET') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const claims = await db.collection('warranty_claims').find({ userId: authUser.id }).sort({ updatedAt: -1, createdAt: -1 }).toArray();
      return jsonResponse(claims);
    }

    if (path === 'warranty-claims' && method === 'POST') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const body = await request.json();
      const claim = {
        id: uuidv4(),
        userId: authUser.id,
        email: authUser.email,
        orderNumber: body.orderNumber || null,
        productSerial: body.productSerial || '',
        issue: body.issue || '',
        details: body.details || '',
        status: 'requested',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      await db.collection('warranty_claims').insertOne(claim);
      return jsonResponse(claim, 201);
    }

    if (pathSegments[0] === 'warranty-claims' && pathSegments[1] && method === 'PUT') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const claimId = pathSegments[1];
      const body = await request.json();
      await db.collection('warranty_claims').updateOne({ id: claimId, userId: authUser.id }, { $set: { ...body, updatedAt: new Date() } });
      return jsonResponse({ success: true });
    }

    // ---- RETURNS ----
    if (path === 'returns' && method === 'GET') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const returns = await db.collection('returns').find({ userId: authUser.id }).sort({ updatedAt: -1, createdAt: -1 }).toArray();
      return jsonResponse(returns);
    }

    if (path === 'returns' && method === 'POST') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const body = await request.json();
      const requestItem = {
        id: uuidv4(),
        userId: authUser.id,
        orderNumber: body.orderNumber || '',
        productId: body.productId || '',
        reason: body.reason || '',
        notes: body.notes || '',
        status: 'requested',
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      await db.collection('returns').insertOne(requestItem);
      return jsonResponse(requestItem, 201);
    }

    if (pathSegments[0] === 'returns' && pathSegments[1] && method === 'PUT') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const returnId = pathSegments[1];
      const body = await request.json();
      await db.collection('returns').updateOne({ id: returnId, userId: authUser.id }, { $set: { ...body, updatedAt: new Date() } });
      return jsonResponse({ success: true });
    }

    // ---- DOCUMENTS ----
    if (path === 'documents' && method === 'GET') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const documents = await db.collection('documents').find({ userId: authUser.id }).sort({ uploadedAt: -1 }).toArray();
      return jsonResponse(documents);
    }

    if (path === 'documents' && method === 'POST') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const body = await request.json();
      const document = {
        id: uuidv4(),
        userId: authUser.id,
        title: body.title || 'Dokument',
        type: body.type || 'invoice',
        url: body.url || '',
        orderNumber: body.orderNumber || null,
        uploadedAt: new Date(),
        status: 'available',
      };
      await db.collection('documents').insertOne(document);
      return jsonResponse(document, 201);
    }

    // ---- NOTIFICATIONS ----
    if (path === 'notifications' && method === 'GET') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const notifications = await db.collection('notifications').find({ userId: authUser.id }).sort({ createdAt: -1 }).toArray();
      return jsonResponse(notifications);
    }

    if (pathSegments[0] === 'notifications' && pathSegments[1] && method === 'PUT') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const notificationId = pathSegments[1];
      const body = await request.json();
      await db.collection('notifications').updateOne({ id: notificationId, userId: authUser.id }, { $set: { read: body.read === true, updatedAt: new Date() } });
      return jsonResponse({ success: true });
    }

    // ---- TRACKING ----
    if (path === 'tracking' && method === 'GET') {
      const authUser = getUserFromRequest(request);
      if (!authUser) return errorResponse('Nicht autorisiert', 401);
      const orders = await db.collection('orders').find({ userId: authUser.id }).sort({ createdAt: -1 }).toArray();
      return jsonResponse(orders);
    }

    // ---- SEARCH: FAQ ----
    if (path === 'search/faqs' && method === 'GET') {
      const url = new URL(request.url);
      const query = url.searchParams.get('q') || '';
      const category = url.searchParams.get('category');
      const tag = url.searchParams.get('tag');
      const featured = url.searchParams.get('featured');
      const limit = parseInt(url.searchParams.get('limit') || '50');

      const filter = { deletedAt: { $exists: false }, enabled: true, status: 'published' };
      if (query) {
        filter.$text = { $search: query };
      }
      if (category) filter.category = category;
      if (tag) filter.tags = tag;
      if (featured === 'true') filter.featured = true;

      const faqs = await db.collection('faqs').find(filter).sort({ order: 1, createdAt: -1 }).limit(limit).toArray();
      return jsonResponse(faqs);
    }

    // ---- FAQS ----
    if (path === 'faqs' && method === 'GET') {
      const url = new URL(request.url);
      const search = url.searchParams.get('search');
      const category = url.searchParams.get('category');
      const tag = url.searchParams.get('tag');
      const limit = parseInt(url.searchParams.get('limit') || '100');

      const filter = { deletedAt: { $exists: false }, enabled: true, status: 'published' };
      if (search) {
        filter.$text = { $search: search };
      }
      if (category) filter.category = category;
      if (tag) filter.tags = tag;

      const faqs = await db.collection('faqs').find(filter).sort({ order: 1, createdAt: -1 }).limit(limit).toArray();
      return jsonResponse(faqs);
    }

    if (pathSegments[0] === 'faqs' && pathSegments[1] && method === 'GET') {
      const faq = await db.collection('faqs').findOne({ id: pathSegments[1], deletedAt: { $exists: false } });
      if (!faq) return errorResponse('FAQ nicht gefunden', 404);
      return jsonResponse(faq);
    }

    // ---- CONTACT SETTINGS ----
    if (path === 'contact-settings' && method === 'GET') {
      const settings = await db.collection('contact_settings').findOne({ id: 'contact-settings' });
      return jsonResponse(settings || {});
    }

    // ---- SEO SETTINGS ----
    if (path === 'seo-settings' && method === 'GET') {
      const settings = await db.collection('seo_settings').findOne({ id: 'seo-settings' });
      return jsonResponse(settings || {});
    }

    // ---- SERVICES ----
    if (path === 'services' && method === 'GET') {
      const services = await db.collection('services').find({ deletedAt: { $exists: false }, enabled: true }).sort({ order: 1 }).toArray();
      return jsonResponse(services);
    }

    // ---- BRANCHES ----
    if (path === 'branches' && method === 'GET') {
      const branches = await db.collection('branches').find({ deletedAt: { $exists: false }, enabled: true }).sort({ order: 1 }).toArray();
      return jsonResponse(branches);
    }

    // ---- MEDIA LIBRARY ----
    if (path === 'media' && method === 'GET') {
      const files = await db.collection('media').find({ deletedAt: { $exists: false } }).sort({ uploadedAt: -1 }).limit(100).toArray();
      return jsonResponse(files);
    }

    // ---- SEO SETTINGS UPDATE ----
    if (path === 'admin/seo-settings' && method === 'PUT') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const body = await request.json();
      await db.collection('seo_settings').updateOne({ id: 'seo-settings' }, { $set: { ...body, updatedAt: new Date() } }, { upsert: true });
      await saveRevision(db, 'seo_settings', 'seo-settings', 'update', body, authUser);
      await logActivity(db, 'update', 'seo_settings', 'seo-settings', { changed: Object.keys(body) }, authUser);
      return jsonResponse({ success: true });
    }

    // ---- CONTACT SETTINGS UPDATE ----
    if (path === 'admin/contact-settings' && method === 'PUT') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const body = await request.json();
      await db.collection('contact_settings').updateOne({ id: 'contact-settings' }, { $set: { ...body, updatedAt: new Date() } }, { upsert: true });
      await saveRevision(db, 'contact_settings', 'contact-settings', 'update', body, authUser);
      await logActivity(db, 'update', 'contact_settings', 'contact-settings', { changed: Object.keys(body) }, authUser);
      return jsonResponse({ success: true });
    }

    // ---- CREATE SERVICE ----
    if (path === 'admin/services' && method === 'POST') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const body = await request.json();
      const service = { id: uuidv4(), ...body, createdAt: new Date(), updatedAt: new Date() };
      await db.collection('services').insertOne(service);
      await saveRevision(db, 'services', service.id, 'create', service, authUser);
      await logActivity(db, 'create', 'services', service.id, { title: service.title }, authUser);
      return jsonResponse({ success: true, service }, 201);
    }

    if (pathSegments[0] === 'admin' && pathSegments[1] === 'services' && pathSegments[2] && method === 'PUT') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const body = await request.json();
      await db.collection('services').updateOne({ id: pathSegments[2] }, { $set: { ...body, updatedAt: new Date() } });
      await saveRevision(db, 'services', pathSegments[2], 'update', body, authUser);
      await logActivity(db, 'update', 'services', pathSegments[2], { changed: Object.keys(body) }, authUser);
      return jsonResponse({ success: true });
    }

    if (pathSegments[0] === 'admin' && pathSegments[1] === 'services' && pathSegments[2] && method === 'DELETE') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      await db.collection('services').updateOne({ id: pathSegments[2] }, { $set: { deletedAt: new Date(), updatedAt: new Date() } });
      await saveRevision(db, 'services', pathSegments[2], 'delete', { deletedAt: true }, authUser);
      await logActivity(db, 'delete', 'services', pathSegments[2], {}, authUser);
      return jsonResponse({ success: true });
    }

    // ---- CREATE BRANCH ----
    if (path === 'admin/branches' && method === 'POST') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const body = await request.json();
      const branch = { id: uuidv4(), ...body, createdAt: new Date(), updatedAt: new Date() };
      await db.collection('branches').insertOne(branch);
      await saveRevision(db, 'branches', branch.id, 'create', branch, authUser);
      await logActivity(db, 'create', 'branches', branch.id, { name: branch.name }, authUser);
      return jsonResponse({ success: true, branch }, 201);
    }

    if (pathSegments[0] === 'admin' && pathSegments[1] === 'branches' && pathSegments[2] && method === 'PUT') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const body = await request.json();
      await db.collection('branches').updateOne({ id: pathSegments[2] }, { $set: { ...body, updatedAt: new Date() } });
      await saveRevision(db, 'branches', pathSegments[2], 'update', body, authUser);
      await logActivity(db, 'update', 'branches', pathSegments[2], { changed: Object.keys(body) }, authUser);
      return jsonResponse({ success: true });
    }

    if (pathSegments[0] === 'admin' && pathSegments[1] === 'branches' && pathSegments[2] && method === 'DELETE') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      await db.collection('branches').updateOne({ id: pathSegments[2] }, { $set: { deletedAt: new Date(), updatedAt: new Date() } });
      await saveRevision(db, 'branches', pathSegments[2], 'delete', { deletedAt: true }, authUser);
      await logActivity(db, 'delete', 'branches', pathSegments[2], {}, authUser);
      return jsonResponse({ success: true });
    }

    // ---- CREATE FAQ ----
    if (path === 'admin/faqs' && method === 'POST') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const body = await request.json();
      const faq = { id: uuidv4(), ...body, createdAt: new Date(), updatedAt: new Date(), views: 0, helpful: 0, notHelpful: 0 };
      await db.collection('faqs').insertOne(faq);
      await saveRevision(db, 'faqs', faq.id, 'create', faq, authUser);
      await logActivity(db, 'create', 'faqs', faq.id, { question: faq.question }, authUser);
      return jsonResponse({ success: true, faq }, 201);
    }

    if (pathSegments[0] === 'admin' && pathSegments[1] === 'faqs' && pathSegments[2] && method === 'PUT') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const body = await request.json();
      await db.collection('faqs').updateOne({ id: pathSegments[2] }, { $set: { ...body, updatedAt: new Date() } });
      await saveRevision(db, 'faqs', pathSegments[2], 'update', body, authUser);
      await logActivity(db, 'update', 'faqs', pathSegments[2], { changed: Object.keys(body) }, authUser);
      return jsonResponse({ success: true });
    }

    if (pathSegments[0] === 'admin' && pathSegments[1] === 'faqs' && pathSegments[2] && method === 'DELETE') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      await db.collection('faqs').updateOne({ id: pathSegments[2] }, { $set: { deletedAt: new Date(), updatedAt: new Date() } });
      await saveRevision(db, 'faqs', pathSegments[2], 'delete', { deletedAt: true }, authUser);
      await logActivity(db, 'delete', 'faqs', pathSegments[2], {}, authUser);
      return jsonResponse({ success: true });
    }

    // ---- HOMEPAGE SECTION MANAGEMENT ----
    if (path === 'admin/homepage-sections' && method === 'POST') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const body = await request.json();
      const section = { id: uuidv4(), ...body, createdAt: new Date(), updatedAt: new Date() };
      await db.collection('homepage_sections').insertOne(section);
      await saveRevision(db, 'homepage_sections', section.id, 'create', section, authUser);
      await logActivity(db, 'create', 'homepage_sections', section.id, { type: section.type, title: section.title }, authUser);
      return jsonResponse({ success: true, section }, 201);
    }

    if (pathSegments[0] === 'admin' && pathSegments[1] === 'homepage-sections' && pathSegments[2] && method === 'PUT') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const body = await request.json();
      await db.collection('homepage_sections').updateOne({ id: pathSegments[2] }, { $set: { ...body, updatedAt: new Date() } });
      await saveRevision(db, 'homepage_sections', pathSegments[2], 'update', body, authUser);
      await logActivity(db, 'update', 'homepage_sections', pathSegments[2], { changed: Object.keys(body) }, authUser);
      return jsonResponse({ success: true });
    }

    if (pathSegments[0] === 'admin' && pathSegments[1] === 'homepage-sections' && pathSegments[2] && method === 'DELETE') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      await db.collection('homepage_sections').updateOne({ id: pathSegments[2] }, { $set: { deletedAt: new Date(), updatedAt: new Date() } });
      await saveRevision(db, 'homepage_sections', pathSegments[2], 'delete', { deletedAt: true }, authUser);
      await logActivity(db, 'delete', 'homepage_sections', pathSegments[2], {}, authUser);
      return jsonResponse({ success: true });
    }

    if (path === 'admin/homepage-sections/reorder' && method === 'PUT') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const body = await request.json();
      const { order } = body;
      if (!Array.isArray(order)) return errorResponse('Ungültige Reihenfolge', 400);
      await Promise.all(order.map((item, index) => db.collection('homepage_sections').updateOne({ id: item.id }, { $set: { order: index, updatedAt: new Date() } }))); 
      await logActivity(db, 'reorder', 'homepage_sections', null, { order }, authUser);
      return jsonResponse({ success: true });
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

    // ---- WARRANTY: LIVE CHECK (public) ----
    if (path === 'warranty/check' && method === 'POST') {
      const body = await request.json();
      const { query } = body;
      if (!query || query.length < 3) return errorResponse('Bitte geben Sie eine Seriennummer, Bestellnummer oder E-Mail ein', 400);

      const q = query.trim();
      const warranty = await db.collection('warranties').findOne({
        $or: [
          { serialNumber: { $regex: q, $options: 'i' } },
          { orderNumber: { $regex: q, $options: 'i' } },
          { customerEmail: { $regex: q, $options: 'i' } },
        ]
      });

      if (!warranty) return jsonResponse({ found: false, message: 'Keine Garantie gefunden für diese Anfrage.' });

      const now = new Date();
      const endDate = new Date(warranty.endDate);
      const isActive = endDate > now && warranty.status === 'active';
      const daysRemaining = Math.max(0, Math.ceil((endDate - now) / (1000 * 60 * 60 * 24)));

      return jsonResponse({
        found: true,
        warranty: {
          ...warranty,
          isActive,
          daysRemaining,
          statusLabel: isActive ? 'Aktiv' : warranty.status === 'expired' ? 'Abgelaufen' : warranty.status === 'voided' ? 'Ungültig' : 'Inaktiv',
        }
      });
    }

    // ---- WARRANTY: LIST (admin) ----
    if (path === 'admin/warranties' && method === 'GET') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const warranties = await db.collection('warranties').find({}).sort({ createdAt: -1 }).toArray();
      return jsonResponse(warranties);
    }

    // ---- WARRANTY: CREATE (admin) ----
    if (path === 'admin/warranties' && method === 'POST') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const body = await request.json();
      const { serialNumber, productName, productId, customerName, customerEmail, orderNumber, startDate, endDate, type, coverage } = body;
      if (!serialNumber || !productName || !customerEmail) return errorResponse('Seriennummer, Produkt und E-Mail sind erforderlich', 400);

      const warranty = {
        id: uuidv4(),
        serialNumber: serialNumber.toUpperCase(),
        productName, productId: productId || '',
        customerName: customerName || '', customerEmail,
        orderNumber: orderNumber || '',
        startDate: startDate || new Date().toISOString(),
        endDate: endDate || new Date(Date.now() + 3 * 365.25 * 24 * 60 * 60 * 1000).toISOString(),
        type: type || 'standard',
        coverage: coverage || ['Motor', 'Batterie', 'Rahmen', 'Elektronik'],
        status: 'active',
        notes: '',
        createdAt: new Date(),
      };
      await db.collection('warranties').insertOne(warranty);
      return jsonResponse({ success: true, warranty }, 201);
    }

    // ---- WARRANTY: UPDATE (admin) ----
    if (pathSegments[0] === 'admin' && pathSegments[1] === 'warranties' && pathSegments[2] && method === 'PUT') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const body = await request.json();
      const { _id, ...updateData } = body;
      await db.collection('warranties').updateOne({ id: pathSegments[2] }, { $set: { ...updateData, updatedAt: new Date() } });
      return jsonResponse({ success: true });
    }

    // ---- WARRANTY: SEED SAMPLE DATA ----
    if (path === 'admin/warranties/seed' && method === 'POST') {
      const authUser = getUserFromRequest(request);
      if (!authUser || authUser.role !== 'admin') return errorResponse('Nicht autorisiert', 403);
      const existing = await db.collection('warranties').countDocuments();
      if (existing > 0) return jsonResponse({ message: 'Garantiedaten existieren bereits' });

      const sampleWarranties = [
        { id: uuidv4(), serialNumber: 'VR-S1P-2025-001', productName: 'VOLTRIDE S1 Pro', productId: 'prod-001', customerName: 'Marco Bernasconi', customerEmail: 'marco.b@email.ch', orderNumber: 'VR-A1B2C3', startDate: '2025-01-15T00:00:00Z', endDate: '2028-01-15T00:00:00Z', type: 'premium', coverage: ['Motor', 'Batterie', 'Rahmen', 'Elektronik', 'Display', 'Bremsen'], status: 'active', notes: 'Premium 3-Jahres-Garantie', createdAt: new Date('2025-01-15') },
        { id: uuidv4(), serialNumber: 'VR-M3T-2025-002', productName: 'VOLTRIDE M3 Thunder', productId: 'prod-002', customerName: 'Sarah Meier', customerEmail: 'sarah.m@email.ch', orderNumber: 'VR-D4E5F6', startDate: '2025-03-20T00:00:00Z', endDate: '2028-03-20T00:00:00Z', type: 'standard', coverage: ['Motor', 'Batterie', 'Rahmen', 'Elektronik'], status: 'active', notes: '', createdAt: new Date('2025-03-20') },
        { id: uuidv4(), serialNumber: 'VR-C2C-2024-003', productName: 'VOLTRIDE C2 City', productId: 'prod-003', customerName: 'Thomas Keller', customerEmail: 'thomas.k@email.ch', orderNumber: 'VR-G7H8I9', startDate: '2024-06-10T00:00:00Z', endDate: '2027-06-10T00:00:00Z', type: 'standard', coverage: ['Motor', 'Batterie', 'Rahmen', 'Elektronik'], status: 'active', notes: '', createdAt: new Date('2024-06-10') },
        { id: uuidv4(), serialNumber: 'VR-X5E-2025-004', productName: 'VOLTRIDE X5 Enduro', productId: 'prod-004', customerName: 'Lisa Weber', customerEmail: 'lisa.w@email.ch', orderNumber: 'VR-J1K2L3', startDate: '2025-05-01T00:00:00Z', endDate: '2030-05-01T00:00:00Z', type: 'extended', coverage: ['Motor', 'Batterie', 'Rahmen', 'Elektronik', 'Display', 'Bremsen', 'Fahrwerk', 'Reifen'], status: 'active', notes: '5-Jahres-Erweiterung', createdAt: new Date('2025-05-01') },
        { id: uuidv4(), serialNumber: 'VR-S1P-2022-005', productName: 'VOLTRIDE S1 Pro (2022)', productId: 'prod-001', customerName: 'Hans Müller', customerEmail: 'hans.m@email.ch', orderNumber: 'VR-M4N5O6', startDate: '2022-02-01T00:00:00Z', endDate: '2025-02-01T00:00:00Z', type: 'standard', coverage: ['Motor', 'Batterie', 'Rahmen'], status: 'expired', notes: 'Garantie abgelaufen', createdAt: new Date('2022-02-01') },
        { id: uuidv4(), serialNumber: 'VR-D1C-2025-006', productName: 'VOLTRIDE D1 Cargo', productId: 'prod-005', customerName: 'Fleet Express GmbH', customerEmail: 'info@fleet-express.ch', orderNumber: 'VR-P7Q8R9', startDate: '2025-04-15T00:00:00Z', endDate: '2028-04-15T00:00:00Z', type: 'business', coverage: ['Motor', 'Batterie', 'Rahmen', 'Elektronik', 'Ladefläche', 'Wetterschutz'], status: 'active', notes: 'Business-Flottengarantie', createdAt: new Date('2025-04-15') },
      ];

      await db.collection('warranties').insertMany(sampleWarranties);
      return jsonResponse({ success: true, message: `${sampleWarranties.length} Garantien erstellt` }, 201);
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
