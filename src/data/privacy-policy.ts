export const PRIVACY_POLICY = `
# ReturnMethod Privacy Policy

**Effective date:** 14 March 2026
**Last updated:** 14 March 2026

ReturnMethod is a weight management and wellness app built by ReturnMethod Ltd, a company registered in the United Kingdom. We designed this app with your privacy at its core. This policy explains, in plain language, what data we collect, how we protect it, and what rights you have.

The short version: **your health data stays on your device.** We do not have accounts, we do not store your personal health information in the cloud, and we do not sell your data to anyone.

---

## 1. What We Collect

We collect two categories of data, and we treat them very differently.

### Health and Wellness Data (stays on your device)

The following data is created by you and stored exclusively on your device. We never upload, copy, or access it from our servers:

- **Body metrics:** weight, height, age, and biological sex
- **Calculated values:** basal metabolic rate (BMR), daily point budgets, protein targets
- **Meal logs:** daily food entries, point totals, and plate-formula breakdowns
- **Weekly check-ins:** stability scores for weight, energy, appetite, and emotional calm (each rated 1 to 5)
- **Lesson progress:** which lessons and decision flows you have completed
- **Identity statements:** personal "I am someone who..." affirmations you write
- **Stability scores:** your weekly self-assessed wellness ratings

We classify this data as Protected Health Information (PHI) and apply the strongest protections to it, even though ReturnMethod is a wellness app and not a medical treatment or covered entity under HIPAA. We do this because it is the right thing to do.

### Coach Conversations

When you use the Coach feature, your messages are sent to our backend server, which forwards them to an AI language model (Claude by Anthropic) and returns the response to you. Here is exactly what happens:

- Your message is transmitted over an encrypted connection (TLS 1.2+) to our server.
- Our server forwards it to the AI model and streams the response back to you.
- **We do not store your conversation on our server.** The server acts as a pass-through only.
- Your conversation history is stored locally on your device so you can refer back to it.
- No part of your coach conversation is sent to analytics or any other third party.

### Anonymous Analytics Data

We use PostHog, a privacy-first analytics platform, to understand how the app is used in aggregate. Analytics collects:

- Which screens you view (for example, "user opened the Learn tab")
- Feature usage counts (for example, "Craving Redirector was used 3 times")
- App version and general device type (iOS or Android)
- Anonymous session identifiers that cannot be linked back to you

Analytics **never** collects:

- Your weight, height, age, sex, or BMR
- Any meal log entries or food data
- Your stability scores or check-in answers
- Your identity statements
- Your coach conversations
- Any text you type into the app
- Your name, email, phone number, or any other personal identifier
- Your location
- Your HealthKit or Health Connect data

We cannot identify you from our analytics data. There is no account system, no login, and no way for us to connect anonymous usage events to a specific person.

---

## 2. How We Store and Protect Your Data

### On-Device Encryption

All health and wellness data stored on your device is encrypted at rest using MMKV encryption. This means that even if someone gained physical access to your device's file system, your data would be unreadable without the encryption key.

### Biometric Authentication

ReturnMethod supports biometric authentication (Face ID, Touch ID, or fingerprint) as an additional layer of protection. When enabled, the app requires biometric verification before displaying your data.

### Data in Transit

Any data that leaves your device (coach conversations) is encrypted in transit using TLS 1.2 or higher. This is the same encryption standard used by banks and hospitals.

### Audit Considerations

We maintain the principle of minimum necessary access. Our backend server processes coach conversations in real time and does not write them to any database, log file, or persistent storage. There is no server-side record of your health data to audit because no health data is stored server-side.

On your device, you have full visibility into all data the app has stored, and you can export or delete it at any time (see "Your Rights" below).

### PHI Protection Summary

| Protection | How We Implement It |
|---|---|
| Encryption at rest | MMKV encrypted storage on device |
| Encryption in transit | TLS 1.2+ for all network requests |
| Access control | Biometric authentication (optional) |
| Minimum necessary | Only essential data collected; no cloud PHI storage |
| Right to delete | Full device-side data deletion available |
| Right to export | Full data export in JSON format |
| No PHI in analytics | Analytics sees only anonymous behavioural events |
| No PHI in logs | Health data is never written to console logs or error reports |

---

## 3. What We Share

**We do not sell your data.** Full stop.

Here is a complete list of third parties that receive any data from the app:

| Third Party | What They Receive | Why |
|---|---|---|
| **Anthropic (Claude AI)** | Coach conversation text (in transit only, not stored by us) | To generate AI coaching responses |
| **PostHog** | Anonymous behavioural events (screen views, feature counts) | To help us understand which features are useful |
| **Apple (HealthKit)** | Weight data, if you enable sync | To sync your weight with Apple Health (iOS only) |
| **Google (Health Connect)** | Weight data, if you enable sync | To sync your weight with Google Health Connect (Android only) |

No other third parties receive any data from ReturnMethod.

Anthropic's data handling is governed by their privacy policy and our agreement with them. Coach conversations are sent to their API for processing and are subject to Anthropic's data retention policies. We do not send any additional health data (weight, meal logs, stability scores, etc.) to Anthropic — only the conversation messages you initiate in the Coach feature.

---

## 4. Analytics in Detail

We believe in transparency about analytics, so here is exactly how it works:

**What PostHog sees:** a stream of anonymous events like "screen_viewed: Learn", "feature_used: meal_logger", "lesson_completed: week_2_lesson_3". These events have no user identity attached — no name, no email, no device ID that could identify you.

**What PostHog does not see:** anything you type, any number you enter, any health metric, any coach conversation, or any personally identifiable information.

**Why we collect analytics at all:** to make the app better. If we see that nobody uses a feature, we might remove it. If we see that users frequently visit a particular lesson, we might create more content like it. We cannot do this without understanding usage patterns.

**You can opt out:** if you prefer not to send anonymous analytics, you can disable analytics in the app settings. The app will work identically with analytics turned off.

---

## 5. Apple HealthKit and Google Health Connect

ReturnMethod can optionally sync weight data with Apple HealthKit (iOS) or Google Health Connect (Android). This integration is entirely opt-in.

**What we sync:** weight readings only.

**What we do not sync:** meal logs, stability scores, BMR, coach conversations, or any other app data.

**How permissions work:** the app will ask for your explicit permission before reading from or writing to HealthKit or Health Connect. You can grant or revoke these permissions at any time in your device's Settings app.

**Important:**
- We do not use HealthKit or Health Connect data for advertising or data mining.
- We do not transfer HealthKit or Health Connect data to any third party.
- HealthKit and Health Connect data is handled in accordance with Apple's and Google's respective developer guidelines and policies.

---

## 6. Your Rights

As a UK-based company, we comply with the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018. Regardless of where you live, we extend the following rights to all users:

### Right of Access
You can see all the data ReturnMethod holds about you at any time. Since all data is on your device, you already have full access. You can also export a complete copy using the data export feature.

### Right to Rectification
You can edit any of your data directly in the app — your weight entries, meal logs, check-in answers, identity statements, and all other information.

### Right to Erasure ("Right to Be Forgotten")
You can delete all of your data at any time using the "Delete All Data" feature in Settings. This permanently removes all health data, meal logs, coach conversations, lesson progress, and preferences from your device. Since we do not store your data on our servers, there is nothing for us to delete on our end.

### Right to Data Portability
You can export all of your data in a standard, machine-readable JSON format. This file contains everything the app knows about you and can be used to transfer your information to another service.

### Right to Restrict Processing
Since your data is processed locally on your device, you control all processing. You can stop using any feature at any time. You can disable analytics in Settings. You can revoke HealthKit or Health Connect permissions in your device settings.

### Right to Object
You have the right to object to any processing of your data. For analytics, you can opt out in Settings. For coach conversations, you can simply choose not to use the Coach feature. For HealthKit or Health Connect sync, you can revoke permissions at any time.

### Right to Lodge a Complaint
If you believe your data rights have been violated, you have the right to lodge a complaint with the UK Information Commissioner's Office (ICO) at ico.org.uk, or with your local data protection authority if you are outside the UK.

### How to Exercise Your Rights
Because your data lives on your device, most of these rights are self-service:

- **Export your data:** Settings > Export Data
- **Delete all data:** Settings > Delete All Data
- **Disable analytics:** Settings > Privacy > Analytics
- **Manage HealthKit/Health Connect:** Your device's Settings app

If you have a data rights request that cannot be handled through the app, contact us at the address below.

---

## 7. Legal Basis for Processing (UK GDPR)

We process your data under the following legal bases:

- **Consent:** you provide your health data voluntarily by entering it into the app. You consent to coach conversation processing by choosing to use the Coach feature. You consent to analytics unless you opt out.
- **Legitimate interest:** we use anonymous analytics to improve the app. This processing is minimal, cannot identify you, and does not override your privacy rights.
- **Contract performance:** we process your data as necessary to provide the app's core functionality (calculating your plan, tracking your meals, delivering lessons).

---

## 8. Data Retention

- **On-device data:** retained until you delete it or uninstall the app.
- **Coach conversations (server-side):** not retained. Our server processes conversations in real time and does not store them.
- **Analytics data:** retained by PostHog in anonymised form. Since this data cannot identify you, its retention does not affect your privacy.

---

## 9. Children's Privacy

ReturnMethod is not intended for children under the age of 16. We do not knowingly collect data from children under 16. Since the app has no account system, we cannot verify age, but our onboarding process is designed for adults managing their own wellness.

If you believe a child under 16 is using the app, please contact us and we will provide guidance on how to remove the data from the device.

---

## 10. International Data Transfers

Your health data does not leave your device, so there are no international transfers of PHI.

Coach conversations are transmitted to Anthropic's API servers, which may be located outside the UK. This transfer is protected by TLS encryption and is governed by appropriate safeguards in accordance with UK GDPR requirements for international data transfers.

Anonymous analytics data is processed by PostHog. PostHog offers EU-hosted instances and we use appropriate data processing agreements to ensure compliance with UK GDPR.

---

## 11. Changes to This Policy

If we make material changes to this privacy policy, we will notify you through the app before the changes take effect. We will never retroactively reduce your privacy protections without your consent.

You can always find the current version of this policy in the app under Settings > Privacy Policy.

---

## 12. Contact Us

If you have questions about this privacy policy, want to exercise your data rights, or have any privacy concerns, contact us:

**ReturnMethod Ltd**
Email: privacy@returnmethod.app
Website: https://returnmethod.app/privacy

For complaints about data protection, you can also contact the UK Information Commissioner's Office:
Website: https://ico.org.uk
Phone: 0303 123 1113

---

*This policy is written in plain language because we believe you should not need a law degree to understand how your data is handled. If anything is unclear, please contact us and we will explain it.*
`;
