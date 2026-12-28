/*
  Which things the admin can manage, and exactly which fields each one accepts.
  Anything not listed here is ignored, so the admin screen can never write to other columns.
*/
export type FieldType = 'string' | 'int' | 'float' | 'bool' | 'date' | 'url' | 'enum';

export interface FieldRule {
  type: FieldType;
  required?: boolean;
  max?: number;
  values?: string[];
  /** int/float: largest allowed value (default 100000) */
  maxValue?: number;
  /** int: empty means 'none' (used for the category of a product) */
  nullable?: boolean;
}

export interface ResourceConfig {
  model: 'banner' | 'homeItem' | 'event' | 'eventBooking' | 'eventSubmission' | 'eventCategory' | 'marketCategory' | 'marketProduct' | 'marketVendor' | 'artist' | 'artistRequest' | 'menuItem' | 'video' | 'article' | 'photo' | 'homeSection';
  orderBy: Record<string, 'asc' | 'desc'>[];
  fields: Record<string, FieldRule>;
  /** related rows to include in the admin list */
  include?: Record<string, unknown>;
  /** admin can only change the listed fields (these rows are created by visitors) */
  noCreate?: boolean;
}

export const SECTIONS = ['QUICK_LINK', 'DANCE_FORM', 'COMMUNITY', 'LEARN'];

