"""Registers the artists in content.config.ts and content.module.ts. Run from the backend folder. Safe to run twice."""
import re, shutil, sys

# ---- content.config.ts
p = "src/content/content.config.ts"
s = open(p, encoding="utf-8").read()
if "artistRequests" not in s:
    if "'marketVendor';" not in s: sys.exit("Could not find the model list in content.config.ts")
    s = s.replace("| 'marketVendor';", "| 'marketVendor' | 'artist' | 'artistRequest';", 1)
    block = """  artists: {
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
"""
    i = s.index("/** Section headings and other texts")
    j = s.rindex("};", 0, i)
    shutil.copy(p, p + ".bak-artists")
    s = s[:j] + block + s[j:]
    open(p, "w", encoding="utf-8").write(s)
    print("content.config.ts updated.")
else:
    print("content.config.ts already has artists.")

# ---- content.module.ts
p = "src/content/content.module.ts"
s = open(p, encoding="utf-8").read()
if "ArtistsController" not in s:
    s = s.replace("@Module(", "import { AdminArtistsController, ArtistsController } from './artists.controller';\nimport { ArtistsService } from './artists.service';\n\n@Module(", 1)
    s, n1 = re.subn(r"(controllers:\s*\[)", r"\1ArtistsController, AdminArtistsController, ", s, count=1)
    s, n2 = re.subn(r"(providers:\s*\[)", r"\1ArtistsService, ", s, count=1)
    if n1 != 1 or n2 != 1: sys.exit("Could not find controllers/providers lists in content.module.ts")
    open(p, "w", encoding="utf-8").write(s)
    print("content.module.ts updated.")
else:
    print("content.module.ts already has artists.")
