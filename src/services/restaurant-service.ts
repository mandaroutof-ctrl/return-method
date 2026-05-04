import { RestaurantChain, RestaurantMenuItem, RestaurantCategory } from '../types';
import { ukChains } from '../data/restaurants/uk-chains';

export interface ChainSearchOptions {
  query?: string;
  category?: RestaurantCategory;
}

export interface MenuItemSearchResult {
  chainId: string;
  chainName: string;
  item: RestaurantMenuItem;
}

const allChains: RestaurantChain[] = [...ukChains];

/**
 * Search restaurant chains by name or category.
 */
export const searchChains = (options: ChainSearchOptions = {}): RestaurantChain[] => {
  const { query, category } = options;

  let results = allChains;

  if (category) {
    results = results.filter((c) => c.category === category);
  }

  if (query) {
    const q = query.toLowerCase().trim();
    results = results.filter((c) => c.name.toLowerCase().includes(q));
  }

  return results;
};

/**
 * Get a single chain by ID.
 */
export const getChainById = (id: string): RestaurantChain | undefined => {
  return allChains.find((c) => c.id === id);
};

/**
 * Get menu items for a specific chain, optionally filtered by category.
 */
export const getChainMenuItems = (
  chainId: string,
  options: { menuCategory?: RestaurantMenuItem['menuCategory'] } = {},
): RestaurantMenuItem[] => {
  const chain = getChainById(chainId);
  if (!chain) return [];

  let items = chain.menuItems;

  if (options.menuCategory) {
    items = items.filter((m) => m.menuCategory === options.menuCategory);
  }

  return items;
};

/**
 * Get only recommended (plate-formula-aligned) items for a chain.
 */
export const getRecommendedItems = (chainId: string): RestaurantMenuItem[] => {
  const chain = getChainById(chainId);
  if (!chain) return [];

  return chain.menuItems.filter((m) => m.isRecommended);
};

/**
 * Search menu items across all chains by name.
 * Returns items with their parent chain info.
 */
export const searchMenuItems = (query: string): MenuItemSearchResult[] => {
  const q = query.toLowerCase().trim();
  const results: MenuItemSearchResult[] = [];

  for (const chain of allChains) {
    for (const item of chain.menuItems) {
      if (item.name.toLowerCase().includes(q)) {
        results.push({
          chainId: chain.id,
          chainName: chain.name,
          item,
        });
      }
    }
  }

  return results;
};

/**
 * Get total chain count.
 */
export const getChainCount = (): number => {
  return allChains.length;
};
