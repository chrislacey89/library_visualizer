export interface CategoryColor {
  accent: string;
  dark: string;
}

export const categoryColors: Record<string, CategoryColor> = {
  business: { accent: '#22c55e', dark: '#14532d' },
  technical: { accent: '#3b82f6', dark: '#1e3a5f' },
  philosophy: { accent: '#a855f7', dark: '#581c87' },
  health: { accent: '#f97316', dark: '#7c2d12' },
  test: { accent: '#6b7280', dark: '#374151' },
  education: { accent: '#06b6d4', dark: '#164e63' },
};

export function getCategoryColor(category: string): CategoryColor {
  return categoryColors[category] ?? categoryColors.test;
}
