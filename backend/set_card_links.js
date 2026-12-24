// Makes the three Learn & Explore cards open their pages. Run from the backend folder: node set_card_links.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const links = { 'Performance Videos': '/videos', 'Articles & Insights': '/articles', 'Photo Gallery': '/gallery' };
(async () => {
  for (const [title, linkUrl] of Object.entries(links)) {
    const r = await prisma.homeItem.updateMany({ where: { section: 'LEARN', title }, data: { linkUrl } });
    console.log(r.count ? `OK  ${title} -> ${linkUrl}` : `Not found: "${title}". Set its Link to ${linkUrl} in the admin instead.`);
  }
})().catch((e) => console.error(e.message)).finally(() => prisma.$disconnect());
