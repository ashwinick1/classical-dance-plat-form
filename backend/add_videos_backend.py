"""Registers videos in content.config.ts and content.module.ts. Run from the backend folder. Safe to run twice."""
import re, shutil, sys

p = "src/content/content.config.ts"
s = open(p, encoding="utf-8").read()
if "  videos: {" in s:
    print("content.config.ts already has videos.")
else:
    s, n = re.subn(r"(model: '[A-Za-z]+'(?: \| '[A-Za-z]+')*);", r"\1 | 'video';", s, count=1)
    if n != 1: sys.exit("Could not find the model list in content.config.ts")
    block = """  videos: {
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
"""
    i = s.index("/** Section headings and other texts")
    j = s.rindex("};", 0, i)
    shutil.copy(p, p + ".bak-videos")
    s = s[:j] + block + s[j:]
    open(p, "w", encoding="utf-8").write(s)
    print("content.config.ts updated.")

p = "src/content/content.module.ts"
s = open(p, encoding="utf-8").read()
if "VideosController" in s:
    print("content.module.ts already has videos.")
else:
    s = s.replace("@Module(", "import { VideosController } from './videos.controller';\n\n@Module(", 1)
    s, n = re.subn(r"(controllers:\s*\[)", r"\1VideosController, ", s, count=1)
    if n != 1: sys.exit("Could not find controllers: [...] in content.module.ts")
    open(p, "w", encoding="utf-8").write(s)
    print("content.module.ts updated.")
