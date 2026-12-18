/*
  Creates the first ADMIN account and loads the current home page content,
  so the admin panel starts with what the site already shows.

  Run from the backend folder:
    ADMIN_EMAIL="you@example.com" ADMIN_PASSWORD="choose-a-long-password" node prisma/seed.js

  Safe to run again: the admin is updated, and content is only added to EMPTY tables.
*/
try { require('dotenv').config(); } catch (e) { /* Prisma also reads .env itself */ }
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');

const prisma = new PrismaClient();

const QUICK_LINKS = [
  ['Events & Festivals', 'Performances, celebrations\nand cultural gatherings', 'CalendarDays', '/events'],
  ['Competitions', 'Participate and showcase\nyour talent', 'Trophy', '/events'],
  ['Workshops & Masterclasses', 'Learn from renowned experts', 'GraduationCap', '/events'],
  ['Academy Programs', 'Courses, training\nand certifications', 'UsersRound', '/academies'],
  ['Dance Heritage', 'History, traditions\nand insights', 'BookOpen', '/dance-forms'],
];
const DANCES = ['Bharatanatyam', 'Kathak', 'Kuchipudi', 'Odissi', 'Kathakali', 'Mohiniyattam', 'Manipuri', 'Sattriya'];
const COMMUNITY = [
  ['Learn with Experts', 'Gain knowledge and skills\nfrom experienced professionals', 'GraduationCap'],
  ['Showcase Your Talent', 'Participate in events\nand competitions', 'UsersRound'],
  ['Connect & Collaborate', 'Build meaningful\ncommunity partnerships', 'Handshake'],
  ['Explore Knowledge', 'Access curated resources\nand learning materials', 'Layers'],
];
const LEARN = [
  ['Performance Videos', 'Watch curated performances and highlights.', '/images/learn-videos.png'],
  ['Articles & Insights', 'Read about history, techniques and traditions.', '/images/learn-articles.png'],
  ['Photo Gallery', 'Explore moments from performances and events.', '/images/learn-gallery.png'],
];
const EVENTS = [
  ['Festival', 'Classical Dance Festival 2027', 'Mar 14 – Mar 16, 2027', 'Kalakshetra Auditorium, Chennai', '/images/event-festival.png'],
  ['Competition', 'All India Classical Dance Competition', 'Apr 05, 2027', 'Ravindra Bhavan, Bengaluru', '/images/event-competition.png'],
  ['Workshop', 'Bharatanatyam Masterclass', 'Apr 12 – Apr 13, 2027', 'Nritya Arangam, Hyderabad', '/images/event-workshop.png'],
];
const SETTINGS = {
  dance_title: 'The Eight Indian Classical Dance Forms',
  dance_subtitle: "Explore the rich heritage, philosophy, technique and cultural significance of India's eight classical dance forms.",
  events_title: 'Upcoming Events',
  events_subtitle: 'Competitions, performances, festivals, workshops and more from across India.',
  community_title: 'A Unified Platform for the Classical Dance Community',
  learn_title: 'Learn & Explore',
};

async function seedAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || '';
  const name = (process.env.ADMIN_NAME || 'Site Admin').trim();

  if (!/^\S+@\S+\.\S+$/.test(email)) throw new Error('Set ADMIN_EMAIL to a valid email address.');
  if (password.length < 10) throw new Error('ADMIN_PASSWORD must be at least 10 characters.');

  const passwordHash = await bcrypt.hash(password, 10);
  const admin = await prisma.user.upsert({
    where: { email },
    update: { role: 'ADMIN', isApproved: true, phoneVerified: true, passwordHash },
    create: { name, email, passwordHash, role: 'ADMIN', isApproved: true, phoneVerified: true },
  });
  console.log(`Admin ready: ${admin.email}`);
}

