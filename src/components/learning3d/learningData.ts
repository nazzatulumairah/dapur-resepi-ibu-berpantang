export type LearningModuleId = 'nutrition' | 'body' | 'herbs';

export type FoodGroupId = 'protein' | 'vegetables' | 'fruits' | 'carbs';
export type BodyZoneId = 'uterus' | 'pelvicFloor' | 'coreAbdomen' | 'breastMilk' | 'spinePosture';
export type HerbId = 'ginger' | 'turmeric' | 'lemongrass' | 'pandan' | 'pegaga';

export interface BilingualText {
  ms: string;
  en: string;
}

export interface LearningItem {
  id: string;
  name: BilingualText;
  subtitle: BilingualText;
  color: string;
  summary: BilingualText;
  benefits: { ms: string[]; en: string[] };
  tip: BilingualText;
  relatedRecipeIds: string[];
}

export const NUTRITION_ITEMS: LearningItem[] = [
  {
    id: 'protein',
    name: { ms: 'Protein (Ayam Masak)', en: 'Protein (Cooked Chicken)' },
    subtitle: { ms: '¼ Pinggan · Pemulihan Tisu', en: '¼ Plate · Tissue Healing' },
    color: '#D97B66',
    summary: {
      ms: 'Protein seperti ayam masak, ikan dan telur membantu membaiki tisu dan luka selepas bersalin serta menyokong tenaga harian ibu.',
      en: 'Protein such as cooked chicken, fish, and eggs helps repair postpartum tissues and wounds while supporting steady daily energy.',
    },
    benefits: {
      ms: [
        'Menyokong penyembuhan luka bersalin normal dan caesarean',
        'Membantu mengekalkan kekuatan otot dan imuniti',
        'Sumber baik termasuk ayam kampung masak/bakar, ikan haruan, tenggiri dan telur',
      ],
      en: [
        'Supports healing after vaginal or caesarean delivery',
        'Helps maintain muscle strength and immune function',
        'Great choices include cooked free-range chicken, snakehead fish, mackerel, and eggs',
      ],
    },
    tip: {
      ms: 'Pilih cara masak kukus, rebus, sup atau bakar supaya khasiat kekal dan mudah dihadam.',
      en: 'Choose steaming, simmering, soup, or gentle roasting so nutrients stay easy to digest.',
    },
    relatedRecipeIds: ['ayam-kukus-halia', 'sup-ikan-haruan', 'ikan-merah-kukus'],
  },
  {
    id: 'vegetables',
    name: { ms: 'Sayuran Hijau', en: 'Green Vegetables' },
    subtitle: { ms: '¼ Pinggan · Serat & Vitamin', en: '¼ Plate · Fiber & Vitamins' },
    color: '#4F9455',
    summary: {
      ms: 'Sayuran hijau segar seperti sawi (bok choy), brokoli dan kacang hijau kaya serat, zat besi serta vitamin untuk mencegah sembelit.',
      en: 'Fresh green vegetables such as bok choy, broccoli, and green beans supply fiber, iron, and vitamins for smooth digestion.',
    },
    benefits: {
      ms: [
        'Membantu melancarkan penghadaman dan elak sembelit berpantang',
        'Membekalkan zat besi, folat dan antioksidan semula jadi',
        'Contoh baik: sawi bok choy, brokoli, pegaga dan peria katak',
      ],
      en: [
        'Supports gentle digestion and helps prevent postpartum constipation',
        'Supplies natural iron, folate, and antioxidants',
        'Good options include bok choy, broccoli, pegaga, and fresh leafy greens',
      ],
    },
    tip: {
      ms: 'Celur, kukus atau tumis ringkas dengan halia dan bawang putih supaya perut rasa hangat.',
      en: 'Lightly steam, blanch, or stir-fry with ginger and garlic for a comforting warm dish.',
    },
    relatedRecipeIds: ['brokoli-kukus-isi-tenggiri', 'kerabu-pegaga', 'peria-katak-masak-asam'],
  },
  {
    id: 'fruits',
    name: { ms: 'Buah-buahan Segar', en: 'Fresh Fruits' },
    subtitle: { ms: 'Vitamin C & Penghidratan', en: 'Vitamin C & Hydration' },
    color: '#E86A58',
    summary: {
      ms: 'Buah berwarna-warni seperti tembikai, oren, betik dan anggur membekalkan vitamin C untuk membantu penyerapan zat besi dan pemulihan.',
      en: 'Colorful fruits like watermelon, orange, papaya, and grapes supply vitamin C to aid iron absorption and gentle recovery.',
    },
    benefits: {
      ms: [
        'Vitamin C membantu penghasilan kolagen untuk pemulihan kulit',
        'Kaya dengan air dan serat lembut untuk penghidratan',
        'Tembikai, oren, betik dan anggur sangat segar dan berkhasiat',
      ],
      en: [
        'Vitamin C helps build collagen to support tissue repair',
        'Naturally hydrating with gentle dietary fiber',
        'Watermelon, orange, papaya, and grapes make bright, wholesome servings',
      ],
    },
    tip: {
      ms: 'Ambil buah suhu bilik dalam hidangan kecil bersama air suam sepanjang hari.',
      en: 'Enjoy fruit at room temperature in small servings alongside warm water throughout the day.',
    },
    relatedRecipeIds: ['salad-buah-buahan', 'ikan-haruan-bakar', 'sup-tomato-roti-bawang-putih'],
  },
  {
    id: 'carbs',
    name: { ms: 'Karbohidrat (Nasi Putih)', en: 'Carbohydrates (White Rice)' },
    subtitle: { ms: '½ Pinggan · Tenaga Utama', en: '½ Plate · Steady Energy' },
    color: '#DEC074',
    summary: {
      ms: 'Nasi putih panas dan lembut membekalkan tenaga segera yang selesa untuk perut, terutamanya bagi ibu yang menyusukan bayi.',
      en: 'Warm, soft white rice provides gentle, steady energy that feels comforting—especially for mothers recovering and breastfeeding.',
    },
    benefits: {
      ms: [
        'Sumber tenaga utama supaya badan tidak mudah letih',
        'Membantu ibu kekal bertenaga ketika menjaga dan menyusu bayi',
        'Padankan nasi putih lembut dengan lauk panas, sup dan sayur hijau',
      ],
      en: [
        'Primary fuel to help reduce postpartum fatigue',
        'Supports stamina while caring for and nursing a newborn',
        'Pair warm white rice with cooked protein, clear soups, and leafy greens',
      ],
    },
    tip: {
      ms: 'Ambil mengikut keperluan tubuh dan padankan dengan lauk berkuah panas.',
      en: 'Keep portions comfortable and pair with nourishing warm broths or steamed dishes.',
    },
    relatedRecipeIds: ['nasi-ulam-mudah', 'roti-bakar-kasih-ayah', 'sandwic-mama'],
  },
];

