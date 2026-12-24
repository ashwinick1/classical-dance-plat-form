"""Registers the video upload token endpoint in content.module.ts. Run from the backend folder. Safe to run twice."""
import re, sys
p = "src/content/content.module.ts"
s = open(p, encoding="utf-8").read()
if "VideoUploadController" in s:
    print("content.module.ts already has it.")
else:
    s = s.replace("@Module(", "import { VideoUploadController } from './video-upload.controller';\n\n@Module(", 1)
    s, n = re.subn(r"(controllers:\s*\[)", r"\1VideoUploadController, ", s, count=1)
    if n != 1: sys.exit("Could not find controllers: [...] in content.module.ts")
    open(p, "w", encoding="utf-8").write(s)
    print("content.module.ts updated.")
