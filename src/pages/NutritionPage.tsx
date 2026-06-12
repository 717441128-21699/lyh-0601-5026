import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Utensils,
  Sun,
  Coffee,
  IceCream,
  AlertTriangle,
  CheckCircle,
  RefreshCw,
  Send,
  Plus,
  X,
  Leaf,
} from 'lucide-react';
import { Dialog, Transition } from '@headlessui/react';
import { Fragment } from 'react';
import { Badge } from '@/components/UI/Badge';
import { StatCard } from '@/components/UI/StatCard';
import { useNutritionStore } from '@/store/useNutritionStore';
import { useApplicationStore } from '@/store/useApplicationStore';
import { useUserStore } from '@/store/useUserStore';
import { format, addDays, subDays } from 'date-fns';
import { zhCN } from 'date-fns/locale';

const NutritionPage: React.FC = () => {
  const { menus, allergens, getMenuByDate, generateSeasonalMenu, adjustMenuForAllergies, notifyKitchen } = useNutritionStore();
  const { children, classes } = useApplicationStore();
  const { currentUser } = useUserStore();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [showAllergenModal, setShowAllergenModal] = useState(false);

  const currentMenu = getMenuByDate(selectedDate);

  const seasonNames: Record<string, string> = {
    spring: '春季',
    summer: '夏季',
    autumn: '秋季',
    winter: '冬季',
  };

  const mealIcons: Record<string, any> = {
    breakfast: Coffee,
    lunch: Sun,
    snack: IceCream,
  };

  const childrenWithAllergies = children.filter(c => c.allergies.length > 0);

  const handleGenerateMenu = () => {
    generateSeasonalMenu(selectedDate);
  };

  const handleAdjustAllergies = () => {
    if (currentMenu) {
      const childrenData = children.map(c => ({
        id: c.id,
        name: c.name,
        allergies: c.allergies,
      }));
      adjustMenuForAllergies(currentMenu, childrenData);
    }
  };

  const handleNotifyKitchen = () => {
    if (currentMenu) {
      notifyKitchen(currentMenu.id);
    }
  };

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(subDays(new Date(), 3), i);
    return format(date, 'yyyy-MM-dd');
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex gap-2 overflow-x-auto pb-2">
          {weekDates.map((date) => {
            const isSelected = date === selectedDate;
            const dayDate = new Date(date);
            return (
              <button
                key={date}
                onClick={() => setSelectedDate(date)}
                className={`px-4 py-3 rounded-xl font-medium transition-all flex-shrink-0 text-center min-w-[80px] ${
                  isSelected
                    ? 'bg-primary-500 text-white shadow-lg'
                    : 'bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                <p className="text-xs opacity-80">
                  {format(dayDate, 'EEE', { locale: zhCN })}
                </p>
                <p className="text-lg font-bold">{format(dayDate, 'd')}</p>
              </button>
            );
          })}
        </div>
        <div className="flex gap-2 flex-shrink-0">
          {currentUser?.role !== 'parent' && (
            <>
              <button
                onClick={handleGenerateMenu}
                className="btn-secondary flex items-center gap-2"
              >
                <RefreshCw size={18} />
                生成餐谱
              </button>
              <button
                onClick={handleAdjustAllergies}
                className="btn-secondary flex items-center gap-2"
              >
                <Leaf size={18} />
                过敏调整
              </button>
              <button
                onClick={handleNotifyKitchen}
                className="btn-primary flex items-center gap-2"
              >
                <Send size={18} />
                通知厨房
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Utensils}
          title="今日菜品"
          value={currentMenu?.meals.reduce((sum, m) => sum + m.dishes.length, 0) || 0}
          color="primary"
        />
        <StatCard
          icon={AlertTriangle}
          title="有过敏史宝宝"
          value={childrenWithAllergies.length}
          color="warning"
        />
        <StatCard
          icon={CheckCircle}
          title="过敏原种类"
          value={allergens.length}
          color="health"
        />
        <StatCard
          icon={Leaf}
          title="过敏调整"
          value={currentMenu?.allergyAdjustments?.length || 0}
          color="info"
        />
      </div>

      {currentMenu?.allergyAdjustments && currentMenu.allergyAdjustments.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card p-5 bg-warning-50 border-2 border-warning-200"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle size={24} className="text-warning-600 flex-shrink-0 mt-1" />
            <div>
              <h4 className="font-semibold text-warning-700 mb-3">过敏菜品调整提醒</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {currentMenu.allergyAdjustments.map((adj, index) => (
                  <div key={index} className="p-3 bg-white rounded-xl">
                    <p className="font-medium text-gray-800">{adj.childName}</p>
                    <p className="text-sm text-danger-600">
                      过敏原：{adj.allergens.join('、')}
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      <span className="line-through text-gray-400">{adj.originalDish}</span>
                      <span className="mx-2">→</span>
                      <span className="text-health-600 font-medium">{adj.replacementDish}</span>
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {!currentMenu ? (
        <div className="card p-16 text-center">
          <Utensils size={64} className="mx-auto mb-4 text-gray-300" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">暂无餐谱</h3>
          <p className="text-gray-400 mb-6">{selectedDate} 的餐谱尚未生成</p>
          {currentUser?.role !== 'parent' && (
            <button onClick={handleGenerateMenu} className="btn-primary">
              <RefreshCw size={18} className="mr-2" />
              生成当日餐谱
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-gray-800">
              {selectedDate} 营养配餐
            </h2>
            <Badge variant="info">
              {seasonNames[currentMenu.season] || ''}时令
            </Badge>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {currentMenu.meals.map((meal, mealIndex) => {
              const MealIcon = mealIcons[meal.type] || Utensils;
              
              return (
                <motion.div
                  key={meal.type}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: mealIndex * 0.1 }}
                  className="card p-6"
                >
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-health-400 flex items-center justify-center text-white">
                      <MealIcon size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-800">{meal.typeName}</h3>
                      <p className="text-sm text-gray-500">{meal.dishes.length} 道菜</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {meal.dishes.map((dish, dishIndex) => {
                      const conflictingChildren = childrenWithAllergies.filter(child =>
                        dish.allergens.some(a => child.allergies.includes(a))
                      );
                      
                      return (
                        <motion.div
                          key={dish.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: mealIndex * 0.1 + dishIndex * 0.05 }}
                          className="p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors"
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-semibold text-gray-800 mb-1">{dish.name}</h4>
                              <p className="text-xs text-gray-500 mb-2">
                                食材：{dish.ingredients.join('、')}
                              </p>
                              <div className="flex flex-wrap gap-1">
                                {dish.nutritionInfo.calories && (
                                  <Badge variant="default" size="sm">
                                    🔥 {dish.nutritionInfo.calories}kcal
                                  </Badge>
                                )}
                                {dish.nutritionInfo.protein && (
                                  <Badge variant="info" size="sm">
                                    💪 蛋白{dish.nutritionInfo.protein}g
                                  </Badge>
                                )}
                                {dish.nutritionInfo.vitamins?.slice(0, 2).map(v => (
                                  <Badge key={v} variant="health" size="sm">
                                    {v}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                            {dish.allergens.length > 0 && (
                              <div className="flex flex-col items-end gap-1">
                                {dish.allergens.map(allergen => (
                                  <Badge key={allergen} variant="danger" size="sm">
                                    ⚠️ {allergen}
                                  </Badge>
                                ))}
                                {conflictingChildren.length > 0 && (
                                  <p className="text-xs text-danger-600 mt-1">
                                    {conflictingChildren.map(c => c.name).join('、')} 过敏
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {currentUser?.role !== 'parent' && childrenWithAllergies.length > 0 && (
            <div className="card p-6">
              <h3 className="font-semibold text-gray-800 text-lg mb-4">宝宝过敏情况</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {childrenWithAllergies.map((child) => {
                  const cls = classes.find(c => c.id === child.classId);
                  return (
                    <div key={child.id} className="p-4 rounded-xl bg-danger-50 border border-danger-100">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-danger-400 to-warning-400 flex items-center justify-center text-white font-semibold">
                          {child.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-gray-800">{child.name}</p>
                          <p className="text-xs text-gray-500">{cls?.name}</p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {child.allergies.map(allergen => (
                          <Badge key={allergen} variant="danger" size="sm">
                            {allergen}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800 text-lg">过敏原管理</h3>
              {currentUser?.role !== 'parent' && (
                <button
                  onClick={() => setShowAllergenModal(true)}
                  className="btn-secondary text-sm px-4 py-2 flex items-center gap-1"
                >
                  <Plus size={16} />
                  添加过敏原
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {allergens.map((allergen) => (
                <div
                  key={allergen.id}
                  className="p-4 rounded-xl text-center bg-gray-50 hover:bg-gray-100 transition-colors"
                >
                  <p className="font-semibold text-gray-800">{allergen.name}</p>
                  <p className="text-xs text-gray-500">
                    {children.filter(c => c.allergies.includes(allergen.name)).length} 人
                  </p>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      <Transition appear show={showAllergenModal} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setShowAllergenModal(false)}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/30 backdrop-blur-sm" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">
                  <div className="bg-gradient-to-r from-warning-400 to-danger-400 text-white p-6">
                    <div className="flex items-center justify-between">
                      <Dialog.Title className="text-xl font-bold">添加过敏原</Dialog.Title>
                      <button
                        onClick={() => setShowAllergenModal(false)}
                        className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                      >
                        <X size={20} />
                      </button>
                    </div>
                  </div>
                  <div className="p-6">
                    <p className="text-center text-gray-500 py-8">
                      过敏原管理功能开发中...
                    </p>
                    <button
                      onClick={() => setShowAllergenModal(false)}
                      className="w-full btn-primary py-3 font-medium"
                    >
                      关闭
                    </button>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
};

export default NutritionPage;