export const BODY_ITEMS: LearningItem[] = [
  {
    id: 'uterus',
    name: { ms: 'Pemulihan Rahim (Involusi)', en: 'Uterine Recovery (Involution)' },
    subtitle: { ms: 'Kira-kira 6 Minggu', en: 'Approx. 6 Weeks' },
    color: '#D47B78',
    summary: {
      ms: 'Selepas bersalin, rahim secara beransur-ansur mengecut kembali ke saiz asal melalui proses involusi semula jadi.',
      en: 'After childbirth, the uterus gradually shrinks back toward its pre-pregnancy size through natural involution.',
    },
    benefits: {
      ms: [
        'Pengecutan lembut paling ketara pada minggu pertama selepas bersalin',
        'Penyusuan susu ibu merangsang hormon oksitosin yang membantu proses ini',
        'Rehat yang cukup dan pemakanan hangat menyokong keselesaan ibu',
      ],
      en: [
        'Gentle contractions are most noticeable during the first postpartum week',
        'Breastfeeding naturally releases oxytocin that supports this recovery',
        'Adequate rest and warm nourishing meals help support comfort',
      ],
    },
    tip: {
      ms: 'Jika berlaku kesakitan kuat atau pendarahan luar biasa, segera berjumpa doktor.',
      en: 'Always consult your doctor promptly if you notice severe pain or unusual bleeding.',
    },
    relatedRecipeIds: ['sup-ikan-haruan', 'ikan-haruan-masak-lada-hitam'],
  },
  {
    id: 'pelvicFloor',
    name: { ms: 'Lantai Pelvik', en: 'Pelvic Floor' },
    subtitle: { ms: 'Sokongan Dalaman', en: 'Inner Support Muscles' },
    color: '#5E9F8B',
    summary: {
      ms: 'Otot lantai pelvik menyokong organ bahagian bawah badan dan memerlukan masa untuk kembali kuat selepas kehamilan.',
      en: 'Pelvic floor muscles support lower abdominal organs and need gentle time to regain strength after birth.',
    },
    benefits: {
      ms: [
        'Membantu menstabilkan pundi kencing, rahim dan bahagian pinggul',
        'Latihan pernafasan lembut dan senaman Kegel secara berperingkat sangat membantu',
        'Elakkan mengangkat beban terlalu berat pada fasa awal pemulihan',
      ],
      en: [
        'Supports bladder comfort, pelvic organs, and core stability',
        'Gentle breathing and gradual Kegel exercises aid recovery',
        'Avoid lifting heavy items during the early postpartum weeks',
      ],
    },
    tip: {
      ms: 'Tanya jururawat atau ahli fisioterapi tentang masa sesuai memulakan senaman lantai pelvik.',
      en: 'Ask your midwife or physiotherapist when it is comfortable to begin pelvic floor exercises.',
    },
    relatedRecipeIds: ['bening-ikan-bilis', 'singgang-ikan'],
  },
  {
    id: 'coreAbdomen',
    name: { ms: 'Otot Teras & Perut', en: 'Core & Abdomen' },
    subtitle: { ms: 'Pengukuhan Berperingkat', en: 'Gradual Rebuilding' },
    color: '#E0B956',
    summary: {
      ms: 'Otot perut meregang semasa mengandung dan perlahan-lahan merapat semula selepas melahirkan bayi.',
      en: 'Abdominal muscles stretch during pregnancy and gradually move back toward the midline after delivery.',
    },
    benefits: {
      ms: [
        'Postur duduk dan bangun dari sisi mengurangkan tekanan pada perut',
        'Serat dan air suam membantu perut terasa lebih selesa dan kempis',
        'Bagi ibu caesarean, elakkan pergerakan perut yang mendadak',
      ],
      en: [
        'Rolling onto your side before sitting up reduces abdominal strain',
        'Warm fluids and gentle fiber help keep digestion comfortable',
        'After a caesarean birth, avoid sudden bending or intense abdominal moves',
      ],
    },
    tip: {
      ms: 'Dengar isyarat badan sendiri dan pulih mengikut kadar yang selesa.',
      en: 'Listen to your body and move gently at your own recovery pace.',
    },
    relatedRecipeIds: ['ayam-kampung-masak-selasih', 'ikan-bilis-lada-hitam'],
  },
  {
    id: 'breastMilk',
    name: { ms: 'Sokongan Penyusuan', en: 'Lactation & Chest Care' },
    subtitle: { ms: 'Penghidratan & Nutrisi', en: 'Hydration & Nourishment' },
    color: '#E8A586',
    summary: {
      ms: 'Tubuh menghasilkan susu ibu secara aktif selepas bersalin, menjadikan air suam dan kalori sihat sangat penting.',
      en: 'The body actively produces breast milk postpartum, making steady hydration and balanced calories essential.',
    },
    benefits: {
      ms: [
        'Minum air suam sebelum dan selepas menyusukan bayi',
        'Makanan berkhasiat seperti sup ikan, ulam dan buah membantu tenaga',
        'Baju menyusu yang longgar dan selesa membantu peredaran udara',
      ],
      en: [
        'Sip warm water before and after nursing sessions',
        'Balanced soups, leafy greens, and whole foods support steady energy',
        'Soft, breathable clothing keeps you comfortable throughout the day',
      ],
    },
    tip: {
      ms: 'Hubungi kaunselor laktasi jika memerlukan panduan pelekapan atau keselesaan penyusuan.',
      en: 'Reach out to a lactation consultant anytime you want hands-on feeding support.',
    },
    relatedRecipeIds: ['brokoli-kukus-isi-tenggiri', 'salad-buah-buahan'],
  },
  {
    id: 'spinePosture',
    name: { ms: 'Postur & Tulang Belakang', en: 'Posture & Back Support' },
    subtitle: { ms: 'Rehat Leher & Pinggang', en: 'Neck & Lower Back Care' },
    color: '#C7A684',
    summary: {
      ms: 'Kerap mendukung dan menyusukan bayi mudah menyebabkan ketegangan pada bahu, leher dan pinggang.',
      en: 'Frequent carrying and nursing can place extra strain on the shoulders, neck, and lower back.',
    },
    benefits: {
      ms: [
        'Gunakan bantal sokongan untuk membawa bayi menghampiri paras dada',
        'Sandarkan belakang dengan baik ketika duduk lama',
        'Regangan bahu lembut membantu melonggarkan otot tegang',
      ],
      en: [
        'Use a supportive pillow to bring your baby up to chest height',
        'Rest your back gently against cushions while seated',
        'Light shoulder rolls help ease everyday tension',
      ],
    },
    tip: {
      ms: 'Minta bantuan keluarga agar ibu dapat tidur dan merehatkan badan secukupnya.',
      en: 'Share baby care moments with family so you can rest your back regularly.',
    },
    relatedRecipeIds: ['daging-bakar-lada-hitam', 'ayam-kampung-rendang-ibu'],
  },
];

