export const WEIGHT_CATEGORIES = {
  UNDERWEIGHT: {
    label: 'Underweight',
    color: 'hsl(var(--chart-1))',
  },
  NORMAL: {
    label: 'Normal Weight',
    color: 'hsl(var(--chart-2))',
  },
  OVERWEIGHT: {
    label: 'Overweight',
    color: 'hsl(var(--chart-3))',
  },
  OBESITY: {
    label: 'Obesity',
    color: 'hsl(var(--chart-4))',
  },
};

export type BmiCategory = {
  label: string;
  color: string;
};

export function calculateBmiMetric(weightKg: number, heightCm: number): number {
  if (heightCm <= 0) return 0;
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

export function calculateBmiImperial(weightLb: number, heightFt: number, heightIn: number): number {
  const totalInches = heightFt * 12 + heightIn;
  if (totalInches <= 0) return 0;
  return (weightLb / (totalInches * totalInches)) * 703;
}

export function getBmiCategory(bmi: number): BmiCategory {
  if (bmi < 18.5) {
    return WEIGHT_CATEGORIES.UNDERWEIGHT;
  }
  if (bmi < 25) {
    return WEIGHT_CATEGORIES.NORMAL;
  }
  if (bmi < 30) {
    return WEIGHT_CATEGORIES.OVERWEIGHT;
  }
  return WEIGHT_CATEGORIES.OBESITY;
}

export function calculateIdealWeightMetric(heightCm: number): { min: number; max: number } {
    const heightM = heightCm / 100;
    const min = 18.5 * heightM * heightM;
    const max = 24.9 * heightM * heightM;
    return { min, max };
}