async function seedContent() {
  if ((await prisma.banner.count()) === 0) {
    await prisma.banner.create({
      data: { title: 'Celebrating India’s Classical Dance Heritage', imageUrl: '/images/classical-dance-banner.png', altText: "Celebrating India's Classical Dance Heritage", sortOrder: 1 },
    });
    console.log('Added: banner');
  }
  if ((await prisma.homeItem.count()) === 0) {
    const rows = [
      ...QUICK_LINKS.map(([title, description, icon, linkUrl], i) => ({ section: 'QUICK_LINK', title, description, icon, linkUrl, sortOrder: i + 1 })),
      ...DANCES.map((title, i) => ({ section: 'DANCE_FORM', title, imageUrl: `/images/dance/${title.toLowerCase()}.png`, sortOrder: i + 1 })),
      ...COMMUNITY.map(([title, description, icon], i) => ({ section: 'COMMUNITY', title, description, icon, sortOrder: i + 1 })),
      ...LEARN.map(([title, description, imageUrl], i) => ({ section: 'LEARN', title, description, imageUrl, sortOrder: i + 1 })),
    ];
    await prisma.homeItem.createMany({ data: rows });
    console.log(`Added: ${rows.length} home page items`);
  }
  if ((await prisma.event.count()) === 0) {
    await prisma.event.createMany({
      data: EVENTS.map(([category, title, dateLabel, location, imageUrl], i) => ({ category, title, dateLabel, location, imageUrl, sortOrder: i + 1 })),
    });
    console.log('Added: events');
  }
  if ((await prisma.eventCategory.count()) === 0) {
    const cats = [
      ['Festival', 'Festivals', 'Landmark', 'TICKETS'],
      ['Competition', 'Competitions', 'Trophy', 'REGISTER'],
      ['Performance', 'Performances', 'Theater', 'TICKETS'],
      ['Workshop', 'Workshops', 'UsersRound', 'REGISTER'],
      ['Arangetram', 'Arangetram', 'Flower2', 'TICKETS'],
      ['Online', 'Online Events', 'MonitorPlay', 'REGISTER'],
    ];
    await prisma.eventCategory.createMany({ data: cats.map(([name, label, icon, defaultBooking], i) => ({ name, label, icon, defaultBooking, sortOrder: i + 1 })) });
    console.log('Added: event categories');
  }
  if ((await prisma.event.count({ where: { startDate: { not: null } } })) === 0) {
    // sample events for the Events page (kept off the home page); the admin can edit or delete them
    const E = (category, title, danceForm, start, end, venue, city, isFree, price, image) => ({
      category, title, danceForm, venue, city, isFree, price: isFree ? null : price, imageUrl: `/images/${image}.png`,
      startDate: new Date(`${start}T00:00:00.000Z`), endDate: new Date(`${end}T00:00:00.000Z`),
      location: city === 'Online' ? venue : `${venue}, ${city}`, showOnHome: false,
      dateLabel: (() => {
        const M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
        const f = (d) => `${M[+d.slice(5, 7) - 1]} ${d.slice(8, 10)}`;
        return start === end ? `${f(start)}, ${start.slice(0, 4)}` : `${f(start)} – ${f(end)}, ${end.slice(0, 4)}`;
      })(),
    });
    const rows = [
      E('Festival', 'Bharatanatyam Natya Festival 2027', 'Bharatanatyam', '2027-03-14', '2027-03-16', 'Kalakshetra Auditorium', 'Chennai', false, 500, 'ev-festival'),
      E('Workshop', 'Kathak Intensive Workshop', 'Kathak', '2027-04-05', '2027-04-05', 'Nritya Academy', 'Bengaluru', false, 1500, 'ev-workshop'),
      E('Performance', 'Odissi Evening by Ranjana Das', 'Odissi', '2027-04-20', '2027-04-20', 'Music Academy', 'Chennai', false, 300, 'ev-performance'),
      E('Competition', 'All India Classical Dance Competition', 'All Dance Forms', '2027-04-26', '2027-04-27', 'Ravindra Bhavan', 'Bengaluru', false, 800, 'ev-competition'),
      E('Arangetram', 'Kuchipudi Arangetram of Divya Rao', 'Kuchipudi', '2027-05-02', '2027-05-02', 'Shilpakala Vedika', 'Hyderabad', true, 0, 'ev-performance'),
      E('Online', 'Online Mohiniyattam Masterclass', 'Mohiniyattam', '2027-05-10', '2027-05-10', 'Live on Zoom', 'Online', true, 0, 'ev-workshop'),
      E('Festival', 'Sattriya Dance Week', 'Sattriya', '2026-12-15', '2026-12-24', 'Srimanta Sankardeva Kalakshetra', 'Guwahati', true, 0, 'ev-festival'),
      E('Performance', 'Manipuri Raas Leela Showcase', 'Manipuri', '2026-11-20', '2026-11-20', 'Manipur State Kala Akademi', 'Imphal', false, 250, 'ev-performance'),
      E('Performance', 'Kathakali Night', 'Kathakali', '2026-10-12', '2026-10-12', 'Kerala Kalamandalam', 'Thrissur', false, 400, 'ev-competition'),
    ];
    await prisma.event.createMany({ data: rows.map((r, i) => ({ ...r, sortOrder: 10 + i })) });
    console.log(`Added: ${rows.length} sample events for the Events page`);
  }
  if ((await prisma.marketCategory.count()) === 0) {
    const cats = [
      ['Dance Costumes', 'Traditional costumes, stitching & custom designs', 'costumes'],
      ['Jewellery', 'Temple jewellery, ornaments & accessories', 'jewellery'],
      ['Dance Accessories', 'Ghungroo, makeup & hair accessories', 'accessories'],
      ['Costume Rentals', 'Rent costumes & jewellery for performances', 'rentals'],
      ['Venues & Studios', 'Auditoriums, halls & practice spaces', 'venues'],
      ['Professional Services', 'Photography, makeup, music & event services', 'services'],
    ];
    const ids = {};
    for (const [i, [title, text, key]] of cats.entries()) {
      const c = await prisma.marketCategory.create({ data: { title, text, imageUrl: `/images/market/cat-${key}.png`, sortOrder: i + 1 } });
      ids[key] = c.id;
    }
    const prods = [
      ['Bharatanatyam Costume (Silk)', 'Costume', 'costumes', 8500, 'costume'],
      ['Temple Jewellery Set', 'Jewellery', 'jewellery', 4200, 'jewellery'],
      ['Professional Ghungroo (100 Bells)', 'Accessory', 'accessories', 1800, 'ghungroo'],
      ['Dance Makeup Kit (Classical)', 'Accessory', 'accessories', 2400, 'makeup'],
      ['Hair Decoration Set (Jada & Flowers)', 'Accessory', 'accessories', 650, 'hair'],
    ];
    await prisma.marketProduct.createMany({
      data: prods.map(([name, tag, cat, price, img], i) => ({ name, tag, categoryId: ids[cat], price, imageUrl: `/images/market/prod-${img}.png`, sortOrder: i + 1 })),
    });
    console.log('Added: marketplace categories and products');
  }
  if ((await prisma.marketVendor.count()) === 0) {
    const vendors = [
      ['Natya Vastra', 'Costumes & Rentals', 4.8, 128, 'Shirt'],
      ['Abharana Arts', 'Dance Jewellery', 4.7, 95, 'Gem'],
      ['Nritya Accessories', 'Accessories & Props', 4.9, 67, 'Bell'],
      ['Ranga Studio', 'Photography & Videography', 4.8, 142, 'Video'],
    ];
    await prisma.marketVendor.createMany({ data: vendors.map(([name, type, rating, reviews, icon], i) => ({ name, type, rating, reviews, icon, sortOrder: i + 1 })) });
    console.log('Added: marketplace vendors');
  }
  for (const [key, value] of Object.entries(SETTINGS)) {
    await prisma.siteSetting.upsert({ where: { key }, update: {}, create: { key, value } });
  }
}

seedAdmin()
  .then(seedContent)
  .then(() => console.log('Done.'))
  .catch((e) => { console.error('Seed failed:', e.message); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
