import { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Search, Clock, Flame, ChefHat, Plus, 
  Loader2, X, Users, Heart, Globe, RefreshCw,
  ChevronLeft, ChevronRight
} from 'lucide-react';
import toast from 'react-hot-toast';
import { recipeApi, favoriteApi } from '../../services/api';
import { useAuthStore } from '../../context/authStore';
import { useThemeStore } from '../../context/themeStore';
import { ALL_REGIONS } from '../../config/regions';
import { cn } from '../../utils';

interface Recipe {
  _id: string;
  title: string;
  description?: string;
  mainImage?: string;
  prepTime?: number;
  cookTime?: number;
  servings?: number;
  tags?: string[];
  nutrition?: { calories?: number };
  ingredients?: any[];
  steps?: string[];
  isFromAPI?: boolean;
}

const RECIPES_PER_PAGE = 8;

// Use backend proxy to avoid CORS issues
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const MEALDB_PROXY = `${API_BASE}/mealdb`;

const CATEGORY_MAP: Record<string, string> = {
  'breakfast': 'Breakfast',
  'dessert': 'Dessert',
  'vegetarian': 'Vegetarian',
  'seafood': 'Seafood',
  'chicken': 'Chicken',
  'beef': 'Beef',
  'pasta': 'Pasta',
};

