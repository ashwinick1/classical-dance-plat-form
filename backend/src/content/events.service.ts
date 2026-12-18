import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { dateLabel, placeLabel, startOfToday } from './event-utils';

type Row = Record<string, unknown>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^[0-9+()\-\s]{7,20}$/;

/** Public Events page: list events, book/register, and let organizers propose an event. */
@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  private text(body: Row, key: string, min: number, max: number, required = true): string | null {
    const raw = body?.[key];
    if (raw === undefined || raw === null || raw === '') {
      if (required) throw new BadRequestException(`${key} is required`);
      return null;
    }
    if (typeof raw !== 'string') throw new BadRequestException(`${key} must be text`);
    const v = raw.trim().replace(/\s+/g, ' ');
    if (v.length < min) throw new BadRequestException(`${key} is too short`);
    if (v.length > max) throw new BadRequestException(`${key} is too long`);
    return v;
  }

  private email(body: Row): string {
    const v = this.text(body, 'email', 5, 190) as string;
    if (!EMAIL.test(v)) throw new BadRequestException('Enter a valid email address');
    return v.toLowerCase();
  }

  private phone(body: Row, required: boolean): string | null {
    const v = this.text(body, 'phone', 7, 20, required);
    if (v && !PHONE.test(v)) throw new BadRequestException('Enter a valid phone number');
    return v;
  }

  private day(raw: unknown, key: string, required: boolean): Date | null {
    if (raw === undefined || raw === null || raw === '') {
      if (required) throw new BadRequestException(`${key} is required`);
      return null;
    }
    if (typeof raw !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(raw)) throw new BadRequestException(`${key} is not a valid date`);
    const d = new Date(`${raw}T00:00:00.000Z`);
    if (Number.isNaN(d.getTime())) throw new BadRequestException(`${key} is not a valid date`);
    return d;
  }

  /** All events that are switched on. The page sorts them into upcoming / ongoing / past. */
  async list() {
    const events = await this.prisma.event.findMany({
      where: { isActive: true },
      orderBy: [{ startDate: 'asc' }, { sortOrder: 'asc' }, { id: 'asc' }],
      take: 500,
    });
    const categories = await this.prisma.eventCategory.findMany({
      where: { isActive: true },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });
    return { events, categories };
  }

  async book(eventId: number, body: Row) {
    const event = await this.prisma.event.findFirst({ where: { id: eventId, isActive: true } });
    if (!event) throw new NotFoundException('Event not found');
    const last = event.endDate ?? event.startDate;
    if (last && last < startOfToday()) throw new BadRequestException('This event has already ended');

    // the admin can force 'TICKETS' or 'REGISTER' per event; otherwise the category decides
    const cat = await this.prisma.eventCategory.findFirst({ where: { name: event.category } });
    const ticketed = (event.bookingMode ?? cat?.defaultBooking ?? 'TICKETS') === 'TICKETS';
    const kind = ticketed ? 'BOOKING' : 'REGISTRATION';
    let seats = 1;
    if (kind === 'BOOKING' && body?.seats !== undefined && body?.seats !== '') {
      const n = Number(body.seats);
      if (!Number.isInteger(n) || n < 1 || n > 10) throw new BadRequestException('Seats must be from 1 to 10');
      seats = n;
    }
    await this.prisma.eventBooking.create({
      data: {
        eventId,
        kind,
        name: this.text(body, 'name', 2, 120) as string,
        email: this.email(body),
        phone: this.phone(body, true),
        seats,
        note: this.text(body, 'note', 1, 500, false),
      },
    });
    return {
      message:
        kind === 'BOOKING'
          ? 'Your ticket request is received. The organizers will confirm it by email or phone.'
          : 'You are registered. The organizers will contact you with the details.',
    };
  }

  async submit(body: Row) {
    const eventType = String(body?.eventType ?? '');
    const cat = await this.prisma.eventCategory.findFirst({ where: { name: eventType, isActive: true } });
    if (!cat) throw new BadRequestException('Choose a valid event type');
    const startDate = this.day(body?.startDate, 'startDate', true) as Date;
    const endDate = this.day(body?.endDate, 'endDate', false);
    if (startDate < startOfToday()) throw new BadRequestException('The start date must be today or later');
    if (endDate && endDate < startDate) throw new BadRequestException('The end date cannot be before the start date');
    const isFree = body?.isFree === true;
    let price: number | null = null;
    if (!isFree && body?.price !== undefined && body?.price !== null && body?.price !== '') {
      const n = Number(body.price);
      if (!Number.isInteger(n) || n < 0 || n > 10000000) throw new BadRequestException('Price must be a whole number');
      price = n;
    }
    await this.prisma.eventSubmission.create({
      data: {
        organizerName: this.text(body, 'organizerName', 2, 120) as string,
        email: this.email(body),
        phone: this.phone(body, true),
        title: this.text(body, 'title', 3, 200) as string,
        eventType,
        danceForm: this.text(body, 'danceForm', 1, 60, false),
        startDate,
        endDate,
        venue: this.text(body, 'venue', 2, 200) as string,
        city: this.text(body, 'city', 2, 100) as string,
        isFree,
        price,
        description: this.text(body, 'description', 1, 2000, false),
      },
    });
    return { message: 'Thank you! Your event is sent for review. We will contact you by email or phone.' };
  }

  /** Admin: turn a request into a hidden draft event, ready to be completed and switched on. */
  async approve(id: number) {
    const sub = await this.prisma.eventSubmission.findUnique({ where: { id } });
    if (!sub) throw new NotFoundException('Not found');
    const end = sub.endDate ?? sub.startDate;
    const event = await this.prisma.event.create({
      data: {
        category: sub.eventType,
        title: sub.title,
        danceForm: sub.danceForm,
        startDate: sub.startDate,
        endDate: end,
        venue: sub.venue,
        city: sub.city,
        dateLabel: dateLabel(sub.startDate, end),
        location: placeLabel(sub.venue, sub.city),
        isFree: sub.isFree,
        price: sub.isFree ? null : sub.price,
        description: sub.description,
        organizer: sub.organizerName,
        isActive: false, // hidden until the admin checks it and switches it on
        showOnHome: false,
        sortOrder: 0,
      },
    });
    await this.prisma.eventSubmission.update({ where: { id }, data: { status: 'APPROVED' } });
    return { event };
  }
}
