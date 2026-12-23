#!/usr/bin/env python3
"""Lets the backend save the new theme options (sizes, fonts, corners, shadow).
Run from the backend folder:  python3 add_theme_options.py     (safe to run twice)"""
import shutil, sys

def edit(path, pairs):
    s = open(path, encoding="utf-8").read()
    changed = False
    for old, new, marker in pairs:
        if marker in s: continue
        if s.count(old) != 1: sys.exit("Could not find this in %s: %s" % (path, old[:70]))
        s = s.replace(old, new); changed = True
    if changed:
        shutil.copy(path, path + ".bak-theme")
        open(path, "w", encoding="utf-8").write(s)
        print("Updated", path)
    else:
        print(path, "already updated.")

edit("src/content/content.config.ts", [
    ("export const SITE_KEYS: Record<string, 'color' | 'url'> = {",
     "export const SITE_KEYS: Record<string, 'color' | 'url' | 'number' | 'choice'> = {", "'number' | 'choice'"),
    ("  color_line: 'color',\n};",
     """  color_line: 'color',
  logo_height: 'number',
  logo_max_width: 'number',
  footer_logo_height: 'number',
  hero_height: 'number',
  hero_height_mobile: 'number',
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
};

/** Allowed values for the 'choice' settings. */
export const SITE_CHOICES: Record<string, string[]> = {
  hero_fit: ['fill', 'cover', 'contain'],
  hero_position: ['center', 'top', 'bottom'],
  font_heading: ['Playfair Display', 'Cormorant Garamond', 'Lora', 'Merriweather', 'Cinzel', 'Poppins', 'Nunito', 'Lato'],
  font_body: ['Inter', 'Poppins', 'Nunito', 'Lato', 'Open Sans', 'Merriweather'],
  corner_style: ['sharp', 'small', 'medium', 'large'],
  card_shadow: ['none', 'soft', 'strong'],
};""", "SITE_RANGES"),
])

edit("src/content/content.service.ts", [
    ("SETTING_KEYS, SITE_KEYS } from './content.config';",
     "SETTING_KEYS, SITE_CHOICES, SITE_KEYS, SITE_RANGES } from './content.config';", "SITE_RANGES"),
    ("""          throw new BadRequestException(`${key} must start with / or http(s)://`);
        }
""",
     """          throw new BadRequestException(`${key} must start with / or http(s)://`);
        }
        if (SITE_KEYS[key] === 'number') {
          const [min, max] = SITE_RANGES[key];
          const n = Number(v);
          if (!/^\\d{1,4}$/.test(v) || n < min || n > max) throw new BadRequestException(`${key} must be a whole number from ${min} to ${max}`);
        }
        if (SITE_KEYS[key] === 'choice' && !SITE_CHOICES[key].includes(v)) {
          throw new BadRequestException(`${key} must be one of: ${SITE_CHOICES[key].join(', ')}`);
        }
""", "SITE_CHOICES[key]"),
])
print("Done.")