// Recipe name translations for Bulgarian
const RECIPE_TRANSLATIONS: Record<string, string> = {
  // Popular dishes
  'Sushi': 'Суши',
  'Spaghetti Carbonara': 'Спагети Карбонара',
  'Chicken Curry': 'Пилешко къри',
  'Beef Stew': 'Телешка яхния',
  'Fish and Chips': 'Риба с чипс',
  'Pancakes': 'Палачинки',
  'Chocolate Cake': 'Шоколадова торта',
  'Greek Salad': 'Гръцка салата',
  'Pizza': 'Пица',
  'Lasagna': 'Лазаня',
  'Pad Thai': 'Пад Тай',
  'Ramen': 'Рамен',
  'Teriyaki Chicken': 'Пиле Терияки',
  'Kung Pao Chicken': 'Пиле Кунг Пао',
  'Sweet and Sour Pork': 'Свинско в кисело-сладко',
  'Fried Rice': 'Пържен ориз',
  'Risotto': 'Ризото',
  'Croissant': 'Кроасан',
  'Biryani': 'Бирияни',
  'Kebab': 'Кебап',
  'Falafel': 'Фалафел',
  'Hummus': 'Хумус',
  'Shawarma': 'Шаурма',
  'Tacos': 'Такос',
  'Burrito': 'Бурито',
  'Enchiladas': 'Енчиладас',
  'Paella': 'Паеля',
  'Tiramisu': 'Тирамису',
  'Creme Brulee': 'Крем брюле',
  'Apple Pie': 'Ябълков пай',
  'Cheesecake': 'Чийзкейк',
  'Brownies': 'Брауни',
  'Waffles': 'Гофрети',
  'French Toast': 'Френски тост',
  'Omelette': 'Омлет',
  'Scrambled Eggs': 'Бъркани яйца',
  'Caesar Salad': 'Салата Цезар',
  'Minestrone': 'Минестроне',
  'Gazpacho': 'Гаспачо',
  'Bouillabaisse': 'Буябес',
  'Coq au Vin': 'Петел във вино',
  'Beef Bourguignon': 'Телешко по бургундски',
  'Ratatouille': 'Рататуй',
  'Moussaka': 'Мусака',
  'Gyros': 'Гирос',
  'Tzatziki': 'Цацики',
  'Dolma': 'Долма',
  'Baklava': 'Баклава',
  'Samosa': 'Самоса',
  'Naan': 'Наан',
  'Tandoori Chicken': 'Пиле Тандури',
  'Butter Chicken': 'Пиле в масло',
  'Dal': 'Дал',
  'Masala': 'Масала',
  'Vindaloo': 'Виндалу',
  'Korma': 'Корма',
  'Tikka Masala': 'Тикка Масала',
  'Dumplings': 'Кнедли',
  'Spring Rolls': 'Спринг ролс',
  'Dim Sum': 'Дим сум',
  'Wonton': 'Уонтон',
  'Chow Mein': 'Чоу мейн',
  'Lo Mein': 'Ло мейн',
  'Mapo Tofu': 'Мапо тофу',
  'General Tso Chicken': 'Пиле Дженерал Цо',
  'Orange Chicken': 'Портокалово пиле',
  'Beef and Broccoli': 'Телешко с броколи',
  'Tempura': 'Темпура',
  'Miso Soup': 'Мисо супа',
  'Udon': 'Удон',
  'Soba': 'Соба',
  'Onigiri': 'Онигири',
  'Katsu': 'Кацу',
  'Yakitori': 'Якитори',
  'Bulgogi': 'Булгоги',
  'Bibimbap': 'Бибимбап',
  'Kimchi': 'Кимчи',
  'Pho': 'Фо',
  'Banh Mi': 'Бан Ми',
  'Tom Yum': 'Том Ям',
  'Green Curry': 'Зелено къри',
  'Red Curry': 'Червено къри',
  'Satay': 'Сатай',
  'Laksa': 'Лакса',
  'Nasi Goreng': 'Наси Горенг',
  'Rendang': 'Ренданг',
  // Pickles and preserves
  'Red Onion Pickle': 'Маринован червен лук',
  'Pickled': 'Туршия от',
  'Pickle': 'Туршия',
  'Pickles': 'Туршии',
  'Onion Pickle': 'Маринован лук',
  'Vegan': 'Веганско',
  'Vegetarian': 'Вегетарианско',
  'Norwegian': 'Норвежки',
  // Common food categories
  'Roast Chicken': 'Печено пиле',
  'Grilled Chicken': 'Пиле на скара',
  'Fried Chicken': 'Пържено пиле',
  'Roast Beef': 'Печено телешко',
  'Grilled Steak': 'Стек на скара',
  'Pork Chops': 'Свински котлети',
  'Lamb Chops': 'Агнешки котлети',
  'Salmon': 'Сьомга',
  'Grilled Fish': 'Риба на скара',
  'Shrimp': 'Скариди',
  'Lobster': 'Омар',
  'Crab': 'Рак',
  'Meatballs': 'Кюфтета',
  'Meatloaf': 'Руло от месо',
  'Hamburger': 'Хамбургер',
  'Hot Dog': 'Хот дог',
  'Sandwich': 'Сандвич',
  'Soup': 'Супа',
  'Stew': 'Яхния',
  'Casserole': 'Запеканка',
  'Roasted Vegetables': 'Печени зеленчуци',
  'Mashed Potatoes': 'Картофено пюре',
  'French Fries': 'Пържени картофки',
  'Baked Potato': 'Печен картоф',
  'Rice': 'Ориз',
  'Bread': 'Хляб',
  'Rolls': 'Питки',
  'Baguette': 'Багета',
  'Ciabatta': 'Чиабата',
  'Focaccia': 'Фокача',
  'Pita': 'Пита',
  'Noodles': 'Нудли',
  'Pasta': 'Паста',
  'Macaroni': 'Макарони',
  'Spaghetti': 'Спагети',
  'Penne': 'Пене',
  'Fettuccine': 'Фетучини',
  'Ravioli': 'Равиоли',
  'Tortellini': 'Тортелини',
  'Gnocchi': 'Ньоки',
  'Ice Cream': 'Сладолед',
  'Pudding': 'Пудинг',
  'Mousse': 'Мус',
  'Custard': 'Крем',
  'Pie': 'Пай',
  'Tart': 'Тарт',
  'Cake': 'Торта',
  'Cookies': 'Бисквити',
  'Muffins': 'Мъфини',
  'Cupcakes': 'Къпкейкове',
  'Donuts': 'Понички',
};

// Function to translate recipe title
const translateRecipeTitle = (title: string, language: string): string => {
  if (language !== 'bg') return title;
  
  // Check for exact match
  if (RECIPE_TRANSLATIONS[title]) {
    return RECIPE_TRANSLATIONS[title];
  }
  
  // Check for partial match (for titles like "Chicken Teriyaki Donburi")
  for (const [en, bg] of Object.entries(RECIPE_TRANSLATIONS)) {
    if (title.toLowerCase().includes(en.toLowerCase())) {
      return title.replace(new RegExp(en, 'i'), bg);
    }
  }
  
  return title;
};

