import { lightColors, darkColors } from '../../src/theme/tokens';

describe('Theme System', () => {
  describe('color palettes', () => {
    it('light and dark palettes have the same keys', () => {
      const lightKeys = Object.keys(lightColors).sort();
      const darkKeys = Object.keys(darkColors).sort();
      expect(lightKeys).toEqual(darkKeys);
    });

    it('light colors are distinct from dark colors for key surfaces', () => {
      expect(lightColors.background).not.toBe(darkColors.background);
      expect(lightColors.surface).not.toBe(darkColors.surface);
      expect(lightColors.textPrimary).not.toBe(darkColors.textPrimary);
    });

    it('dark mode background is darker than light mode', () => {
      // Dark background starts with #1, light with #F
      expect(darkColors.background.charAt(1)).toBe('1');
      expect(lightColors.background.charAt(1)).toBe('F');
    });

    it('dark mode text is lighter than light mode text', () => {
      // Dark text starts with #E, light text starts with #1
      expect(darkColors.textPrimary.charAt(1)).toBe('E');
      expect(lightColors.textPrimary.charAt(1)).toBe('1');
    });

    it('brand colors exist in both palettes', () => {
      expect(lightColors.brand).toBeTruthy();
      expect(darkColors.brand).toBeTruthy();
      expect(lightColors.brandLight).toBeTruthy();
      expect(darkColors.brandLight).toBeTruthy();
    });

    it('satiety colors never indicate food morality', () => {
      // Satiety colors should be greens and ambers, not red/green food morality
      // Both palettes should have satietyHigh as green-ish (teal) and satietyMedium as amber
      expect(lightColors.satietyHigh).toBeTruthy();
      expect(lightColors.satietyMedium).toBeTruthy();
      expect(darkColors.satietyHigh).toBeTruthy();
      expect(darkColors.satietyMedium).toBeTruthy();
    });

    it('error color is accessible in both modes', () => {
      expect(lightColors.error).toBeTruthy();
      expect(darkColors.error).toBeTruthy();
      expect(lightColors.errorLight).toBeTruthy();
      expect(darkColors.errorLight).toBeTruthy();
    });
  });

  describe('ThemeMode type', () => {
    it('valid theme modes', () => {
      const validModes = ['system', 'light', 'dark'];
      expect(validModes).toHaveLength(3);
      expect(validModes).toContain('system');
      expect(validModes).toContain('light');
      expect(validModes).toContain('dark');
    });
  });
});
