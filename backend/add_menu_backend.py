"""Registers the menu in content.config.ts and content.module.ts. Run from the backend folder. Safe to run twice."""
import re, shutil, sys

p = "src/content/content.config.ts"
s = open(p, encoding="utf-8").read()
if "menuItems:" in s:
    print("content.config.ts already has the menu.")
else:
    s, n = re.subn(r"(model: '[A-Za-z]+'(?: \| '[A-Za-z]+')*);", r"\1 | 'menuItem';", s, count=1)
    if n != 1: sys.exit("Could not find the model list in content.config.ts")
    block = """  menuItems: {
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
"""
    i = s.index("/** Section headings and other texts")
    j = s.rindex("};", 0, i)
    shutil.copy(p, p + ".bak-menu")
    s = s[:j] + block + s[j:]
    open(p, "w", encoding="utf-8").write(s)
    print("content.config.ts updated.")

p = "src/content/content.module.ts"
s = open(p, encoding="utf-8").read()
if "MenuController" in s:
    print("content.module.ts already has the menu.")
else:
    s = s.replace("@Module(", "import { MenuController } from './menu.controller';\n\n@Module(", 1)
    s, n = re.subn(r"(controllers:\s*\[)", r"\1MenuController, ", s, count=1)
    if n != 1: sys.exit("Could not find controllers: [...] in content.module.ts")
    open(p, "w", encoding="utf-8").write(s)
    print("content.module.ts updated.")
