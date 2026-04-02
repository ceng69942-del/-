export type GoalType = 'fat-loss' | 'stomach' | 'sports' | 'pregnancy' | 'elderly' | 'child';

export interface Goal {
  id: GoalType;
  title: string;
  emoji: string;
  description: string;
}

export interface Meal {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  price: number;
  image: string;
  tags: string[];
  goals: GoalType[];
}

export interface CartItem extends Meal {
  customization: {
    calories: number;
    proteinLevel: string;
    preferences: string[];
  };
  quantity: number;
}
