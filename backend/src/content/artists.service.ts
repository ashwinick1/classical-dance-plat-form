import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

type Row = Record<string, unknown>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9+()\-\s]{7,20}$/;

export const ARTIST_CATEGORIES = [
  'Dancer',
  'Guru & Teacher',
  'Choreographer',
  'Musician & Vocalist',
  'Nattuvangam Artist',
  'Accompanist',
  'Judge & Evaluator',
  'Emerging Artist',
];
export const ARTIST_DANCE_FORMS = ['All Dance Forms', 'Bharatanatyam', 'Kathak', 'Kuchipudi', 'Odissi', 'Kathakali', 'Mohiniyattam', 'Manipuri', 'Sattriya'];

/** Public Artists page, the "Join as an Artist" form, and approving a request. */
@Injectable()
export class ArtistsService {
  constructor(private readonly prisma: PrismaService) {}

  private text(body: Row, key: string, label: string, min: number, max: number, required = true): string | null {
    const raw = body?.[key];
    if (raw === undefined || raw === null || raw === '') {
      if (required) throw new BadRequestException(`${label} is required`);
      return null;
    }
    if (typeof raw !== 'string') throw new BadRequestException(`${label} must be text`);
    const v = raw.trim().replace(/[ \t]+/g, ' ');
    if (v.length < min) throw new BadRequestException(`${label} is too short`);
    if (v.length > max) throw new BadRequestException(`${label} is too long`);
    return v;
  }

  /** Everything the Artists page shows: artists switched on by the admin. */
  async list() {
    const rows = await this.prisma.artist.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
    const artists = rows.map((a) => ({
      id: a.id,
      name: a.name,
      role: a.role,
      category: a.category,
      dance: a.dance,
      place: a.place,
      region: a.region,
      years: a.years,
      imageUrl: a.imageUrl,
      isFeatured: a.isFeatured,
    }));
    return { artists, featured: artists.filter((a) => a.isFeatured) };
  }

  /** "Join as an Artist" form. */
  async submit(body: Row) {
    const email = this.text(body, 'email', 'Email', 5, 190) as string;
    if (!EMAIL.test(email)) throw new BadRequestException('Enter a valid email address');
    const phone = this.text(body, 'phone', 'Phone', 7, 20) as string;
    if (!PHONE.test(phone)) throw new BadRequestException('Enter a valid phone number');

    const category = String(body?.category ?? '');
    if (!ARTIST_CATEGORIES.includes(category)) throw new BadRequestException('Choose what kind of artist you are');
    const dance = body?.dance ? String(body.dance) : 'All Dance Forms';
    if (!ARTIST_DANCE_FORMS.includes(dance)) throw new BadRequestException('Choose a valid dance form');

    let years = 0;
    if (body?.years !== undefined && body.years !== null && body.years !== '') {
      years = Number(body.years);
      if (!Number.isInteger(years) || years < 0 || years > 80) throw new BadRequestException('Years of experience must be a whole number from 0 to 80');
    }

    let link = this.text(body, 'link', 'Website link', 5, 300, false);
    if (link && !/^https?:\/\/[^\s]+$/i.test(link)) throw new BadRequestException('The website link must start with http:// or https://');

    let imageUrl: string | null = null;
    const img = body?.imageUrl;
    if (img !== undefined && img !== null && img !== '') {
      if (typeof img !== 'string' || !/^\/uploads\/[A-Za-z0-9._-]{1,120}$/.test(img)) throw new BadRequestException('Upload the picture again');
      imageUrl = img;
    }

    await this.prisma.artistRequest.create({
      data: {
        name: this.text(body, 'name', 'Name', 2, 120) as string,
        email: email.toLowerCase(),
        phone,
        category,
        dance,
        place: this.text(body, 'place', 'City and state', 2, 120) as string,
        years,
        about: this.text(body, 'about', 'About you', 1, 1000, false),
        link,
        imageUrl,
      },
    });
    return { message: 'Thank you! Your profile is sent for review. We will contact you by email or phone.' };
  }

  /** Admin: turn a request into a hidden artist profile, ready to be completed and switched on. */
  async approve(id: number) {
    const r = await this.prisma.artistRequest.findUnique({ where: { id } });
    if (!r) throw new NotFoundException('Not found');
    const region = r.place.includes(',') ? r.place.split(',').pop()!.trim() : r.place;
    const artist = await this.prisma.artist.create({
      data: {
        name: r.name,
        role: r.category,
        category: r.category,
        dance: r.dance,
        place: r.place,
        region,
        years: r.years,
        imageUrl: r.imageUrl,
        isActive: false, // hidden until the admin checks it and switches it on
        isFeatured: false,
        sortOrder: 0,
      },
    });
    await this.prisma.artistRequest.update({ where: { id }, data: { status: 'APPROVED' } });
    return { artist };
  }
}
