import type { CravingRedirect } from '../types';

/**
 * Craving Redirector Data
 *
 * Maps common cravings to underlying nutritional needs
 * and offers structured alternatives.
 *
 * Design rule: No forbidden foods. No judgement.
 * This is a tool for understanding, not restriction.
 */

export const cravingRedirects: CravingRedirect[] = [
  {
    craving: 'Chocolate',
    youNeed: 'Magnesium',
    eatThisInstead: 'Dark chocolate (1-2 squares), almonds, spinach, or pumpkin seeds',
    whyThisWorks: 'Magnesium deficiency is one of the most common in the UK. A small amount of dark chocolate satisfies the craving with fewer points than a full bar.',
  },
  {
    craving: 'Bread or toast',
    youNeed: 'Energy (glucose)',
    eatThisInstead: 'Oats with protein, a banana with nut butter, or rice cakes with cottage cheese',
    whyThisWorks: 'Bread cravings often signal low energy. Pairing a carb with protein gives you steadier fuel without the spike-crash cycle.',
  },
  {
    craving: 'Crisps or salty snacks',
    youNeed: 'Sodium or stress relief',
    eatThisInstead: 'Olives, salted nuts, cucumber with hummus, or roasted chickpeas',
    whyThisWorks: 'Salt cravings can signal dehydration or stress. A protein-rich salty option satisfies the crunch without the empty points.',
  },
  {
    craving: 'Ice cream',
    youNeed: 'Calcium or emotional comfort',
    eatThisInstead: 'Greek yoghurt with berries, frozen banana blended smooth, or a small portion of the ice cream you actually want',
    whyThisWorks: 'Greek yoghurt gives you the creamy texture with 3x the protein. If you really want ice cream, have a small portion — this is a budgeting tool, not a ban.',
  },
  {
    craving: 'Sweets or sugar',
    youNeed: 'Quick energy or serotonin',
    eatThisInstead: 'Fresh fruit, dates with almond butter, or a small square of dark chocolate',
    whyThisWorks: 'Sugar cravings often peak in the afternoon when energy dips. Fruit gives natural sugar with fibre, slowing the spike.',
  },
  {
    craving: 'Cheese',
    youNeed: 'Fat and salt (or comfort)',
    eatThisInstead: 'A small portion of strong cheese (less needed), cottage cheese with crackers, or avocado on toast',
    whyThisWorks: 'Stronger cheese satisfies faster. Cottage cheese gives you high protein with the creamy texture. Both fit within your points.',
  },
  {
    craving: 'Pizza',
    youNeed: 'Carbs, fat, and salt combined',
    eatThisInstead: 'Have pizza — but plate-formula style: start with a side salad, then enjoy 2 slices. Or make a pitta pizza with more protein.',
    whyThisWorks: 'Pizza is not forbidden. The plate formula just means: add protein and veg to the meal. Two slices with a salad is a structured meal, not a slip.',
  },
  {
    craving: 'Pasta',
    youNeed: 'Comfort carbohydrates',
    eatThisInstead: 'Have pasta — but protein-first: chicken or prawns on top, vegetables mixed in, and one portion (not the whole pot)',
    whyThisWorks: 'The plate formula works with pasta. Protein and veg first means you feel full before finishing the bowl. One serving of pasta fits your budget.',
  },
  {
    craving: 'Fizzy drinks',
    youNeed: 'Stimulation or hydration',
    eatThisInstead: 'Sparkling water with lemon, diet drinks (if tolerated), or iced water with mint',
    whyThisWorks: 'The fizz is often what you want, not the sugar. Sparkling water delivers the sensation at zero points.',
  },
  {
    craving: 'Biscuits with tea',
    youNeed: 'Ritual comfort',
    eatThisInstead: 'Keep the tea. Replace with 1-2 rich tea fingers, a small piece of dark chocolate, or a rice cake with nut butter',
    whyThisWorks: 'The ritual matters more than the biscuit. Keeping the tea and having a smaller, more intentional accompaniment preserves the comfort with fewer points.',
  },
  {
    craving: 'Takeaway',
    youNeed: 'Convenience and reward',
    eatThisInstead: 'Order smarter: grilled protein, extra veg, one carb. Or batch-cook a "fakeaway" that hits the same flavours.',
    whyThisWorks: 'Takeaway cravings are often about convenience, not specific food. Having batch meals ready removes the trigger. If you order, use the plate formula.',
  },
  {
    craving: 'Wine or alcohol',
    youNeed: 'Relaxation or social ease',
    eatThisInstead: 'Sparkling water in a wine glass, alcohol-free beer, or one glass of wine (counted as points)',
    whyThisWorks: 'One glass within your budget is fine. The ritual of holding a drink often matters more than the alcohol itself.',
  },
];
