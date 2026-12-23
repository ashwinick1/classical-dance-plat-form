// Puts the artists that used to be fixed in the Artists page into the database.
// Only runs when there are no artists yet.   Run from the backend folder:  node prisma/seed_artists.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const I = (n) => `/images/artists/${n}`;
const rows = [
  { name: 'Dr. Padma Subrahmanyam', role: 'Bharatanatyam Guru & Researcher', category: 'Guru & Teacher', dance: 'Bharatanatyam', place: 'Chennai, Tamil Nadu', region: 'Tamil Nadu', years: 45, imageUrl: I('featured-1.png'), isFeatured: true },
  { name: 'Guru Jaikishan Maharaj', role: 'Kathak Maestro & Choreographer', category: 'Choreographer', dance: 'Kathak', place: 'Delhi', region: 'Delhi', years: 40, imageUrl: I('featured-2.png'), isFeatured: true },
  { name: 'Sujata Mohapatra', role: 'Odissi Dancer & Guru', category: 'Guru & Teacher', dance: 'Odissi', place: 'Bhubaneswar, Odisha', region: 'Odisha', years: 35, imageUrl: I('featured-3.png'), isFeatured: true },
  { name: 'Ananya Iyer', role: 'Bharatanatyam Dancer', category: 'Dancer', dance: 'Bharatanatyam', place: 'Chennai, Tamil Nadu', region: 'Tamil Nadu', years: 12, imageUrl: I('artist-1.png') },
  { name: 'Raghav Sharma', role: 'Vocalist & Musician', category: 'Musician & Vocalist', dance: 'All Dance Forms', place: 'Delhi', region: 'Delhi', years: 18, imageUrl: I('artist-2.png') },
  { name: 'Meera Das', role: 'Odissi Dancer', category: 'Dancer', dance: 'Odissi', place: 'Bhubaneswar, Odisha', region: 'Odisha', years: 9, imageUrl: I('artist-3.png') },
  { name: 'Venkata Rao', role: 'Nattuvangam Artist & Teacher', category: 'Nattuvangam Artist', dance: 'Bharatanatyam', place: 'Hyderabad, Telangana', region: 'Telangana', years: 25, imageUrl: I('artist-4.png'), isFeatured: true },
  { name: 'Lakshmi Nair', role: 'Choreographer & Teacher', category: 'Choreographer', dance: 'Mohiniyattam', place: 'Kochi, Kerala', region: 'Kerala', years: 16, imageUrl: I('artist-5.png'), isFeatured: true },
  { name: 'Saieev Kumar', role: 'Kathakali Artist', category: 'Dancer', dance: 'Kathakali', place: 'Thrissur, Kerala', region: 'Kerala', years: 22, imageUrl: I('artist-6.png') },
  { name: 'Kavita Menon', role: 'Kuchipudi Dancer', category: 'Dancer', dance: 'Kuchipudi', place: 'Hyderabad, Telangana', region: 'Telangana', years: 7, imageUrl: I('artist-1.png') },
  { name: 'Rahul Verma', role: 'Tabla Accompanist', category: 'Accompanist', dance: 'Kathak', place: 'Delhi', region: 'Delhi', years: 14, imageUrl: I('artist-2.png') },
  { name: 'Anita Devi', role: 'Manipuri Guru', category: 'Guru & Teacher', dance: 'Manipuri', place: 'Imphal, Manipur', region: 'Manipur', years: 30, imageUrl: I('artist-3.png') },
];
(async () => {
  if ((await prisma.artist.count()) > 0) { console.log('Artists already exist - nothing added.'); return; }
  let n = 0;
  for (const r of rows) await prisma.artist.create({ data: { ...r, sortOrder: ++n, isActive: true } });
  console.log(`Added ${rows.length} artists.`);
})().finally(() => prisma.$disconnect());
