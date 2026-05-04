---
name: empathy-ux
description: Empathy-centred UX framework for ReturnMethod wellness app design decisions
---

# Empathy-Centred UX Framework — ReturnMethod

## Primary Design User
"A person opening this app while feeling overwhelmed, ashamed about their eating, or in a moment of self-doubt."

Every design decision must serve this user FIRST.

## Three Pillars

### 1. The Onboarding Conversation
Transform setup into a supportive first dialogue, not a clinical form.

**Do:**
- Use validating language: "There's no wrong answer here"
- Progressive profiling: essential data first, defer the rest
- Make optionality explicit: "You can skip this"
- Keep it brief — respect urgency and emotional state
- Welcome step should normalize the struggle before asking for data

**Don't:**
- Ask for weight on the first screen
- Use clinical/medical tone in onboarding
- Require health permissions during onboarding
- Show progress bars that imply long processes

### 2. The Emotional Interface
Low-stimulus design for cognitively loaded users.

**Visual Standards:**
- WCAG 2.2 accessibility as baseline (contrast, touch targets, labels)
- Muted, grounding palette — already established (#F7F6F2, #1A6B5A, #E08A52, #5B7DB8)
- Subtle, opt-in haptics for sensory grounding
- Voice input as alternative during high-stress moments
- Animations: calming entrance effects, never frantic or attention-grabbing

**Content Language (MANDATORY):**
| NEVER Use | ALWAYS Use Instead |
|-----------|-------------------|
| Cheat day | Flexible day |
| Guilty pleasure | Something you enjoy |
| Clean eating | Nourishing choices |
| Bad food / good food | Higher/lower satiety |
| Failed / fell off | Paused / taking a break |
| Willpower | Planning, structure |
| Restrict / deprive | Choose, prioritize |
| Perfect / perfection | Consistent, rhythm |

**Color Meaning (ENFORCED):**
- Green/Amber = satiety/fullness indicators ONLY
- NEVER use red/green for food morality
- NEVER use color to judge food choices
- Error states: use warm amber, not aggressive red

### 3. The Retention Engine (Anti-Manipulation)

**BANNED Patterns:**
- Daily streaks (broken streaks = shame)
- Loss aversion notifications ("You're losing your streak!")
- Time-limited challenges
- Leaderboards or comparative metrics
- "You haven't logged in X days" guilt messages
- Paywalled core coping tools or crisis features

**REQUIRED Patterns:**
- Forgiving metrics: "Keys" earned every 3rd day of engagement
- "Return at the next meal" — inconsistency is expected and okay
- Celebrate NON-scale victories (energy, sleep, confidence)
- Core tools always free (decision flows, craving redirector, plate builder)
- Notifications: supportive, never urgent ("Your next lesson is ready when you are")

## Safety Considerations

### Crisis Handling
- If user expresses distress in Coach chat, provide immediate support resources
- Never dismiss emotional content with generic "stay positive" responses
- Coach system prompt must include crisis detection and response protocols

### Data Privacy as Trust
- Plain-language privacy policy
- "Delete all my data" always accessible
- Show data security indicators in Settings
- Collect only what's needed — every field must justify its existence
- Never sell or share personal data

### Accessibility
- VoiceOver/TalkBack screen reader support
- Dynamic type / font scaling
- Sufficient touch targets (44x44pt minimum)
- No information conveyed by color alone
- Reduced motion support (respect system preference)

## Design Review Checklist
Before shipping any screen, ask:
1. Would a person in emotional distress feel safe using this?
2. Does any element create pressure, shame, or urgency?
3. Can this screen be used with a screen reader?
4. Is every data collection justified and explained?
5. Does the language follow the content guidelines above?

## Barcode Scanner Empathy Design (Sprint 17)

The barcode scanner (`app/eat/barcode-scanner.tsx`) follows empathy-first design:

- **not_found state:** "We couldn't find that one — you can add it manually" — supportive, not an error
- **permission_denied state:** Explains why camera access helps without pressure; offers a "Type instead" fallback
- **loading state:** Gentle spinner, no timeout anxiety
- **found state:** Smooth transition to food detail; no fanfare

Never use scanner failure as an opportunity to show technical error messages. The user is mid-meal and likely time-pressed.

## Sources
- Smashing Magazine: "Building Digital Trust: Empathy-Centred UX Framework" (2026)
- Bear Room + Teeni app case studies
- ReturnMethod brand philosophy: calm, premium, shame-free
