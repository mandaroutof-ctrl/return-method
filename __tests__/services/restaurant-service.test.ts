import {
  searchChains,
  getChainById,
  getChainMenuItems,
  getRecommendedItems,
  searchMenuItems,
  getChainCount,
} from '../../src/services/restaurant-service';
import { ukChains } from '../../src/data/restaurants/uk-chains';

describe('Restaurant Service', () => {
  describe('data integrity', () => {
    it('has at least 8 UK chains', () => {
      expect(ukChains.length).toBeGreaterThanOrEqual(8);
    });

    it('every chain has required fields', () => {
      for (const chain of ukChains) {
        expect(chain.id).toBeTruthy();
        expect(chain.name).toBeTruthy();
        expect(chain.locale).toBe('GB');
        expect(chain.category).toBeTruthy();
        expect(chain.orderTip).toBeTruthy();
        expect(chain.watchOut).toBeTruthy();
        expect(chain.menuItems.length).toBeGreaterThanOrEqual(4);
      }
    });

    it('all chain IDs are unique', () => {
      const ids = ukChains.map((c) => c.id);
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('all menu item IDs are unique across all chains', () => {
      const ids = ukChains.flatMap((c) => c.menuItems.map((m) => m.id));
      expect(new Set(ids).size).toBe(ids.length);
    });

    it('every menu item has required fields', () => {
      for (const chain of ukChains) {
        for (const item of chain.menuItems) {
          expect(item.id).toBeTruthy();
          expect(item.name).toBeTruthy();
          expect(typeof item.totalPoints).toBe('number');
          expect(item.totalPoints).toBeGreaterThan(0);
          expect(typeof item.proteinG).toBe('number');
          expect(item.proteinG).toBeGreaterThanOrEqual(0);
          expect(typeof item.isRecommended).toBe('boolean');
          expect(item.menuCategory).toBeTruthy();
        }
      }
    });

    it('all IDs follow gb-chain- prefix convention', () => {
      for (const chain of ukChains) {
        expect(chain.id).toMatch(/^gb-chain-/);
      }
    });

    it('every chain has at least one recommended item', () => {
      for (const chain of ukChains) {
        const recommended = chain.menuItems.filter((m) => m.isRecommended);
        expect(recommended.length).toBeGreaterThanOrEqual(1);
      }
    });
  });

  describe('searchChains', () => {
    it('returns all chains when no filter given', () => {
      const results = searchChains();
      expect(results.length).toBe(ukChains.length);
    });

    it('filters by query (name match)', () => {
      const results = searchChains({ query: "nando" });
      expect(results.length).toBe(1);
      expect(results[0].name).toContain("Nando");
    });

    it('filters by category', () => {
      const results = searchChains({ category: 'bakery_cafe' });
      expect(results.length).toBeGreaterThanOrEqual(2);
      for (const r of results) {
        expect(r.category).toBe('bakery_cafe');
      }
    });

    it('returns empty for no match', () => {
      const results = searchChains({ query: 'xyznonexistent' });
      expect(results).toHaveLength(0);
    });
  });

  describe('getChainById', () => {
    it('returns the correct chain', () => {
      const chain = getChainById('gb-chain-nandos');
      expect(chain).toBeDefined();
      expect(chain?.name).toContain("Nando");
    });

    it('returns undefined for unknown ID', () => {
      expect(getChainById('unknown-id')).toBeUndefined();
    });
  });

  describe('getChainMenuItems', () => {
    it('returns all menu items for a chain', () => {
      const items = getChainMenuItems('gb-chain-nandos');
      expect(items.length).toBeGreaterThanOrEqual(4);
    });

    it('filters by menuCategory', () => {
      const sides = getChainMenuItems('gb-chain-nandos', { menuCategory: 'side' });
      expect(sides.length).toBeGreaterThan(0);
      for (const item of sides) {
        expect(item.menuCategory).toBe('side');
      }
    });

    it('returns empty array for unknown chain', () => {
      const items = getChainMenuItems('unknown-chain');
      expect(items).toHaveLength(0);
    });
  });

  describe('getRecommendedItems', () => {
    it('returns only recommended items for a chain', () => {
      const items = getRecommendedItems('gb-chain-nandos');
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) {
        expect(item.isRecommended).toBe(true);
      }
    });

    it('returns empty array for unknown chain', () => {
      expect(getRecommendedItems('unknown-chain')).toHaveLength(0);
    });
  });

  describe('searchMenuItems', () => {
    it('searches across all chains by query', () => {
      const results = searchMenuItems('chicken');
      expect(results.length).toBeGreaterThan(0);
      for (const r of results) {
        expect(r.item.name.toLowerCase()).toContain('chicken');
      }
    });

    it('returns chain info alongside menu items', () => {
      const results = searchMenuItems('ramen');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].chainName).toBeTruthy();
      expect(results[0].chainId).toBeTruthy();
    });

    it('returns empty for no match', () => {
      const results = searchMenuItems('xyznonexistent');
      expect(results).toHaveLength(0);
    });
  });

  describe('getChainCount', () => {
    it('returns total count', () => {
      expect(getChainCount()).toBe(ukChains.length);
    });
  });
});
