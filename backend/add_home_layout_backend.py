"""Registers the home page layout. Run from the backend folder. Safe to run twice."""
import re, shutil, sys

p = "src/content/content.config.ts"
s = open(p, encoding="utf-8").read()
if "  homeSections: {" in s:
    print("content.config.ts already has the layout.")
else:
    s, n = re.subn(r"(model: '[A-Za-z]+'(?: \| '[A-Za-z]+')*);", r"\1 | 'homeSection';", s, count=1)
    if n != 1: sys.exit("Could not find the model list in content.config.ts")
    # banner text + button fields
    i = s.index("  banners: {")
    j = s.index("linkUrl: { type: 'url', max: 500 },", i)
    k = j + len("linkUrl: { type: 'url', max: 500 },")
    extra = """
      heading: { type: 'string', nullable: true, max: 200 },
      text: { type: 'string', nullable: true, max: 400 },
      buttonText: { type: 'string', nullable: true, max: 60 },
      buttonUrl: { type: 'url', nullable: true, max: 500 },
      textAlign: { type: 'enum', required: true, values: ['left', 'center', 'right'] },
      textTone: { type: 'enum', required: true, values: ['light', 'dark'] },"""
    s = s[:k] + extra + s[k:]
    block = """  homeSections: {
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
"""
    m = s.index("/** Section headings and other texts")
    e = s.rindex("};", 0, m)
    shutil.copy(p, p + ".bak-layout")
    s = s[:e] + block + s[e:]
    open(p, "w", encoding="utf-8").write(s)
    print("content.config.ts updated.")

p = "src/content/content.module.ts"
s = open(p, encoding="utf-8").read()
if "HomeLayoutController" in s:
    print("content.module.ts already has it.")
else:
    s = s.replace("@Module(", "import { HomeLayoutController } from './home-layout.controller';\n\n@Module(", 1)
    s, n = re.subn(r"(controllers:\s*\[)", r"\1HomeLayoutController, ", s, count=1)
    if n != 1: sys.exit("Could not find controllers: [...] in content.module.ts")
    open(p, "w", encoding="utf-8").write(s)
    print("content.module.ts updated.")
