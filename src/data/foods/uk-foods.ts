/**
 * UK Food Database — barrel re-export
 *
 * All category files source from COFID (McCance & Widdowson, gov.uk)
 * and Open Food Facts UK averages for composite/branded items.
 * Points = calories (1 cal = 1 point). Non-starchy vegetables = free (0 points).
 */

import { FoodItem } from '../../types';
import { ukProteins } from './uk-proteins';
import { ukVegetables } from './uk-vegetables';
import { ukCarbs } from './uk-carbs';
import { ukFats } from './uk-fats';
import { ukFruits } from './uk-fruits';
import { ukDairy } from './uk-dairy';
import { ukDrinks } from './uk-drinks';
import { ukCondiments } from './uk-condiments';
import { ukComposite } from './uk-composite';

export const ukFoods: FoodItem[] = [
  ...ukProteins,
  ...ukVegetables,
  ...ukCarbs,
  ...ukFats,
  ...ukFruits,
  ...ukDairy,
  ...ukDrinks,
  ...ukCondiments,
  ...ukComposite,
];

export const UK_FOOD_COUNT = ukFoods.length;
