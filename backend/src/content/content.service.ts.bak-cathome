import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { dateLabel, placeLabel, startOfToday } from './event-utils';
import { FieldRule, RESOURCES, ResourceConfig, SECTIONS, SETTING_KEYS, SITE_CHOICES, SITE_KEYS, SITE_RANGES } from './content.config';

type Row = Record<string, unknown>;

@Injectable()
export class ContentService {
  constructor(private readonly prisma: PrismaService) {}

  // ---------- helpers ----------

  private config(resource: string): ResourceConfig {
    const cfg = RESOURCES[resource];
    if (!cfg) throw new NotFoundException('Unknown content type');
    return cfg;
  }

  private table(cfg: ResourceConfig): any {
    return (this.prisma as any)[cfg.model];
  }

  /** A link/image must be a site path (/images/x.png, /uploads/x.png) or a full http(s) address. */
  private isSafeUrl(v: string): boolean {
    return (v.startsWith('/') && !v.startsWith('//')) || /^https?:\/\/\S+$/i.test(v);
  }

  private clean(name: string, rule: FieldRule, raw: unknown): unknown {
    const label = name;
    switch (rule.type) {
      case 'bool':
        if (typeof raw !== 'boolean') throw new BadRequestException(`${label} must be true or false`);
        return raw;
      case 'int': {
        if (rule.nullable && (raw === null || raw === undefined || raw === '')) return null;
        const n = typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : raw;
        if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > (rule.maxValue ?? 100000)) {
          throw new BadRequestException(`${label} must be a whole number`);
        }
        return n;
      }
      case 'float': {
        const n = typeof raw === 'string' && raw.trim() !== '' ? Number(raw) : raw;
        if (typeof n !== 'number' || !Number.isFinite(n) || n < 0 || n > (rule.maxValue ?? 100000)) {
          throw new BadRequestException(`${label} must be a number from 0 to ${rule.maxValue ?? 100000}`);
        }
        return Math.round(n * 10) / 10;
      }
      case 'date': {
        if (raw === null || raw === '') return null;
        const d = new Date(String(raw));
        if (Number.isNaN(d.getTime())) throw new BadRequestException(`${label} is not a valid date`);
        return d;
      }
      case 'enum': {
        if (rule.nullable && (raw === null || raw === undefined || raw === '')) return null;
        const v = String(raw ?? '').trim();
        if (!rule.values?.includes(v)) throw new BadRequestException(`${label} is not valid`);
        return v;
      }
      case 'url':
      case 'string': {
        if (raw === null || raw === undefined) return null;
        if (typeof raw !== 'string') throw new BadRequestException(`${label} must be text`);
        const v = raw.trim();
        if (v === '') return null;
        if (v.length > (rule.max ?? 500)) throw new BadRequestException(`${label} is too long`);
        if (rule.type === 'url' && !this.isSafeUrl(v)) {
          throw new BadRequestException(`${label} must start with / or http(s)://`);
        }
        return v;
      }
    }
  }

  /** Keeps only the allowed fields, checks each one, and enforces required fields on create. */
  private build(cfg: ResourceConfig, body: Row, isCreate: boolean): Row {
    if (!body || typeof body !== 'object') throw new BadRequestException('Nothing to save');
    const data: Row = {};
    for (const [name, rule] of Object.entries(cfg.fields)) {
      const present = Object.prototype.hasOwnProperty.call(body, name);
      if (!present) {
        if (isCreate && rule.required) throw new BadRequestException(`${name} is required`);
        continue;
      }
      const value = this.clean(name, rule, body[name]);
      if (rule.required && (value === null || value === '')) throw new BadRequestException(`${name} is required`);
      data[name] = value;
    }
    return data;
  }

  // ---------- admin: list / create / update / delete ----------

  async list(resource: string, section?: string) {
    const cfg = this.config(resource);
    const where: Row = {};
    if (resource === 'items' && section) {
      if (!SECTIONS.includes(section)) throw new BadRequestException('Unknown section');
      where.section = section;
    }
    return { items: await this.table(cfg).findMany({ where, orderBy: cfg.orderBy, ...(cfg.include ? { include: cfg.include } : {}) }) };
  }

  /** Keeps the dates/place text shown on the website in step with the real dates and venue. */
  private async fillEvent(data: Row, old: Row) {
    if (typeof data.category === 'string') {
      const cat = await this.prisma.eventCategory.findFirst({ where: { name: data.category } });
      if (!cat) throw new BadRequestException('Choose a valid event category');
    }
    const merged: Row = { ...old, ...data };
    const start = merged.startDate as Date | null;
    let end = merged.endDate as Date | null;
    if (start) {
      if (!end) end = start;
      if (end < start) throw new BadRequestException('endDate cannot be before the start date');
      data.endDate = end;
      data.dateLabel = dateLabel(start, end);
    }
    if ('venue' in data || 'city' in data || !old.location) {
      data.location = placeLabel(merged.venue as string, merged.city as string);
    }
    if (merged.isFree === true) data.price = null;
    if (!data.dateLabel && !old.dateLabel) throw new BadRequestException('startDate is required');
    if (!data.location && !old.location) throw new BadRequestException('venue is required');
  }

  private dbError(e: any): never {
    if (e?.code === 'P2003') throw new BadRequestException('Choose a valid category');
    if (e?.code === 'P2002') throw new BadRequestException('That name is already used');
    throw e;
  }

  async create(resource: string, body: Row) {
    const cfg = this.config(resource);
    if (cfg.noCreate) throw new BadRequestException('These entries are created by visitors');
    const data = this.build(cfg, body, true);
    if (resource === 'events') await this.fillEvent(data, {});
    if (resource === 'eventCategories') data.label = (data.label as string) || (data.name as string);
    try {
      return { item: await this.table(cfg).create({ data }) };
    } catch (e: any) {
      return this.dbError(e);
    }
  }

  async update(resource: string, id: number, body: Row) {
    const cfg = this.config(resource);
    const data = this.build(cfg, body, false);
    if (Object.keys(data).length === 0) throw new BadRequestException('Nothing to save');
    if (resource === 'eventCategories' && 'label' in data && !data.label) {
      // empty tab text = same as the category name
      const old = await this.prisma.eventCategory.findUnique({ where: { id } });
      data.label = (data.name as string) || old?.name;
    }
    if (resource === 'events') {
      const old = await this.table(cfg).findUnique({ where: { id } });
      if (!old) throw new NotFoundException('Not found');
      await this.fillEvent(data, old);
    }
    try {
      if (resource === 'eventCategories' && typeof data.name === 'string') {
        // renaming a category renames it on its events too
        const before = await this.prisma.eventCategory.findUnique({ where: { id } });
        if (before && before.name !== data.name) {
          const [item] = await this.prisma.$transaction([
            this.prisma.eventCategory.update({ where: { id }, data }),
            this.prisma.event.updateMany({ where: { category: before.name }, data: { category: data.name as string } }),
          ]);
          return { item };
        }
      }
      return { item: await this.table(cfg).update({ where: { id }, data }) };
    } catch (e: any) {
      if (e?.code === 'P2025') throw new NotFoundException('Not found');
      return this.dbError(e);
    }
  }

  async remove(resource: string, id: number) {
    const cfg = this.config(resource);
    if (resource === 'eventCategories') {
      const cat = await this.prisma.eventCategory.findUnique({ where: { id } });
      const used = cat ? await this.prisma.event.count({ where: { category: cat.name } }) : 0;
      if (used > 0) throw new BadRequestException(`${used} event(s) use this category. Move them to another category first, or just hide this one.`);
    }
    try {
      await this.table(cfg).delete({ where: { id } });
    } catch (e: any) {
      if (e?.code === 'P2025') throw new NotFoundException('Not found');
      throw e;
    }
    return { message: 'Deleted' };
  }

  // ---------- settings (headings) ----------

  private async settingsMap(): Promise<Record<string, string>> {
    const rows = await this.prisma.siteSetting.findMany();
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  }

  async getSettings() {
    return { settings: await this.settingsMap(), labels: SETTING_KEYS };
  }

  async saveSettings(body: Row) {
    if (!body || typeof body !== 'object') throw new BadRequestException('Nothing to save');
    const saves: Promise<unknown>[] = [];
    for (const [key, value] of Object.entries(body)) {
      if (key in SITE_KEYS) {
        // colours / logo / favicon: empty = go back to the built-in default
        if (value === null || value === undefined || value === '') {
          saves.push(this.prisma.siteSetting.deleteMany({ where: { key } }));
          continue;
        }
        if (typeof value !== 'string') throw new BadRequestException(`${key} must be text`);
        const v = value.trim();
        if (SITE_KEYS[key] === 'color' && !/^#[0-9a-fA-F]{6}$/.test(v)) {
          throw new BadRequestException(`${key} must be a colour like #064b4b`);
        }
        if (SITE_KEYS[key] === 'url' && (v.length > 500 || !this.isSafeUrl(v))) {
          throw new BadRequestException(`${key} must start with / or http(s)://`);
        }
        if (SITE_KEYS[key] === 'number') {
          const [min, max] = SITE_RANGES[key];
          const n = Number(v);
          if (!/^\d{1,4}$/.test(v) || n < min || n > max) throw new BadRequestException(`${key} must be a whole number from ${min} to ${max}`);
        }
        if (SITE_KEYS[key] === 'choice' && !SITE_CHOICES[key].includes(v)) {
          throw new BadRequestException(`${key} must be one of: ${SITE_CHOICES[key].join(', ')}`);
        }
        saves.push(this.prisma.siteSetting.upsert({ where: { key }, update: { value: v }, create: { key, value: v } }));
        continue;
      }
      if (!(key in SETTING_KEYS)) continue; // ignore unknown keys
      if (typeof value !== 'string' || value.length > 500) throw new BadRequestException(`${key} must be text under 500 characters`);
      saves.push(
        this.prisma.siteSetting.upsert({ where: { key }, update: { value: value.trim() }, create: { key, value: value.trim() } }),
      );
    }
    await Promise.all(saves);
    return this.getSettings();
  }

  /** Public: only the look-and-feel settings (colours, logo, favicon) used on every page. */
  async site() {
    const all = await this.settingsMap();
    const settings = Object.fromEntries(Object.entries(all).filter(([k]) => k in SITE_KEYS));
    return { settings };
  }

  // ---------- public: everything the marketplace page needs ----------

  async market() {
    const active = { isActive: true };
    const [categories, products, vendors] = await Promise.all([
      this.prisma.marketCategory.findMany({ where: active, orderBy: RESOURCES.marketCategories.orderBy }),
      this.prisma.marketProduct.findMany({ where: active, orderBy: RESOURCES.marketProducts.orderBy }),
      this.prisma.marketVendor.findMany({ where: active, orderBy: RESOURCES.marketVendors.orderBy }),
    ]);
    return { categories, products, vendors };
  }

  // ---------- public: everything the home page needs, in one call ----------

  async home() {
    const [banners, items, events, settings, mCats, mProducts, mVendors] = await Promise.all([
      this.prisma.banner.findMany({ where: { isActive: true }, orderBy: RESOURCES.banners.orderBy }),
      this.prisma.homeItem.findMany({ where: { isActive: true }, orderBy: RESOURCES.items.orderBy }),
      this.prisma.event.findMany({
        where: { isActive: true, showOnHome: true, OR: [{ endDate: null }, { endDate: { gte: startOfToday() } }] },
        orderBy: RESOURCES.events.orderBy,
      }),
      this.settingsMap(),
      this.prisma.marketCategory.findMany({ where: { isActive: true }, orderBy: RESOURCES.marketCategories.orderBy, take: 6 }),
      this.prisma.marketProduct.findMany({ where: { isActive: true }, orderBy: RESOURCES.marketProducts.orderBy }),
      this.prisma.marketVendor.findMany({ where: { isActive: true }, orderBy: RESOURCES.marketVendors.orderBy }),
    ]);

    // Marketplace on the home page: the items marked "Show on home page"; if none are marked, the first few
    const pick = <T extends { showOnHome: boolean }>(rows: T[], max: number) => {
      const marked = rows.filter((r) => r.showOnHome);
      return (marked.length ? marked : rows).slice(0, max);
    };
    const market = { categories: mCats, products: pick(mProducts, 8), vendors: pick(mVendors, 4) };

    const sections: Record<string, unknown[]> = {};
    for (const s of SECTIONS) sections[s] = items.filter((i) => i.section === s);

    return { banners, sections, events, settings, market };
  }
}
