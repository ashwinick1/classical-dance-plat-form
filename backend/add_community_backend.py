"""Registers articles and photos in content.config.ts and content.module.ts. Run from the backend folder. Safe to run twice."""
import re, shutil, sys

p = "src/content/content.config.ts"
s = open(p, encoding="utf-8").read()
if "  articles: {" in s:
    print("content.config.ts already has articles and photos.")
else:
    s, n = re.subn(r"(model: '[A-Za-z]+'(?: \| '[A-Za-z]+')*);", r"\1 | 'article' | 'photo';", s, count=1)
    if n != 1: sys.exit("Could not find the model list in content.config.ts")
    block = """  articles: {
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
"""
    i = s.index("/** Section headings and other texts")
    j = s.rindex("};", 0, i)
    shutil.copy(p, p + ".bak-articles")
    s = s[:j] + block + s[j:]
    open(p, "w", encoding="utf-8").write(s)
    print("content.config.ts updated.")

p = "src/content/content.module.ts"
s = open(p, encoding="utf-8").read()
if "CommunityController" in s:
    print("content.module.ts already has it.")
else:
    s = s.replace("@Module(", "import { CommunityController } from './community.controller';\n\n@Module(", 1)
    s, n = re.subn(r"(controllers:\s*\[)", r"\1CommunityController, ", s, count=1)
    if n != 1: sys.exit("Could not find controllers: [...] in content.module.ts")
    open(p, "w", encoding="utf-8").write(s)
    print("content.module.ts updated.")
