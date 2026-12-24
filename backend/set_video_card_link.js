// Makes the "Performance Videos" card on the home page open /videos. Run from the backend folder: node set_video_card_link.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
prisma.homeItem
  .updateMany({ where: { section: 'LEARN', title: 'Performance Videos' }, data: { linkUrl: '/videos' } })
  .then((r) => console.log(r.count ? 'Done. The Performance Videos card now opens /videos.' : 'No card named "Performance Videos" found. Set its Link to /videos in the admin instead.'))
  .catch((e) => console.error(e.message))
  .finally(() => prisma.$disconnect());