const convertMealDBRecipe = (meal: any): Recipe => {
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ing = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ing && ing.trim()) {
      ingredients.push({ name: ing.trim(), amount: 1, unit: measure?.trim() || '' });
    }
  }

  const steps = (meal.strInstructions || '')
    .split(/\r\n|\n/)
    .filter((s: string) => s.trim())
    .map((s: string) => s.trim());

  return {
    _id: `mealdb_${meal.idMeal}`,
    title: meal.strMeal,
    description: `${meal.strCategory || ''} - ${meal.strArea || ''}`,
    mainImage: meal.strMealThumb,
    prepTime: 15,
    cookTime: 30,
    servings: 1, // Base = 1 portion
    tags: [meal.strCategory?.toLowerCase(), meal.strArea?.toLowerCase()].filter(Boolean),
    nutrition: { calories: 300 + Math.floor(Math.random() * 200) },
    ingredients,
    steps,
    isFromAPI: true,
  };
};

const fetchMealDBByCategory = async (category: string): Promise<Recipe[]> => {
  try {
    console.log('[Feed] Fetching category:', category);
    const listRes = await fetch(`${MEALDB_PROXY}/filter/category/${encodeURIComponent(category)}`);
    
    if (!listRes.ok) {
      console.error('[Feed] Category fetch failed:', listRes.status);
      return [];
    }
    
    const listData = await listRes.json();
    console.log('[Feed] Category response:', listData?.meals?.length || 0, 'meals');
    
    if (!listData.meals) return [];

    const meals = listData.meals.slice(0, 24);
    const detailsPromises = meals.map((m: any) =>
      fetch(`${MEALDB_PROXY}/lookup/${m.idMeal}`)
        .then(r => r.json())
        .catch(() => null)
    );
    
    const details = await Promise.all(detailsPromises);
    return details.filter(d => d.meals && d.meals[0]).map(d => convertMealDBRecipe(d.meals[0]));
  } catch (error) {
    console.error('[Feed] MealDB category error:', error);
    return [];
  }
};

