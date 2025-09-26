import type { BmiCategory } from './bmi';

export type Unit = 'metric' | 'imperial';

export type BmiResult = {
  bmi: number;
  category: BmiCategory;
  idealWeightRange: {
    min: number;
    max: number;
  };
};
