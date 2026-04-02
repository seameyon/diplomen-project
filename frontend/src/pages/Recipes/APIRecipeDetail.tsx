import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { 
  ArrowLeft, Heart, Clock, Users, Flame, Check, Loader2,
  Globe
} from 'lucide-react';
import toast from 'react-hot-toast';
import { mealdbApi } from '../../services/mealdb';
import { favoriteApi, recipeApi } from '../../services/api';
import { useAuthStore } from '../../context/authStore';
import { useThemeStore } from '../../context/themeStore';
import { cn } from '../../utils';

// Cache for translations
const translationCache: Record<string, {
  title: string;
  steps: string[];
  ingredients: string[];
}> = {};

// ========== COMPREHENSIVE BULGARIAN TRANSLATION ==========
// This dictionary translates English cooking terms to Bulgarian
const DICT: Record<string, string> = {
  // ===== COOKING VERBS =====
  'Melt': 'Разтопете', 'melt': 'разтопете', 'melted': 'разтопен', 'melting': 'разтопяване',
  'Peel': 'Обелете', 'peel': 'обелете', 'peeled': 'обелен',
  'Cut': 'Нарежете', 'cut': 'нарежете',
  'Slice': 'Нарежете на филийки', 'slice': 'нарежете на филийки', 'sliced': 'нарязан',
  'Chop': 'Накълцайте', 'chop': 'накълцайте', 'chopped': 'накълцан',
  'Dice': 'Нарежете на кубчета', 'dice': 'нарежете на кубчета', 'diced': 'на кубчета',
  'Mince': 'Смелете', 'mince': 'смелете', 'minced': 'смлян',
  'Grate': 'Настържете', 'grate': 'настържете', 'grated': 'настърган',
  'Mix': 'Смесете', 'mix': 'смесете', 'mixed': 'смесен', 'mixing': 'смесване',
  'Stir': 'Разбъркайте', 'stir': 'разбъркайте', 'stirring': 'разбъркване',
  'Whisk': 'Разбийте с бъркалка', 'whisked': 'разбит', 'whisking': 'разбиване',
  'Beat': 'Разбийте', 'beat': 'разбийте', 'beaten': 'разбит',
  'Fold': 'Прибавете внимателно', 'fold': 'прибавете внимателно',
  'Pour': 'Излейте', 'pour': 'излейте', 'poured': 'излят', 'pouring': 'изливане',
  'Add': 'Добавете', 'add': 'добавете', 'added': 'добавен', 'adding': 'добавяне',
  'Put': 'Сложете', 'put': 'сложете',
  'Place': 'Поставете', 'place': 'поставете', 'placed': 'поставен',
  'Cover': 'Покрийте', 'cover': 'покрийте', 'covered': 'покрит', 'covering': 'покриване',
  'Remove': 'Махнете', 'remove': 'махнете', 'removed': 'махнат',
  'Drain': 'Отцедете', 'drain': 'отцедете', 'drained': 'отцеден',
  'Rinse': 'Изплакнете', 'rinse': 'изплакнете', 'rinsed': 'изплакнат',
  'Wash': 'Измийте', 'wash': 'измийте', 'washed': 'измит',
  'Season': 'Подправете', 'season': 'подправете', 'seasoned': 'подправен',
  'Serve': 'Сервирайте', 'serve': 'сервирайте', 'served': 'сервиран', 'serving': 'сервиране',
  'Sprinkle': 'Поръсете', 'sprinkle': 'поръсете', 'sprinkled': 'поръсен', 'sprinkling': 'поръсване',
  'Marinate': 'Маринирайте', 'marinate': 'маринирайте', 'marinated': 'мариниран',
  'Soak': 'Накиснете', 'soak': 'накиснете', 'soaked': 'накиснат', 'soaking': 'накисване',
  'Heat': 'Загрейте', 'heat': 'загрейте', 'heated': 'загрят', 'heating': 'загряване',
  'Preheat': 'Загрейте предварително', 'preheat': 'загрейте предварително', 'preheated': 'предварително загрят',
  'Warm': 'Затоплете', 'warmed': 'затоплен', 'warming': 'затопляне',
  'Cool': 'Охладете', 'cool': 'охладете', 'cooled': 'охладен', 'cooling': 'охлаждане',
  'Boil': 'Сварете', 'boil': 'сварете', 'boiled': 'сварен', 'boiling': 'варене',
  'Simmer': 'Варете на тих огън', 'simmer': 'варете на тих огън', 'simmered': 'задушен', 'simmering': 'варене на тих огън',
  'Fry': 'Изпържете', 'fry': 'изпържете', 'fried': 'изпържен', 'frying': 'пържене',
  'Saute': 'Задушете', 'saute': 'задушете', 'sauteed': 'задушен',
  'Roast': 'Изпечете', 'roast': 'изпечете', 'roasted': 'изпечен', 'roasting': 'печене',
  'Bake': 'Изпечете', 'bake': 'изпечете', 'baked': 'изпечен', 'baking': 'печене',
  'Grill': 'Опечете на скара', 'grilled': 'опечен на скара', 'grilling': 'печене на скара',
  'Steam': 'Сгответе на пара', 'steam': 'сгответе на пара', 'steamed': 'на пара',
  'Reduce': 'Редуцирайте', 'reduce': 'редуцирайте', 'reduced': 'редуциран', 'reducing': 'редуциране',
  'Bring': 'Доведете', 'bring': 'доведете',
  'Set': 'Оставете', 'set': 'оставете',
  'Let': 'Оставете', 'let': 'оставете',
  'Rest': 'Оставете да отпочине', 'rest': 'оставете да отпочине', 'resting': 'отпочиване',
  'Cook': 'Гответе', 'cook': 'гответе', 'cooked': 'сготвен', 'cooking': 'готвене',
  'Prepare': 'Подгответе', 'prepare': 'подгответе', 'prepared': 'подготвен',
  'Make': 'Направете', 'make': 'направете', 'made': 'направен', 'making': 'правене',
  'Turn': 'Обърнете', 'turn': 'обърнете', 'turned': 'обърнат', 'turning': 'обръщане',
  'Flip': 'Обърнете', 'flip': 'обърнете', 'flipped': 'обърнат',
  'Toss': 'Разбъркайте', 'toss': 'разбъркайте', 'tossed': 'разбъркан',
  'Combine': 'Комбинирайте', 'combine': 'комбинирайте', 'combined': 'комбиниран',
  'Blend': 'Смесете в блендер', 'blend': 'смесете в блендер', 'blended': 'смесен',
  'Return': 'Върнете', 'return': 'върнете',
  'Discard': 'Изхвърлете', 'discard': 'изхвърлете',
  'Tear': 'Накъсайте', 'tear': 'накъсайте',
  'Roll': 'Разточете', 'roll': 'разточете', 'rolled': 'разточен', 'rolling': 'разточване',
  'Shape': 'Оформете', 'shape': 'оформете', 'shaped': 'оформен',
  'Take': 'Вземете', 'take': 'вземете', 'taking': 'вземане',
  'Transfer': 'Прехвърлете', 'transfer': 'прехвърлете',
  'Refrigerate': 'Сложете в хладилник', 'refrigerate': 'сложете в хладилник', 'refrigerated': 'охладен',
  'Thicken': 'Сгъстете', 'thicken': 'сгъстете', 'thickened': 'сгъстен',
  'Absorb': 'Поеме', 'absorb': 'поеме', 'absorbs': 'поема', 'absorbed': 'погълнат',
  'Shred': 'Накъсайте', 'shred': 'накъсайте', 'shredded': 'накъсан',
  'Heaping': 'Пълна', 'heaping': 'пълна',
  'Quickly': 'Бързо', 'quickly': 'бързо',
  'Lightly': 'Леко', 'lightly': 'леко',
  'Slowly': 'Бавно', 'slowly': 'бавно',
  'Solidify': 'Втвърди се', 'solidified': 'втвърден',
  'Ensure': 'Уверете се', 'ensure': 'уверете се',
  'Finish': 'Завършете', 'finish': 'завършете',
  'Continue': 'Продължете', 'continue': 'продължете',
  
  // ===== INGREDIENTS =====
  'butter': 'масло', 'Butter': 'Масло',
  'flour': 'брашно', 'Flour': 'Брашно',
  'stock': 'бульон', 'Stock': 'Бульон',
  'beef stock': 'телешки бульон', 'Beef Stock': 'Телешки бульон',
  'chicken stock': 'пилешки бульон', 'Chicken Stock': 'Пилешки бульон',
  'onion': 'лук', 'Onion': 'Лук', 'onions': 'лук',
  'parsley': 'магданоз', 'Parsley': 'Магданоз',
  'beef': 'телешко', 'Beef': 'Телешко',
  'meat': 'месо', 'Meat': 'Месо',
  'salt': 'сол', 'Salt': 'Сол',
  'pepper': 'пипер', 'Pepper': 'Пипер',
  'nutmeg': 'индийско орехче', 'Nutmeg': 'Индийско орехче',
  'egg': 'яйце', 'Egg': 'Яйце', 'eggs': 'яйца', 'Eggs': 'Яйца',
  'breadcrumbs': 'галета', 'Breadcrumbs': 'Галета',
  'oil': 'олио', 'Oil': 'Олио',
  'water': 'вода', 'Water': 'Вода',
  'milk': 'мляко', 'Milk': 'Мляко',
  'cream': 'сметана', 'Cream': 'Сметана',
  'cheese': 'сирене', 'Cheese': 'Сирене',
  'garlic': 'чесън', 'Garlic': 'Чесън',
  'tomato': 'домат', 'Tomato': 'Домат', 'tomatoes': 'домати',
  'potato': 'картоф', 'Potato': 'Картоф', 'potatoes': 'картофи',
  'carrot': 'морков', 'Carrot': 'Морков', 'carrots': 'моркови',
  'celery': 'целина', 'Celery': 'Целина',
  'sugar': 'захар', 'Sugar': 'Захар',
  'honey': 'мед', 'Honey': 'Мед',
  'vinegar': 'оцет', 'Vinegar': 'Оцет',
  'wine': 'вино', 'Wine': 'Вино',
  'rice': 'ориз', 'Rice': 'Ориз',
  'pasta': 'паста', 'Pasta': 'Паста',
  'chicken': 'пиле', 'Chicken': 'Пиле',
  'pork': 'свинско', 'Pork': 'Свинско',
  'lamb': 'агнешко', 'Lamb': 'Агнешко',
  'fish': 'риба', 'Fish': 'Риба',
  'sauce': 'сос', 'Sauce': 'Сос',
  'mustard': 'горчица', 'Mustard': 'Горчица',
  'grainy': 'едрозърнеста',
  'spicy': 'пикантна',
  'roux': 'запръжка',
  'paste': 'паста',
  'liquid': 'течност',
  'mixture': 'смес', 'Mixture': 'Смес',
  'surface': 'повърхност', 'surfaces': 'повърхности',
  'ball': 'топче', 'balls': 'топчета',
  'snacks': 'хапки',
  'fryer': 'фритюрник',
  'bitterballen': 'битербален',
  'bitterbal': 'битербал',
  
  // ===== EQUIPMENT =====
  'pan': 'тиган', 'Pan': 'Тиган',
  'skillet': 'тиган', 'Skillet': 'Тиган',
  'pot': 'тенджера', 'Pot': 'Тенджера',
  'bowl': 'купа', 'Bowl': 'Купа',
  'plate': 'чиния', 'Plate': 'Чиния',
  'oven': 'фурна', 'Oven': 'Фурна',
  'container': 'съд', 'Container': 'Съд',
  'shallow': 'плитък',
  'fridge': 'хладилник', 'Fridge': 'Хладилник',
  
  // ===== MEASUREMENTS =====
  'tablespoon': 'супена лъжица', 'tablespoons': 'супени лъжици', 'tbsp': 'с.л.', 'tbs': 'с.л.',
  'teaspoon': 'чаена лъжица', 'teaspoons': 'чаени лъжици', 'tsp': 'ч.л.',
  'cup': 'чаша', 'cups': 'чаши',
  'pinch': 'щипка', 'Pinch': 'Щипка',
  'couple': 'няколко',
  'several': 'няколко',
  'few': 'малко',
  'little': 'малко',
  
  // ===== TIME =====
  'minute': 'минута', 'minutes': 'минути', 'mins': 'мин',
  'hour': 'час', 'hours': 'часа', 'hrs': 'ч.',
  'second': 'секунда', 'seconds': 'секунди',
  
  // ===== COMMON WORDS =====
  'the': '', 'The': '',
  'a': '', 'an': '', 'A': '', 'An': '',
  'When': 'Когато', 'when': 'когато',
  'While': 'Докато', 'while': 'докато',
  'Until': 'Докато', 'until': 'докато',
  'Then': 'След това', 'then': 'след това',
  'Next': 'След това', 'next': 'след това',
  'Finally': 'Накрая', 'finally': 'накрая',
  'First': 'Първо', 'first': 'първо',
  'or': 'или', 'Or': 'Или',
  'and': 'и', 'And': 'И',
  'with': 'с', 'With': 'С',
  'into': 'в', 'Into': 'В',
  'in': 'в', 'In': 'В',
  'on': 'на', 'On': 'На',
  'to': 'до',
  'for': 'за', 'For': 'За',
  'of': 'от', 'Of': 'От',
  'from': 'от', 'From': 'От',
  'by': 'по', 'By': 'По',
  'at': 'при', 'At': 'При',
  'over': 'над', 'Over': 'Над',
  'through': 'през', 'Through': 'През',
  'should': 'трябва да',
  'sure': 'сигурни',
  'making': 'като внимавате',
  'whole': 'цяла',
  'done': 'готово',
  'time': 'път',
  'nice': 'хубава',
  'thick': 'гъст', 'Thick': 'Гъст',
  'thin': 'тънък',
  'heavy': 'гъст',
  'cold': 'студен',
  'hot': 'горещ',
  'golden': 'златист',
  'low': 'слаб',
  'high': 'силен',
  'small': 'малко',
  'four': 'четири',
  'has': '',
  'heats': 'загрее',
  'up': '',
  'covers': 'покрие',
  
  // ===== PHRASES =====
  'little by little': 'малко по малко',
  'at a time': 'наведнъж',
  'set aside': 'оставете настрана',
  'aside': 'настрана',
};

