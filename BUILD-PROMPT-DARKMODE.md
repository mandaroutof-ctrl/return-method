> **STATUS: COMPLETE — HISTORICAL**
> Dark mode migration complete. All screens/components use useTheme() + createStyles(colors). Zero static hex imports.
> See HANDOFF-PROMPT.md for current state.

# Dark Mode Component Migration — Continuation Prompt

## Context
We are migrating remaining UI and diagram components to dark mode support. The pattern is established in the codebase (see `src/components/ui/SectionHeader.tsx` for a complete example).

## What Was Done This Session
- **Assessed all 12 files** — determined which need migration
- **Successfully migrated 4 files:**
  - `src/components/ui/Icon.tsx` — uses `useTheme()` for default color, no StyleSheet needed
  - `src/components/ui/Divider.tsx` — uses `useTheme()` for default border color
  - `src/components/ui/EmptyState.tsx` — full createStyles pattern
  - `src/components/ui/Skeleton.tsx` — full createStyles pattern (both `Skeleton` and `SkeletonCard` components)
- **Skipped 2 files (no migration needed):**
  - `src/components/ui/ScaledText.tsx` — does not use `colors` at all
  - `src/components/ui/GradientActionCard.tsx` — does not import `colors` from tokens

## What Still Needs Migration (7 files)

### 1. `src/components/ui/ProgressRing.tsx` (write was interrupted)
The migration plan:
- Remove `colors` from `import { colors, typography } from '../../theme/tokens'`
- Add `import type { AppColors } from '../../theme/tokens'` and `import { useTheme } from '../../theme/ThemeContext'`
- Add `useMemo` to React import
- Move default params `color = colors.brand` and `trackColor = colors.surfaceElevated` out of the function signature — resolve them inside the function body using `const resolvedColor = color ?? colors.brand` etc.
- Add `const { colors } = useTheme()` and `const styles = useMemo(() => createStyles(colors), [colors])`
- Convert `const styles = StyleSheet.create({...})` to `const createStyles = (colors: AppColors) => StyleSheet.create({...})`

### 2-6. Diagram Components (all in `src/components/diagrams/`)
Each follows the same pattern. All import `colors` from `../../theme/tokens`.

**DiagramRenderer.tsx** — Complex file. Uses `colors` extensively in both styles AND inline JSX (e.g., `{ backgroundColor: colors.brandLight }`, `{ backgroundColor: colors.accentLight }`, `{ backgroundColor: colors.surfaceMuted }`). Need to:
- Remove `colors` from import, add `AppColors` type import + `useTheme` import + `useMemo`
- Add `const { colors } = useTheme()` and `const styles = useMemo(() => createStyles(colors), [colors])`
- For inline color references in JSX (batch_cooking case etc.), use `colors.xxx` from useTheme
- Convert styles to `createStyles`

**DiagramNode.tsx** — Uses `colors` inline for `bgColor` and `textColor` calculations, plus in styles. Same pattern.

**DiagramArrow.tsx** — Simple. Uses `colors.textTertiary` in styles only.

**PlateSection.tsx** — Uses `colors` in styles block.

**RhythmBlock.tsx** — Uses `colors` inline for `bgColor`/`borderColor` calculations and in styles.

### 7. ErrorBoundary.tsx
Not assessed in this session. Check if it uses `colors` from tokens.

## Migration Pattern (exact steps)
1. Change import: remove `colors` from `import { colors, ...rest } from '../../theme/tokens'`
2. Add `import type { AppColors } from '../../theme/tokens';`
3. Add `import { useTheme } from '../../theme/ThemeContext';`
4. Add `useMemo` to the react import if not already there
5. Inside the component function:
   - `const { colors } = useTheme();`
   - `const styles = useMemo(() => createStyles(colors), [colors]);`
6. Convert `const styles = StyleSheet.create({...})` to `const createStyles = (colors: AppColors) => StyleSheet.create({...})`
7. For default params that reference `colors.xxx`, move them inside the function body as `const resolved = prop ?? colors.xxx`
8. For inline JSX color references, they now work because `colors` comes from `useTheme()`

**Import paths:**
- UI components: `../../theme/tokens` and `../../theme/ThemeContext`
- Diagram components: `../../theme/tokens` and `../../theme/ThemeContext`

**DO NOT change any logic, layout, or behavior. Only change the style/color system.**

After migrating all components, run `npx tsc --noEmit` to verify TypeScript compiles clean.
