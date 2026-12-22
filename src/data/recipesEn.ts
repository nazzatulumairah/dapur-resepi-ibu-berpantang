import type { IngredientGroup, Recipe, RecipeCategory } from './recipes';
import type { Language } from '../i18n/translations';

interface RecipeTranslation {
  title: string;
  subtitle?: string;
  categoryLabel: string;
  prepTime: string;
  cookTime: string;
  servings: string;
  tip: string;
  note?: string;
  ingredientGroups: IngredientGroup[];
  steps: string[];
}

export const CATEGORY_EN_MAP: Record<RecipeCategory, string> = {
  Semua: 'All Recipes',
  'Hidangan Ikan': 'Fish Dishes',
  'Sup & Berkuah': 'Soups & Broths',
  'Hidangan Ayam': 'Chicken Dishes',
  'Daging & Bakar': 'Beef & Grilled',
  'Ulam & Kerabu': 'Herbs & Kerabu',
  'Sarapan & Kuih': 'Breakfast & Kuih',
};

export const RECIPE_EN: Record<string, RecipeTranslation> = {
  'kerabu-pegaga': {
    title: 'Pegaga Herb Salad (Kerabu Pegaga)',
    categoryLabel: 'Herbs & Kerabu',
    prepTime: '15 mins',
    cookTime: '20 mins',
    servings: '1 serving',
    tip: 'Ideal for the first week after childbirth. Enjoy with warm ginger water to help dispel trapped wind.',
    ingredientGroups: [
      {
        groupName: 'Ingredients A',
        items: [
          '1 bunch pegaga (pennywort) leaves',
          '2 dried gelama fish (grilled and deboned)',
          '1 inch young ginger (sliced)',
        ],
      },
      {
        groupName: 'Ingredients B (Pounded)',
        items: ['1 clove garlic', '3 shallots', '1 tsp black pepper'],
      },
    ],
    steps: [
      'Finely slice the pegaga leaves. Pound the grilled dried gelama fish until finely flaked and set aside.',
      'Dry-toast the pounded ingredients in a pan without oil until slightly dry, then remove from heat.',
      'In a large bowl, toss together the pegaga leaves, sliced ginger, flaked dried fish, and toasted spices until evenly combined.',
      'Serve warm with soft steamed porridge rice (nasi lembik).',
    ],
  },
  'sup-ikan-haruan': {
    title: 'Snakehead Fish Soup (Sup Ikan Haruan)',
    categoryLabel: 'Soups & Broths',
    prepTime: '20 mins',
    cookTime: '15 mins',
    servings: '1 serving',
    tip: 'Ikan haruan (snakehead fish) is traditionally prized for helping heal postpartum wounds.',
    ingredientGroups: [
      {
        groupName: 'Ingredients A',
        items: [
          '1 medium snakehead fish (ikan haruan, cleaned and cut)',
          '2 stalks celery / Chinese parsley (sliced)',
          '2 stalks spring onion (sliced)',
          '1 packet sup bunjut (soup spice sachet)',
          '1 tsp chicken stock powder',
          '1–2 slices dried tamarind (asam gelugur)',
          '2 inches ginger (bruised)',
          'Salt to taste',
          '2 cups water',
        ],
      },
      {
        groupName: 'Ingredients B (Pounded)',
        items: ['2 tsp black pepper', '2 tsp coriander seeds', '3 cloves garlic', '4 shallots'],
      },
    ],
    steps: [
      'Place all Ingredients A (except celery and spring onion) into a pot together with the pounded Ingredients B and simmer until cooked through.',
      'Ladle into a soup bowl and garnish with sliced celery leaves and spring onions.',
      'Serve with warm soft rice (nasi lembik).',
    ],
  },
  'ikan-bilis-lada-hitam': {
    title: 'Black Pepper Anchovies (Ikan Bilis Lada Hitam)',
    categoryLabel: 'Fish Dishes',
    prepTime: '10 mins',
    cookTime: '10 mins',
    servings: '1 serving',
    tip: 'Traditional advice avoids oily foods during the first two weeks of confinement; roasting or dry-toasting keeps this dish light.',
    ingredientGroups: [
      {
        groupName: 'Ingredients A',
        items: [
          '1 cup anchovies (cleaned and split in half)',
          '1/3 cup water',
          '1 slice dried tamarind (asam gelugur)',
          '2 stalks lemongrass (sliced)',
          '1 yellow onion (sliced)',
          '1/2 tbsp anchovy stock seasoning',
        ],
      },
      {
        groupName: 'Ingredients B (Pounded)',
        items: ['1 inch ginger', '2 cloves garlic', '3 shallots', '2 tsp black pepper'],
      },
    ],
    steps: [
      'Roast the anchovies in the oven or dry-toast them in a pan without oil until crisp.',
      'In a small pot, combine the pounded paste, water, asam gelugur, anchovy stock, and sliced onion. Bring to a boil until the liquid reduces slightly.',
      'Stir in the toasted anchovies and sliced lemongrass until evenly coated.',
      'Serve with warm soft rice.',
    ],
  },
  'ikan-haruan-masak-lada-hitam': {
    title: 'Black Pepper Snakehead Fillet (Ikan Haruan Masak Lada Hitam)',
    subtitle: 'Specially suited for mothers recovering from Caesarean delivery',
    categoryLabel: 'Fish Dishes',
    prepTime: '15 mins',
    cookTime: '15 mins',
    servings: '1 serving',
    tip: 'Snakehead fish (ikan haruan) supports internal wound recovery.',
    ingredientGroups: [
      {
        groupName: 'Ingredients A',
        items: [
          '1 snakehead fish (cleaned and filleted)',
          '1 tsp anchovy stock seasoning',
          'A drizzle of olive or canola oil',
        ],
      },
      {
        groupName: 'Ingredients B (Pounded)',
        items: ['1 tsp black pepper', '3 cloves garlic'],
      },
      {
        groupName: 'Ingredients C (Salad)',
        items: [
          '1 handful pegaga leaves (sliced)',
          '1 inch aromatic ginger / cekur (sliced)',
          '1 inch young ginger (sliced)',
          '1/2 Sunkist orange',
          'Pinch of ground black pepper',
        ],
      },
    ],
    steps: [
      'Preheat the oven to 180°C.',
      'Rub the pounded spices and anchovy seasoning evenly onto the snakehead fillet.',
      'Place on a baking tray, drizzle lightly with olive/canola oil, and bake for about 10 minutes until cooked.',
      'For the salad: toss pegaga, cekur, young ginger, and black pepper with freshly squeezed orange juice.',
      'Serve the baked fish alongside the fresh herb salad and warm soft rice.',
    ],
  },
  'singgang-ikan': {
    title: 'Turmeric & Galangal Clear Fish Broth (Singgang Ikan)',
    categoryLabel: 'Soups & Broths',
    prepTime: '15 mins',
    cookTime: '15 mins',
    servings: '1 serving',
    tip: 'Aromatic singgang herbs such as galangal, ginger, turmeric, and torch ginger flower are wonderful for mothers in confinement.',
    note: '*May use Spanish mackerel (tenggiri), Indian mackerel (kembong), red snapper, or white pomfret.',
    ingredientGroups: [
      {
        groupName: 'Ingredients',
        items: [
          '1 whole fish* (cleaned and cut into steaks)',
          '5 cloves garlic (sliced)',
          '4 shallots (sliced)',
          '2 inches fresh turmeric (sliced)',
          '2 inches young galangal (sliced)',
          '2 inches ginger (sliced)',
          '4 slices dried tamarind (asam gelugur)',
          '2 torch ginger buds / bunga kantan (quartered)',
          '1 1/2 tsp anchovy stock seasoning',
          'Salt to taste',
          '3 cups water',
        ],
      },
    ],
    steps: [
      'Combine all ingredients in a pot and simmer gently until the fish is cooked through.',
      'Serve with warm soft rice, fresh ulam herbs, and pounded black pepper.',
    ],
  },
  'peria-katak-masak-asam': {
    title: 'Tamarind Bitter Gourd (Peria Katak Masak Asam)',
    categoryLabel: 'Herbs & Kerabu',
    prepTime: '10 mins',
    cookTime: '10 mins',
    servings: '1 serving',
    tip: 'Besides helping regulate blood sugar, small bitter gourd (peria katak) is traditionally eaten to support breast milk supply.',
    ingredientGroups: [
      {
        groupName: 'Ingredients',
        items: [
          '3 small bitter gourds / peria katak (seeded and sliced)',
          'A handful of anchovies (cleaned)',
          '2 tbsp tamarind juice',
          '1/2 cup water',
          '2 cloves garlic (sliced)',
          '1 yellow onion (sliced)',
          '1/2 tsp anchovy stock seasoning',
          '1 tsp black pepper (pounded)',
          'Salt to taste',
        ],
      },
    ],
    steps: [
      'Place all ingredients into a pot and bring to a gentle simmer.',
      'Once the bitter gourd softens, turn off the heat and serve warm.',
    ],
  },
  'ayam-kampung-masak-selasih': {
    title: 'Sweet Basil Kampung Chicken (Ayam Kampung Masak Selasih)',
    categoryLabel: 'Chicken Dishes',
    prepTime: '15 mins',
    cookTime: '25 mins',
    servings: '1 serving',
    tip: 'Free-range kampung chicken is nourishing and helps restore energy during confinement.',
    ingredientGroups: [
      {
        groupName: 'Ingredients A',
        items: [
          '1/2 kampung chicken (cleaned and cut)',
          '1 cup water',
          '1 tsp black pepper (pounded)',
          '2 inches young ginger (julienned)',
          '1 bunch sweet basil leaves (selasih/kemangi, leaves picked)',
          '2 tbsp tamarind juice',
          '2 tsp chicken stock powder',
          'Salt to taste',
        ],
      },
      {
        groupName: 'Ingredients B (Pounded)',
        items: ['4 shallots', '3 cloves garlic', '1 inch turmeric', '1 inch ginger'],
      },
    ],
    steps: [
      'Dry-toast the pounded Ingredients B in a pot until fragrant. Add water, tamarind juice, chicken, black pepper, ginger, chicken stock, and salt. Cover and simmer.',
      'Once the chicken is tender, turn off the heat and fold in the fresh basil leaves.',
      'Enjoy with warm soft rice and fresh herbs.',
    ],
  },
  'roti-bakar-kasih-ayah': {
    title: 'Father’s Love Cheese Toast (Roti Bakar Kasih Ayah)',
    categoryLabel: 'Breakfast & Kuih',
    prepTime: '10 mins',
    cookTime: '15 mins',
    servings: '1–2 servings',
    tip: 'A comforting confinement breakfast providing vitamins and fibre to support gentle digestion.',
    ingredientGroups: [
      {
        groupName: 'Ingredients',
        items: [
          '4 slices white sandwich bread',
          '2 slices cheddar cheese',
          '2 lettuce leaves',
          '2 tomato slices',
          'Pinch of pounded black pepper',
        ],
      },
    ],
    steps: [
      'Preheat the oven to 180°C.',
      'Toast the 4 slices of bread in the oven for 6–7 minutes, then remove.',
      'Place cheddar cheese on 2 slices and sprinkle with pounded black pepper; leave the other 2 plain.',
      'Return the cheese slices to the oven until melted, then remove.',
      'Top with lettuce and sliced tomato, cover with the remaining toasted slices, and press lightly.',
      'Slice diagonally into 4 triangles per sandwich and serve with a warm beverage.',
    ],
  },
  'sandwic-mama': {
    title: 'Mama’s Spiced Chicken Sandwich (Sandwic Mama)',
    categoryLabel: 'Breakfast & Kuih',
    prepTime: '10 mins',
    cookTime: '15 mins',
    servings: '1–2 servings',
    tip: 'A satisfying meal balanced with protein, carbohydrates, and fibre.',
    ingredientGroups: [
      {
        groupName: 'Ingredients',
        items: [
          '2 chicken burger patties',
          '2 slices cheese',
          '1 tsp curry powder',
          '1 tsp black pepper',
          '2 lettuce leaves',
          '2 slices tomato',
          '2 rings yellow onion',
          '2 round burger buns (halved)',
        ],
      },
    ],
    steps: [
      'Pan-sear the chicken patties on a non-stick skillet, sprinkling the top with curry powder and black pepper.',
      'After 3–4 minutes, flip the spiced side down and cook through.',
      'Sauté the onion rings lightly until softened.',
      'Lightly toast the buns cut-side down, then place a slice of cheese on the warm inner side.',
      'Once the cheese begins to melt, layer on the spiced chicken patty, onion, lettuce, tomato, and an extra pinch of black pepper.',
      'Top with the remaining bun half, slice, and serve with a warm drink.',
    ],
  },
  'daging-bakar-lada-hitam': {
    title: 'Black Pepper Roast Beef with Mint Sauce',
    categoryLabel: 'Beef & Grilled',
    prepTime: '20 mins',
    cookTime: '20 mins',
    servings: '4 servings',
    tip: 'From the third week onwards, beef provides rich iron and protein to support healthy blood recovery.',
    ingredientGroups: [
      {
        groupName: 'Ingredients A',
        items: [
          '1/2 kg beef tenderloin (batang pinang)',
          '1 tsp dried thyme',
          '1 tsp dried rosemary',
          '6 cloves garlic (minced)',
          '2 inches ginger (minced)',
          '1 tbsp black pepper (pounded)',
          '1 tsp brown sugar',
          '1 1/2 tsp fennel seeds',
          'Salt to taste',
          'A little canola / olive oil',
          'Kitchen twine for tying beef',
        ],
      },
      {
        groupName: 'Ingredients B (Mint Sauce)',
        items: [
          '2 tbsp butter',
          '1/2 yellow onion (chopped)',
          '3 cloves garlic (chopped)',
          '1/2 tbsp black pepper (pounded)',
          '2/3 cup water',
          '1/3 cup evaporated milk',
          '1/2 tbsp chicken or beef stock seasoning',
          'Pan drippings from roasted beef',
          '1 handful fresh mint leaves',
          'Salt to taste',
        ],
      },
    ],
    steps: [
      'Preheat the oven to 180°C.',
      'Mix all Ingredients A except twine, oil, and beef.',
      'Rub the spice mixture thoroughly onto the beef, roll neatly, and tie securely with kitchen twine.',
      'Place in a baking tray, drizzle lightly with oil, and roast for 20 minutes or to your preferred doneness.',
      'Rest the beef for 10 minutes before slicing.',
      'For the Mint Sauce: melt butter and sauté onion, garlic, and black pepper until fragrant. Add water, evaporated milk, stock, beef drippings, and salt, then bring to a simmer.',
      'Blend the cooked sauce with fresh mint leaves until smooth and serve with sliced beef and warm rice.',
    ],
  },
  'salad-buah-buahan': {
    title: 'Refreshing Mint Fruit Salad (Salad Buah-buahan)',
    categoryLabel: 'Breakfast & Kuih',
    prepTime: '20 mins',
    cookTime: '10 mins',
    servings: '2 servings',
    tip: 'Fresh mint leaves help ease stress and promote gentle warmth.',
    ingredientGroups: [
      {
        groupName: 'Ingredients',
        items: [
          '1 Sunkist orange (segments only)',
          '1 kiwi fruit (diced)',
          '1 apple (diced)',
          '3 strawberries (quartered)',
          '1 sprig mint (leaves picked)',
          '1 tbsp Ribena blackcurrant cordial',
        ],
      },
    ],
    steps: [
      'Combine all fruits, mint leaves, and Ribena cordial in a bowl and toss gently.',
      'Chill briefly before serving.',
    ],
  },
  'talam-berempah': {
    title: 'Spiced Heritage Kuih (Talam Berempah)',
    categoryLabel: 'Breakfast & Kuih',
    prepTime: '20 mins',
    cookTime: '30–40 mins',
    servings: '4–8 servings',
    tip: 'Cumin warms the body, helps relieve digestive wind, and soothes stomach discomfort.',
    ingredientGroups: [
      {
        groupName: 'Ingredients A',
        items: [
          '1 cup rice flour',
          '3 tbsp wheat flour',
          '1/3 cup full-cream milk',
          '3 cups water',
          '2/3 cup sugar',
          '1/2 tsp salt',
          '1 tsp canola / vegetable oil',
        ],
      },
      {
        groupName: 'Ingredients B (Dry-toasted & Pounded)',
        items: [
          '1 tsp black pepper',
          '1/2 tsp fennel seeds',
          '1/2 tsp cumin seeds',
          '1 star anise',
          '1/2 tbsp curry powder',
        ],
      },
    ],
    steps: [
      'Whisk all Ingredients A together until smooth, then strain into a pan.',
      'Add the toasted and pounded spices (Ingredients B) and cook over medium heat, stirring continuously.',
      'Once the batter thickens, turns glossy, and pulls cleanly from the pan, remove from heat.',
      'Lightly grease a tray or mould, pour in the cooked mixture, and let cool completely before slicing.',
    ],
  },
  'botok-pucuk-ulaman-ikan-tenggiri': {
    title: 'Steamed Herbal Mackerel Parcel (Botok Pucuk Ulaman)',
    categoryLabel: 'Fish Dishes',
    prepTime: '20 mins',
    cookTime: '25–30 mins',
    servings: '2 servings',
    tip: 'Coconut milk (santan) is traditionally avoided during confinement—this recipe uses full-cream milk instead.',
    ingredientGroups: [
      {
        groupName: 'Ingredients A',
        items: [
          '2 Spanish mackerel fillets (ikan tenggiri, deboned)',
          '8 mengkudu shoots',
          '8 papaya shoots',
          '4 cekur leaves',
          '2 turmeric leaves',
          'A handful of laksa leaves (daun kesum)',
          '1 tbsp tamarind juice',
          '1/2 tbsp sugar',
          '1 tsp anchovy stock seasoning',
          '1/2 cup full-cream milk',
          'Salt to taste',
          'Banana leaves (cleaned and wilted)',
          'Wooden skewers / toothpicks',
        ],
      },
      {
        groupName: 'Ingredients B (Spices)',
        items: [
          '4 shallots',
          '3 cloves garlic',
          '1 inch ginger',
          '1 inch galangal',
          '1 inch fresh turmeric',
          '2 stalks lemongrass',
          '1 1/2 tsp black pepper',
          '1 1/2 tbsp curry powder',
        ],
      },
    ],
    steps: [
      'Heat up the steamer.',
      'Blend the full-cream milk with Ingredients B until smooth. Transfer to a bowl and stir in sugar, anchovy seasoning, tamarind juice, and salt.',
      'Divide the mixed ulam leaves onto two banana leaves and spread a spoonful of spiced paste over the herbs.',
      'Place a mackerel fillet on top, coat with more spiced paste, wrap securely, and pin with wooden skewers.',
      'Steam for 25 minutes until fragrant and cooked through.',
      'Serve warm with steamed rice.',
    ],
  },
  'ayam-kampung-rendang-ibu': {
    title: 'Mother’s Kampung Chicken Rendang (Ayam Kampung Rendang Ibu)',
    categoryLabel: 'Chicken Dishes',
    prepTime: '20 mins',
    cookTime: '25–30 mins',
    servings: '2 servings',
    tip: 'Traditional turmeric tonics taken fortnightly are known for soothing internal recovery and supporting radiant skin.',
    ingredientGroups: [
      {
        groupName: 'Ingredients A',
        items: [
          '1/2 kampung chicken (cleaned and cut small)',
          'A few turmeric leaves',
          '3 kaffir lime leaves',
          '1/2 tbsp chicken stock seasoning',
          '1/2 tbsp sugar',
          '1 cup water',
          '1 cup full-cream milk',
          '2 slices dried tamarind (asam gelugur, sliced)',
          'Salt to taste',
        ],
      },
      {
        groupName: 'Ingredients B (Blended)',
        items: [
          '4 stalks lemongrass',
          '2 inches ginger',
          '2 inches galangal',
          '2 inches fresh turmeric (mother turmeric root if available)',
          '3 red chillies',
          '1 1/2 tsp black pepper',
        ],
      },
    ],
    steps: [
      'Place the blended paste, chicken, water, and chicken stock into a wok and simmer until the chicken begins to soften.',
      'Add full-cream milk, asam gelugur, sugar, salt, turmeric leaves, and kaffir lime leaves. Simmer until thickened.',
      'Add a splash more water if you prefer extra gravy.',
      'Serve warm with rice, bread, or soft Malay pancakes (lempeng).',
    ],
  },
  'bening-ikan-bilis': {
    title: 'Clear Anchovy & Pegaga Broth (Bening Ikan Bilis)',
    categoryLabel: 'Soups & Broths',
    prepTime: '10 mins',
    cookTime: '15 mins',
    servings: '1 serving',
    tip: 'Anchovies provide protein, omega-3, and vitamins E and D to support digestion and recovery.',
    ingredientGroups: [
      {
        groupName: 'Ingredients',
        items: [
          '1/2 cup anchovies (cleaned and split)',
          '1 yellow onion (cut into wedges)',
          '5 cloves garlic (sliced)',
          '2 tsp black pepper (pounded)',
          '1 tsp anchovy stock seasoning',
          '1 slice dried tamarind (asam gelugur)',
          '1 cup water',
          'Salt to taste',
          '1 bunch pegaga leaves (halved)',
        ],
      },
    ],
    steps: [
      'Bring all ingredients except the pegaga leaves to a gentle boil in a pot.',
      'Stir in the pegaga leaves and immediately turn off the heat.',
      'Serve with warm soft rice and fresh herbs.',
    ],
  },
  'brokoli-kukus-isi-tenggiri': {
    title: 'Steamed Broccoli with Spanish Mackerel',
    categoryLabel: 'Fish Dishes',
    prepTime: '15 mins',
    cookTime: '10 mins',
    servings: '1 serving',
    tip: 'Broccoli is rich in vitamin A and antioxidants, great for eye and skin health.',
    ingredientGroups: [
      {
        groupName: 'Ingredients A',
        items: [
          '1/2 head broccoli (cut into florets)',
          '1/4 carrot (cut into matchsticks)',
          '5 cloves garlic (chopped)',
          '1/2 tsp anchovy stock seasoning',
          '1 tsp black pepper (pounded)',
        ],
      },
      {
        groupName: 'Ingredients B (Fish)',
        items: ['2 inches ginger (chopped)', '1/2 tsp anchovy stock seasoning'],
      },
      {
        groupName: 'Ingredients C (Pounded)',
        items: ['1/2 tsp fennel seeds', '1/2 tsp coriander seeds', '1 tsp black pepper'],
      },
    ],
    steps: [
      'Bring water in a steamer to a boil.',
      'Mix anchovy seasoning, chopped garlic, and black pepper, then rub onto the broccoli and carrot.',
      'Coat the Spanish mackerel fillets with pounded spices (Ingredients C), ginger, and anchovy seasoning.',
      'Arrange the fish and vegetables in a heatproof dish and steam for 8–10 minutes until cooked.',
      'Serve immediately with warm soft rice.',
    ],
  },
  'salad-daging-bakar': {
    title: 'Herbal Grilled Beef Salad (Salad Daging Bakar)',
    categoryLabel: 'Beef & Grilled',
    prepTime: '20 mins',
    cookTime: '25 mins',
    servings: '4–8 servings',
    tip: 'Galangal helps warm the body internally, stimulate circulation, and support muscle tone.',
    ingredientGroups: [
      {
        groupName: 'Main Ingredient',
        items: ['1/2 kg beef tenderloin (batang pinang)'],
      },
      {
        groupName: 'Sliced Herbs & Vegetables',
        items: [
          '3 stalks lemongrass (tender inner part)',
          '2 inches young ginger',
          '2 stalks water dropwort (daun selom)',
          '1 handful pegaga leaves',
          '1 handful cekur leaves',
          '1 inch wild ginger (lampoyang)',
          '1 inch young galangal',
          '1 red chilli',
          '1/2 yellow onion',
        ],
      },
      {
        groupName: 'Dressing (Pounded)',
        items: ['2 red chillies', '3 cloves garlic', '1/3 cup tamarind juice', 'Salt to taste'],
      },
      {
        groupName: 'Beef Marinade (Pounded)',
        items: [
          '1 tsp dried thyme',
          '1 tsp dried rosemary',
          '2 inches fresh turmeric',
          '2 tsp black pepper',
          'Pinch of salt',
        ],
      },
    ],
    steps: [
      'Preheat the oven to 180°C.',
      'Rub the beef with the pounded marinade, bake for 25–30 minutes until cooked, and let rest.',
      'Slice the roasted beef thinly.',
      'In a large bowl, toss the thinly sliced herbs, vegetables, sliced beef, and tamarind dressing together.',
      'Serve alongside warm soft rice.',
    ],
  },
  'nasi-ulam-mudah': {
    title: 'Quick Herbal Rice (Nasi Ulam Mudah)',
    categoryLabel: 'Herbs & Kerabu',
    prepTime: '25 mins',
    cookTime: '10 mins',
    servings: '4 servings',
    tip: 'If enjoying this early in confinement, grill the salted kurau fish rather than frying to avoid excess oil.',
    ingredientGroups: [
      {
        groupName: 'Ingredients',
        items: [
          '1 bowl cooked rice',
          'A small piece of salted threadfin fish (ikan kurau)',
          '1 tsp anchovy stock seasoning',
          '2 tsp black pepper (pounded)',
          '2 stalks young lemongrass (finely sliced)',
          '1 handful pegaga leaves (finely sliced)',
          'A few sweet basil leaves (finely sliced)',
          '1/2–1 red onion (thinly sliced)',
          '1–2 tbsp chilli sauce',
          'Salt (if needed)',
        ],
      },
    ],
    steps: [
      'Lightly grill or pan-sear the salted kurau fish, then pound until finely flaked.',
      'In a large mixing bowl, combine all sliced herbs, cooked rice, flaked fish, anchovy seasoning, black pepper, and chilli sauce until evenly mixed.',
      'Delicious served alongside Black Pepper Roast Beef.',
    ],
  },
  'sup-tomato-roti-bawang-putih': {
    title: 'Creamy Tomato Soup with Toasted Garlic Bread',
    categoryLabel: 'Soups & Broths',
    prepTime: '25 mins (Soup) & 10 mins (Bread)',
    cookTime: '30 mins (Soup) & 5 mins (Bread)',
    servings: '10 servings',
    tip: 'This comforting menu is ideal from the third week of confinement onwards.',
    ingredientGroups: [
      {
        groupName: 'Ingredients A (Soup)',
        items: [
          '6 tomatoes (cut into wedges)',
          '1 medium yellow onion (diced)',
          '4 cloves garlic (chopped)',
          '1 celery stalk (sliced)',
          '1/4 carrot',
          '2 tsp tomato purée',
          '2 bay leaves',
          '1 tbsp chicken stock powder',
          '1 1/2–2 litres water',
          '1/2 tbsp sugar',
          '2 tsp black pepper (pounded)',
          'Salt to taste',
          '2 tbsp canola / olive oil',
        ],
      },
      {
        groupName: 'Ingredients B (Garlic Bread)',
        items: [
          '1 French baguette (sliced diagonally) or 10 slices sandwich bread',
          '6 cloves garlic (finely minced)',
          '4 sprigs Chinese parsley / celery (chopped)',
          'A little butter',
          'Pinch of pounded black pepper',
        ],
      },
    ],
    steps: [
      'Soup: Heat oil in a pot and sauté onion and garlic.',
      'Add celery, carrot, and black pepper, stirring until softened.',
      'Add tomatoes, bay leaves, sugar, chicken stock, tomato purée, salt, and water. Simmer until tender.',
      'Blend until smooth, then return to the pot and heat briefly.',
      'Garlic Bread: Preheat oven to 180°C.',
      'Spread butter over bread slices and top with minced garlic, black pepper, and chopped parsley.',
      'Toast under the top grill element for 5 minutes until golden.',
      'Serve hot tomato soup with crispy garlic bread.',
    ],
  },
  'ayam-kukus-halia': {
    title: 'Steamed Ginger Kampung Chicken (Ayam Kukus Halia)',
    categoryLabel: 'Chicken Dishes',
    prepTime: '20 mins',
    cookTime: '25 mins',
    servings: '2 servings',
    tip: 'Kampung chicken helps restore strength and vitality after delivery.',
    ingredientGroups: [
      {
        groupName: 'Ingredients A',
        items: [
          '1/2 kampung chicken (halved and cleaned)',
          '2 inches young ginger (sliced)',
          '1 tsp chicken stock powder',
          '2 tbsp plum sauce',
          'Salt to taste',
        ],
      },
      {
        groupName: 'Ingredients B (Pounded)',
        items: ['5 cloves garlic', '4 shallots', '2 tsp black pepper', '1 inch ginger'],
      },
    ],
    steps: [
      'Bring water in a steamer to a boil.',
      'In a bowl, mix pounded Ingredients B with plum sauce, chicken stock powder, sliced young ginger, and salt, then rub evenly over the chicken.',
      'Transfer to a steaming dish and steam for 25 minutes until tender and cooked through.',
      'Serve with warm soft rice.',
    ],
  },
  'dada-ayam-bakar-herba-bermadu': {
    title: 'Honey Herb Roasted Chicken Breast',
    categoryLabel: 'Chicken Dishes',
    prepTime: '20 mins',
    cookTime: '20 mins',
    servings: '2 servings',
    tip: 'Oregano supports respiratory comfort and is traditionally valued for helping new mothers rest more easily.',
    ingredientGroups: [
      {
        groupName: 'Ingredients A',
        items: [
          '1 chicken breast (cleaned and lightly scored)',
          '2 tbsp Worcestershire sauce',
          '1/2 tbsp chicken stock seasoning',
          '2 tbsp honey',
          '1 tbsp dried oregano',
          '1 tbsp chopped basil / sweet basil',
          '1 tsp rosemary',
          '1 tsp allspice',
        ],
      },
      {
        groupName: 'Ingredients B (Pounded)',
        items: ['1/2 tbsp black pepper', '5 cloves garlic', '1 inch ginger'],
      },
    ],
    steps: [
      'Preheat the oven to 180°C.',
      'Combine all Ingredients A and B (except chicken) and rub generously over the chicken breast.',
      'Roast for 20 minutes or until cooked through and golden.',
      'Rest briefly before slicing and serve with warm soft rice and Kerabu Pegaga.',
    ],
  },
  'ikan-merah-kukus': {
    title: 'Steamed Red Snapper (Ikan Merah Kukus)',
    categoryLabel: 'Fish Dishes',
    prepTime: '20 mins',
    cookTime: '20 mins',
    servings: '4 servings',
    tip: 'Fish is one of the best confinement protein sources—nutrient-dense, gentle on digestion, and quick to prepare.',
    ingredientGroups: [
      {
        groupName: 'Ingredients A',
        items: [
          '2 red snapper steaks (cleaned)',
          '2 inches young ginger (sliced)',
          '2 stalks spring onion (sliced diagonally)',
          '2 sprigs coriander leaves (chopped)',
          '1 large tomato (cut into wedges)',
          '2 tsp anchovy stock seasoning',
        ],
      },
      {
        groupName: 'Ingredients B (Pounded)',
        items: [
          '2 stalks lemongrass',
          '4 cloves garlic',
          '4 shallots',
          '1/2 tbsp black pepper',
          '1 tsp coriander seeds',
        ],
      },
    ],
    steps: [
      'Heat up the steamer.',
      'Mix the pounded spices with anchovy seasoning and rub evenly onto the red snapper.',
      'Place the fish on a steaming tray, tucking sliced young ginger and tomato wedges around it. Scatter spring onions and coriander on top and steam for 20 minutes.',
      'Serve hot alongside warm soft rice.',
    ],
  },
  'ikan-haruan-bakar': {
    title: 'Citrus Grilled Snakehead Fish (Ikan Haruan Bakar)',
    subtitle: 'Specially suited for mothers recovering from Caesarean delivery',
    categoryLabel: 'Fish Dishes',
    prepTime: '15 mins',
    cookTime: '15 mins',
    servings: '1 serving',
    tip: 'Snakehead fish (ikan haruan) is prized for supporting internal wound recovery.',
    ingredientGroups: [
      {
        groupName: 'Ingredients A',
        items: [
          '1 whole snakehead fish (ikan haruan, cleaned and lightly scored)',
          'Pinch of salt',
          '1 Sunkist orange (halved)',
        ],
      },
      {
        groupName: 'Ingredients B (Pounded)',
        items: [
          '1 tsp black pepper',
          '2 inches ginger',
          '2 inches cekur (aromatic ginger)',
          '2 inches fresh turmeric',
          '4 cloves garlic',
        ],
      },
    ],
    steps: [
      'Rub the pounded spice paste and a pinch of salt all over the scored snakehead fish, then grill until cooked through.',
      'Transfer to a serving plate and squeeze fresh Sunkist orange juice over the hot fish.',
      'Enjoy with warm soft rice.',
    ],
  },
};

export function getLocalizedRecipe(recipe: Recipe, lang: Language) {
  if (lang === 'ms') {
    return {
      title: recipe.title,
      subtitle: recipe.subtitle,
      categoryLabel: recipe.category,
      prepTime: recipe.prepTime,
      cookTime: recipe.cookTime,
      servings: recipe.servings,
      tip: recipe.tip,
      note: recipe.note,
      ingredientGroups: recipe.ingredientGroups,
      steps: recipe.steps,
    };
  }
  const en = RECIPE_EN[recipe.id];
  if (!en) {
    return {
      title: recipe.title,
      subtitle: recipe.subtitle,
      categoryLabel: CATEGORY_EN_MAP[recipe.category] || recipe.category,
      prepTime: recipe.prepTime,
      cookTime: recipe.cookTime,
      servings: recipe.servings,
      tip: recipe.tip,
      note: recipe.note,
      ingredientGroups: recipe.ingredientGroups,
      steps: recipe.steps,
    };
  }
  return en;
}
