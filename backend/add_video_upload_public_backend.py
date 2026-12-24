"""Registers the visitor upload endpoint. Run from the backend folder. Safe to run twice."""
import re, sys
p = "src/content/content.module.ts"
s = open(p, encoding="utf-8").read()
if "UserVideoUploadController" in s:
    print("content.module.ts already has it.")
else:
    if "VideoUploadController" not in s: sys.exit("Apply video-upload.zip first (VideoUploadController is missing).")
    s = s.replace("import { VideoUploadController } from './video-upload.controller';", "import { UserVideoUploadController, VideoUploadController } from './video-upload.controller';", 1)
    s, n = re.subn(r"(controllers:\s*\[)", r"\1UserVideoUploadController, ", s, count=1)
    if n != 1: sys.exit("Could not find controllers: [...] in content.module.ts")
    open(p, "w", encoding="utf-8").write(s)
    print("content.module.ts updated.")
