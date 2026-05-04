/**
 * ReturnMethod — UI Component Index
 *
 * All shared UI primitives. Import from here for consistent usage:
 *   import { Card, Button, Badge } from '../src/components/ui';
 */

// Layout
export { ScreenLayout } from './ScreenLayout';
export { SectionHeader } from './SectionHeader';
export { Divider } from './Divider';

// Data display
export { Card } from './Card';
export { Badge } from './Badge';
export { ProgressRing } from './ProgressRing';
export { ProgressBar } from './ProgressBar';
export { Icon } from './Icon';
export type { IconName } from './Icon';
export { ScaledText } from './ScaledText';

// Interactive
export { Button } from './Button';
export { TextInputField } from './TextInputField';
export { SegmentedControl } from './SegmentedControl';
export { ListItem } from './ListItem';

// Search
export { FoodSearch } from './FoodSearch';
export type { FoodSearchProps } from './FoodSearch';
export { FoodDetailSheet } from './FoodDetailSheet';
export type { FoodDetailSheetProps } from './FoodDetailSheet';

// Feedback
export { Skeleton, SkeletonCard } from './Skeleton';
export { EmptyState } from './EmptyState';
