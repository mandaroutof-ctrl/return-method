---
name: hipaa-compliance
description: HIPAA compliance requirements and checklist for ReturnMethod wellness app
---

# HIPAA Compliance Skill — ReturnMethod

## When This Applies
Any work involving PHI (Protected Health Information): weight data, BMR calculations, stability scores, cycle data, meal logs linked to user identity, or health metrics synced from HealthKit/Health Connect.

## PHI Fields in ReturnMethod
- `UserProfile.currentWeight`, `targetWeight`, `height`, `age`, `sex`
- `UserProfile.bmr`, `dailyPoints`, `proteinTarget`
- `DailyLog.weight`, `stabilityScores`, `meals`
- Any HealthKit/Health Connect synced data (steps, heart rate, sleep)
- Women's cycle data (future)

## Technical Safeguards Checklist

### Encryption
- [ ] AES-256 for PHI at rest — use `expo-secure-store` or encrypted SQLite, NOT raw AsyncStorage
- [ ] TLS 1.2+ for all network calls (Anthropic API, future sync endpoints)
- [ ] Never store PHI in plain-text logs, crash reports, or analytics events

### Access Control
- [ ] Unique user ID per device (already have via onboarding)
- [ ] Biometric/PIN unlock for PHI screens (optional but recommended)
- [ ] Automatic session timeout — 15 min idle → re-authenticate
- [ ] Role-based access if clinician/admin features are added

### Audit Logging
- [ ] Log all PHI read/write operations: who, what, when, action type
- [ ] Store audit logs separately from PHI
- [ ] Audit logs must be tamper-evident (append-only)
- [ ] Retain audit logs per retention policy (6 years for HIPAA)

### Data Lifecycle
- [ ] "Delete all my data" feature — complete PHI erasure
- [ ] Data export in machine-readable format (JSON/CSV)
- [ ] Data retention policy documented and enforced
- [ ] No PHI in `console.log()` — strip before production builds

### Network Security
- [ ] Certificate pinning for API calls (production)
- [ ] No PHI sent to analytics (PostHog/Mixpanel)
- [ ] BAA signed with every cloud provider touching PHI
- [ ] Regular audit of third-party SDKs for PHI leakage

## Implementation Priority
1. Replace AsyncStorage with encrypted storage for PHI fields
2. Add audit logging service
3. Implement data export/deletion
4. Add session timeout
5. Certificate pinning for production

## Sprint 17 Additions (Food Database + Barcode)

### UserFood Storage
`UserFood` objects (name, brand, barcode string, nutrient data) are stored in MMKV encrypted storage via `src/services/user-foods.ts`. Treat as PHI-adjacent — dietary habits and food preferences are sensitive health-related data. Never write UserFood contents to console, analytics, or crash reports.

### Open Food Facts API (`food-api.ts`)
`lookupBarcode(barcode)` sends only the barcode string to `world.openfoodfacts.org`. No user ID, device ID, or health data is included in the request. This is safe for HIPAA — it's equivalent to looking up a public product database. No BAA required for OFF API calls.

### Barcode Scanner
`app/eat/barcode-scanner.tsx` captures camera frames only to decode barcodes — no images are stored, transmitted, or logged. The resulting barcode string (EAN-13, UPC-A, etc.) is passed to `food-api.ts` and then discarded.

## Penalties Reminder
HIPAA violations: $100–$50,000 per incident, max $1.5M annually. Take this seriously.

## References
- HHS Security Rule: 45 CFR §§ 164.300-318
- ULAM Labs HIPAA Software Checklist
- MindSea HIPAA App Guide (2026)
