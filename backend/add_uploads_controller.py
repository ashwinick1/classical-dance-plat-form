"""Registers UploadsController in src/content/content.module.ts. Run from the backend folder. Safe to run twice."""
import re, sys
p = "src/content/content.module.ts"
s = open(p, encoding="utf-8").read()
if "UploadsController" in s:
    print("Already applied - nothing to do."); sys.exit()
s = s.replace("@Module(", "import { UploadsController } from './uploads.controller';\n\n@Module(", 1)
s, n = re.subn(r"(controllers:\s*\[)", r"\1UploadsController, ", s, 1)
if n != 1: sys.exit("Could not find controllers: [...] in content.module.ts")
open(p, "w", encoding="utf-8").write(s)
print("Done. content.module.ts updated.")
