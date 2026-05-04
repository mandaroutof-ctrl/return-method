# App Store Metadata — ReturnMethod v1.1.0

> Last updated: 2026-04-02 — Sprint 13

---

## App Name (30 chars max)
ReturnMethod — Weight & Habits

## Subtitle (30 chars max)
Behaviour, not willpower

## Category
Health & Fitness (primary), Lifestyle (secondary)

## Age Rating
12+ (set via App Store Connect questionnaire — do NOT manually set to 4+)

How to set: App Store Connect → your app → App Information → Age Rating → Edit
Answer the questionnaire honestly:
- Infrequent/mild medical or treatment information → Yes (CBT, weight, eating behaviour content)
- Unrestricted web access → No
- User-generated content with reasonable filtering → Yes (community: crisis detection + report flow)

The questionnaire will compute 12+ or higher. Submitting 4+ manually will be corrected by Apple during review and may trigger additional scrutiny.

Note: Crisis detection intercepts self-harm keywords before they post. Report flow (3 reasons) is present. Be ready to demonstrate moderation if App Store review flags UGC.

---

## App Store Description (4000 chars max)

ReturnMethod is a behavioural weight management app built around one idea: return at the next meal.

Not a diet. Not a calorie counter. A method.

The ReturnMethod is structured around four pillars — when to eat, what to eat, how much, and in which order. Backed by behavioural science and cognitive behavioural therapy principles, it helps you build lasting eating rhythms rather than chasing perfection.

WHAT YOU GET

12 weeks of structured lessons
84 bite-sized lessons that teach the science of satiety, meal timing, protein-first eating, and emotional eating patterns. Learn at your own pace. No streaks. No shame.

AI Coach
An empathetic AI coach available whenever you need it. Reflects your patterns back to you. Helps you navigate cravings, emotional eating, and setbacks. Crisis-safe: detects distress and signposts UK support services.

Smart Meal Tracking
Log meals your way — quick plate builder, search from 344 UK foods, 25 recipes, and 8 restaurant chains. No forbidden foods. No calorie obsession. Satiety-first.

Pattern Insights
The app learns your vulnerability windows — the days and times when eating off-rhythm is most likely. Gets smarter over 21 days. Sends a nudge 30 minutes before, not after.

Progress That Matters
Track weight, energy, appetite, and emotional calm — the four stability scores that predict sustainable change. A consistency calendar that rewards showing up, not perfection.

Community
Anonymous peer support. Ask questions, share wins, read from others on the same journey.

THE PHILOSOPHY

There are no bad foods here. No green/red morality colours. No cheat days, guilty pleasures, or clean eating. The language is calm, honest, and science-backed.

"Return at the next meal" means one slip doesn't erase your progress. Inconsistency is normal. The method is designed for real life.

PREMIUM

Unlock all 12 weeks, unlimited coaching, photo meal logging, and Health data sync with a ReturnMethod Premium subscription.

£9.99/month or £59.99/year. Cancel any time in App Store settings.

PRIVACY

Your health data stays on your device. No selling, no sharing. Full GDPR compliance. Delete all your data in one tap from Settings.

---

## Keywords (100 chars max)
weight loss,habits,CBT,meal timing,behavioural,satiety,coach,mindful eating,NHS,slimming

---

## What's New (v1.1.0 release notes)
Community, paywall, and polish.

— Community: anonymous peer support forum with weekly prompts and nested replies
— Premium subscription: unlock all 12 weeks, unlimited coaching, photo meal logging
— Coach now remembers your conversations between sessions
— Lesson reflections are saved automatically
— Stability improvements and performance improvements

---

## URLs

- **Support URL:** https://returnmethod.app/support
- **Privacy Policy URL:** https://returnmethod.app/privacy
- **Marketing URL:** https://returnmethod.app

---

## App Privacy Questionnaire (App Store Connect)

| Data type | Collected? | Linked to identity? | Used for tracking? |
|-----------|-----------|---------------------|-------------------|
| Health & fitness | Yes (weight, steps, calories) | No (device-only, not sent to servers) | No |
| Contact info | Yes (email for auth) | Yes | No |
| Identifiers (User ID) | Yes (Supabase UUID) | Yes | No |
| Usage data (analytics) | Yes (PostHog, anonymised) | No | No |
| Diagnostics | No | — | — |

No third-party tracking. PostHog is privacy-first and explicitly excluded from App Store tracking definition.

---

## Screenshots Required

App Store requires screenshots for iPhone 6.9" (iPhone 16 Pro Max) and iPhone 6.5" (iPhone 11 Pro Max).

Priority order for demo/review impact:
1. Home dashboard — greeting, rhythm timeline, lesson card, points ring
2. Lesson viewer — open Week 1 lesson with diagram
3. AI Coach — sample conversation with action chips
4. Paywall — premium upgrade screen
5. Progress — consistency calendar + stability scores
6. Meal Logger — plate builder or food search
7. Community — thread list with weekly prompt card
8. Eat tab — restaurant mode or recipe list

How to capture: Use Simulator (Xcode) → File > Save Screenshot.

---

## Review Notes (for App Store reviewer)

RevenueCat sandbox: in-app purchase paywall accessible from:
1. Learn tab → tap any Week 5+ lesson
2. Meal Logger → tap the photo button
3. Coach tab → after 10 messages, a non-blocking upgrade card appears
4. Settings → Free Plan row

Sandbox test account: [add sandbox Apple ID before submission]
Auth: Supabase email/password — use the in-app sign-up flow.

---

## EAS Build Checklist

Verify before `eas build --platform ios --profile production`:

```bash
eas secret:list
```

Required secrets:
| Secret | Source |
|--------|--------|
| `EXPO_PUBLIC_REVENUECAT_API_KEY` | RevenueCat dashboard → iOS app |
| `EXPO_PUBLIC_POSTHOG_API_KEY` | PostHog project settings |
| `EXPO_PUBLIC_SUPABASE_URL` | Supabase project settings |
| `EXPO_PUBLIC_SUPABASE_ANON_KEY` | Supabase project settings |

Add missing: `eas secret:create --name SECRET_NAME --value "value"`

Build commands:
```bash
eas build --platform ios --profile production
eas submit --platform ios --latest
```
