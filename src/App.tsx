import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShoppingCart,
  Plus,
  X,
  Flame,
  Dumbbell,
  Utensils,
  ClipboardList,
  Phone,
  Clock
} from 'lucide-react';
import { GOALS, MEALS } from './constants';
import { Meal, CartItem, GoalType } from './types';
import ChatBot from './components/ChatBot';

export default function App() {
  const [selectedGoal, setSelectedGoal] = useState<GoalType | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState<Meal | null>(null);
  const [showQuestionnaire, setShowQuestionnaire] = useState(true);

  // Customization state for modal
  const [customCal, setCustomCal] = useState(500);
  const [customProtein, setCustomProtein] = useState('普通');
  const [customPrefs, setCustomPrefs] = useState<string[]>([]);

  const filteredMeals = useMemo(() => {
    if (!selectedGoal) return MEALS;
    return MEALS.filter(meal => meal.goals.includes(selectedGoal));
  }, [selectedGoal]);

  const addToCart = (meal: Meal) => {
    const newItem: CartItem = {
      ...meal,
      customization: {
        calories: customCal,
        proteinLevel: customProtein,
        preferences: [...customPrefs],
      },
      quantity: 1,
    };
    setCart([...cart, newItem]);
    setSelectedMeal(null);
    setCustomPrefs([]);
    setCustomProtein('普通');
    setCustomCal(500);
    setIsCartOpen(true);
  };

  const removeFromCart = (index: number) => {
    const newCart = [...cart];
    newCart.splice(index, 1);
    setCart(newCart);
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalCalories = cart.reduce((sum, item) => sum + item.customization.calories * item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#F5F5F0] text-[#1A1A1A] font-sans selection:bg-[#FF6321] selection:text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-[#5A5A40]/10 px-4 py-3">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-[#5A5A40] rounded-full flex items-center justify-center text-white">
              <Utensils size={20} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">阿爸的家園</h1>
              <p className="text-[10px] uppercase tracking-widest text-[#5A5A40]/60 font-medium">Healthy Nutrition Center</p>
            </div>
          </div>

          <button
            onClick={() => setIsCartOpen(true)}
            className="relative p-2 bg-white rounded-full border border-[#5A5A40]/20 hover:bg-[#5A5A40] hover:text-white transition-colors"
          >
            <ShoppingCart size={20} />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#FF6321] text-white text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {cart.length}
              </span>
            )}
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto pb-24">
        {/* Hero Section */}
        <section className="px-4 py-12 text-center bg-gradient-to-b from-white to-transparent">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-6xl font-black mb-4 tracking-tighter"
          >
            讓身體成為你<br />
            <span className="text-[#FF6321]">想要的樣子</span>
          </motion.h2>
          <p className="text-[#5A5A40] max-w-md mx-auto mb-8">
            不是「吃飽」，而是「吃對」。<br />
            客製化您的健康目標，從每一口開始。
          </p>

          <div className="flex justify-center gap-4">
            <button
              onClick={() => setShowQuestionnaire(true)}
              className="px-6 py-3 bg-[#5A5A40] text-white rounded-full font-bold flex items-center gap-2 hover:scale-105 transition-transform"
            >
              <ClipboardList size={18} />
              健康問卷推薦
            </button>
          </div>
        </section>

        {/* Goal Selector */}
        <section className="px-4 mb-12">
          <h3 className="text-sm font-bold uppercase tracking-widest text-[#5A5A40]/60 mb-6 text-center">
            第一步：選擇您的健康目標
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {GOALS.map((goal) => (
              <button
                key={goal.id}
                onClick={() => setSelectedGoal(goal.id)}
                className={`p-6 rounded-3xl flex flex-col items-center gap-3 transition-all ${
                  selectedGoal === goal.id
                    ? 'bg-[#5A5A40] text-white scale-105 shadow-xl'
                    : 'bg-white hover:bg-white/80 border border-[#5A5A40]/5'
                }`}
              >
                <span className="text-4xl">{goal.emoji}</span>
                <span className="font-bold text-sm">{goal.title}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Meal List */}
        <section className="px-4">
          <div className="flex justify-between items-end mb-8">
            <div>
              <h3 className="text-2xl font-bold">精選餐盒</h3>
              <p className="text-sm text-[#5A5A40]/60">
                {selectedGoal ? `為「${GOALS.find(g => g.id === selectedGoal)?.title}」推薦` : '所有健康餐盒'}
              </p>
            </div>
            {selectedGoal && (
              <button
                onClick={() => setSelectedGoal(null)}
                className="text-xs font-bold text-[#FF6321] underline underline-offset-4"
              >
                清除篩選
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {filteredMeals.map((meal) => (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  key={meal.id}
                  className="bg-white rounded-[32px] overflow-hidden shadow-sm hover:shadow-xl transition-all group"
                >
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={meal.image}
                      alt={meal.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 left-4 flex gap-2">
                      {meal.tags.map(tag => (
                        <span key={tag} className="px-3 py-1 bg-white/90 backdrop-blur-sm rounded-full text-[10px] font-bold uppercase tracking-wider">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="p-6">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-lg font-bold">{meal.name}</h4>
                      <span className="text-[#FF6321] font-black text-xl">${meal.price}</span>
                    </div>
                    <div className="flex gap-4 mb-6 text-xs text-[#5A5A40]/60 font-medium">
                      <div className="flex items-center gap-1">
                        <Flame size={12} className="text-[#FF6321]" />
                        {meal.calories} kcal
                      </div>
                      <div className="flex items-center gap-1">
                        <Dumbbell size={12} />
                        P: {meal.protein}g
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedMeal(meal)}
                      className="w-full py-4 bg-[#F5F5F0] hover:bg-[#5A5A40] hover:text-white rounded-2xl font-bold transition-colors flex items-center justify-center gap-2"
                    >
                      <Plus size={18} />
                      客製化並加入
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </section>
      </main>

      {/* Footer Info */}
      <footer className="bg-white border-t border-[#5A5A40]/10 py-12 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-[#5A5A40] rounded-full flex items-center justify-center text-white">
                <Utensils size={16} />
              </div>
              <h4 className="font-bold">阿爸的家園</h4>
            </div>
            <p className="text-sm text-[#5A5A40]/60">
              台北市大同區承德路一段23號1樓
            </p>
            <div className="flex gap-4">
              <Phone size={18} className="text-[#5A5A40]" />
              <span className="text-sm font-medium">02-25236643</span>
            </div>
          </div>
          <div className="space-y-4">
            <h4 className="font-bold flex items-center gap-2">
              <Clock size={18} />
              營業時間
            </h4>
            <ul className="text-sm text-[#5A5A40]/60 space-y-2">
              <li className="flex justify-between">
                <span>週一至週五</span>
                <span className="font-bold text-[#1A1A1A]">07:30 - 11:30</span>
              </li>
              <li>其他時間請改預約制</li>
            </ul>
          </div>
          <div className="space-y-4">
            <h4 className="font-bold">新客優惠</h4>
            <div className="p-4 bg-[#FF6321]/10 rounded-2xl border border-[#FF6321]/20">
              <p className="text-[#FF6321] font-bold text-sm">憑券可享套餐體驗價 $49</p>
              <p className="text-[10px] text-[#FF6321]/60 mt-1">每人限體驗乙次</p>
            </div>
          </div>
        </div>
      </footer>

      {/* Meal Customization Modal */}
      <AnimatePresence>
        {selectedMeal && (
          <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-0 md:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedMeal(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              className="relative w-full max-w-lg bg-white rounded-t-[40px] md:rounded-[40px] overflow-hidden shadow-2xl"
            >
              <div className="p-8">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h3 className="text-2xl font-bold mb-1">{selectedMeal.name}</h3>
                    <p className="text-[#FF6321] font-black text-xl">${selectedMeal.price}</p>
                  </div>
                  <button onClick={() => setSelectedMeal(null)} className="p-2 bg-[#F5F5F0] rounded-full">
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-8">
                  {/* Calorie Adjustment */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-widest text-[#5A5A40]/60 mb-4 block">
                      熱量調整
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {[300, 500, 700].map(cal => (
                        <button
                          key={cal}
                          onClick={() => setCustomCal(cal)}
                          className={`py-3 rounded-2xl font-bold text-sm transition-all ${
                            customCal === cal ? 'bg-[#5A5A40] text-white' : 'bg-[#F5F5F0] text-[#5A5A40]'
                          }`}
                        >
                          {cal} kcal
                          <span className="block text-[10px] opacity-60 font-medium">
                            {cal === 300 ? '極低脂' : cal === 500 ? '標準' : '增肌'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Protein Level */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-widest text-[#5A5A40]/60 mb-4 block">
                      蛋白質等級
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {['普通', '高蛋白', '健身加強'].map(level => (
                        <button
                          key={level}
                          onClick={() => setCustomProtein(level)}
                          className={`py-3 rounded-2xl font-bold text-sm transition-all ${
                            customProtein === level ? 'bg-[#5A5A40] text-white' : 'bg-[#F5F5F0] text-[#5A5A40]'
                          }`}
                        >
                          {level}
                          <span className="block text-[10px] opacity-60 font-medium">
                            {level === '普通' ? '標準' : level === '高蛋白' ? '+20g' : '+40g'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Preferences */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-widest text-[#5A5A40]/60 mb-4 block">
                      配菜調整 (可多選)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {['不吃辣', '低鹽', '高纖維', '無麩質'].map(pref => (
                        <button
                          key={pref}
                          onClick={() => {
                            if (customPrefs.includes(pref)) {
                              setCustomPrefs(customPrefs.filter(p => p !== pref));
                            } else {
                              setCustomPrefs([...customPrefs, pref]);
                            }
                          }}
                          className={`px-4 py-2 rounded-full text-xs font-bold transition-all border ${
                            customPrefs.includes(pref)
                              ? 'bg-[#FF6321] border-[#FF6321] text-white'
                              : 'bg-white border-[#5A5A40]/20 text-[#5A5A40]'
                          }`}
                        >
                          {pref}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => addToCart(selectedMeal)}
                  className="w-full mt-10 py-5 bg-[#5A5A40] text-white rounded-3xl font-bold text-lg shadow-lg shadow-[#5A5A40]/20 hover:scale-[1.02] transition-transform"
                >
                  確認加入購物車
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Cart Drawer */}
      <AnimatePresence>
        {isCartOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCartOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col"
            >
              <div className="p-6 border-b border-[#5A5A40]/10 flex justify-between items-center">
                <h3 className="text-xl font-bold">您的購物車</h3>
                <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-[#F5F5F0] rounded-full">
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-[#5A5A40]/40">
                    <ShoppingCart size={64} strokeWidth={1} className="mb-4" />
                    <p className="font-bold">購物車是空的</p>
                    <button
                      onClick={() => setIsCartOpen(false)}
                      className="mt-4 text-[#FF6321] font-bold underline"
                    >
                      去挑選餐盒
                    </button>
                  </div>
                ) : (
                  cart.map((item, idx) => (
                    <div key={idx} className="flex gap-4 group">
                      <div className="w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0">
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between items-start">
                          <h4 className="font-bold text-sm">{item.name}</h4>
                          <button onClick={() => removeFromCart(idx)} className="text-[#FF6321] opacity-0 group-hover:opacity-100 transition-opacity">
                            <X size={16} />
                          </button>
                        </div>
                        <div className="text-[10px] text-[#5A5A40]/60 mt-1 space-y-0.5">
                          <p>{item.customization.calories} kcal • {item.customization.proteinLevel}</p>
                          {item.customization.preferences.length > 0 && (
                            <p>偏好: {item.customization.preferences.join(', ')}</p>
                          )}
                        </div>
                        <div className="flex justify-between items-center mt-2">
                          <span className="font-black text-[#1A1A1A]">${item.price}</span>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {cart.length > 0 && (
                <div className="p-6 bg-[#F5F5F0] space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-[#5A5A40]/60">總熱量</span>
                      <span className="font-bold">{totalCalories} kcal</span>
                    </div>
                    <div className="flex justify-between text-xl">
                      <span className="font-bold">總計</span>
                      <span className="font-black text-[#FF6321]">${totalAmount}</span>
                    </div>
                  </div>
                  <button className="w-full py-5 bg-[#5A5A40] text-white rounded-3xl font-bold text-lg shadow-lg shadow-[#5A5A40]/20">
                    前往結帳
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Questionnaire Modal */}
      <AnimatePresence>
        {showQuestionnaire && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#5A5A40]/90 backdrop-blur-md"
            />
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative w-full max-w-xl bg-white rounded-[48px] overflow-hidden shadow-2xl p-10 text-center"
            >
              <div className="mb-8">
                <div className="w-16 h-16 bg-[#FF6321]/10 text-[#FF6321] rounded-full flex items-center justify-center mx-auto mb-6">
                  <ClipboardList size={32} />
                </div>
                <h3 className="text-3xl font-black mb-2 tracking-tighter">找到最適合您的營養方案</h3>
                <p className="text-[#5A5A40]/60">只需 30 秒，讓我們為您推薦專屬餐盒</p>
              </div>

              <div className="space-y-4 mb-10 text-left">
                <div className="p-6 bg-[#F5F5F0] rounded-3xl">
                  <p className="font-bold mb-4">1. 您是否有以下習慣？</p>
                  <div className="grid grid-cols-2 gap-3">
                    {['每天一杯咖啡', '注重身體保養', '有運動習慣', '想改善體態'].map(q => (
                      <button key={q} className="px-4 py-3 bg-white rounded-2xl text-xs font-bold border border-[#5A5A40]/5 hover:border-[#FF6321] transition-colors">
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <button
                  onClick={() => setShowQuestionnaire(false)}
                  className="w-full py-5 bg-[#FF6321] text-white rounded-3xl font-bold text-lg shadow-xl shadow-[#FF6321]/20"
                >
                  開始推薦
                </button>
                <button
                  onClick={() => setShowQuestionnaire(false)}
                  className="w-full py-3 text-[#5A5A40]/60 font-bold text-sm"
                >
                  先隨便看看
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating Action Button for Mobile */}
      {cart.length > 0 && !isCartOpen && (
        <motion.button
          initial={{ y: 100 }}
          animate={{ y: 0 }}
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-6 left-6 right-6 z-40 bg-[#5A5A40] text-white py-4 px-8 rounded-full shadow-2xl flex justify-between items-center md:hidden"
        >
          <div className="flex items-center gap-3">
            <ShoppingCart size={20} />
            <span className="font-bold">{cart.length} 份餐點</span>
          </div>
          <span className="font-black text-lg">${totalAmount}</span>
        </motion.button>
      )}

      {/* AI ChatBot */}
      <ChatBot />
    </div>
  );
}
