import { create } from 'zustand';
import type { Menu, Allergen, Dish } from '@/types';
import { mockMenus, mockAllergens } from '@/mock/data';
import { checkAllergenConflict } from '@/utils/algorithms';
import { format } from 'date-fns';

interface NutritionState {
  menus: Menu[];
  allergens: Allergen[];
  
  getMenus: (startDate?: string, endDate?: string) => Menu[];
  getMenuByDate: (date: string) => Menu | undefined;
  generateSeasonalMenu: (date: string) => Menu;
  updateMenu: (menu: Menu) => void;
  
  getAllergens: () => Allergen[];
  addAllergen: (allergen: Omit<Allergen, 'id'>) => Allergen;
  updateAllergen: (allergen: Allergen) => void;
  deleteAllergen: (id: string) => void;
  
  checkAllergenConflict: (dish: Dish, childAllergies: string[], allDishes: Dish[]) => ReturnType<typeof checkAllergenConflict>;
  adjustMenuForAllergies: (menu: Menu, children: { id: string; name: string; allergies: string[] }[]) => Menu;
  notifyKitchen: (menuId: string) => void;
}

const getSeason = (date: Date): 'spring' | 'summer' | 'autumn' | 'winter' => {
  const month = date.getMonth();
  if (month >= 2 && month <= 4) return 'spring';
  if (month >= 5 && month <= 7) return 'summer';
  if (month >= 8 && month <= 10) return 'autumn';
  return 'winter';
};

export const useNutritionStore = create<NutritionState>((set, get) => ({
  menus: mockMenus,
  allergens: mockAllergens,

  getMenus: (startDate, endDate) => {
    let menus = get().menus;
    if (startDate) menus = menus.filter(m => m.date >= startDate);
    if (endDate) menus = menus.filter(m => m.date <= endDate);
    return menus.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  },

  getMenuByDate: (date) => get().menus.find(m => m.date === date),

  generateSeasonalMenu: (dateStr) => {
    const date = new Date(dateStr);
    const season = getSeason(date);
    
    const baseDishes: Dish[] = [
      { id: 'dish_001', name: '小米粥', ingredients: ['小米', '水'], allergens: [], nutritionInfo: { calories: 120, protein: 4, fat: 2, carbs: 25, vitamins: ['B1', 'B2'] } },
      { id: 'dish_002', name: '水煮蛋', ingredients: ['鸡蛋', '水'], allergens: ['鸡蛋'], nutritionInfo: { calories: 78, protein: 6, fat: 5, carbs: 0.6, vitamins: ['A', 'D', 'B12'] } },
      { id: 'dish_003', name: '小馒头', ingredients: ['面粉', '酵母', '糖'], allergens: ['小麦'], nutritionInfo: { calories: 150, protein: 4, fat: 2, carbs: 30, vitamins: ['B1'] } },
      { id: 'dish_004', name: '红烧鸡腿', ingredients: ['鸡腿', '酱油', '糖', '姜'], allergens: [], nutritionInfo: { calories: 250, protein: 25, fat: 15, carbs: 5, vitamins: ['B6', 'B12'] } },
      { id: 'dish_005', name: '清炒时蔬', ingredients: ['青菜', '大蒜', '油'], allergens: [], nutritionInfo: { calories: 50, protein: 2, fat: 3, carbs: 5, vitamins: ['C', 'K', 'A'] } },
      { id: 'dish_006', name: '白米饭', ingredients: ['大米', '水'], allergens: [], nutritionInfo: { calories: 130, protein: 3, fat: 0.3, carbs: 28, vitamins: ['B1'] } },
      { id: 'dish_007', name: '鲜牛奶', ingredients: ['牛奶'], allergens: ['牛奶'], nutritionInfo: { calories: 103, protein: 8, fat: 2.5, carbs: 12, vitamins: ['D', 'B12', '钙'] } },
      { id: 'dish_008', name: '蒸南瓜', ingredients: ['南瓜'], allergens: [], nutritionInfo: { calories: 50, protein: 1, fat: 0.1, carbs: 12, vitamins: ['A', 'C'] } },
    ];

    const newMenu: Menu = {
      id: `menu_${Date.now()}`,
      date: dateStr,
      season,
      meals: [
        { type: 'breakfast', typeName: '早餐', dishes: baseDishes.slice(0, 3) },
        { type: 'lunch', typeName: '午餐', dishes: baseDishes.slice(3, 6) },
        { type: 'snack', typeName: '点心', dishes: baseDishes.slice(6, 8) },
      ],
    };

    set(state => ({
      menus: [...state.menus.filter(m => m.date !== dateStr), newMenu],
    }));

    return newMenu;
  },

  updateMenu: (menu) => {
    set(state => ({
      menus: state.menus.map(m => m.id === menu.id ? menu : m),
    }));
  },

  getAllergens: () => get().allergens,

  addAllergen: (allergen) => {
    const newAllergen: Allergen = {
      ...allergen,
      id: `allergen_${Date.now()}`,
    };
    set(state => ({
      allergens: [...state.allergens, newAllergen],
    }));
    return newAllergen;
  },

  updateAllergen: (allergen) => {
    set(state => ({
      allergens: state.allergens.map(a => a.id === allergen.id ? allergen : a),
    }));
  },

  deleteAllergen: (id) => {
    set(state => ({
      allergens: state.allergens.filter(a => a.id !== id),
    }));
  },

  checkAllergenConflict: (dish, childAllergies, allDishes) => 
    checkAllergenConflict(dish, childAllergies, allDishes),

  adjustMenuForAllergies: (menu, children) => {
    const adjustments: Menu['allergyAdjustments'] = [];
    const allDishes = menu.meals.flatMap(m => m.dishes);

    children.forEach(child => {
      if (child.allergies.length === 0) return;

      menu.meals.forEach(meal => {
        meal.dishes.forEach(dish => {
          const conflict = checkAllergenConflict(dish, child.allergies, allDishes);
          if (conflict.hasConflict) {
            adjustments.push({
              childId: child.id,
              childName: child.name,
              originalDish: dish.name,
              replacementDish: conflict.suggestedAlternative?.name || '暂无替换',
              allergens: conflict.conflictingAllergens,
            });
          }
        });
      });
    });

    const adjustedMenu: Menu = {
      ...menu,
      allergyAdjustments: adjustments,
    };

    set(state => ({
      menus: state.menus.map(m => m.id === menu.id ? adjustedMenu : m),
    }));

    return adjustedMenu;
  },

  notifyKitchen: (menuId) => {
    console.log('通知厨房调整菜单:', menuId);
  },
}));
