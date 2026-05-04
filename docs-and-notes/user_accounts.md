---
name: Account separation rule
description: Which Claude/Google account belongs to which project — never mix contexts
type: user
---

**ReturnMethod project** (`/Users/mandar/Documents/ReturnMethod-transfer`) → **mr.mandartalele@gmail.com** (personal account)

**Carisma-support project** (`/Users/abcom/carisma-support`) → **mertgulen98@gmail.com** (work account)

**Why:** User has two separate identities — personal (ReturnMethod is his own product) and work (Carisma is client/employer). Mixing context or accounts would cause confusion and is explicitly forbidden.

**How to apply:** Never assume the Carisma account is active in ReturnMethod context. If auth status ever shows mertgulen98@gmail.com in the return-method window, flag it immediately.
