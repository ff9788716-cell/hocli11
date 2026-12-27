import { describe, expect, it } from 'vitest';
import {
  UNIT_CATEGORIES,
  UNIT_PAIRS,
  convertFlexibleUnit,
  convertToAllInCategory,
  convertUnitValue,
} from '@/lib/unit-converter';

describe('unit-converter (40 pairs across Mechanics, Waves, Energy & Electricity)', () => {
  it('converts Mechanics, Wave & Angle units accurately in both directions', () => {
    expect(convertUnitValue('40', 'cm-m').value).toBe(0.4);
    expect(convertUnitValue('0,4', 'cm-m', true).value).toBe(40);
    expect(convertUnitValue('2,5', 'km-m').value).toBe(2500);
    expect(convertUnitValue('36', 'kmh-ms').value).toBeCloseTo(10, 10);
    expect(convertUnitValue('15', 'kmh-ms', true).value).toBeCloseTo(54, 10);
    expect(convertUnitValue('180', 'deg-rad').value).toBeCloseTo(Math.PI, 10);
    expect(convertUnitValue('500', 'g-kg').value).toBe(0.5);
    expect(convertUnitValue('1,5', 'g-kg', true).value).toBe(1500);
    expect(convertUnitValue('2', 'tan-kg').value).toBe(2000);
    expect(convertUnitValue('2', 'phut-s').value).toBe(120);
    expect(convertUnitValue('90', 'phut-s', true).value).toBe(1.5);
    expect(convertUnitValue('500', 'us-s').value).toBeCloseTo(5e-4, 12);
    expect(convertUnitValue('600', 'nm-um').value).toBe(0.6);
    expect(convertUnitValue('0,6', 'um-m').value).toBeCloseTo(6e-7, 12);
    expect(convertUnitValue('150', 'mhz-hz').value).toBe(1.5e8);
    expect(convertUnitValue('2,4', 'ghz-hz').value).toBe(2.4e9);
    expect(convertUnitValue('250', 'ms-s').value).toBe(0.25);
  });

  it('converts Energy & HK2 Electricity units accurately', () => {
    expect(convertUnitValue('1', 'ev-j').value).toBeCloseTo(1.6e-19, 25);
    expect(convertUnitValue('2', 'uc-c').value).toBeCloseTo(2e-6, 12);
    expect(convertUnitValue('100', 'nf-f').value).toBeCloseTo(1e-7, 12);
    expect(convertUnitValue('47', 'uf-f').value).toBeCloseTo(4.7e-5, 11);
    expect(convertUnitValue('220', 'pf-f').value).toBeCloseTo(2.2e-10, 14);
    expect(convertUnitValue('10', 'pc-c').value).toBeCloseTo(1e-11, 16);
    expect(convertUnitValue('0,5', 'mm2-m2').value).toBeCloseTo(5e-7, 12);
    expect(convertUnitValue('2', 'mj-j').value).toBeCloseTo(0.002, 12);
    expect(convertUnitValue('500', 'ma-a').value).toBe(0.5);
    expect(convertUnitValue('10', 'kv-v').value).toBe(10000);
    expect(convertUnitValue('4,7', 'kohm-ohm').value).toBe(4700);
    expect(convertUnitValue('1', 'kwh-j').value).toBe(3.6e6);
    expect(UNIT_PAIRS.length).toBeGreaterThanOrEqual(40);
  });

  it('handles invalid input cleanly', () => {
    expect(convertUnitValue('', 'cm-m').ok).toBe(false);
    expect(convertUnitValue('abc', 'g-kg').ok).toBe(false);
  });

  it('supports flexible any-to-any conversion across all 17 categories', () => {
    expect(UNIT_CATEGORIES.length).toBe(17);

    // Cross-unit conversions in Mechanics, Waves, Electricity, Energy, Angle & Temperature
    expect(convertFlexibleUnit('1', 'length', 'cm', 'nm').value).toBeCloseTo(1e7, 4);
    expect(convertFlexibleUnit('36', 'speed', 'kmh', 'cms').value).toBeCloseTo(1000, 8);
    expect(convertFlexibleUnit('2,5', 'frequency', 'mhz', 'khz').value).toBeCloseTo(2500, 8);
    expect(convertFlexibleUnit('1', 'capacitance', 'uf', 'pf').value).toBeCloseTo(1e6, 4);
    expect(convertFlexibleUnit('1.6e-19', 'energy', 'j', 'ev').value).toBeCloseTo(1, 10);
    expect(convertFlexibleUnit('0,5', 'angle', 'pirad', 'deg').value).toBeCloseTo(90, 8);
    expect(convertFlexibleUnit('1,5', 'power', 'kw', 'w').value).toBeCloseTo(1500, 8);
    expect(convertFlexibleUnit('1.6e-19', 'charge', 'c', 'e_elem').value).toBeCloseTo(1, 10);

    // Affine temperature conversions (°C ↔ K ↔ °F)
    expect(convertFlexibleUnit('27', 'temperature', 'c', 'k').value).toBeCloseTo(300.15, 6);
    expect(convertFlexibleUnit('100', 'temperature', 'c', 'f').value).toBeCloseTo(212, 6);
    expect(convertFlexibleUnit('32', 'temperature', 'f', 'c').value).toBe(0);

    // Identity conversion & invalid category
    expect(convertFlexibleUnit('42', 'mass', 'kg', 'kg').value).toBe(42);
    expect(convertFlexibleUnit('10', 'unknown-cat', 'm', 'cm').ok).toBe(false);

    // Simultaneous convertToAllInCategory
    const allLen = convertToAllInCategory('40', 'length', 'cm');
    const lengthCat = UNIT_CATEGORIES.find((c) => c.id === 'length')!;
    expect(allLen.length).toBe(lengthCat.units.length - 1);
    expect(allLen.find((r) => r.unitId === 'm')?.formatted).toBe('0,4 m');
    expect(allLen.find((r) => r.unitId === 'mm')?.formatted).toBe('400 mm');
  });
});
