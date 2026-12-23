#!/usr/bin/env python3
"""Adds the admin 'vendor-accounts' routes to backend/src/content/admin.controller.ts.
Run from the backend folder:  python3 add_vendor_admin.py     (safe to run twice)"""
import shutil, sys
p = "src/content/admin.controller.ts"
c = open(p, encoding="utf-8").read()
if "vendor-accounts" in c:
    print("Already applied - nothing to do."); sys.exit()
def rep(a, b):
    global c
    if c.count(a) != 1: sys.exit("Could not find this in admin.controller.ts: " + a[:60])
    c = c.replace(a, b)
rep("import { MAX_IMAGE_BYTES, saveImage } from './upload.util';",
    "import { MAX_IMAGE_BYTES, saveImage } from './upload.util';\nimport { VendorService } from './vendor.service';")
rep("    private readonly events: EventsService,\n  ) {}",
    "    private readonly events: EventsService,\n    private readonly vendors: VendorService,\n  ) {}")
rep("  @Get('content/:resource')\n  list(", """  /** Vendor accounts: list them, approve or switch off (shows or hides their shop and products). */
  @Get('vendor-accounts')
  vendorAccounts() {
    return this.vendors.listAccounts();
  }

  @Put('vendor-accounts/:id')
  setVendorApproved(@Param('id', ParseIntPipe) id: number, @Body() body: Record<string, unknown>) {
    return this.vendors.setApproved(id, body?.approved === true);
  }

  @Get('content/:resource')
  list(""")
shutil.copy(p, p + ".bak-vendor")
open(p, "w", encoding="utf-8").write(c)
print("Done. admin.controller.ts updated (backup: admin.controller.ts.bak-vendor)")