const fetchMealDBRandom = async (count: number = 12): Promise<Recipe[]> => {
  try {
    console.log('[Feed] Fetching', count, 'random recipes');
    const recipes: Recipe[] = [];
    
    // Fetch in smaller batches to avoid rate limits
    const batchSize = 4;
    for (let i = 0; i < count; i += batchSize) {
      const batchPromises = Array(Math.min(batchSize, count - i)).fill(null).map(() =>
        fetch(`${MEALDB_PROXY}/random`)
          .then(r => r.json())
          .catch(() => null)
      );
      const batchResults = await Promise.all(batchPromises);
      const batchRecipes = batchResults
        .filter(r => r && r.meals && r.meals[0])
        .map(r => convertMealDBRecipe(r.meals[0]));
      recipes.push(...batchRecipes);
      
      // Small delay between batches
      if (i + batchSize < count) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
    
    console.log('[Feed] Got', recipes.length, 'random recipes');
    return recipes;
  } catch (error) {
    console.error('[Feed] MealDB random error:', error);
    return [];
  }
};

const searchMealDB = async (query: string): Promise<Recipe[]> => {
  try {
    console.log('[Feed] Searching:', query);
    const res = await fetch(`${MEALDB_PROXY}/search?q=${encodeURIComponent(query)}`);
    
    if (!res.ok) {
      console.error('[Feed] Search failed:', res.status);
      return [];
    }
    
    const data = await res.json();
    console.log('[Feed] Search results:', data?.meals?.length || 0, 'meals');
    
    if (!data.meals) return [];
    return data.meals.map(convertMealDBRecipe);
  } catch (error) {
    console.error('[Feed] MealDB search error:', error);
    return [];
  }
};

// Fallback recipes with REAL MealDB IDs
const FALLBACK_FEED_RECIPES: Recipe[] = [
  { _id: 'mealdb_52982', title: 'Spaghetti Carbonara', mainImage: 'https://www.themealdb.com/images/media/meals/llcbn01574260722.jpg', prepTime: 10, cookTime: 20, servings: 1, nutrition: { calories: 520 }, isFromAPI: true, tags: ['pasta'] },
  { _id: 'mealdb_52940', title: 'Chicken Curry', mainImage: 'https://www.themealdb.com/images/media/meals/1525876468.jpg', prepTime: 20, cookTime: 40, servings: 1, nutrition: { calories: 420 }, isFromAPI: true, tags: ['chicken'] },
  { _id: 'mealdb_52878', title: 'Beef and Mustard Pie', mainImage: 'https://www.themealdb.com/images/media/meals/sytuqu1511553755.jpg', prepTime: 30, cookTime: 120, servings: 1, nutrition: { calories: 380 }, isFromAPI: true, tags: ['beef'] },
  { _id: 'mealdb_52802', title: 'Fish and Chips', mainImage: 'https://www.themealdb.com/images/media/meals/1550441275.jpg', prepTime: 20, cookTime: 30, servings: 1, nutrition: { calories: 550 }, isFromAPI: true, tags: ['seafood'] },
  { _id: 'mealdb_52854', title: 'Pancakes', mainImage: 'https://www.themealdb.com/images/media/meals/rwuyqx1511383174.jpg', prepTime: 10, cookTime: 15, servings: 1, nutrition: { calories: 280 }, isFromAPI: true, tags: ['breakfast'] },
  { _id: 'mealdb_52776', title: 'Chocolate Gateau', mainImage: 'https://www.themealdb.com/images/media/meals/tqtywx1468317395.jpg', prepTime: 30, cookTime: 35, servings: 1, nutrition: { calories: 450 }, isFromAPI: true, tags: ['dessert'] },
  { _id: 'mealdb_52771', title: 'Greek Salad', mainImage: 'https://www.themealdb.com/images/media/meals/uuuspp1511297945.jpg', prepTime: 15, cookTime: 0, servings: 1, nutrition: { calories: 180 }, isFromAPI: true, tags: ['vegetarian'] },
  { _id: 'mealdb_53065', title: 'Sushi', mainImage: 'https://www.themealdb.com/images/media/meals/g046bb1663960946.jpg', prepTime: 30, cookTime: 0, servings: 1, nutrition: { calories: 350 }, isFromAPI: true, tags: ['seafood'] },
];

function RecipeCard({ recipe, language }: { recipe: Recipe; language: string }) {
  const { isAuthenticated } = useAuthStore();
  const [isFav, setIsFav] = useState(false);
  const [saving, setSaving] = useState(false);
  
  const totalTime = (recipe.prepTime || 0) + (recipe.cookTime || 0);

  const handleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isAuthenticated) {
      toast.error(language === 'bg' ? 'Влез в профила си' : 'Please login first');
      return;
    }

    setSaving(true);
    try {
      let recipeId = recipe._id;
      if (recipe.isFromAPI) {
        // Format ingredients
        const formattedIngredients = (recipe.ingredients || []).map(ing => ({
          name: String(ing.name || 'Съставка').trim() || 'Съставка',
          amount: typeof ing.amount === 'number' && ing.amount > 0 ? ing.amount : 1,
          unit: String(ing.unit || '').trim() || 'бр.'
        }));
        if (formattedIngredients.length === 0) {
          formattedIngredients.push({ name: 'Съставка', amount: 1, unit: 'бр.' });
        }

        // Description
        let description = recipe.description || '';
        if (description.length < 10) {
          description = `${recipe.title} - вкусна рецепта от TheMealDB. Опитайте!`;
        }

        // Steps
        let steps = recipe.steps || [];
        steps = steps.filter(s => s && s.trim()).map(s => s.trim());
        if (steps.length === 0) {
          steps = ['Следвайте инструкциите за приготвяне.'];
        }

        // Image
        const mainImage = recipe.mainImage && recipe.mainImage.startsWith('http') 
          ? recipe.mainImage 
          : 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400';

        const saved = await recipeApi.createRecipe({
          title: recipe.title || 'Рецепта',
          description: description,
          mainImage: mainImage,
          prepTime: recipe.prepTime || 15,
          cookTime: recipe.cookTime || 30,
          servings: recipe.servings || 4,
          ingredients: formattedIngredients,
          steps: steps,
          tags: [],
          nutrition: {
            calories: recipe.nutrition?.calories || 300,
            protein: 20,
            carbs: 30,
            fat: 15,
          },
        });
        recipeId = saved.recipe._id;
      }
      const result = await favoriteApi.toggleFavorite(recipeId);
      setIsFav(result.isFavorited);
      toast.success(result.isFavorited ? (language === 'bg' ? 'Добавено!' : 'Added!') : (language === 'bg' ? 'Премахнато' : 'Removed'));
    } catch (err: any) {
      console.error('Favorite error:', err);
      toast.error(err.response?.data?.message || (language === 'bg' ? 'Грешка' : 'Error'));
    } finally {
      setSaving(false);
    }
  };

  const link = recipe.isFromAPI ? `/recipes/api/${recipe._id}` : `/recipes/${recipe._id}`;

  return (
    <Link to={link}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ y: -4 }}
        className="bg-white dark:bg-wood-800 rounded-2xl overflow-hidden border-2 border-orange-200 dark:border-wood-600 hover:border-orange-400 dark:hover:border-forest-500 hover:shadow-lg transition-all group select-none"
      >
        <div className="relative h-48 overflow-hidden">
          <img
            src={recipe.mainImage || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'}
            alt={recipe.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform pointer-events-none"
            draggable={false}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
          
          {isAuthenticated && (
            <button
              onClick={handleFavorite}
              disabled={saving}
              className={cn(
                'absolute top-3 right-3 w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all',
                isFav ? 'bg-red-500 text-white' : 'bg-white/90 text-gray-600 hover:bg-red-500 hover:text-white'
              )}
            >
              {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Heart className={cn('w-5 h-5', isFav && 'fill-current')} />}
            </button>
          )}
          
          {recipe.isFromAPI && (
            <div className="absolute top-3 left-3 px-2 py-1 bg-gradient-to-r from-orange-500 to-amber-500 dark:from-forest-600 dark:to-forest-500 text-white text-xs font-medium rounded-full flex items-center gap-1">
              <Globe className="w-3 h-3" />
              MealDB
            </div>
          )}

          {recipe.nutrition?.calories && (
            <div className="absolute bottom-16 right-3 px-2 py-1 bg-gradient-to-r from-orange-500 to-amber-500 dark:from-forest-600 dark:to-forest-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
              <Flame className="w-3 h-3" />
              {recipe.nutrition.calories} kcal
            </div>
          )}

          <div className="absolute bottom-0 left-0 right-0 p-4">
            <h3 className="text-lg font-serif font-bold text-white line-clamp-2">
              {recipe.isFromAPI ? translateRecipeTitle(recipe.title, language) : recipe.title}
            </h3>
          </div>
        </div>

        <div className="p-4">
          <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-cream-400">
            {totalTime > 0 && (
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {totalTime} {language === 'bg' ? 'мин' : 'min'}
              </span>
            )}
            {recipe.servings && (
              <span className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                {recipe.servings}
              </span>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

export default function Feed() {
  const { isAuthenticated } = useAuthStore();
  const { language } = useThemeStore();
  const location = useLocation();
  
  const [search, setSearch] = useState('');
  const [selectedTag, setSelectedTag] = useState('all');
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadKey, setLoadKey] = useState(0);

  const t = {
    title: language === 'bg' ? 'Рецепти' : 'Recipes',
    subtitle: language === 'bg' ? 'Открий вкусни рецепти от цял свят' : 'Discover delicious recipes',
    addRecipe: language === 'bg' ? 'Добави рецепта' : 'Add Recipe',
    search: language === 'bg' ? 'Търси рецепти...' : 'Search recipes...',
    regions: language === 'bg' ? 'Региони' : 'Regions',
    loading: language === 'bg' ? 'Зареждане...' : 'Loading...',
    noRecipes: language === 'bg' ? 'Няма рецепти' : 'No recipes',
    all: language === 'bg' ? 'Всички' : 'All',
    breakfast: language === 'bg' ? 'Закуска' : 'Breakfast',
    dessert: language === 'bg' ? 'Десерт' : 'Dessert',
    vegetarian: language === 'bg' ? 'Вегетариански' : 'Vegetarian',
    seafood: language === 'bg' ? 'Морски дарове' : 'Seafood',
    chicken: language === 'bg' ? 'Пиле' : 'Chicken',
    beef: language === 'bg' ? 'Телешко' : 'Beef',
    pasta: language === 'bg' ? 'Паста' : 'Pasta',
    page: language === 'bg' ? 'Страница' : 'Page',
  };

  const TAGS = [
    { id: 'all', label: t.all },
    { id: 'breakfast', label: t.breakfast },
    { id: 'dessert', label: t.dessert },
    { id: 'vegetarian', label: t.vegetarian },
    { id: 'seafood', label: t.seafood },
    { id: 'chicken', label: t.chicken },
    { id: 'beef', label: t.beef },
    { id: 'pasta', label: t.pasta },
  ];

  const loadData = useCallback(async () => {
    console.log('[Feed] Loading data, tag:', selectedTag, 'search:', search);
    setLoading(true);
    setCurrentPage(1);
    
    try {
      const allRecipes: Recipe[] = [];

      // Get user recipes
      try {
        const userData = await recipeApi.getAll({ limit: 50 });
        if (userData?.recipes) {
          console.log('[Feed] Got', userData.recipes.length, 'user recipes');
          allRecipes.push(...userData.recipes);
        }
      } catch (e) {
        console.log('[Feed] No user recipes or error');
      }

      // Get API recipes
      let apiRecipes: Recipe[] = [];
      
      if (search) {
        apiRecipes = await searchMealDB(search);
      } else if (selectedTag !== 'all') {
        const category = CATEGORY_MAP[selectedTag];
        if (category) {
          apiRecipes = await fetchMealDBByCategory(category);
        }
      } else {
        apiRecipes = await fetchMealDBRandom(24);
      }

      console.log('[Feed] Got', apiRecipes.length, 'API recipes');

      // Add API recipes avoiding duplicates
      apiRecipes.forEach(r => {
        if (!allRecipes.some(existing => existing.title.toLowerCase() === r.title.toLowerCase())) {
          allRecipes.push(r);
        }
      });

      // If we have very few recipes, add fallback
      if (allRecipes.length < 3 && !search) {
        console.log('[Feed] Using fallback recipes');
        FALLBACK_FEED_RECIPES.forEach(r => {
          if (!allRecipes.some(existing => existing._id === r._id)) {
            allRecipes.push(r);
          }
        });
      }

      console.log('[Feed] Total recipes:', allRecipes.length);
      setRecipes(allRecipes);
    } catch (error) {
      console.error('[Feed] Error loading:', error);
      // Use fallback on error
      setRecipes(FALLBACK_FEED_RECIPES);
    } finally {
      setLoading(false);
    }
  }, [selectedTag, search]);

  // Load data on mount, when dependencies change, and when navigating back
  useEffect(() => {
    loadData();
  }, [loadData, loadKey, location.key]);

  // Manual refresh function
  const handleRefresh = () => {
    setLoadKey(prev => prev + 1);
  };

  // Pagination
  const totalPages = Math.ceil(recipes.length / RECIPES_PER_PAGE);
  const paginatedRecipes = recipes.slice(
    (currentPage - 1) * RECIPES_PER_PAGE,
    currentPage * RECIPES_PER_PAGE
  );

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 pb-24 select-none">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-serif font-bold text-gray-800 dark:text-cream-100 mb-1">
              {t.title}
            </h1>
            <p className="text-gray-600 dark:text-cream-400">{t.subtitle}</p>
          </div>
          
          {isAuthenticated && (
            <Link
              to="/recipes/create"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-orange-500 to-amber-500 dark:from-forest-600 dark:to-forest-500 hover:shadow-lg transition-all"
            >
              <Plus className="w-5 h-5" />
              {t.addRecipe}
            </Link>
          )}
          
          <button
            onClick={handleRefresh}
            disabled={loading}
            className="p-3 rounded-xl bg-orange-100 dark:bg-wood-700 text-orange-600 dark:text-forest-400 hover:bg-orange-200 dark:hover:bg-wood-600 transition-colors"
            title={language === 'bg' ? 'Презареди' : 'Refresh'}
          >
            <RefreshCw className={cn('w-5 h-5', loading && 'animate-spin')} />
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-4">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.search}
            className="w-full pl-12 pr-12 py-3 rounded-xl border-2 border-orange-200 dark:border-wood-600 bg-white dark:bg-wood-800 text-gray-800 dark:text-cream-100 focus:ring-2 focus:ring-orange-500 dark:focus:ring-forest-500 focus:border-transparent"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Regions */}
        <div className="mb-4">
          <p className="text-sm font-medium text-gray-700 dark:text-cream-300 mb-2">{t.regions}</p>
          <div className="flex flex-wrap gap-2">
            {ALL_REGIONS.map((region) => (
              <Link
                key={region.id}
                to={`/regions/${region.id}`}
                className="px-4 py-2 rounded-full text-sm font-medium bg-orange-50 dark:bg-wood-700 text-orange-700 dark:text-cream-200 hover:bg-orange-100 dark:hover:bg-forest-900/30 border border-orange-200 dark:border-wood-600 flex items-center gap-2"
              >
                <span>{region.flag}</span>
                {language === 'bg' ? region.nameBg : region.name}
              </Link>
            ))}
          </div>
        </div>

        {/* Category Tags */}
        <div className="flex flex-wrap gap-2">
          {TAGS.map((tag) => (
            <button
              key={tag.id}
              onClick={() => setSelectedTag(tag.id)}
              className={cn(
                'px-4 py-2 rounded-full text-sm font-medium transition-all',
                selectedTag === tag.id
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 dark:from-forest-600 dark:to-forest-500 text-white shadow-lg'
                  : 'bg-orange-50 dark:bg-wood-700 text-gray-700 dark:text-cream-200 hover:bg-orange-100 dark:hover:bg-forest-900/30 border border-orange-200 dark:border-wood-600'
              )}
            >
              {tag.label}
            </button>
          ))}
        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-20">
          <Loader2 className="w-12 h-12 animate-spin text-orange-500 dark:text-forest-500 mx-auto mb-4" />
          <p className="text-gray-500 dark:text-cream-400">{t.loading}</p>
        </div>
      )}

      {/* No recipes */}
      {!loading && recipes.length === 0 && (
        <div className="text-center py-20 bg-orange-50 dark:bg-wood-800 rounded-2xl">
          <ChefHat className="w-16 h-16 text-orange-300 dark:text-wood-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-800 dark:text-cream-100">{t.noRecipes}</h3>
        </div>
      )}

      {/* Recipes Grid */}
      {!loading && paginatedRecipes.length > 0 && (
        <>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
            {paginatedRecipes.map((recipe) => (
              <RecipeCard key={recipe._id} recipe={recipe} language={language} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage === 1}
                className={cn(
                  'p-2 rounded-lg transition-all',
                  currentPage === 1
                    ? 'text-gray-300 dark:text-wood-600 cursor-not-allowed'
                    : 'text-gray-600 dark:text-cream-300 hover:bg-orange-100 dark:hover:bg-wood-700'
                )}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => goToPage(page)}
                  className={cn(
                    'w-10 h-10 rounded-lg font-semibold transition-all',
                    currentPage === page
                      ? 'bg-gradient-to-r from-orange-500 to-amber-500 dark:from-forest-600 dark:to-forest-500 text-white shadow-lg'
                      : 'bg-orange-50 dark:bg-wood-700 text-gray-700 dark:text-cream-200 hover:bg-orange-100 dark:hover:bg-wood-600'
                  )}
                >
                  {page}
                </button>
              ))}

              <button
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage === totalPages}
                className={cn(
                  'p-2 rounded-lg transition-all',
                  currentPage === totalPages
                    ? 'text-gray-300 dark:text-wood-600 cursor-not-allowed'
                    : 'text-gray-600 dark:text-cream-300 hover:bg-orange-100 dark:hover:bg-wood-700'
                )}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