export const RESOURCES: Record<string, ResourceConfig> = {
  banners: {
    model: 'banner',
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    fields: {
      title: { type: 'string', max: 200 },
      imageUrl: { type: 'url', required: true, max: 500 },
      altText: { type: 'string', max: 200 },
      linkUrl: { type: 'url', max: 500 },
      heading: { type: 'string', nullable: true, max: 200 },
      text: { type: 'string', nullable: true, max: 400 },
      buttonText: { type: 'string', nullable: true, max: 60 },
      buttonUrl: { type: 'url', nullable: true, max: 500 },
      textAlign: { type: 'enum', required: true, values: ['left', 'center', 'right'] },
      textTone: { type: 'enum', values: ['light', 'dark'] },
      headingSize: { type: 'int', nullable: true, maxValue: 200 },
      textSize: { type: 'int', nullable: true, maxValue: 120 },
      textColor: { type: 'string', nullable: true, max: 9 },
      sortOrder: { type: 'int' },
      isActive: { type: 'bool' },
    },
  },
  items: {
    model: 'homeItem',
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    fields: {
      section: { type: 'enum', required: true, values: SECTIONS },
      title: { type: 'string', required: true, max: 200 },
      description: { type: 'string', max: 500 },
      icon: { type: 'string', max: 40 },
      imageUrl: { type: 'url', max: 500 },
      linkUrl: { type: 'url', max: 500 },
      sortOrder: { type: 'int' },
      isActive: { type: 'bool' },
    },
  },
  events: {
    model: 'event',
    orderBy: [{ sortOrder: 'asc' }, { startDate: 'asc' }, { id: 'asc' }],
    fields: {
      category: { type: 'string', required: true, max: 60 }, // must be one of the Event categories
      title: { type: 'string', required: true, max: 200 },
      startDate: { type: 'date', required: true },
      endDate: { type: 'date' },
      venue: { type: 'string', required: true, max: 200 },
      city: { type: 'string', required: true, max: 100 },
      danceForm: { type: 'string', max: 60 },
      isFree: { type: 'bool' },
      price: { type: 'int', nullable: true, maxValue: 10000000 },
      description: { type: 'string', max: 2000 },
      organizer: { type: 'string', max: 200 },
      imageUrl: { type: 'url', max: 500 },
      linkUrl: { type: 'url', max: 500 },
      bookingMode: { type: 'enum', values: ['TICKETS', 'REGISTER'], nullable: true },
      showOnHome: { type: 'bool' },
      sortOrder: { type: 'int' },
      isActive: { type: 'bool' },
    },
  },
  eventCategories: {
    model: 'eventCategory',
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    fields: {
      name: { type: 'string', required: true, max: 60 },
      label: { type: 'string', max: 60 }, // tab text; empty = same as the name
      icon: { type: 'string', max: 40 },
      defaultBooking: { type: 'enum', required: true, values: ['TICKETS', 'REGISTER'] },
      sortOrder: { type: 'int' },
      isActive: { type: 'bool' },
    },
  },
  eventBookings: {
    model: 'eventBooking',
    orderBy: [{ createdAt: 'desc' }],
    include: { event: { select: { title: true, dateLabel: true } } },
    noCreate: true,
    fields: { status: { type: 'enum', required: true, values: ['NEW', 'CONFIRMED', 'CANCELLED'] } },
  },
  eventSubmissions: {
    model: 'eventSubmission',
    orderBy: [{ createdAt: 'desc' }],
    noCreate: true,
    fields: { status: { type: 'enum', required: true, values: ['NEW', 'APPROVED', 'REJECTED'] } },
  },
  marketCategories: {
    model: 'marketCategory',
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    fields: {
      title: { type: 'string', required: true, max: 200 },
      text: { type: 'string', max: 300 },
      imageUrl: { type: 'url', max: 500 },
      sortOrder: { type: 'int' },
      showOnHome: { type: 'bool' },
      isActive: { type: 'bool' },
    },
  },
  marketProducts: {
    model: 'marketProduct',
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    fields: {
      name: { type: 'string', required: true, max: 200 },
      tag: { type: 'string', max: 60 },
      categoryId: { type: 'int', nullable: true },
      price: { type: 'int', nullable: true, maxValue: 10000000 },
      imageUrl: { type: 'url', max: 500 },
      description: { type: 'string', max: 500 },
      showOnHome: { type: 'bool' },
      sortOrder: { type: 'int' },
      isActive: { type: 'bool' },
    },
  },
  marketVendors: {
    model: 'marketVendor',
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    fields: {
      name: { type: 'string', required: true, max: 200 },
      type: { type: 'string', required: true, max: 200 },
      rating: { type: 'float', maxValue: 5 },
      reviews: { type: 'int', maxValue: 10000000 },
      icon: { type: 'string', max: 40 },
      showOnHome: { type: 'bool' },
      sortOrder: { type: 'int' },
      isActive: { type: 'bool' },
    },
  },
  artists: {
    model: 'artist',
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    fields: {
      name: { type: 'string', required: true, max: 200 },
      role: { type: 'string', required: true, max: 200 },
      category: { type: 'enum', required: true, values: ['Dancer', 'Guru & Teacher', 'Choreographer', 'Musician & Vocalist', 'Nattuvangam Artist', 'Accompanist', 'Judge & Evaluator', 'Emerging Artist'] },
      dance: { type: 'enum', required: true, values: ['All Dance Forms', 'Bharatanatyam', 'Kathak', 'Kuchipudi', 'Odissi', 'Kathakali', 'Mohiniyattam', 'Manipuri', 'Sattriya'] },
      place: { type: 'string', max: 200 },
      region: { type: 'string', max: 100 },
      years: { type: 'int', maxValue: 80 },
      imageUrl: { type: 'url', max: 500 },
      isFeatured: { type: 'bool' },
      sortOrder: { type: 'int' },
      isActive: { type: 'bool' },
    },
  },
  artistRequests: {
    model: 'artistRequest',
    orderBy: [{ createdAt: 'desc' }],
    noCreate: true,
    fields: { status: { type: 'enum', required: true, values: ['NEW', 'APPROVED', 'REJECTED'] } },
  },
  menuItems: {
    model: 'menuItem',
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    fields: {
      label: { type: 'string', required: true, max: 60 },
      url: { type: 'url', required: true, max: 300 },
      parentId: { type: 'int', nullable: true, maxValue: 1000000 },
      showFor: { type: 'enum', required: true, values: ['all', 'guest', 'member', 'vendor', 'admin'] },
      newTab: { type: 'bool' },
      sortOrder: { type: 'int' },
      isActive: { type: 'bool' },
    },
  },
  videos: {
    model: 'video',
    orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
    fields: {
      title: { type: 'string', required: true, max: 200 },
      description: { type: 'string', nullable: true, max: 600 },
      videoUrl: { type: 'url', required: true, max: 500 },
      thumbnailUrl: { type: 'url', nullable: true, max: 500 },
      category: { type: 'string', nullable: true, max: 60 },
      sortOrder: { type: 'int' },
      isActive: { type: 'bool' },
    },
  },
  articles: {
    model: 'article',
    orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
    fields: {
      title: { type: 'string', required: true, max: 200 },
      summary: { type: 'string', nullable: true, max: 400 },
      body: { type: 'string', required: true, max: 20000 },
      imageUrl: { type: 'url', nullable: true, max: 500 },
      author: { type: 'string', nullable: true, max: 120 },
      category: { type: 'string', nullable: true, max: 60 },
      sortOrder: { type: 'int' },
      isActive: { type: 'bool' },
    },
  },
  photos: {
    model: 'photo',
    orderBy: [{ sortOrder: 'asc' }, { id: 'desc' }],
    fields: {
      title: { type: 'string', required: true, max: 200 },
      imageUrl: { type: 'url', required: true, max: 500 },
      caption: { type: 'string', nullable: true, max: 300 },
      category: { type: 'string', nullable: true, max: 60 },
      sortOrder: { type: 'int' },
      isActive: { type: 'bool' },
    },
  },
  homeSections: {
    model: 'homeSection',
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    fields: {
      type: { type: 'enum', required: true, values: ['BUILTIN', 'BANNER', 'TEXT', 'IMAGE_TEXT', 'VIDEO'] },
      builtinKey: { type: 'string', nullable: true, max: 30 },
      title: { type: 'string', nullable: true, max: 200 },
      subtitle: { type: 'string', nullable: true, max: 300 },
      body: { type: 'string', nullable: true, max: 4000 },
      imageUrl: { type: 'url', nullable: true, max: 500 },
      videoUrl: { type: 'url', nullable: true, max: 500 },
      buttonText: { type: 'string', nullable: true, max: 60 },
      buttonUrl: { type: 'url', nullable: true, max: 500 },
      button2Text: { type: 'string', nullable: true, max: 60 },
      button2Url: { type: 'url', nullable: true, max: 500 },
      align: { type: 'enum', required: true, values: ['left', 'center', 'right'] },
      theme: { type: 'enum', required: true, values: ['light', 'cream', 'teal', 'dark'] },
      imageSide: { type: 'enum', required: true, values: ['left', 'right'] },
      height: { type: 'int', nullable: true, maxValue: 1000 },
      sortOrder: { type: 'int' },
      isActive: { type: 'bool' },
    },
  },
};

