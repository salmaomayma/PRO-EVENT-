import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import {
  hashPassword,
  optionalAuth,
  requireAdmin,
  requireAuth,
  signToken,
  verifyPassword,
  verifyTimingSafeSecret,
  type AuthenticatedRequest,
} from './server/auth.ts';
import { mutateDb, readDb, toPublicUser } from './server/store.ts';
import type {
  AdminStats,
  BookingStatus,
  EventCategory,
  EventItem,
  Language,
  PaymentMethod,
  PaymentStatus,
  QuoteStatus,
} from './src/shared/types.ts';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[+\d\s().-]{7,24}$/;

const VALID_CATEGORIES: EventCategory[] = [
  'Mariages',
  'Anniversaires',
  'Conférences',
  'Séminaires',
  'Concerts',
  'Soirées privées',
  'Événements professionnels',
  'Festivals',
  'Team building',
];

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function createId(prefix: string): string {
  return `${prefix}-${crypto.randomBytes(6).toString('hex')}`;
}

function createBookingNumber(): string {
  const year = new Date().getFullYear();
  const code = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `EP-${year}-${code}`;
}

function createQuoteReference(): string {
  const year = new Date().getFullYear();
  const code = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `DEV-${year}-${code}`;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Public site settings & SEO metadata
  app.get('/api/settings', (_req, res) => {
    const db = readDb();
    res.json({ settings: db.siteSettings });
  });

  // Auth status & admin bootstrap check
  app.get('/api/auth/admin-status', (_req, res) => {
    const db = readDb();
    const hasAdminAccount = db.users.some((u) => u.role === 'admin' && u.active);
    const envPasscodeConfigured = Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
    res.json({ hasAdminAccount, envPasscodeConfigured });
  });

  app.post('/api/auth/admin-bootstrap', async (req, res) => {
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode && envPasscode.length > 0) {
      res.status(403).json({ error: 'Admin passcode is configured via environment variables.' });
      return;
    }

    const name = sanitizeText(req.body?.name, 80) || 'Administrateur EVENT PRO';
    const email = sanitizeText(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Valid email address is required.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
      return;
    }

    const result = await mutateDb((db) => {
      const existingAdmin = db.users.some((u) => u.role === 'admin' && u.active);
      if (existingAdmin) {
        return { error: 'Admin account already initialized.', status: 409 as const };
      }

      const { hash, salt } = hashPassword(password);
      const existingUser = db.users.find((u) => u.email.toLowerCase() === email);
      if (existingUser) {
        existingUser.role = 'admin';
        existingUser.active = true;
        existingUser.passwordHash = hash;
        existingUser.passwordSalt = salt;
        existingUser.name = name || existingUser.name;
        return { user: toPublicUser(existingUser), status: 201 as const };
      }

      const newAdmin = {
        id: createId('usr'),
        name,
        email,
        phone: '',
        city: 'Casablanca',
        role: 'admin' as const,
        active: true,
        passwordHash: hash,
        passwordSalt: salt,
        createdAt: new Date().toISOString(),
      };
      db.users.push(newAdmin);
      return { user: toPublicUser(newAdmin), status: 201 as const };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    const token = signToken(result.user);
    res.status(201).json({ token, user: result.user });
  });

  app.post('/api/auth/admin-login', (req, res) => {
    const email = sanitizeText(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode : '';

    const envPasscode = process.env.ADMIN_PASSCODE?.trim();
    if (envPasscode && passcode && verifyTimingSafeSecret(passcode, envPasscode)) {
      const adminStub = {
        id: 'env-admin',
        name: 'Administrateur Principal',
        email: email || 'admin@eventpro.local',
        phone: '',
        city: 'Casablanca',
        role: 'admin' as const,
        active: true,
        createdAt: new Date().toISOString(),
      };
      const token = signToken(adminStub);
      res.json({ token, user: adminStub });
      return;
    }

    if (!EMAIL_REGEX.test(email) || !password) {
      res.status(401).json({ error: 'Identifiants administrateur invalides.' });
      return;
    }

    const db = readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email && u.role === 'admin');
    if (!user || !user.active || !verifyPassword(password, user.passwordHash, user.passwordSalt)) {
      res.status(401).json({ error: 'Identifiants administrateur invalides.' });
      return;
    }

    const pub = toPublicUser(user);
    const token = signToken(pub);
    res.json({ token, user: pub });
  });

  // Client auth routes
  app.post('/api/auth/register', async (req, res) => {
    const name = sanitizeText(req.body?.name, 80);
    const email = sanitizeText(req.body?.email, 120).toLowerCase();
    const phone = sanitizeText(req.body?.phone, 24);
    const city = sanitizeText(req.body?.city, 60) || 'Casablanca';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (name.length < 2) {
      res.status(400).json({ error: 'Le nom complet est requis.' });
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Adresse e-mail invalide.' });
      return;
    }
    if (phone && !PHONE_REGEX.test(phone)) {
      res.status(400).json({ error: 'Numéro de téléphone invalide.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Le mot de passe doit contenir au moins 8 caractères.' });
      return;
    }

    const result = await mutateDb((db) => {
      if (db.users.some((u) => u.email.toLowerCase() === email)) {
        return { error: 'Un compte existe déjà avec cette adresse e-mail.', status: 409 as const };
      }

      const { hash, salt } = hashPassword(password);
      const user = {
        id: createId('usr'),
        name,
        email,
        phone,
        city,
        role: 'client' as const,
        active: true,
        passwordHash: hash,
        passwordSalt: salt,
        createdAt: new Date().toISOString(),
      };
      db.users.push(user);
      return { user: toPublicUser(user), status: 201 as const };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    const token = signToken(result.user);
    res.status(201).json({ token, user: result.user });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = sanitizeText(req.body?.email, 120).toLowerCase();
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!EMAIL_REGEX.test(email) || !password) {
      res.status(400).json({ error: 'E-mail et mot de passe requis.' });
      return;
    }

    const db = readDb();
    const user = db.users.find((u) => u.email.toLowerCase() === email);
    if (!user || !verifyPassword(password, user.passwordHash, user.passwordSalt)) {
      res.status(401).json({ error: 'E-mail ou mot de passe incorrect.' });
      return;
    }
    if (!user.active) {
      res.status(403).json({ error: 'Ce compte a été suspendu. Contactez le support.' });
      return;
    }

    const pub = toPublicUser(user);
    const token = signToken(pub);
    res.json({ token, user: pub });
  });

  app.post('/api/auth/forgot-password', async (req, res) => {
    const email = sanitizeText(req.body?.email, 120).toLowerCase();
    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Adresse e-mail invalide.' });
      return;
    }

    await mutateDb((db) => {
      const user = db.users.find((u) => u.email.toLowerCase() === email);
      if (user) {
        const rawCode = crypto.randomBytes(16).toString('hex');
        const tokenHash = crypto.createHash('sha256').update(rawCode).digest('hex');
        db.passwordResets = db.passwordResets.filter((r) => r.userId !== user.id && r.expiresAt > Date.now());
        db.passwordResets.push({
          id: createId('rst'),
          userId: user.id,
          tokenHash,
          expiresAt: Date.now() + 1000 * 60 * 15,
        });
      }
    });

    res.json({
      accepted: true,
      message:
        'Si un compte correspond à cette adresse e-mail, les instructions de réinitialisation ont été enregistrées.',
    });
  });

  app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = readDb();
    if (req.auth?.sub === 'env-admin' && req.auth.role === 'admin') {
      res.json({
        user: {
          id: 'env-admin',
          name: 'Administrateur Principal',
          email: req.auth.email,
          phone: '',
          city: 'Casablanca',
          role: 'admin',
          active: true,
          createdAt: new Date().toISOString(),
        },
      });
      return;
    }

    const user = db.users.find((u) => u.id === req.auth?.sub);
    if (!user || !user.active) {
      res.status(401).json({ error: 'Session expirée.' });
      return;
    }
    res.json({ user: toPublicUser(user) });
  });

  app.patch('/api/auth/profile', requireAuth, async (req: AuthenticatedRequest, res) => {
    if (!req.auth || req.auth.sub === 'env-admin') {
      res.status(400).json({ error: 'Profil non modifiable pour ce compte.' });
      return;
    }

    const name = sanitizeText(req.body?.name, 80);
    const phone = sanitizeText(req.body?.phone, 24);
    const city = sanitizeText(req.body?.city, 60);

    if (name.length < 2) {
      res.status(400).json({ error: 'Le nom doit contenir au moins 2 caractères.' });
      return;
    }
    if (phone && !PHONE_REGEX.test(phone)) {
      res.status(400).json({ error: 'Numéro de téléphone invalide.' });
      return;
    }

    const result = await mutateDb((db) => {
      const user = db.users.find((u) => u.id === req.auth?.sub);
      if (!user) return null;
      user.name = name;
      user.phone = phone;
      if (city) user.city = city;
      return toPublicUser(user);
    });

    if (!result) {
      res.status(404).json({ error: 'Utilisateur introuvable.' });
      return;
    }

    res.json({ user: result });
  });

  // Public events catalog
  app.get('/api/events', (req, res) => {
    const db = readDb();
    const q = sanitizeText(req.query.q, 80).toLowerCase();
    const category = sanitizeText(req.query.category, 60);
    const city = sanitizeText(req.query.city, 60).toLowerCase();
    const dateFrom = sanitizeText(req.query.dateFrom, 20);
    const dateTo = sanitizeText(req.query.dateTo, 20);
    const maxPrice = Number(req.query.maxPrice);
    const sort = sanitizeText(req.query.sort, 20) || 'popularity';

    let items = db.events.filter((e) => e.published);

    if (q) {
      items = items.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.titleEn.toLowerCase().includes(q) ||
          e.titleAr.includes(q) ||
          e.shortDesc.toLowerCase().includes(q) ||
          e.venue.toLowerCase().includes(q) ||
          e.organizer.toLowerCase().includes(q),
      );
    }
    if (category && category !== 'all') {
      items = items.filter((e) => e.category === category);
    }
    if (city && city !== 'all') {
      items = items.filter((e) => e.city.toLowerCase() === city);
    }
    if (dateFrom) {
      items = items.filter((e) => e.date >= dateFrom);
    }
    if (dateTo) {
      items = items.filter((e) => e.date <= dateTo);
    }
    if (Number.isFinite(maxPrice) && maxPrice > 0) {
      items = items.filter((e) => e.priceMad <= maxPrice);
    }

    if (sort === 'date_asc') {
      items = [...items].sort((a, b) => a.date.localeCompare(b.date));
    } else if (sort === 'price_asc') {
      items = [...items].sort((a, b) => a.priceMad - b.priceMad);
    } else if (sort === 'price_desc') {
      items = [...items].sort((a, b) => b.priceMad - a.priceMad);
    } else {
      items = [...items].sort((a, b) => b.popularity - a.popularity);
    }

    res.json({ events: items });
  });

  app.get('/api/events/:slugOrId', (req, res) => {
    const db = readDb();
    const key = sanitizeText(req.params.slugOrId, 120);
    const event = db.events.find((e) => e.published && (e.slug === key || e.id === key));
    if (!event) {
      res.status(404).json({ error: 'Événement introuvable.' });
      return;
    }
    res.json({ event });
  });

  // Public testimonials
  app.get('/api/testimonials', (_req, res) => {
    const db = readDb();
    res.json({ testimonials: db.testimonials.filter((t) => t.published) });
  });

  // Bookings (atomic seat check & server-side pricing)
  app.post('/api/bookings', optionalAuth, async (req: AuthenticatedRequest, res) => {
    const eventId = sanitizeText(req.body?.eventId, 80);
    const ticketTypeId = sanitizeText(req.body?.ticketTypeId, 80);
    const quantity = Number(req.body?.quantity);
    const participantName = sanitizeText(req.body?.participantName, 100);
    const participantEmail = sanitizeText(req.body?.participantEmail, 120).toLowerCase();
    const participantPhone = sanitizeText(req.body?.participantPhone, 24);
    const paymentMethodRaw = sanitizeText(req.body?.paymentMethod, 32) as PaymentMethod;

    if (!eventId || !ticketTypeId) {
      res.status(400).json({ error: 'Événement et type de billet requis.' });
      return;
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      res.status(400).json({ error: 'La quantité doit être comprise entre 1 et 20 billets.' });
      return;
    }
    if (participantName.length < 2) {
      res.status(400).json({ error: 'Nom complet du participant requis.' });
      return;
    }
    if (!EMAIL_REGEX.test(participantEmail)) {
      res.status(400).json({ error: 'Adresse e-mail invalide.' });
      return;
    }
    if (!PHONE_REGEX.test(participantPhone)) {
      res.status(400).json({ error: 'Numéro de téléphone invalide.' });
      return;
    }
    if (!['card_cmi', 'moroccan_wallet', 'on_site'].includes(paymentMethodRaw)) {
      res.status(400).json({ error: 'Moyen de paiement non pris en charge.' });
      return;
    }

    const result = await mutateDb((db) => {
      const event = db.events.find((e) => e.id === eventId && e.published);
      if (!event) {
        return { error: 'Événement introuvable ou indisponible.', status: 404 as const };
      }

      if (paymentMethodRaw === 'on_site' && !event.allowOnSitePayment) {
        return { error: 'Le paiement sur place n’est pas autorisé par cet organisateur.', status: 400 as const };
      }

      const ticketType = event.ticketTypes.find((t) => t.id === ticketTypeId);
      if (!ticketType) {
        return { error: 'Catégorie de billet invalide.', status: 400 as const };
      }

      if (event.availableSeats < quantity) {
        return {
          error: `Seulement ${event.availableSeats} place(s) disponible(s) pour cet événement.`,
          status: 409 as const,
        };
      }

      // Duplicate submission protection within 15 seconds for same email + event + quantity
      const recentCutoff = Date.now() - 15000;
      const duplicate = db.bookings.find(
        (b) =>
          b.eventId === event.id &&
          b.participantEmail === participantEmail &&
          b.quantity === quantity &&
          b.status !== 'cancelled' &&
          new Date(b.createdAt).getTime() > recentCutoff,
      );
      if (duplicate) {
        return { error: 'Une réservation identique vient déjà d’être enregistrée.', status: 409 as const };
      }

      // Decrement seats atomically
      event.availableSeats -= quantity;

      const unitPriceMad = ticketType.priceMad;
      const totalMad = unitPriceMad * quantity;
      const paymentStatus: PaymentStatus =
        paymentMethodRaw === 'on_site' ? 'awaiting_onsite' : 'pending_gateway';
      const status: BookingStatus = 'pending';

      const now = new Date().toISOString();
      const booking = {
        id: createId('bkg'),
        bookingNumber: createBookingNumber(),
        eventId: event.id,
        eventTitle: event.title,
        eventDate: event.date,
        eventTime: event.time,
        eventVenue: event.venue,
        eventCity: event.city,
        userId: req.auth?.sub ?? null,
        participantName,
        participantEmail,
        participantPhone,
        ticketTypeId: ticketType.id,
        ticketTypeName: ticketType.name,
        quantity,
        unitPriceMad,
        totalMad,
        paymentMethod: paymentMethodRaw,
        paymentStatus,
        status,
        emailConfirmationSent: false,
        createdAt: now,
        updatedAt: now,
      };

      db.bookings.unshift(booking);
      return { booking, availableSeats: event.availableSeats, status: 201 as const };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }

    const gatewayConfigured = Boolean(process.env.CMI_MERCHANT_ID && process.env.CMI_SECRET_KEY);
    res.status(201).json({
      booking: result.booking,
      availableSeats: result.availableSeats,
      gatewayConfigured,
    });
  });

  // Server-side Moroccan payment gateway callback verification architecture (never simulates a fake payment)
  app.post('/api/payments/cmi/callback', async (req, res) => {
    const secretKey = process.env.CMI_SECRET_KEY?.trim();
    if (!secretKey) {
      res.status(503).json({
        error: 'Passerelle CMI non configurée côté serveur. Aucun paiement en ligne ne peut être validé.',
      });
      return;
    }

    const bookingNumber = sanitizeText(req.body?.oid, 40);
    const amount = sanitizeText(req.body?.amount, 20);
    const procReturnCode = sanitizeText(req.body?.ProcReturnCode, 10);
    const receivedHash = sanitizeText(req.body?.HASH, 256);

    if (!bookingNumber || !receivedHash) {
      res.status(400).json({ error: 'Paramètres de callback incomplets.' });
      return;
    }

    const expectedHash = crypto
      .createHmac('sha512', secretKey)
      .update(`${bookingNumber}|${amount}|${procReturnCode}`)
      .digest('base64');

    if (!verifyTimingSafeSecret(receivedHash, expectedHash)) {
      res.status(403).json({ error: 'Signature passerelle invalide.' });
      return;
    }

    if (procReturnCode !== '00') {
      res.status(400).json({ error: 'Paiement refusé par la passerelle.' });
      return;
    }

    const updated = await mutateDb((db) => {
      const booking = db.bookings.find((b) => b.bookingNumber === bookingNumber);
      if (!booking) return null;
      if (Number(amount) !== booking.totalMad) return 'AMOUNT_MISMATCH' as const;
      booking.paymentStatus = 'verified_paid';
      booking.status = 'confirmed';
      booking.emailConfirmationSent = true;
      booking.gatewayReference = sanitizeText(req.body?.TransId, 60) || createId('tx');
      booking.updatedAt = new Date().toISOString();
      return booking;
    });

    if (updated === 'AMOUNT_MISMATCH') {
      res.status(400).json({ error: 'Montant incohérent.' });
      return;
    }
    if (!updated) {
      res.status(404).json({ error: 'Réservation introuvable.' });
      return;
    }

    res.json({ verified: true, booking: updated });
  });

  // Client bookings (authenticated user)
  app.get('/api/my/bookings', requireAuth, (req: AuthenticatedRequest, res) => {
    const db = readDb();
    const userId = req.auth!.sub;
    const email = req.auth!.email.toLowerCase();
    const list = db.bookings.filter(
      (b) => b.userId === userId || b.participantEmail.toLowerCase() === email,
    );
    res.json({ bookings: list });
  });

  app.post('/api/my/bookings/:id/cancel', requireAuth, async (req: AuthenticatedRequest, res) => {
    const bookingId = sanitizeText(req.params.id, 80);
    const userId = req.auth!.sub;
    const email = req.auth!.email.toLowerCase();

    const result = await mutateDb((db) => {
      const booking = db.bookings.find((b) => b.id === bookingId);
      if (!booking) return { error: 'Réservation introuvable.', status: 404 as const };
      if (booking.userId !== userId && booking.participantEmail.toLowerCase() !== email) {
        return { error: 'Accès non autorisé.', status: 403 as const };
      }
      if (booking.status === 'cancelled') {
        return { error: 'Cette réservation est déjà annulée.', status: 400 as const };
      }

      // Check 48h cancellation window
      const eventDateMs = new Date(`${booking.eventDate}T${booking.eventTime || '00:00'}:00`).getTime();
      if (Number.isFinite(eventDateMs) && eventDateMs - Date.now() < 48 * 3600 * 1000) {
        return {
          error: 'Annulation en ligne impossible à moins de 48h de l’événement. Contactez notre équipe.',
          status: 400 as const,
        };
      }

      booking.status = 'cancelled';
      booking.paymentStatus = 'cancelled';
      booking.updatedAt = new Date().toISOString();

      const event = db.events.find((e) => e.id === booking.eventId);
      if (event) {
        event.availableSeats = Math.min(event.totalSeats, event.availableSeats + booking.quantity);
      }

      return { booking, status: 200 as const };
    });

    if ('error' in result) {
      res.status(result.status).json({ error: result.error });
      return;
    }
    res.json({ booking: result.booking });
  });

  // Custom event quote submission
  app.post('/api/quotes', async (req, res) => {
    const fullName = sanitizeText(req.body?.fullName, 100);
    const email = sanitizeText(req.body?.email, 120).toLowerCase();
    const phone = sanitizeText(req.body?.phone, 24);
    const eventType = sanitizeText(req.body?.eventType, 60);
    const desiredDate = sanitizeText(req.body?.desiredDate, 20);
    const guestCount = Number(req.body?.guestCount);
    const city = sanitizeText(req.body?.city, 60) || 'Casablanca';
    const desiredVenue = sanitizeText(req.body?.desiredVenue, 120);
    const estimatedBudgetMad = Number(req.body?.estimatedBudgetMad);
    const servicesRaw: unknown[] = Array.isArray(req.body?.services) ? req.body.services : [];
    const services = servicesRaw
      .filter((s: unknown): s is string => typeof s === 'string')
      .map((s: string) => s.trim().slice(0, 80))
      .slice(0, 12);
    const description = sanitizeText(req.body?.description, 2000);

    if (fullName.length < 2) {
      res.status(400).json({ error: 'Nom complet requis.' });
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Adresse e-mail invalide.' });
      return;
    }
    if (!PHONE_REGEX.test(phone)) {
      res.status(400).json({ error: 'Numéro de téléphone invalide.' });
      return;
    }
    if (!eventType || !desiredDate) {
      res.status(400).json({ error: 'Type d’événement et date souhaitée requis.' });
      return;
    }
    if (!Number.isFinite(guestCount) || guestCount < 5 || guestCount > 50000) {
      res.status(400).json({ error: 'Nombre de participants invalide.' });
      return;
    }
    if (!Number.isFinite(estimatedBudgetMad) || estimatedBudgetMad < 0) {
      res.status(400).json({ error: 'Budget estimé invalide.' });
      return;
    }

    const quote = await mutateDb((db) => {
      const entry = {
        id: createId('quo'),
        reference: createQuoteReference(),
        fullName,
        email,
        phone,
        eventType,
        desiredDate,
        guestCount: Math.round(guestCount),
        city,
        desiredVenue,
        estimatedBudgetMad: Math.round(estimatedBudgetMad),
        services,
        description,
        status: 'new' as const,
        createdAt: new Date().toISOString(),
      };
      db.quotes.unshift(entry);
      return entry;
    });

    res.status(201).json({ quote });
  });

  // Newsletter subscription
  app.post('/api/newsletter', async (req, res) => {
    const email = sanitizeText(req.body?.email, 120).toLowerCase();
    const language = (['fr', 'ar', 'en'].includes(req.body?.language) ? req.body.language : 'fr') as Language;

    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Adresse e-mail invalide.' });
      return;
    }

    const result = await mutateDb((db) => {
      const exists = db.newsletter.some((n) => n.email === email);
      if (exists) return { alreadySubscribed: true };
      db.newsletter.unshift({
        id: createId('nws'),
        email,
        language,
        createdAt: new Date().toISOString(),
      });
      return { alreadySubscribed: false };
    });

    res.status(201).json(result);
  });

  // Contact form submission
  app.post('/api/contact', async (req, res) => {
    const name = sanitizeText(req.body?.name, 100);
    const email = sanitizeText(req.body?.email, 120).toLowerCase();
    const phone = sanitizeText(req.body?.phone, 24);
    const subject = sanitizeText(req.body?.subject, 140);
    const message = sanitizeText(req.body?.message, 2500);

    if (name.length < 2 || !EMAIL_REGEX.test(email) || message.length < 10) {
      res.status(400).json({ error: 'Veuillez renseigner votre nom, un e-mail valide et un message détaillé.' });
      return;
    }

    const entry = await mutateDb((db) => {
      const created = {
        id: createId('msg'),
        name,
        email,
        phone,
        subject: subject || 'Demande d’information',
        message,
        status: 'unread' as const,
        createdAt: new Date().toISOString(),
      };
      db.contactMessages.unshift(created);
      return created;
    });

    res.status(201).json({ contactMessage: entry });
  });

  // ==================== ADMIN ROUTES ====================

  app.get('/api/admin/overview', requireAuth, requireAdmin, (_req, res) => {
    const db = readDb();
    const stats: AdminStats = {
      totalEvents: db.events.length,
      publishedEvents: db.events.filter((e) => e.published).length,
      totalBookings: db.bookings.length,
      confirmedBookings: db.bookings.filter((b) => b.status === 'confirmed').length,
      totalClients: db.users.filter((u) => u.role === 'client').length,
      verifiedRevenueMad: db.bookings
        .filter((b) => b.paymentStatus === 'verified_paid')
        .reduce((acc, b) => acc + b.totalMad, 0),
      pendingRevenueMad: db.bookings
        .filter((b) => b.status !== 'cancelled' && b.paymentStatus !== 'verified_paid')
        .reduce((acc, b) => acc + b.totalMad, 0),
      totalQuotes: db.quotes.length,
      newQuotes: db.quotes.filter((q) => q.status === 'new').length,
    };

    res.json({
      stats,
      events: db.events,
      bookings: db.bookings,
      clients: db.users.map(toPublicUser),
      quotes: db.quotes,
      testimonials: db.testimonials,
      contactMessages: db.contactMessages,
      newsletterCount: db.newsletter.length,
      siteSettings: db.siteSettings,
    });
  });

  // Admin: Events CRUD
  app.post('/api/admin/events', requireAuth, requireAdmin, async (req, res) => {
    const title = sanitizeText(req.body?.title, 140);
    const category = sanitizeText(req.body?.category, 60) as EventCategory;
    const city = sanitizeText(req.body?.city, 60) || 'Casablanca';
    const venue = sanitizeText(req.body?.venue, 120);
    const address = sanitizeText(req.body?.address, 180);
    const date = sanitizeText(req.body?.date, 20);
    const time = sanitizeText(req.body?.time, 10) || '19:00';
    const endTime = sanitizeText(req.body?.endTime, 10) || '23:00';
    const priceMad = Number(req.body?.priceMad);
    const totalSeats = Number(req.body?.totalSeats);

    if (title.length < 3 || !VALID_CATEGORIES.includes(category) || !venue || !date) {
      res.status(400).json({ error: 'Titre, catégorie valide, lieu et date requis.' });
      return;
    }
    if (!Number.isFinite(priceMad) || priceMad < 0 || !Number.isInteger(totalSeats) || totalSeats < 1) {
      res.status(400).json({ error: 'Tarif et nombre de places valides requis.' });
      return;
    }

    const slugBase = title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const created = await mutateDb((db) => {
      const id = createId('evt');
      const newEvent: EventItem = {
        id,
        slug: `${slugBase || 'evenement'}-${id.slice(-4)}`,
        title,
        titleAr: sanitizeText(req.body?.titleAr, 140) || title,
        titleEn: sanitizeText(req.body?.titleEn, 140) || title,
        category,
        city,
        venue,
        address: address || `${venue}, ${city}`,
        mapQuery: sanitizeText(req.body?.mapQuery, 160) || `${venue}, ${city}, Maroc`,
        date,
        time,
        endTime,
        priceMad: Math.round(priceMad),
        totalSeats,
        availableSeats: Math.min(totalSeats, Number(req.body?.availableSeats) || totalSeats),
        popularity: Number(req.body?.popularity) || 85,
        published: req.body?.published !== false,
        organizer: sanitizeText(req.body?.organizer, 100) || 'EVENT PRO',
        organizerDesc: sanitizeText(req.body?.organizerDesc, 300) || 'Organisation professionnelle EVENT PRO Casablanca.',
        shortDesc: sanitizeText(req.body?.shortDesc, 260) || title,
        shortDescAr: sanitizeText(req.body?.shortDescAr, 260) || sanitizeText(req.body?.shortDesc, 260) || title,
        shortDescEn: sanitizeText(req.body?.shortDescEn, 260) || sanitizeText(req.body?.shortDesc, 260) || title,
        fullDesc: sanitizeText(req.body?.fullDesc, 2500) || sanitizeText(req.body?.shortDesc, 260) || title,
        fullDescAr: sanitizeText(req.body?.fullDescAr, 2500) || sanitizeText(req.body?.fullDesc, 2500) || title,
        fullDescEn: sanitizeText(req.body?.fullDescEn, 2500) || sanitizeText(req.body?.fullDesc, 2500) || title,
        schedule: Array.isArray(req.body?.schedule) && req.body.schedule.length > 0
          ? req.body.schedule.slice(0, 12)
          : [{ time, title: 'Accueil des participants' }],
        ticketTypes: Array.isArray(req.body?.ticketTypes) && req.body.ticketTypes.length > 0
          ? req.body.ticketTypes.slice(0, 6)
          : [{ id: 'std', name: 'Billet Standard', priceMad: Math.round(priceMad), perks: 'Accès général à l’événement' }],
        conditions: sanitizeText(req.body?.conditions, 400) || 'Réservation nominative selon conditions EVENT PRO.',
        conditionsAr: sanitizeText(req.body?.conditionsAr, 400) || 'حجز اسمي وفق شروط EVENT PRO.',
        conditionsEn: sanitizeText(req.body?.conditionsEn, 400) || 'Named booking under EVENT PRO terms.',
        allowOnSitePayment: Boolean(req.body?.allowOnSitePayment),
        images: Array.isArray(req.body?.images) && req.body.images.length > 0
          ? req.body.images.slice(0, 6)
          : ['/src/assets/images/hero_casablanca_gala_1796311611519.jpg'],
        createdAt: new Date().toISOString(),
      };
      db.events.unshift(newEvent);
      return newEvent;
    });

    res.status(201).json({ event: created });
  });

  app.patch('/api/admin/events/:id', requireAuth, requireAdmin, async (req, res) => {
    const eventId = sanitizeText(req.params.id, 80);
    const updated = await mutateDb((db) => {
      const event = db.events.find((e) => e.id === eventId);
      if (!event) return null;

      if (typeof req.body?.title === 'string' && req.body.title.trim()) event.title = sanitizeText(req.body.title, 140);
      if (typeof req.body?.titleAr === 'string') event.titleAr = sanitizeText(req.body.titleAr, 140) || event.title;
      if (typeof req.body?.titleEn === 'string') event.titleEn = sanitizeText(req.body.titleEn, 140) || event.title;
      if (typeof req.body?.category === 'string' && VALID_CATEGORIES.includes(req.body.category as EventCategory)) {
        event.category = req.body.category as EventCategory;
      }
      if (typeof req.body?.city === 'string' && req.body.city.trim()) event.city = sanitizeText(req.body.city, 60);
      if (typeof req.body?.venue === 'string' && req.body.venue.trim()) event.venue = sanitizeText(req.body.venue, 120);
      if (typeof req.body?.address === 'string') event.address = sanitizeText(req.body.address, 180);
      if (typeof req.body?.date === 'string' && req.body.date.trim()) event.date = sanitizeText(req.body.date, 20);
      if (typeof req.body?.time === 'string' && req.body.time.trim()) event.time = sanitizeText(req.body.time, 10);
      if (typeof req.body?.priceMad === 'number' && req.body.priceMad >= 0) {
        event.priceMad = Math.round(req.body.priceMad);
        if (event.ticketTypes[0]) event.ticketTypes[0].priceMad = event.priceMad;
      }
      if (typeof req.body?.totalSeats === 'number' && req.body.totalSeats >= 1) {
        event.totalSeats = Math.round(req.body.totalSeats);
      }
      if (typeof req.body?.availableSeats === 'number' && req.body.availableSeats >= 0) {
        event.availableSeats = Math.min(event.totalSeats, Math.round(req.body.availableSeats));
      }
      if (typeof req.body?.published === 'boolean') event.published = req.body.published;
      if (typeof req.body?.allowOnSitePayment === 'boolean') event.allowOnSitePayment = req.body.allowOnSitePayment;
      if (typeof req.body?.shortDesc === 'string') event.shortDesc = sanitizeText(req.body.shortDesc, 260);
      if (typeof req.body?.fullDesc === 'string') event.fullDesc = sanitizeText(req.body.fullDesc, 2500);
      if (Array.isArray(req.body?.images) && req.body.images.length > 0) {
        event.images = req.body.images.filter((img: unknown) => typeof img === 'string').slice(0, 6);
      }

      return event;
    });

    if (!updated) {
      res.status(404).json({ error: 'Événement introuvable.' });
      return;
    }
    res.json({ event: updated });
  });

  app.delete('/api/admin/events/:id', requireAuth, requireAdmin, async (req, res) => {
    const eventId = sanitizeText(req.params.id, 80);
    const deleted = await mutateDb((db) => {
      const idx = db.events.findIndex((e) => e.id === eventId);
      if (idx === -1) return false;
      db.events.splice(idx, 1);
      return true;
    });

    if (!deleted) {
      res.status(404).json({ error: 'Événement introuvable.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Admin: Bookings management & CSV export
  app.patch('/api/admin/bookings/:id', requireAuth, requireAdmin, async (req, res) => {
    const bookingId = sanitizeText(req.params.id, 80);
    const status = sanitizeText(req.body?.status, 20) as BookingStatus;
    const paymentStatus = sanitizeText(req.body?.paymentStatus, 30) as PaymentStatus;

    const result = await mutateDb((db) => {
      const booking = db.bookings.find((b) => b.id === bookingId);
      if (!booking) return null;

      const prevStatus = booking.status;
      if (['pending', 'confirmed', 'cancelled'].includes(status)) {
        booking.status = status;
      }
      if (['pending_gateway', 'awaiting_onsite', 'verified_paid', 'cancelled'].includes(paymentStatus)) {
        booking.paymentStatus = paymentStatus;
      }
      if (booking.status === 'confirmed' && booking.paymentMethod === 'on_site' && !paymentStatus) {
        booking.paymentStatus = 'verified_paid';
        booking.emailConfirmationSent = true;
      }
      if (booking.status === 'cancelled' && prevStatus !== 'cancelled') {
        booking.paymentStatus = 'cancelled';
        const event = db.events.find((e) => e.id === booking.eventId);
        if (event) {
          event.availableSeats = Math.min(event.totalSeats, event.availableSeats + booking.quantity);
        }
      }
      booking.updatedAt = new Date().toISOString();
      return booking;
    });

    if (!result) {
      res.status(404).json({ error: 'Réservation introuvable.' });
      return;
    }
    res.json({ booking: result });
  });

  app.get('/api/admin/bookings/export', requireAuth, requireAdmin, (_req, res) => {
    const db = readDb();
    const header = [
      'Numero',
      'Evenement',
      'Date',
      'Participant',
      'Email',
      'Telephone',
      'Billet',
      'Quantite',
      'Total_MAD',
      'Methode_Paiement',
      'Statut_Paiement',
      'Statut',
      'Cree_Le',
    ];
    const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
    const rows = db.bookings.map((b) =>
      [
        b.bookingNumber,
        b.eventTitle,
        b.eventDate,
        b.participantName,
        b.participantEmail,
        b.participantPhone,
        b.ticketTypeName,
        b.quantity,
        b.totalMad,
        b.paymentMethod,
        b.paymentStatus,
        b.status,
        b.createdAt,
      ]
        .map(escapeCsv)
        .join(','),
    );
    const csv = [header.join(','), ...rows].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="eventpro-reservations.csv"');
    res.send('\uFEFF' + csv);
  });

  // Admin: Clients management
  app.patch('/api/admin/clients/:id', requireAuth, requireAdmin, async (req, res) => {
    const userId = sanitizeText(req.params.id, 80);
    const updated = await mutateDb((db) => {
      const user = db.users.find((u) => u.id === userId);
      if (!user) return null;
      if (typeof req.body?.name === 'string' && req.body.name.trim()) user.name = sanitizeText(req.body.name, 80);
      if (typeof req.body?.phone === 'string') user.phone = sanitizeText(req.body.phone, 24);
      if (typeof req.body?.city === 'string') user.city = sanitizeText(req.body.city, 60);
      if (typeof req.body?.active === 'boolean') user.active = req.body.active;
      return toPublicUser(user);
    });
    if (!updated) {
      res.status(404).json({ error: 'Client introuvable.' });
      return;
    }
    res.json({ client: updated });
  });

  // Admin: Quotes management
  app.patch('/api/admin/quotes/:id', requireAuth, requireAdmin, async (req, res) => {
    const quoteId = sanitizeText(req.params.id, 80);
    const status = sanitizeText(req.body?.status, 20) as QuoteStatus;
    const adminReply = sanitizeText(req.body?.adminReply, 2000);

    const updated = await mutateDb((db) => {
      const quote = db.quotes.find((q) => q.id === quoteId);
      if (!quote) return null;
      if (['new', 'in_review', 'quoted', 'accepted', 'declined'].includes(status)) {
        quote.status = status;
      }
      if (adminReply) {
        quote.adminReply = adminReply;
        quote.repliedAt = new Date().toISOString();
      }
      return quote;
    });
    if (!updated) {
      res.status(404).json({ error: 'Demande de devis introuvable.' });
      return;
    }
    res.json({ quote: updated });
  });

  // Admin: Testimonials CRUD
  app.post('/api/admin/testimonials', requireAuth, requireAdmin, async (req, res) => {
    const authorName = sanitizeText(req.body?.authorName, 100);
    const authorRole = sanitizeText(req.body?.authorRole, 100);
    const company = sanitizeText(req.body?.company, 120);
    const comment = sanitizeText(req.body?.comment, 800);
    const rating = Math.min(5, Math.max(1, Number(req.body?.rating) || 5));

    if (!authorName || !comment) {
      res.status(400).json({ error: 'Nom et commentaire requis.' });
      return;
    }

    const item = await mutateDb((db) => {
      const created = {
        id: createId('test'),
        authorName,
        authorRole,
        company,
        rating,
        comment,
        commentAr: sanitizeText(req.body?.commentAr, 800) || comment,
        commentEn: sanitizeText(req.body?.commentEn, 800) || comment,
        isDemoExample: Boolean(req.body?.isDemoExample),
        published: req.body?.published !== false,
        createdAt: new Date().toISOString(),
      };
      db.testimonials.unshift(created);
      return created;
    });

    res.status(201).json({ testimonial: item });
  });

  app.patch('/api/admin/testimonials/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const updated = await mutateDb((db) => {
      const item = db.testimonials.find((t) => t.id === id);
      if (!item) return null;
      if (typeof req.body?.published === 'boolean') item.published = req.body.published;
      if (typeof req.body?.isDemoExample === 'boolean') item.isDemoExample = req.body.isDemoExample;
      return item;
    });
    if (!updated) {
      res.status(404).json({ error: 'Témoignage introuvable.' });
      return;
    }
    res.json({ testimonial: updated });
  });

  app.delete('/api/admin/testimonials/:id', requireAuth, requireAdmin, async (req, res) => {
    const id = sanitizeText(req.params.id, 80);
    const deleted = await mutateDb((db) => {
      const idx = db.testimonials.findIndex((t) => t.id === id);
      if (idx === -1) return false;
      db.testimonials.splice(idx, 1);
      return true;
    });
    if (!deleted) {
      res.status(404).json({ error: 'Témoignage introuvable.' });
      return;
    }
    res.json({ deleted: true });
  });

  // Admin: Site settings & contact info (Casablanca coordinates, phone, email, WhatsApp)
  app.patch('/api/admin/settings', requireAuth, requireAdmin, async (req, res) => {
    const updated = await mutateDb((db) => {
      db.siteSettings = {
        ...db.siteSettings,
        address: sanitizeText(req.body?.address, 200),
        city: sanitizeText(req.body?.city, 80) || 'Casablanca, Maroc',
        phone: sanitizeText(req.body?.phone, 40),
        email: sanitizeText(req.body?.email, 120),
        whatsapp: sanitizeText(req.body?.whatsapp, 40),
        mapEmbedQuery: sanitizeText(req.body?.mapEmbedQuery, 200),
        instagramUrl: sanitizeText(req.body?.instagramUrl, 200),
        linkedinUrl: sanitizeText(req.body?.linkedinUrl, 200),
        facebookUrl: sanitizeText(req.body?.facebookUrl, 200),
      };
      return db.siteSettings;
    });
    res.json({ settings: updated });
  });

  // Vite or static serving
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`EVENT PRO server running on port ${port}`);
  });
}

startServer();
