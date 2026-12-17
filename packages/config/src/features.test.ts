import { describe, expect, it } from 'vitest';
import { FEATURES, FEATURE_STATUSES, getFeature, getFeaturesByGroup } from './features';

describe('feature registry', () => {
  it('has unique ids and hrefs', () => {
    const ids = new Set(FEATURES.map((f) => f.id));
    const hrefs = new Set(FEATURES.map((f) => f.href));
    expect(ids.size).toBe(FEATURES.length);
    expect(hrefs.size).toBe(FEATURES.length);
  });

  it('uses only allowed statuses', () => {
    for (const f of FEATURES) {
      expect(FEATURE_STATUSES).toContain(f.status);
    }
  });

  it('groups every feature', () => {
    const grouped = getFeaturesByGroup();
    const total = Object.values(grouped).flat().length;
    expect(total).toBe(FEATURES.length);
  });

  it('finds feature by id', () => {
    expect(getFeature('chat')?.name).toBe('Chat');
    expect(getFeature('missing')).toBeUndefined();
  });

  it('contains the 27 planned spaces', () => {
    expect(FEATURES.length).toBeGreaterThanOrEqual(27);
  });
});