/** Section headings and other texts the admin can edit (key -> label shown in the admin). */
export const SETTING_KEYS: Record<string, string> = {
  dance_title: 'Dance forms – heading',
  dance_subtitle: 'Dance forms – sub-heading',
  events_title: 'Upcoming events – heading',
  events_subtitle: 'Upcoming events – sub-heading',
  community_title: 'Community – heading',
  learn_title: 'Learn & Explore – heading',
  market_title: 'Home Marketplace banner – heading',
  market_text: 'Home Marketplace banner – text',
  market_btn_shop_url: 'Home Marketplace banner – shop button link',
  market_btn_sell_url: 'Home Marketplace banner – sell button link',
  market_img1: 'Home Marketplace banner – picture 1 (left)',
  market_show_cats: 'Home Marketplace – show the categories row',
  market_show_products: 'Home Marketplace – show the products row',
  market_show_vendors: 'Home Marketplace – show the vendors row',
  market_img_side: 'Home Marketplace banner – picture side',
  market_img_size: 'Home Marketplace banner – picture size',
  market_img_fit: 'Home Marketplace banner – picture fit',
  market_img_height: 'Home Marketplace banner – picture height',
  market_img_width: 'Home Marketplace banner – picture maximum width',
  market_banner_height: 'Home Marketplace banner – section height',
  market_img2: 'Home Marketplace banner – picture 2 (middle)',
  market_img3: 'Home Marketplace banner – picture 3 (right)',
  market_btn_shop: 'Home Marketplace banner – shop button text',
  market_btn_sell: 'Home Marketplace banner – sell button text',
  market_cats_title: 'Home Marketplace – categories heading',
  market_cats_link: 'Home Marketplace – categories link text',
  market_products_title: 'Home Marketplace – products heading',
  market_products_link: 'Home Marketplace – products link text',
  market_vendors_title: 'Home Marketplace – vendors heading',
  market_vendors_link: 'Home Marketplace – vendors link text',
};

/**
 * Site-wide look: colours, logo and favicon. An empty value means "use the built-in default".
 * 'color' must be a #rrggbb value; 'url' must be a site path (/uploads/x.png) or an http(s) address.
 */
export const SITE_KEYS: Record<string, 'color' | 'url' | 'number' | 'choice'> = {
  site_logo_url: 'url',
  site_favicon_url: 'url',
  color_primary: 'color',
  color_secondary: 'color',
  color_secondary_light: 'color',
  color_background: 'color',
  color_card: 'color',
  color_text: 'color',
  color_line: 'color',
  logo_height: 'number',
  logo_max_width: 'number',
  footer_logo_height: 'number',
  hero_height: 'number',
  hero_height_mobile: 'number',
  hero_max_width: 'number',
  hero_fit: 'choice',
  hero_position: 'choice',
  font_heading: 'choice',
  font_body: 'choice',
  corner_style: 'choice',
  card_shadow: 'choice',
};

/** Allowed range (min, max) in pixels for the 'number' settings. */
export const SITE_RANGES: Record<string, [number, number]> = {
  logo_height: [24, 160],
  logo_max_width: [60, 400],
  footer_logo_height: [30, 220],
  hero_height: [180, 900],
  hero_height_mobile: [140, 600],
  hero_max_width: [400, 2400],
};

/** Allowed values for the 'choice' settings. */
export const SITE_CHOICES: Record<string, string[]> = {
  hero_fit: ['fill', 'cover', 'contain'],
  hero_position: ['center', 'top', 'bottom'],
  font_heading: ['Playfair Display', 'Cormorant Garamond', 'Lora', 'Merriweather', 'Cinzel', 'Poppins', 'Nunito', 'Lato'],
  font_body: ['Inter', 'Poppins', 'Nunito', 'Lato', 'Open Sans', 'Merriweather'],
  corner_style: ['sharp', 'small', 'medium', 'large'],
  card_shadow: ['none', 'soft', 'strong'],
};
