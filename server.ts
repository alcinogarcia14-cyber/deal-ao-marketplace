import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import db from './src/db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import multer from 'multer';

const JWT_SECRET = process.env.JWT_SECRET || 'deal-ao-secret-key';

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer);
  const PORT = 3000;

  app.use(express.json());

  // Create default admin if not exists
  const adminExists = db.prepare("SELECT COUNT(*) as count FROM users WHERE role = 'admin'").get() as any;
  const adminPassword = 'Ra15qui07';
  const hashedAdminPassword = await bcrypt.hash(adminPassword, 10);

  if (adminExists.count === 0) {
    db.prepare('INSERT INTO users (name, email, password, role, city) VALUES (?, ?, ?, ?, ?)').run(
      'Admin EduVendas AO',
      'alcinogarcia14@gmail.com',
      hashedAdminPassword,
      'admin',
      'Luanda'
    );
    console.log(`Default admin created: alcinogarcia14@gmail.com / ${adminPassword}`);
  } else {
    // Ensure the specific email is also an admin and has the requested password
    db.prepare("UPDATE users SET role = 'admin', password = ? WHERE email = ?").run(hashedAdminPassword, 'alcinogarcia14@gmail.com');
  }

  // Auth Middleware
  const authenticate = (req: any, res: any, next: any) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    try {
      req.user = jwt.verify(token, JWT_SECRET);
      next();
    } catch (err) {
      res.status(401).json({ error: 'Invalid token' });
    }
  };

  // --- API Routes ---

  // Auth
  app.post('/api/auth/register', async (req, res) => {
    const { name, email, phone, password, city } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    try {
      const result = db.prepare('INSERT INTO users (name, email, phone, password, city) VALUES (?, ?, ?, ?, ?)').run(name, email, phone, hashedPassword, city);
      const user = { id: result.lastInsertRowid, name, email, phone, city, role: 'user' };
      const token = jwt.sign(user, JWT_SECRET);
      res.json({ user, token });
    } catch (err: any) {
      res.status(400).json({ error: 'Email already exists' });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as any;
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const { password: _, ...userWithoutPassword } = user;
    const token = jwt.sign(userWithoutPassword, JWT_SECRET);
    res.json({ user: userWithoutPassword, token });
  });

  // Categories
  app.get('/api/categories', (req, res) => {
    const categories = db.prepare('SELECT * FROM categories').all();
    res.json(categories);
  });

  // Ads
  app.get('/api/ads', (req, res) => {
    const { category, search, city, sort, lat, lng, radius } = req.query;
    let query = `
      SELECT ads.*, categories.name as category_name, users.name as user_name, users.is_verified as user_verified,
      (SELECT url FROM ad_images WHERE ad_id = ads.id LIMIT 1) as thumbnail
      FROM ads
      JOIN categories ON ads.category_id = categories.id
      JOIN users ON ads.user_id = users.id
      WHERE ads.status = 'active'
    `;
    const params: any[] = [];

    if (category) {
      query += ` AND categories.slug = ?`;
      params.push(category);
    }
    if (search) {
      query += ` AND (ads.title LIKE ? OR ads.description LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }
    if (city) {
      query += ` AND ads.location = ?`;
      params.push(city);
    }

    let ads = db.prepare(query).all(...params) as any[];

    // Distance filtering (in memory for SQLite simplicity)
    if (lat && lng && radius) {
      const userLat = parseFloat(lat as string);
      const userLng = parseFloat(lng as string);
      const distRadius = parseFloat(radius as string);

      ads = ads.filter(ad => {
        if (!ad.latitude || !ad.longitude) return false;
        const R = 6371; // km
        const dLat = (ad.latitude - userLat) * Math.PI / 180;
        const dLon = (ad.longitude - userLng) * Math.PI / 180;
        const a = 
          Math.sin(dLat/2) * Math.sin(dLat/2) +
          Math.cos(userLat * Math.PI / 180) * Math.cos(ad.latitude * Math.PI / 180) * 
          Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        const d = R * c;
        return d <= distRadius;
      });
    }

    if (sort === 'price_asc') ads.sort((a, b) => a.price - b.price);
    else if (sort === 'price_desc') ads.sort((a, b) => b.price - a.price);
    else ads.sort((a, b) => {
      // Sort priority: Afilhado > Featured > Date
      if (b.is_afilhado !== a.is_afilhado) return b.is_afilhado - a.is_afilhado;
      if (b.is_featured !== a.is_featured) return b.is_featured - a.is_featured;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    res.json(ads);
  });

  app.get('/api/ads/:id', (req, res) => {
    const ad = db.prepare(`
      SELECT ads.*, categories.name as category_name, users.name as user_name, users.avatar as user_avatar, users.created_at as user_joined, users.is_verified as user_verified
      FROM ads
      JOIN categories ON ads.category_id = categories.id
      JOIN users ON ads.user_id = users.id
      WHERE ads.id = ?
    `).get(req.params.id) as any;

    if (!ad) return res.status(404).json({ error: 'Ad not found' });

    const images = db.prepare('SELECT url FROM ad_images WHERE ad_id = ?').all(req.params.id);
    ad.images = images.map((img: any) => img.url);

    // Increment views
    db.prepare('UPDATE ads SET views = views + 1 WHERE id = ?').run(req.params.id);

    res.json(ad);
  });

  app.post('/api/ads', authenticate, (req: any, res) => {
    const { category_id, title, description, price, location, images, latitude, longitude, type, content_url, preview_url } = req.body;
    const result = db.prepare(`
      INSERT INTO ads (user_id, category_id, title, description, price, location, latitude, longitude, status, type, content_url, preview_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?)
    `).run(req.user.id, category_id, title, description, price, location, latitude, longitude, type || 'ebook', content_url, preview_url);

    const adId = result.lastInsertRowid;
    if (images && Array.isArray(images)) {
      const insertImage = db.prepare('INSERT INTO ad_images (ad_id, url) VALUES (?, ?)');
      images.forEach(url => insertImage.run(adId, url));
    }

    res.json({ id: adId });
  });

  // Purchases & Library
  app.post('/api/purchases', authenticate, (req: any, res) => {
    const { ad_id, amount } = req.body;
    try {
      const result = db.prepare(`
        INSERT INTO purchases (user_id, ad_id, amount)
        VALUES (?, ?, ?)
      `).run(req.user.id, ad_id, amount);
      res.json({ id: result.lastInsertRowid });
    } catch (err) {
      res.status(500).json({ error: 'Failed to record purchase' });
    }
  });

  app.get('/api/my-library', authenticate, (req: any, res) => {
    const library = db.prepare(`
      SELECT ads.*, purchases.created_at as purchased_at,
      (SELECT url FROM ad_images WHERE ad_id = ads.id LIMIT 1) as thumbnail
      FROM purchases
      JOIN ads ON purchases.ad_id = ads.id
      WHERE purchases.user_id = ?
      ORDER BY purchases.created_at DESC
    `).all(req.user.id);
    res.json(library);
  });

  app.get('/api/my-products', authenticate, (req: any, res) => {
    const products = db.prepare(`
      SELECT ads.*, 
      (SELECT url FROM ad_images WHERE ad_id = ads.id LIMIT 1) as thumbnail
      FROM ads
      WHERE user_id = ?
      ORDER BY created_at DESC
    `).all(req.user.id);
    res.json(products);
  });

  // Payments (Simulation)
  app.post('/api/payments/generate', authenticate, (req: any, res) => {
    const { ad_id, amount, method } = req.body;
    const reference = Math.floor(100000000 + Math.random() * 900000000).toString();
    db.prepare(`
      INSERT INTO payments (user_id, ad_id, amount, reference, method, status)
      VALUES (?, ?, ?, ?, ?, 'pending')
    `).run(req.user.id, ad_id, amount, reference, method);

    res.json({ reference, amount, method });
  });

  // Admin Routes
  app.get('/api/admin/payments', authenticate, (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const payments = db.prepare(`
      SELECT payments.*, users.name as user_name, ads.title as ad_title
      FROM payments
      JOIN users ON payments.user_id = users.id
      LEFT JOIN ads ON payments.ad_id = ads.id
      ORDER BY payments.created_at DESC
    `).all();
    res.json(payments);
  });

  app.get('/api/admin/users', authenticate, (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const users = db.prepare('SELECT id, name, email, phone, city, role, created_at FROM users ORDER BY created_at DESC').all();
    res.json(users);
  });

  app.delete('/api/admin/users/:id', authenticate, (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  app.post('/api/admin/users/:id/status', authenticate, (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const { is_verified } = req.body;
    if (is_verified !== undefined) {
      db.prepare('UPDATE users SET is_verified = ? WHERE id = ?').run(is_verified ? 1 : 0, req.params.id);
    }
    res.json({ success: true });
  });

  app.get('/api/admin/ads', authenticate, (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const ads = db.prepare(`
      SELECT ads.*, categories.name as category_name, users.name as user_name
      FROM ads
      JOIN categories ON ads.category_id = categories.id
      JOIN users ON ads.user_id = users.id
      ORDER BY ads.created_at DESC
    `).all();
    res.json(ads);
  });

  app.post('/api/admin/ads/:id/status', authenticate, (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const { status, is_featured, is_afilhado } = req.body;
    
    if (status !== undefined) {
      db.prepare('UPDATE ads SET status = ? WHERE id = ?').run(status, req.params.id);
    }
    if (is_featured !== undefined) {
      db.prepare('UPDATE ads SET is_featured = ? WHERE id = ?').run(is_featured ? 1 : 0, req.params.id);
    }
    if (is_afilhado !== undefined) {
      db.prepare('UPDATE ads SET is_afilhado = ? WHERE id = ?').run(is_afilhado ? 1 : 0, req.params.id);
    }
    
    res.json({ success: true });
  });

  app.delete('/api/admin/ads/:id', authenticate, (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    db.prepare('DELETE FROM ads WHERE id = ?').run(req.params.id);
    res.json({ success: true });
  });

  app.post('/api/admin/payments/:id/confirm', authenticate, (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const payment = db.prepare('SELECT * FROM payments WHERE id = ?').get(req.params.id) as any;
    if (!payment) return res.status(404).json({ error: 'Payment not found' });

    db.prepare("UPDATE payments SET status = 'confirmed' WHERE id = ?").run(req.params.id);
    if (payment.ad_id) {
      db.prepare('UPDATE ads SET is_featured = 1 WHERE id = ?').run(payment.ad_id);
    }
    res.json({ success: true });
  });

  app.get('/api/admin/stats', authenticate, (req: any, res) => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
    const totalAds = db.prepare('SELECT COUNT(*) as count FROM ads').get() as any;
    const totalUsers = db.prepare('SELECT COUNT(*) as count FROM users').get() as any;
    const pendingPayments = db.prepare("SELECT COUNT(*) as count FROM payments WHERE status = 'pending'").get() as any;
    const totalRevenue = db.prepare("SELECT SUM(amount) as sum FROM payments WHERE status = 'confirmed'").get() as any;

    res.json({
      totalAds: totalAds.count,
      totalUsers: totalUsers.count,
      pendingPayments: pendingPayments.count,
      totalRevenue: totalRevenue.sum || 0
    });
  });

  // Chat
  app.get('/api/chat/conversations', authenticate, (req: any, res) => {
    const conversations = db.prepare(`
      SELECT DISTINCT
        CASE WHEN sender_id = ? THEN receiver_id ELSE sender_id END as other_user_id,
        ad_id,
        (SELECT name FROM users WHERE id = (CASE WHEN sender_id = ? THEN receiver_id ELSE sender_id END)) as other_user_name,
        (SELECT title FROM ads WHERE id = ad_id) as ad_title
      FROM messages
      WHERE sender_id = ? OR receiver_id = ?
    `).all(req.user.id, req.user.id, req.user.id, req.user.id);
    res.json(conversations);
  });

  app.get('/api/chat/messages/:adId/:otherUserId', authenticate, (req: any, res) => {
    const messages = db.prepare(`
      SELECT * FROM messages
      WHERE ad_id = ? AND ((sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?))
      ORDER BY created_at ASC
    `).all(req.params.adId, req.user.id, req.params.otherUserId, req.params.otherUserId, req.user.id);
    res.json(messages);
  });

  // --- Socket.io ---
  io.on('connection', (socket) => {
    socket.on('join', (userId) => {
      socket.join(`user_${userId}`);
    });

    socket.on('sendMessage', (data) => {
      const { sender_id, receiver_id, ad_id, content } = data;
      db.prepare(`
        INSERT INTO messages (sender_id, receiver_id, ad_id, content)
        VALUES (?, ?, ?, ?)
      `).run(sender_id, receiver_id, ad_id, content);

      io.to(`user_${receiver_id}`).emit('newMessage', data);
      io.to(`user_${sender_id}`).emit('newMessage', data);
    });
  });

  // Vite middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