// Function to translate text using dictionary
const translateText = (text: string): string => {
  let result = text;
  
  // Sort by length (longer phrases first) to handle multi-word phrases
  const sorted = Object.entries(DICT).sort((a, b) => b[0].length - a[0].length);
  
  for (const [en, bg] of sorted) {
    if (bg === '') {
      // Remove articles
      const regex = new RegExp(`\\b${en}\\b\\s*`, 'g');
      result = result.replace(regex, '');
    } else {
      const regex = new RegExp(`\\b${en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'g');
      result = result.replace(regex, bg);
    }
  }
  
  // Clean up double spaces
  result = result.replace(/\s+/g, ' ').trim();
  
  return result;
};

// Function to translate title
const translateTitle = (title: string): string => {
  return translateText(title);
};

// Filter out empty/placeholder steps
const filterSteps = (steps: string[]): string[] => {
  return steps.filter(step => {
    const trimmed = step.trim().toLowerCase();
    if (/^step\s*\d+\.?$/i.test(trimmed)) return false;
    if (trimmed.length < 10) return false;
    return true;
  });
};

interface Recipe {
  _id: string;
  title: string;
  description?: string;
  mainImage?: string;
  prepTime?: number;
  cookTime?: number;
  servings?: number;
  ingredients: Array<{ name: string; amount: number; unit: string }>;
  steps: string[];
  tags?: string[];
  nutrition?: {
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
  };
  author?: { username?: string };
  isFromAPI?: boolean;
}

export default function APIRecipeDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuthStore();
  const { language } = useThemeStore();
  
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isFavorited, setIsFavorited] = useState(false);
  const [savingFavorite, setSavingFavorite] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [servings, setServings] = useState(1); // Start with 1 portion - base amount
  const [translating, setTranslating] = useState(false);
  const [translatedContent, setTranslatedContent] = useState<{
    title: string;
    steps: string[];
    ingredients: string[];
  } | null>(null);

  const t = {
    loading: language === 'bg' ? 'Зареждане на рецептата...' : 'Loading recipe...',
    translating: language === 'bg' ? 'Превеждане...' : 'Translating...',
    notFound: language === 'bg' ? 'Рецептата не е намерена' : 'Recipe not found',
    backToRecipes: language === 'bg' ? 'Към рецептите' : 'Back to recipes',
    ingredients: language === 'bg' ? 'Съставки' : 'Ingredients',
    servingsLabel: language === 'bg' ? (servings === 1 ? 'порция' : 'порции') : (servings === 1 ? 'serving' : 'servings'),
    steps: language === 'bg' ? 'Стъпки' : 'Steps',
    step: language === 'bg' ? 'Стъпка' : 'Step',
    nutrition: language === 'bg' ? 'Хранителна стойност' : 'Nutrition',
    calories: language === 'bg' ? 'Калории' : 'Calories',
    protein: language === 'bg' ? 'Протеин' : 'Protein',
    carbs: language === 'bg' ? 'Въглехидрати' : 'Carbs',
    fat: language === 'bg' ? 'Мазнини' : 'Fat',
    addedFav: language === 'bg' ? 'Добавено в любими!' : 'Added to favorites!',
    removedFav: language === 'bg' ? 'Премахнато от любими' : 'Removed from favorites',
    loginFirst: language === 'bg' ? 'Влез в профила си' : 'Please login first',
    errorFav: language === 'bg' ? 'Грешка при добавяне' : 'Error adding to favorites',
    min: language === 'bg' ? 'мин' : 'min',
  };

  useEffect(() => {
    const fetchRecipe = async () => {
      if (!id) return;
      
      setLoading(true);
      setTranslatedContent(null);
      
      try {
        // Try to fetch by ID first
        let data = await mealdbApi.getById(id);
        
        // If not found and it looks like a fallback ID, try searching
        if (!data && (id.startsWith('fallback_') || !id.includes('mealdb_'))) {
          console.log('Recipe not found, trying search...');
          // Extract potential recipe name from URL or try common recipes
          const searchResults = await mealdbApi.searchByName(id.replace('fallback_', '').replace(/_/g, ' '));
          if (searchResults.length > 0) {
            data = searchResults[0];
          }
        }
        
        // Retry once if first attempt failed (network issues)
        if (!data && id.includes('mealdb_')) {
          console.log('Retrying fetch...');
          await new Promise(resolve => setTimeout(resolve, 500));
          data = await mealdbApi.getById(id);
        }
        
        if (data) {
          // Filter out empty steps
          const filteredSteps = filterSteps(data.steps || []);
          const recipeWithFilteredSteps = { ...data, steps: filteredSteps };
          
          setRecipe(recipeWithFilteredSteps);
          setServings(1); // Start with 1 portion - user can increase
          
          // Translate if Bulgarian
          if (language === 'bg' && filteredSteps.length > 0) {
            const cacheKey = `${id}-bg`;
            
            if (translationCache[cacheKey]) {
              setTranslatedContent(translationCache[cacheKey]);
            } else {
              setTranslating(true);
              
              const ingredientStrings = data.ingredients.map((ing: { name: string; amount: number; unit: string }) => 
                `${ing.amount} ${ing.unit} ${ing.name}`
              );
              
              let translation;
              
              try {
                // Try API first (Google Translate via backend)
                translation = await recipeApi.translateRecipe(
                  data.title,
                  filteredSteps,
                  ingredientStrings
                );
              } catch (apiError) {
                console.log('API translation failed, using local dictionary');
                // Fallback to local dictionary
                translation = {
                  title: translateTitle(data.title),
                  steps: filteredSteps.map((step: string) => translateText(step)),
                  ingredients: ingredientStrings.map((ing: string) => translateText(ing)),
                };
              }
              
              translationCache[cacheKey] = translation;
              setTranslatedContent(translation);
              setTranslating(false);
            }
          }
        } else {
          console.error('Recipe not found for ID:', id);
          setError(true);
        }
      } catch (err) {
        console.error('Error fetching recipe:', err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchRecipe();
  }, [id, language]);

  const toggleStep = (index: number) => {
    setCompletedSteps((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  const handleFavorite = async () => {
    if (!isAuthenticated) {
      toast.error(t.loginFirst);
      return;
    }

    if (!recipe) return;

    setSavingFavorite(true);
    try {
      // Format ingredients to ensure all required fields are present
      const formattedIngredients = (recipe.ingredients || []).map(ing => ({
        name: String(ing.name || 'Съставка').trim() || 'Съставка',
        amount: typeof ing.amount === 'number' && ing.amount > 0 ? ing.amount : 1,
        unit: String(ing.unit || '').trim() || 'бр.'
      }));

      // Ensure at least one ingredient
      if (formattedIngredients.length === 0) {
        formattedIngredients.push({ name: 'Съставка', amount: 1, unit: 'бр.' });
      }

      // Ensure description is at least 10 characters
      let description = recipe.description || '';
      if (description.length < 10) {
        description = `${recipe.title} - вкусна рецепта от TheMealDB. Опитайте тази невероятна рецепта!`;
      }

      // Ensure we have at least one step
      let steps = recipe.steps || [];
      if (steps.length === 0) {
        steps = ['Следвайте инструкциите за приготвяне на тази вкусна рецепта.'];
      }
      // Ensure steps are non-empty strings
      steps = steps.filter(s => s && s.trim()).map(s => s.trim());
      if (steps.length === 0) {
        steps = ['Следвайте инструкциите за приготвяне на тази вкусна рецепта.'];
      }

      // Ensure mainImage is valid
      const mainImage = recipe.mainImage && recipe.mainImage.startsWith('http') 
        ? recipe.mainImage 
        : 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=300&fit=crop';

      const recipeData = {
        title: recipe.title || 'Рецепта',
        description: description,
        mainImage: mainImage,
        prepTime: recipe.prepTime || 15,
        cookTime: recipe.cookTime || 30,
        servings: recipe.servings || 4,
        ingredients: formattedIngredients,
        steps: steps,
        tags: [],  // Empty tags to avoid validation issues
        nutrition: {
          calories: recipe.nutrition?.calories || 300,
          protein: recipe.nutrition?.protein || 20,
          carbs: recipe.nutrition?.carbs || 30,
          fat: recipe.nutrition?.fat || 15,
        },
      };

      console.log('Creating recipe with data:', JSON.stringify(recipeData, null, 2));

      const savedRecipe = await recipeApi.createRecipe(recipeData);

      const result = await favoriteApi.toggleFavorite(savedRecipe.recipe._id);
      setIsFavorited(result.isFavorited);
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      toast.success(result.isFavorited ? t.addedFav : t.removedFav);
    } catch (error: any) {
      console.error('Favorite error:', error);
      console.error('Error response:', error.response?.data);
      toast.error(error.response?.data?.message || t.errorFav);
    } finally {
      setSavingFavorite(false);
    }
  };

  // Scale ingredient amount based on servings
  // Base amount is for 1 serving, multiply by selected servings
  const scaleAmount = (amount: number) => {
    const baseServings = recipe?.servings || 1;
    // Calculate: (amount per base serving) * selected servings
    return Math.round((amount / baseServings) * servings * 100) / 100;
  };

  // Loading
  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <Loader2 className="w-12 h-12 animate-spin text-forest-600 mx-auto mb-4" />
        <p className="text-wood-600 dark:text-cream-400">{t.loading}</p>
      </div>
    );
  }

  // Error
  if (error || !recipe) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-xl text-wood-600 dark:text-cream-400 mb-4">{t.notFound}</p>
        <div className="flex gap-4 justify-center">
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-forest-600 text-white rounded-lg hover:bg-forest-700 font-medium"
          >
            {language === 'bg' ? 'Опитай отново' : 'Try Again'}
          </button>
          <button
            onClick={() => navigate('/recipes')}
            className="text-forest-600 hover:text-forest-700 font-medium"
          >
            {t.backToRecipes}
          </button>
        </div>
      </div>
    );
  }

  const totalTime = (recipe.prepTime || 0) + (recipe.cookTime || 0);
  const displayTitle = translatedContent?.title || recipe.title;
  const displaySteps = translatedContent?.steps || recipe.steps;

  return (
    <div className="min-h-screen pb-20">
      {/* Hero */}
      <div className="relative h-[40vh] min-h-[300px]">
        <img
          src={recipe.mainImage || '/placeholder-food.jpg'}
          alt={recipe.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        
        {/* Buttons */}
        <div className="absolute top-4 left-4 right-4 flex justify-between">
          <button
            onClick={() => navigate(-1)}
            className="p-3 rounded-full bg-cream-100/90 dark:bg-wood-800/90 text-wood-800 dark:text-cream-100 hover:bg-cream-200 dark:hover:bg-wood-700 transition-colors shadow-lg"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          
          <button
            onClick={handleFavorite}
            disabled={savingFavorite}
            className={cn(
              'p-3 rounded-full shadow-lg transition-all',
              isFavorited
                ? 'bg-red-500 text-white'
                : 'bg-cream-100/90 dark:bg-wood-800/90 text-wood-600 hover:bg-red-500 hover:text-white'
            )}
          >
            {savingFavorite ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Heart className={cn('w-5 h-5', isFavorited && 'fill-current')} />
            )}
          </button>
        </div>

        {/* MealDB Badge */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2">
          <div className="flex items-center gap-2 px-4 py-2 bg-forest-600 text-white rounded-full text-sm font-medium shadow-lg">
            <Globe className="w-4 h-4" />
            TheMealDB
          </div>
        </div>

        {/* Title */}
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-serif font-bold text-cream-100 mb-3">
            {displayTitle}
            {translating && <span className="text-sm font-normal ml-2">({t.translating})</span>}
          </h1>
          
          <div className="flex flex-wrap items-center gap-4 text-cream-200">
            {totalTime > 0 && (
              <span className="flex items-center gap-1.5 bg-wood-900/50 px-3 py-1 rounded-full">
                <Clock className="w-4 h-4" />
                {totalTime} {t.min}
              </span>
            )}
            {recipe.servings && (
              <span className="flex items-center gap-1.5 bg-wood-900/50 px-3 py-1 rounded-full">
                <Users className="w-4 h-4" />
                {recipe.servings} {t.servingsLabel}
              </span>
            )}
            {recipe.nutrition?.calories && (
              <span className="flex items-center gap-1.5 bg-wood-900/50 px-3 py-1 rounded-full">
                <Flame className="w-4 h-4" />
                {recipe.nutrition.calories} kcal
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Ingredients */}
          <div className="lg:col-span-1">
            <div className="bg-cream-100 dark:bg-wood-800 rounded-2xl p-6 border-2 border-wood-200 dark:border-wood-600 sticky top-24">
              <h2 className="text-xl font-serif font-bold text-wood-800 dark:text-cream-100 mb-4">
                {t.ingredients}
              </h2>
              
              {/* Servings */}
              <div className="flex items-center gap-3 mb-6 p-3 bg-wood-200 dark:bg-wood-700 rounded-xl">
                <button
                  onClick={() => setServings(Math.max(1, servings - 1))}
                  className="w-8 h-8 rounded-full bg-cream-100 dark:bg-wood-600 text-wood-800 dark:text-cream-100 font-bold hover:bg-forest-500 hover:text-white transition-colors"
                >
                  -
                </button>
                <span className="flex-1 text-center font-medium text-wood-800 dark:text-cream-100">
                  {servings} {t.servingsLabel}
                </span>
                <button
                  onClick={() => setServings(servings + 1)}
                  className="w-8 h-8 rounded-full bg-cream-100 dark:bg-wood-600 text-wood-800 dark:text-cream-100 font-bold hover:bg-forest-500 hover:text-white transition-colors"
                >
                  +
                </button>
              </div>

              <ul className="space-y-3">
                {recipe.ingredients?.map((ing, idx) => {
                  // Scale the amount based on servings
                  const scaledAmount = scaleAmount(ing.amount || 1);
                  
                  // Format the scaled amount nicely
                  const formatAmount = (amt: number) => {
                    if (amt === Math.floor(amt)) return amt.toString();
                    return amt.toFixed(1).replace(/\.0$/, '');
                  };
                  
                  // Comprehensive unit translation
                  const translateUnit = (unit: string) => {
                    if (!unit || language !== 'bg') return unit || '';
                    
                    // Clean the unit - remove leading slashes, extra spaces
                    let cleanUnit = unit.replace(/^[\s\/]+/, '').replace(/[\s\/]+$/, '').trim();
                    const lowerUnit = cleanUnit.toLowerCase();
                    
                    const unitMap: Record<string, string> = {
                      'g': 'г', 'kg': 'кг', 'ml': 'мл', 'l': 'л', 'oz': 'унции', 'lb': 'паунда',
                      'tsp': 'ч.л.', 'teaspoon': 'ч.л.', 'teaspoons': 'ч.л.',
                      'tbsp': 'с.л.', 'tbs': 'с.л.', 'tablespoon': 'с.л.', 'tablespoons': 'с.л.',
                      'cup': 'чаша', 'cups': 'чаши',
                      'piece': 'бр.', 'pieces': 'бр.', 'pcs': 'бр.',
                      'pinch': 'щипка', 'bunch': 'връзка', 'bunches': 'връзки',
                      'clove': 'скилидка', 'cloves': 'скилидки',
                      'slice': 'резен', 'slices': 'резена',
                      'drop': 'капка', 'drops': 'капки',
                      'sprig': 'клонка', 'sprigs': 'клонки',
                      'large': 'големи', 'medium': 'средни', 'small': 'малки',
                      'whole': 'цял', 'half': 'половин',
                      'to taste': 'по вкус', 'taste': 'по вкус',
                      'can': 'консерва', 'cans': 'консерви',
                      'bottle': 'бутилка', 'bottles': 'бутилки',
                      'packet': 'пакет', 'packets': 'пакета',
                      'bag': 'торба', 'bags': 'торби',
                      'head': 'глава', 'heads': 'глави',
                      'stalk': 'стрък', 'stalks': 'стръка',
                      'leaf': 'лист', 'leaves': 'листа',
                      'handful': 'шепа', 'dash': 'капка',
                    };
                    
                    return unitMap[lowerUnit] || cleanUnit;
                  };
                  
                  // Comprehensive ingredient name translation
                  const translateIngName = (name: string) => {
                    if (language !== 'bg' || !name) return name;
                    
                    // Full ingredient translations (longer phrases first)
                    const translations: Record<string, string> = {
                      // Sugars
                      'Granulated Sugar': 'кристална захар', 'granulated sugar': 'кристална захар',
                      'Caster Sugar': 'фина захар', 'caster sugar': 'фина захар',
                      'Brown Sugar': 'кафява захар', 'brown sugar': 'кафява захар',
                      'Icing Sugar': 'пудра захар', 'icing sugar': 'пудра захар',
                      'Powdered Sugar': 'пудра захар', 'powdered sugar': 'пудра захар',
                      'Demerara Sugar': 'кафява захар', 'Sugar': 'захар', 'sugar': 'захар',
                      
                      // Extracts & Flavorings
                      'Vanilla Extract': 'ванилов екстракт', 'vanilla extract': 'ванилов екстракт',
                      'Almond Extract': 'бадемов екстракт', 'almond extract': 'бадемов екстракт',
                      'Vanilla': 'ванилия', 'vanilla': 'ванилия',
                      
                      // Baking
                      'Baking Powder': 'бакпулвер', 'baking powder': 'бакпулвер',
                      'Baking Soda': 'сода бикарбонат', 'baking soda': 'сода бикарбонат',
                      'Bicarbonate Of Soda': 'сода бикарбонат',
                      'Plain Flour': 'брашно', 'plain flour': 'брашно',
                      'Self-raising Flour': 'брашно с бакпулвер', 'self-raising flour': 'брашно с бакпулвер',
                      'All-Purpose Flour': 'универсално брашно', 'Flour': 'брашно', 'flour': 'брашно',
                      'Yeast': 'мая', 'yeast': 'мая', 'Dried Yeast': 'суха мая',
                      'Cornstarch': 'нишесте', 'cornstarch': 'нишесте',
                      'Cornflour': 'царевично брашно', 'cornflour': 'царевично брашно',
                      
                      // Dairy & Eggs
                      'Egg Yolks': 'жълтъци', 'egg yolks': 'жълтъци', 'Yolks': 'жълтъци', 'yolks': 'жълтъци',
                      'Egg Whites': 'белтъци', 'egg whites': 'белтъци',
                      'Eggs': 'яйца', 'eggs': 'яйца', 'Egg': 'яйце', 'egg': 'яйце',
                      'Milk': 'мляко', 'milk': 'мляко',
                      'Butter': 'масло', 'butter': 'масло',
                      'Melted Butter': 'разтопено масло', 'melted butter': 'разтопено масло',
                      'Unsalted Butter': 'несолено масло', 'unsalted butter': 'несолено масло',
                      'Cream': 'сметана', 'cream': 'сметана',
                      'Heavy Cream': 'гъста сметана', 'heavy cream': 'гъста сметана',
                      'Double Cream': 'двойна сметана', 'double cream': 'двойна сметана',
                      'Sour Cream': 'заквасена сметана', 'sour cream': 'заквасена сметана',
                      'Cream Cheese': 'крема сирене', 'cream cheese': 'крема сирене',
                      'Yogurt': 'кисело мляко', 'yogurt': 'кисело мляко',
                      'Cheese': 'сирене', 'cheese': 'сирене',
                      
                      // Oils
                      'Olive Oil': 'зехтин', 'olive oil': 'зехтин',
                      'Vegetable Oil': 'растително олио', 'vegetable oil': 'растително олио',
                      'Sunflower Oil': 'слънчогледово олио', 'sunflower oil': 'слънчогледово олио',
                      'Melted': 'разтопено', 'melted': 'разтопено',
                      'Oil': 'олио', 'oil': 'олио',
                      
                      // Nuts
                      'Almonds': 'бадеми', 'almonds': 'бадеми', 'Almond': 'бадем',
                      'Ground Almonds': 'смлени бадеми', 'ground almonds': 'смлени бадеми',
                      'Flaked Almonds': 'бадемови люспи', 'flaked almonds': 'бадемови люспи',
                      'Walnuts': 'орехи', 'walnuts': 'орехи',
                      'Hazelnuts': 'лешници', 'hazelnuts': 'лешници',
                      'Peanuts': 'фъстъци', 'peanuts': 'фъстъци',
                      'Pistachios': 'шамфъстък', 'pistachios': 'шамфъстък',
                      'Cashews': 'кашу', 'cashews': 'кашу',
                      'Pine Nuts': 'пинови ядки', 'pine nuts': 'пинови ядки',
                      
                      // Fruits
                      'Lemon': 'лимон', 'lemon': 'лимон', 'Lemons': 'лимони',
                      'Lemon Juice': 'лимонов сок', 'lemon juice': 'лимонов сок',
                      'Lemon Zest': 'лимонова кора', 'lemon zest': 'лимонова кора',
                      'Orange': 'портокал', 'orange': 'портокал',
                      'Orange Juice': 'портокалов сок', 'orange juice': 'портокалов сок',
                      'Orange Zest': 'портокалова кора', 'orange zest': 'портокалова кора',
                      'Apple': 'ябълка', 'apple': 'ябълка', 'Apples': 'ябълки',
                      'Banana': 'банан', 'banana': 'банан', 'Bananas': 'банани',
                      'Strawberries': 'ягоди', 'strawberries': 'ягоди',
                      'Blueberries': 'боровинки', 'blueberries': 'боровинки',
                      'Raspberries': 'малини', 'raspberries': 'малини',
                      'Raisins': 'стафиди', 'raisins': 'стафиди',
                      'Dried Fruit': 'сушени плодове', 'dried fruit': 'сушени плодове',
                      
                      // Vegetables
                      'Onion': 'лук', 'onion': 'лук', 'Onions': 'лук',
                      'Garlic': 'чесън', 'garlic': 'чесън',
                      'Tomato': 'домат', 'tomato': 'домат', 'Tomatoes': 'домати',
                      'Potato': 'картоф', 'potato': 'картоф', 'Potatoes': 'картофи',
                      'Carrot': 'морков', 'carrot': 'морков', 'Carrots': 'моркови',
                      'Celery': 'целина', 'celery': 'целина',
                      'Spinach': 'спанак', 'spinach': 'спанак',
                      
                      // Spices & Seasonings
                      'Salt': 'сол', 'salt': 'сол',
                      'Pepper': 'пипер', 'pepper': 'пипер',
                      'Black Pepper': 'черен пипер', 'black pepper': 'черен пипер',
                      'Cinnamon': 'канела', 'cinnamon': 'канела',
                      'Nutmeg': 'индийско орехче', 'nutmeg': 'индийско орехче',
                      'Ginger': 'джинджифил', 'ginger': 'джинджифил',
                      'Cocoa': 'какао', 'cocoa': 'какао',
                      'Cocoa Powder': 'какао на прах', 'cocoa powder': 'какао на прах',
                      
                      // Chocolate
                      'Chocolate': 'шоколад', 'chocolate': 'шоколад',
                      'Dark Chocolate': 'тъмен шоколад', 'dark chocolate': 'тъмен шоколад',
                      'Milk Chocolate': 'млечен шоколад', 'milk chocolate': 'млечен шоколад',
                      'White Chocolate': 'бял шоколад', 'white chocolate': 'бял шоколад',
                      'Chocolate Chips': 'шоколадови капки', 'chocolate chips': 'шоколадови капки',
                      
                      // Other
                      'Water': 'вода', 'water': 'вода',
                      'Honey': 'мед', 'honey': 'мед',
                      'Maple Syrup': 'кленов сироп', 'maple syrup': 'кленов сироп',
                      'Golden Syrup': 'златен сироп', 'golden syrup': 'златен сироп',
                      'Jam': 'сладко', 'jam': 'сладко',
                      'Coffee': 'кафе', 'coffee': 'кафе',
                      'Tea': 'чай', 'tea': 'чай',
                      'Bread': 'хляб', 'bread': 'хляб',
                      'Breadcrumbs': 'галета', 'breadcrumbs': 'галета',
                      
                      // Meats
                      'Chicken': 'пиле', 'chicken': 'пиле',
                      'Chicken Breast': 'пилешко филе', 'chicken breast': 'пилешко филе',
                      'Chicken Thighs': 'пилешки бутчета', 'chicken thighs': 'пилешки бутчета',
                      'Beef': 'телешко', 'beef': 'телешко',
                      'Pork': 'свинско', 'pork': 'свинско',
                      'Lamb': 'агнешко', 'lamb': 'агнешко',
                      'Fish': 'риба', 'fish': 'риба',
                      'Salmon': 'сьомга', 'salmon': 'сьомга',
                      'Prosciutto': 'прошуто', 'prosciutto': 'прошуто',
                      'Bacon': 'бекон', 'bacon': 'бекон',
                      'Ham': 'шунка', 'ham': 'шунка',
                      'Brie': 'бри', 'brie': 'бри',
                      'Rice': 'ориз', 'rice': 'ориз',
                      'Pasta': 'паста', 'pasta': 'паста',
                      'Spaghetti': 'спагети', 'spaghetti': 'спагети',
                    };
                    
                    let result = name;
                    // Sort by length (longer phrases first)
                    const sorted = Object.entries(translations).sort((a, b) => b[0].length - a[0].length);
                    
                    for (const [en, bg] of sorted) {
                      const regex = new RegExp(en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
                      result = result.replace(regex, bg);
                    }
                    
                    return result;
                  };
                  
                  const translatedUnit = translateUnit(ing.unit || '');
                  const translatedName = translateIngName(ing.name);
                  
                  return (
                    <li key={idx} className="flex items-start gap-3 text-wood-700 dark:text-cream-300">
                      <span className="w-2 h-2 rounded-full bg-forest-500 mt-2 flex-shrink-0" />
                      <span>
                        <strong>{formatAmount(scaledAmount)} {translatedUnit}</strong> {translatedName}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Steps */}
          <div className="lg:col-span-2">
            <h2 className="text-xl font-serif font-bold text-wood-800 dark:text-cream-100 mb-6">
              {t.steps}
              {translating && <span className="text-sm font-normal text-wood-500 dark:text-cream-400 ml-2">({t.translating})</span>}
            </h2>
            
            <div className="space-y-6">
              {displaySteps?.map((step, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  onClick={() => toggleStep(idx)}
                  className={cn(
                    'rounded-xl cursor-pointer transition-all border-2 overflow-hidden',
                    completedSteps.includes(idx)
                      ? 'bg-forest-50 dark:bg-forest-900/20 border-forest-300 dark:border-forest-700'
                      : 'bg-cream-100 dark:bg-wood-800 border-wood-200 dark:border-wood-600 hover:border-forest-300'
                  )}
                >
                  {/* Step Header */}
                  <div className={cn(
                    'px-4 py-2 flex items-center gap-3',
                    completedSteps.includes(idx)
                      ? 'bg-forest-500 text-white'
                      : 'bg-wood-200 dark:bg-wood-700 text-wood-800 dark:text-cream-100'
                  )}>
                    <div className={cn(
                      'w-7 h-7 rounded-full flex items-center justify-center font-bold text-sm',
                      completedSteps.includes(idx)
                        ? 'bg-white/20'
                        : 'bg-cream-100 dark:bg-wood-600'
                    )}>
                      {completedSteps.includes(idx) ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        idx + 1
                      )}
                    </div>
                    <span className="font-semibold">
                      {t.step} {idx + 1}
                    </span>
                  </div>
                  
                  {/* Step Content */}
                  <div className="p-4">
                    <p className={cn(
                      'text-wood-700 dark:text-cream-300 leading-relaxed',
                      completedSteps.includes(idx) && 'line-through opacity-60'
                    )}>
                      {step}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Nutrition */}
            {recipe.nutrition && (
              <div className="mt-8 bg-cream-100 dark:bg-wood-800 rounded-2xl p-6 border-2 border-wood-200 dark:border-wood-600">
                <h2 className="text-xl font-serif font-bold text-wood-800 dark:text-cream-100 mb-4">
                  {t.nutrition}
                </h2>
                <div className="grid grid-cols-4 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-forest-600">{recipe.nutrition.calories || 0}</div>
                    <div className="text-sm text-wood-500 dark:text-cream-400">{t.calories}</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-600">{recipe.nutrition.protein || 0}g</div>
                    <div className="text-sm text-wood-500 dark:text-cream-400">{t.protein}</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-amber-600">{recipe.nutrition.carbs || 0}g</div>
                    <div className="text-sm text-wood-500 dark:text-cream-400">{t.carbs}</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-red-600">{recipe.nutrition.fat || 0}g</div>
                    <div className="text-sm text-wood-500 dark:text-cream-400">{t.fat}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