export const HERB_ITEMS: LearningItem[] = [
  {
    id: 'ginger',
    name: { ms: 'Halia', en: 'Ginger' },
    subtitle: { ms: 'Zingiber officinale', en: 'Zingiber officinale' },
    color: '#C99B5E',
    summary: {
      ms: 'Rimpang utama masakan berpantang Malaysia yang memberikan aroma wangi dan rasa hangat lembut.',
      en: 'A beloved Malaysian confinement rhizome known for its fragrant aroma and gentle warming character.',
    },
    benefits: {
      ms: [
        'Membantu memanaskan badan dan memberi rasa selesa pada perut',
        'Sering dikukus bersama ayam, ditumbuk untuk sup atau dimasukkan dalam singgang',
        'Mengandungi sebatian gingerol semula jadi yang kaya antioksidan',
      ],
      en: [
        'Traditionally used to gently warm the body and soothe digestion',
        'Steamed with chicken, simmered in broths, or bruised into clear soups',
        'Naturally contains antioxidant gingerol compounds',
      ],
    },
    tip: {
      ms: 'Hiris nipis halia muda untuk rasa lembut yang wangi tanpa terlalu pedas.',
      en: 'Slice young ginger thinly for a mellow, aromatic flavor without harsh heat.',
    },
    relatedRecipeIds: ['ayam-kukus-halia', 'sup-ikan-haruan', 'ikan-merah-kukus'],
  },
  {
    id: 'turmeric',
    name: { ms: 'Kunyit Hidup', en: 'Fresh Turmeric' },
    subtitle: { ms: 'Curcuma longa', en: 'Curcuma longa' },
    color: '#E09224',
    summary: {
      ms: 'Rimpang berwarna kuning keemasan yang memberi warna semula jadi dan aroma segar dalam masakan tradisional.',
      en: 'Golden-orange fresh rhizome prized in Malay kitchens for vibrant natural color and earthy fragrance.',
    },
    benefits: {
      ms: [
        'Kaya dengan kurkumin sebagai antioksidan semula jadi',
        'Menambahkan warna keemasan menarik dalam ikan bakar dan singgang',
        'Dipadankan cantik dengan bawang merah, bawang putih dan asam gelugur',
      ],
      en: [
        'Rich in naturally occurring curcumin antioxidants',
        'Gives grilled fish and clear broths a cheerful golden hue',
        'Pairs harmoniously with shallots, garlic, and tamarind slices',
      ],
    },
    tip: {
      ms: 'Gunakan kunyit hidup berbanding serbuk untuk aroma masakan lebih segar.',
      en: 'Pound fresh turmeric root instead of powder for a brighter, fresher aroma.',
    },
    relatedRecipeIds: ['singgang-ikan', 'ikan-haruan-bakar', 'talam-berempah'],
  },
  {
    id: 'lemongrass',
    name: { ms: 'Serai', en: 'Lemongrass' },
    subtitle: { ms: 'Cymbopogon citratus', en: 'Cymbopogon citratus' },
    color: '#88AB58',
    summary: {
      ms: 'Batang herba segar beraroma sitrus lembut yang menaikkan selera dan mengurangkan bau hanyir ikan.',
      en: 'Fragrant citrus-scented stalk that refreshes appetites and naturally balances fish or poultry dishes.',
    },
    benefits: {
      ms: [
        'Memberikan keharuman segar seperti limau dalam masakan stim dan bakar',
        'Mengandungi vitamin C dan sebatian tumbuhan semula jadi',
        'Sangat sesuai diketuk dalam sup, rendang lembut dan kerabu',
      ],
      en: [
        'Infuses steamed, braised, and grilled dishes with bright citrus aroma',
        'Provides small amounts of vitamin C and calming botanical compounds',
        'Bruise gently before simmering in broths, salads, or herb rice',
      ],
    },
    tip: {
      ms: 'Titik pangkal serai supaya minyak pati wangi keluar ketika memasak.',
      en: 'Lightly crush the pale bulbous base to release its fragrant essential oils.',
    },
    relatedRecipeIds: ['ayam-kampung-rendang-ibu', 'nasi-ulam-mudah', 'botok-pucuk-ulaman-ikan-tenggiri'],
  },
  {
    id: 'pandan',
    name: { ms: 'Daun Pandan', en: 'Pandan Leaves' },
    subtitle: { ms: 'Pandanus amaryllifolius', en: 'Pandanus amaryllifolius' },
    color: '#4B8E4A',
    summary: {
      ms: 'Daun hijau wangi ikonik Malaysia yang digunakan untuk mengharumkan nasi, kuih tradisional dan minuman suam.',
      en: 'Iconic Malaysian fragrant green leaf used to perfume warm rice, traditional snacks, and herbal teas.',
    },
    benefits: {
      ms: [
        'Aroma semula jadi yang menenangkan suasana dapur dan waktu makan',
        'Membantu menaikkan selera tanpa perlu perasa tambahan',
        'Boleh disimpul dalam masakan kukus atau nasi lembut',
      ],
      en: [
        'Gentle natural fragrance brings calm comfort to mealtime',
        'Enhances dishes naturally without needing heavy seasoning',
        'Tie into a neat knot before steaming with rice or gentle desserts',
      ],
    },
    tip: {
      ms: 'Basuh bersih dan simpul 1–2 helai daun pandan untuk aroma lembut yang segar.',
      en: 'Rinse and knot one or two leaves together to scent dishes effortlessly.',
    },
    relatedRecipeIds: ['talam-berempah', 'nasi-ulam-mudah'],
  },
  {
    id: 'pegaga',
    name: { ms: 'Daun Pegaga', en: 'Pegaga (Gotu Kola)' },
    subtitle: { ms: 'Centella asiatica', en: 'Centella asiatica' },
    color: '#5B9D55',
    summary: {
      ms: 'Ulam tradisional kegemaran ramai ibu berpantang kerana daunnya lembut, segar dan penuh nutrisi.',
      en: 'A treasured Malaysian traditional green cherished for its crisp, tender leaves and nourishing nutrients.',
    },
    benefits: {
      ms: [
        'Kaya dengan serat, vitamin A, vitamin C dan mineral',
        'Sedap dijadikan kerabu segar, nasi ulam atau botok ikan',
        'Membantu melengkapkan sajian sayuran hijau harian',
      ],
      en: [
        'Provides gentle fiber along with vitamins A, C, and natural minerals',
        'Delicious finely shredded in herb salads, mixed rice, or steamed fish parcels',
        'An easy way to add vibrant green freshness to postpartum meals',
      ],
    },
    tip: {
      ms: 'Rendam sekejap dalam air bersih sebelum dihiris halus untuk ulam yang rangup.',
      en: 'Rinse thoroughly and shred finely just before serving to keep leaves crisp.',
    },
    relatedRecipeIds: ['kerabu-pegaga', 'botok-pucuk-ulaman-ikan-tenggiri', 'nasi-ulam-mudah'],
  },
];
