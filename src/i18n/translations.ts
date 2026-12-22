export type Language = 'ms' | 'en';

export interface UIMessages {
  brandName: string;
  nav: {
    home: string;
    recipes: string;
    categories: string;
    cooking: string;
    planner: string;
    shopping: string;
    favourites: string;
    learning: string;
    assistant: string;
    sound: string;
    music: string;
  };
  soundMenu: {
    title: string;
    subtitle: string;
    sfxTitle: string;
    sfxDesc: string;
    voiceTitle: string;
    voiceDesc: string;
    bgmTitle: string;
    bgmDesc: string;
    bgmVolumeLabel: string;
    bgmTurnOff: string;
    bgmTurnOn: string;
    on: string;
    off: string;
    muted: string;
  };
  hero: {
    kicker: string;
    headlinePrefix: string;
    headlineHighlight: string;
    supporting: string;
    exploreBtn: string;
    askChefBtn: string;
    emojiHint: string;
    chefSpotlightKicker: string;
    chefSpotlightTitle: string;
    chefSpotlightDesc: string;
    startChatBtn: string;
    categoryKicker: string;
    categoryTitle: string;
    viewAll23: string;
    recipesWord: string;
    exampleWord: string;
    quickPrompts: string[];
    greetings: string[];
    dailyRecipeKicker: string;
    dailyRecipeBadge: string;
    dailyRecipeMicro: string;
    dailyRecipeViewBtn: string;
    dailyRecipeCookBtn: string;
  };
  collection: {
    favouritesTitle: string;
    favouritesSubtitle: string;
    categoriesTitle: string;
    categoriesSubtitle: string;
    allTitle: string;
    allSubtitle: string;
    searchPlaceholder: string;
    sortLabel: string;
    sortBook: string;
    sortFastest: string;
    sortAz: string;
    popularLabel: string;
    showingPrefix: string;
    showingSuffix: string;
    inCategory: string;
    showAll: string;
    emptyFavTitle: string;
    emptySearchTitle: string;
    emptyFavDesc: string;
    emptySearchDesc: string;
    explore23: string;
    resetSearch: string;
    viewRecipe: string;
    recipeNumberPrefix: string;
    minShort: string;
  };
  detail: {
    backToCollection: string;
    saved: string;
    save: string;
    share: string;
    print: string;
    prepTime: string;
    cookTime: string;
    servings: string;
    tipTitle: string;
    startCookingMode: string;
    askChef: string;
    ingredientsTitle: string;
    checkedPrefix: string;
    checkedOf: string;
    checkedDone: string;
    reset: string;
    instructionsTitle: string;
    stepsCompleteCount: string;
    openStepByStep: string;
    savedToast: string;
    removedToast: string;
    sharedToast: string;
    copiedToast: string;
    copyFailToast: string;
    planMealBtn: string;
    addToShoppingBtn: string;
    addedShoppingToast: string;
    notesTitle: string;
    notesSubtitle: string;
    notesPlaceholder: string;
    notesSaveBtn: string;
    notesSavedToast: string;
    notesEmptyTitle: string;
    notesEmptyDesc: string;
    notesQuickTags: string[];
    notesUpdatedLabel: string;
  };
  cooking: {
    modeLabel: string;
    backToRecipe: string;
    closeIngredients: string;
    checkIngredients: string;
    progressLabel: string;
    stepsDoneOf: string;
    restart: string;
    ingredientsHeading: string;
    voiceGuideTitle: string;
    voiceGuideReady: string;
    voiceGuideLoading: string;
    voiceGuideSpeaking: string;
    voiceGuidePaused: string;
    voiceGuideMuted: string;
    stopReading: string;
    readStep: string;
    pauseReading: string;
    resumeReading: string;
    replayReading: string;
    stepOf: string;
    stepDone: string;
    markDone: string;
    prevStep: string;
    doneAndNext: string;
    finishCooking: string;
    congratsTitle: string;
    congratsDesc: string;
    cookAgain: string;
    backToDetailBtn: string;
    celebrateBubble: string;
    timerTitle: string;
    timerStart: string;
    timerPause: string;
    timerReset: string;
    timerDoneToast: string;
    achievementEarned: string;
    achievementCountLabel: string;
    microReady: string;
  };
  planner: {
    kicker: string;
    title: string;
    subtitle: string;
    autoFillBtn: string;
    clearAllBtn: string;
    generateShoppingBtn: string;
    autoFillToast: string;
    clearedToast: string;
    addMealBtn: string;
    changeMealBtn: string;
    pickRecipeTitle: string;
    pickRecipeSubtitle: string;
    searchRecipesPlaceholder: string;
    mealsCountLabel: string;
    days: string[];
    slots: {
      breakfast: string;
      lunch: string;
      dinner: string;
    };
  };
  shopping: {
    kicker: string;
    title: string;
    subtitle: string;
    fromPlannerBtn: string;
    selectRecipesTitle: string;
    selectRecipesSubtitle: string;
    addCustomPlaceholder: string;
    addCustomBtn: string;
    copyListBtn: string;
    clearCheckedBtn: string;
    clearAllBtn: string;
    emptyTitle: string;
    emptyDesc: string;
    emptyCtaPlanner: string;
    checkedSummary: string;
    copiedToast: string;
    fromPlannerToast: string;
    forRecipePrefix: string;
    customCategory: string;
  };
  assistant: {
    kicker: string;
    name: string;
    stateIdle: string;
    stateListening: string;
    stateProcessing: string;
    stateSpeaking: string;
    bubbleListening: string;
    bubbleProcessing: string;
    bubbleSpeaking: string;
    bubbleIdle: string;
    micStop: string;
    micStart: string;
    micHintRecording: string;
    micHintListening: string;
    micHintIdle: string;
    handsFreeLabel: string;
    handsFreeDesc: string;
    detectedText: string;
    sendDetectedNow: string;
    replayVoice: string;
    pauseVoice: string;
    resumeVoice: string;
    stopSpeaking: string;
    stopListeningBanner: string;
    voiceOn: string;
    voiceOff: string;
    chatTitle: string;
    contextPrefix: string;
    defaultContext: string;
    restartChat: string;
    listenReply: string;
    thinkingNote: string;
    inputPlaceholder: string;
    sendBtn: string;
    quickSuggestions: string[];
    welcomeMessage: string;
  };
  floating: {
    title: string;
    subtitle: string;
  };
  footer: {
    credit: string;
    developerPrefix: string;
    developerName: string;
    allRecipes: string;
    chefLabel: string;
  };
  toasts: {
    sfxOn: string;
    sfxOff: string;
    voiceOn: string;
    voiceOff: string;
    bgmOn: string;
    bgmOff: string;
    langChanged: string;
  };
}

export const TRANSLATIONS: Record<Language, UIMessages> = {
  ms: {
    brandName: 'Dapur Resepi Ibu',
    nav: {
      home: 'Utama',
      recipes: 'Resepi',
      categories: 'Kategori',
      cooking: 'Mod Memasak',
      planner: 'Perancang',
      shopping: 'Belanja',
      favourites: 'Kegemaran',
      learning: 'Belajar 3D',
      assistant: 'Tanya Chef Fazalina',
      sound: 'Bunyi',
      music: 'Muzik',
    },
    soundMenu: {
      title: 'Tetapan Bunyi & Suara',
      subtitle: 'Kawal bunyi kesan aplikasi, muzik restoran dan suara Chef Fazalina.',
      sfxTitle: 'Bunyi Klik, Emoji & Masak',
      sfxDesc: 'Kesan bunyi ikan, ayam, periuk & butang',
      voiceTitle: 'Suara Chef Fazalina',
      voiceDesc: 'Bacaan suara Bahasa Melayu / Inggeris',
      bgmTitle: 'Muzik Latar Restoran',
      bgmDesc: 'Alunan perlahan & lembut seperti kafe',
      bgmVolumeLabel: 'Kelantangan Muzik',
      bgmTurnOff: 'Matikan Muzik',
      bgmTurnOn: 'Hidupkan Muzik',
      on: 'Hidup',
      off: 'Senyap',
      muted: 'Bisu',
    },
    hero: {
      kicker: 'Koleksi Buku Resipi Ibu Berpantang · Chef Fazalina Ismail',
      headlinePrefix: 'Selamat Datang ke',
      headlineHighlight: 'Dapur Resepi Ibu!',
      supporting:
        'Temui pelbagai resepi tradisional yang mudah disediakan untuk melengkapi perjalanan berpantang anda. Lengkap dengan 23 hidangan sebenar daripada buku serta bantuan suara Chef Fazalina di dapur.',
      exploreBtn: 'Teroka Resepi',
      askChefBtn: 'Berbual dengan Chef Fazalina',
      emojiHint: 'Tekan ikon makanan untuk dengar bunyi masakan & terus ke kategori:',
      chefSpotlightKicker: 'Pembantu Masakan AI & Suara Peribadi Anda',
      chefSpotlightTitle: 'Chef Fazalina Sedia Membantu di Dapur!',
      chefSpotlightDesc:
        'Tak perlu taip panjang! Tekan mikrofon dan terus berbual dengan Chef Fazalina dalam Bahasa Melayu atau English. Semua cadangan merujuk terus kepada 23 resepi rasmi daripada buku Resipi Ibu Berpantang.',
      startChatBtn: 'Mula Berbual Suara dengan Chef Fazalina',
      categoryKicker: '23 Hidangan Tradisional & Moden',
      categoryTitle: 'Kategori Resepi Berpantang',
      viewAll23: 'Lihat kesemua 23 resepi',
      recipesWord: 'resepi',
      exampleWord: 'Contoh',
      quickPrompts: [
        'Chef Fazalina, saya nak masak ikan hari ni. Ada cadangan?',
        'Resepi apa yang sesuai untuk ibu pembedahan caesarean?',
        'Saya ada ayam kampung dan halia muda, nak masak apa?',
        'Terangkan cara buat Kerabu Pegaga langkah demi langkah.',
      ],
      greetings: [
        'Hai! Chef Fazalina ada di sini. Jom kita masak hidangan berpantang yang berkhasiat!',
        'Tekan saja mikrofon kalau nak berbual terus dengan saya, tak perlu taip pun!',
        'Jangan risau, Fazalina bantu anda satu-satu dari bahan hingga siap hidang.',
      ],
      dailyRecipeKicker: 'Pilihan Istimewa Hari Ini',
      dailyRecipeBadge: 'Jom masak hari ini!',
      dailyRecipeMicro: 'Cadangan menu harian daripada buku Chef Fazalina Ismail',
      dailyRecipeViewBtn: 'Lihat Resepi',
      dailyRecipeCookBtn: 'Terus Masak',
    },
    collection: {
      favouritesTitle: 'Resepi Kegemaran Anda',
      favouritesSubtitle: 'Senarai hidangan pilihan hati yang telah anda simpan secara tempatan.',
      categoriesTitle: 'Teroka Mengikut Kategori',
      categoriesSubtitle:
        'Pilih kategori masakan untuk melihat resepi tradisional dan moden daripada buku.',
      allTitle: 'Koleksi Lengkap 23 Resepi Berpantang',
      allSubtitle:
        'Semua resepi dan gambar masakan sebenar daripada buku Resipi Ibu Berpantang oleh Chef Fazalina Ismail.',
      searchPlaceholder: 'Cari nama resepi atau bahan (cth: ikan haruan, halia, ayam)...',
      sortLabel: 'Susun:',
      sortBook: 'Urutan Buku (1–23)',
      sortFastest: 'Masa Paling Singkat',
      sortAz: 'Abjad A–Z',
      popularLabel: 'Bahan popular:',
      showingPrefix: 'Menunjukkan',
      showingSuffix: 'resepi',
      inCategory: 'dalam kategori',
      showAll: 'Papar semua resepi',
      emptyFavTitle: 'Belum ada resepi kegemaran disimpan',
      emptySearchTitle: 'Tiada resepi ditemui untuk carian ini',
      emptyFavDesc:
        'Tekan ikon hati pada mana-mana kad resepi untuk menyimpannya di sini supaya mudah dirujuk ketika memasak.',
      emptySearchDesc:
        'Cuba kata kunci lain seperti ikan haruan, ayam kampung, pegaga, atau set semula penapis.',
      explore23: 'Teroka 23 Resepi',
      resetSearch: 'Set Semula Carian',
      viewRecipe: 'Lihat Resepi',
      recipeNumberPrefix: 'Resepi',
      minShort: 'min',
    },
    detail: {
      backToCollection: 'Kembali ke Koleksi',
      saved: 'Disimpan',
      save: 'Simpan',
      share: 'Kongsi',
      print: 'Cetak',
      prepTime: 'Penyediaan',
      cookTime: 'Memasak',
      servings: 'Hidangan',
      tipTitle: 'Tip Chef Fazalina Ismail',
      startCookingMode: 'Mula Mod Memasak',
      askChef: 'Tanya Chef Fazalina',
      ingredientsTitle: 'Bahan-bahan',
      checkedPrefix: '',
      checkedOf: 'daripada',
      checkedDone: 'bahan telah disemak',
      reset: 'Set Semula',
      instructionsTitle: 'Cara Membuat',
      stepsCompleteCount: 'langkah penyediaan lengkap daripada buku',
      openStepByStep: 'Buka Mod Langkah Demi Langkah',
      savedToast: 'disimpan ke Kegemaran!',
      removedToast: 'dikeluarkan daripada Kegemaran.',
      sharedToast: 'Resepi berjaya dikongsi!',
      copiedToast: 'Resepi telah disalin! Anda boleh tampal untuk dikongsi.',
      copyFailToast: 'Tidak dapat menyalin resepi secara automatik.',
      planMealBtn: 'Tambah ke Perancang',
      addToShoppingBtn: 'Masuk Senarai Belanja',
      addedShoppingToast: 'Bahan telah ditambah ke Senarai Belanja!',
      notesTitle: 'Nota Memasak Peribadi',
      notesSubtitle: 'Catat tip tersendiri seperti rasa keluarga, sukatan halia atau variasi bahan.',
      notesPlaceholder: 'Tulis nota anda untuk resepi ini (cth: Kurangkan lada hitam sedikit, sedap dimakan panas)...',
      notesSaveBtn: 'Simpan Nota',
      notesSavedToast: 'Nota memasak berjaya disimpan!',
      notesEmptyTitle: 'Belum ada nota peribadi lagi',
      notesEmptyDesc: 'Tulis catatan kecil anda di bawah untuk rujukan masakan akan datang.',
      notesQuickTags: ['Sedap & berkhasiat!', 'Kurangkan pedas', 'Tambah halia muda', 'Keluarga suka'],
      notesUpdatedLabel: 'Disimpan:',
    },
    cooking: {
      modeLabel: 'Mod Memasak Interaktif',
      backToRecipe: 'Lihat Resepi',
      closeIngredients: 'Tutup Bahan',
      checkIngredients: 'Semak Bahan',
      progressLabel: 'Kemajuan Memasak:',
      stepsDoneOf: 'langkah siap',
      restart: 'Ulang Semula',
      ingredientsHeading: 'Senarai Bahan',
      voiceGuideTitle: 'Panduan Suara Chef Fazalina',
      voiceGuideReady: 'Tekan Main untuk dengar langkah ini.',
      voiceGuideLoading: 'Menyediakan suara Chef Fazalina...',
      voiceGuideSpeaking: 'Chef Fazalina sedang membacakan langkah ini...',
      voiceGuidePaused: 'Bacaan dijeda. Tekan Sambung untuk teruskan.',
      voiceGuideMuted: 'Suara dibisukan. Hidupkan di menu Bunyi jika mahu bacaan suara.',
      stopReading: 'Henti',
      readStep: 'Main',
      pauseReading: 'Jeda',
      resumeReading: 'Sambung',
      replayReading: 'Ulang',
      stepOf: 'DARIPADA',
      stepDone: 'Langkah Selesai',
      markDone: 'Tandakan Selesai',
      prevStep: 'Langkah Sebelum',
      doneAndNext: 'Selesai & Langkah Seterusnya',
      finishCooking: 'Siap Memasak!',
      congratsTitle: 'Syabas! Hidangan Sudah Siap!',
      congratsDesc: 'telah berjaya disiapkan. Jangan lupa hidangkan panas-panas ya!',
      cookAgain: 'Masak Semula',
      backToDetailBtn: 'Kembali ke Paparan Resepi',
      celebrateBubble: 'Tahniah! Resepi dah siap dimasak! Selamat menjamu selera.',
      timerTitle: 'Pemasa Memasak Dapur',
      timerStart: 'Mula',
      timerPause: 'Jeda',
      timerReset: 'Set Semula',
      timerDoneToast: 'Ting! Masa memasak telah tamat!',
      achievementEarned: 'Lencana Pencapaian Dapur',
      achievementCountLabel: 'hidangan telah berjaya disiapkan',
      microReady: 'Resepi dah siap!',
    },
    planner: {
      kicker: 'Perancangan Makanan 7 Hari · Berpantang & Keluarga',
      title: 'Perancang Menu Mingguan',
      subtitle: 'Susun sarapan, makan tengah hari dan makan malam untuk tujuh hari dengan mudah.',
      autoFillBtn: 'Auto-Cadang Menu 7 Hari',
      clearAllBtn: 'Kosongkan Jadual',
      generateShoppingBtn: 'Jana Senarai Belanja',
      autoFillToast: 'Menu mingguan telah diisi dengan cadangan berkhasiat!',
      clearedToast: 'Jadual mingguan telah dikosongkan.',
      addMealBtn: 'Pilih Resepi',
      changeMealBtn: 'Tukar',
      pickRecipeTitle: 'Pilih Resepi untuk Slot Ini',
      pickRecipeSubtitle: 'Pilih mana-mana daripada 23 hidangan rasmi buku Chef Fazalina.',
      searchRecipesPlaceholder: 'Cari resepi...',
      mealsCountLabel: 'hidangan dirancang minggu ini',
      days: ['Isnin', 'Selasa', 'Rabu', 'Khamis', 'Jumaat', 'Sabtu', 'Ahad'],
      slots: {
        breakfast: 'Sarapan',
        lunch: 'Tengah Hari',
        dinner: 'Malam',
      },
    },
    shopping: {
      kicker: 'Senarai Bahan Pintar · Automatik & Mudah',
      title: 'Senarai Belanja Dapur',
      subtitle: 'Jana senarai bahan secara automatik daripada resepi pilihan atau perancang mingguan anda.',
      fromPlannerBtn: 'Ambil daripada Perancang Mingguan',
      selectRecipesTitle: 'Pilih Resepi untuk Dijana Bahan',
      selectRecipesSubtitle: 'Tanda resepi yang ingin dimasak dan bahan akan disusun automatik di sebelah.',
      addCustomPlaceholder: 'Tambah barang sendiri (cth: Halia muda, oren sunkist)...',
      addCustomBtn: 'Tambah',
      copyListBtn: 'Salin Senarai',
      clearCheckedBtn: 'Buang Yang Sudah Dibeli',
      clearAllBtn: 'Kosongkan Semua',
      emptyTitle: 'Senarai belanja anda masih kosong',
      emptyDesc: 'Pilih resepi di sebelah, atau ambil terus daripada Perancang Menu Mingguan anda.',
      emptyCtaPlanner: 'Buka Perancang Menu',
      checkedSummary: 'daripada',
      copiedToast: 'Senarai belanja telah disalin!',
      fromPlannerToast: 'Bahan daripada Perancang Mingguan berjaya dijana!',
      forRecipePrefix: 'Untuk:',
      customCategory: 'Tambahan Sendiri',
    },
    assistant: {
      kicker: 'PEMBANTU MASAKAN AI & SUARA PERIBADI',
      name: 'Chef Fazalina',
      stateIdle: 'Sedia mendengar & berbual bersama anda',
      stateListening: 'Sedang mendengar suara anda...',
      stateProcessing: 'Chef Fazalina sedang menyemak buku...',
      stateSpeaking: 'Chef Fazalina sedang menjawab...',
      bubbleListening: 'Saya sedang mendengar... teruskan bercakap ya!',
      bubbleProcessing: 'Sekejap ya, Chef Fazalina semak buku resepi dulu...',
      bubbleSpeaking: 'Dengarkan jawapan Chef Fazalina ya!',
      bubbleIdle: 'Tekan mikrofon untuk terus berbual tanpa perlu menaip!',
      micStop: 'Henti & Hantar Suara',
      micStart: 'Tekan untuk Berbual Suara (Tak Perlu Taip)',
      micHintRecording: 'Sedang merakam suara... Tekan sekali lagi apabila selesai bercakap.',
      micHintListening: 'Sedang mendengar... Cakap saja soalan anda, ia akan dihantar automatik!',
      micHintIdle: 'Tekan butang mikrofon besar ini untuk terus bertanya dengan suara.',
      handsFreeLabel: 'Auto-Hantar & Balas Suara Terus',
      handsFreeDesc: 'Soalan suara dihantar automatik dan dijawab dengan suara',
      detectedText: 'Suara Dikesan:',
      sendDetectedNow: 'Hantar Sekarang',
      replayVoice: 'Dengar Semula',
      pauseVoice: 'Jeda',
      resumeVoice: 'Sambung',
      stopSpeaking: 'Berhenti',
      stopListeningBanner: 'Sedang mendengar suara Chef Fazalina',
      voiceOn: 'Suara Hidup',
      voiceOff: 'Suara Bisu',
      chatTitle: 'Berbual Bersama Chef Fazalina',
      contextPrefix: 'Konteks resepi semasa:',
      defaultContext: 'Merujuk 23 resepi rasmi buku Resipi Ibu Berpantang',
      restartChat: 'Mula Semula',
      listenReply: 'Dengar Semula',
      thinkingNote: 'Chef Fazalina sedang menyemak buku resepi...',
      inputPlaceholder: 'Atau taip soalan di sini (cth: Apa resepi ikan hari ni?)...',
      sendBtn: 'Hantar',
      quickSuggestions: [
        'Chef Fazalina, saya nak masak ikan hari ni. Ada cadangan?',
        'Apa resepi untuk ibu pembedahan caesarean?',
        'Saya ada pegaga dan ikan gelama kering, boleh masak apa?',
        'Terangkan cara buat Sup Ikan Haruan langkah demi langkah.',
      ],
      welcomeMessage:
        'Hai! Saya Chef Fazalina. Anda tak perlu susah-susah menaip—tekan saja butang mikrofon untuk terus berbual dengan saya secara suara, atau taip soalan tentang 23 resepi berpantang kita. Apa yang anda teringin masak hari ini?',
    },
    floating: {
      title: 'Berbual dengan Chef Fazalina',
      subtitle: 'Suara & Teks (BM / EN)',
    },
    footer: {
      credit:
        'Berdasarkan buku Resipi Ibu Berpantang oleh Chef Fazalina Ismail · 23 Resepi Tradisional & Moden',
      developerPrefix: 'Aplikasi web dibangunkan oleh',
      developerName: 'NAZZATUL UMAIRAH BINTI NAZRI',
      allRecipes: 'Semua Resepi',
      chefLabel: 'Chef Fazalina',
    },
    toasts: {
      sfxOn: 'Bunyi antara muka & emoji dihidupkan.',
      sfxOff: 'Bunyi antara muka & emoji disenyapkan.',
      voiceOn: 'Suara Chef Fazalina dihidupkan.',
      voiceOff: 'Suara Chef Fazalina dibisukan.',
      bgmOn: 'Muzik latar restoran lembut dimainkan.',
      bgmOff: 'Muzik latar restoran dihentikan.',
      langChanged: 'Bahasa ditukar ke Bahasa Melayu.',
    },
  },
  en: {
    brandName: 'Dapur Resepi Ibu',
    nav: {
      home: 'Home',
      recipes: 'Recipes',
      categories: 'Categories',
      cooking: 'Cooking Mode',
      planner: 'Meal Planner',
      shopping: 'Shopping List',
      favourites: 'Favourites',
      learning: '3D Learning',
      assistant: 'Ask Chef Fazalina',
      sound: 'Sound',
      music: 'Music',
    },
    soundMenu: {
      title: 'Sound & Music Settings',
      subtitle: 'Control interactive sound effects, soft café music, and Chef Fazalina’s voice.',
      sfxTitle: 'Clicks, Emoji & Cooking SFX',
      sfxDesc: 'Fish splash, chicken cluck & cooking sounds',
      voiceTitle: 'Chef Fazalina Voice',
      voiceDesc: 'Spoken guidance in English / Malay',
      bgmTitle: 'Restaurant Lounge Music',
      bgmDesc: 'Slow, soft & smooth background ambiance',
      bgmVolumeLabel: 'Music Volume',
      bgmTurnOff: 'Turn Off Music',
      bgmTurnOn: 'Turn On Music',
      on: 'On',
      off: 'Off',
      muted: 'Muted',
    },
    hero: {
      kicker: 'Official Confinement Cookbook · By Chef Fazalina Ismail',
      headlinePrefix: 'Welcome to',
      headlineHighlight: 'Dapur Resepi Ibu!',
      supporting:
        'Discover nourishing traditional and modern Malaysian confinement recipes made easy for your postpartum recovery. Complete with all 23 real dishes from the book and hands-free voice guidance from Chef Fazalina.',
      exploreBtn: 'Explore Recipes',
      askChefBtn: 'Talk to Chef Fazalina',
      emojiHint: 'Tap any food icon to hear its cooking sound & jump to that category:',
      chefSpotlightKicker: 'Your Personal AI & Voice Cooking Companion',
      chefSpotlightTitle: 'Chef Fazalina Is Ready to Cook With You!',
      chefSpotlightDesc:
        'No need to type! Tap the microphone and talk naturally with Chef Fazalina in English or Bahasa Melayu. Every suggestion comes straight from the 23 official recipes in Resipi Ibu Berpantang.',
      startChatBtn: 'Start Voice Chat with Chef Fazalina',
      categoryKicker: '23 Traditional & Modern Dishes',
      categoryTitle: 'Confinement Recipe Categories',
      viewAll23: 'View all 23 recipes',
      recipesWord: 'recipes',
      exampleWord: 'Featured',
      quickPrompts: [
        'Chef Fazalina, I want to cook fish today. Any suggestions?',
        'Which recipes are best for Caesarean recovery mothers?',
        'I have kampung chicken and young ginger, what can I cook?',
        'Explain how to make Kerabu Pegaga step by step.',
      ],
      greetings: [
        'Hi there! Chef Fazalina is here with you. Let’s cook something nourishing today!',
        'Just tap the microphone to chat directly with my voice—no typing needed!',
        'Don’t worry, I’ll guide you step by step from prep to serving.',
      ],
      dailyRecipeKicker: 'Recipe of the Day',
      dailyRecipeBadge: 'Let’s cook today!',
      dailyRecipeMicro: 'Daily nourishing pick from Chef Fazalina Ismail’s book',
      dailyRecipeViewBtn: 'View Recipe',
      dailyRecipeCookBtn: 'Cook Now',
    },
    collection: {
      favouritesTitle: 'Your Favourite Recipes',
      favouritesSubtitle: 'Your saved comfort dishes stored locally for quick kitchen access.',
      categoriesTitle: 'Browse by Category',
      categoriesSubtitle:
        'Choose a dish category to explore authentic confinement recipes from the book.',
      allTitle: 'Complete 23 Confinement Recipes',
      allSubtitle:
        'All authentic recipes and real food photography from the book Resipi Ibu Berpantang by Chef Fazalina Ismail.',
      searchPlaceholder: 'Search recipe name or ingredient (e.g. snakehead fish, ginger, chicken)...',
      sortLabel: 'Sort:',
      sortBook: 'Book Order (1–23)',
      sortFastest: 'Quickest First',
      sortAz: 'Alphabetical A–Z',
      popularLabel: 'Popular ingredients:',
      showingPrefix: 'Showing',
      showingSuffix: 'recipes',
      inCategory: 'in category',
      showAll: 'Show all recipes',
      emptyFavTitle: 'No favourite recipes saved yet',
      emptySearchTitle: 'No recipes match your search',
      emptyFavDesc:
        'Tap the heart icon on any recipe card to save it here for quick reference while cooking.',
      emptySearchDesc:
        'Try another keyword like haruan, kampung chicken, pegaga, or reset the filters.',
      explore23: 'Explore 23 Recipes',
      resetSearch: 'Reset Filters',
      viewRecipe: 'View Recipe',
      recipeNumberPrefix: 'Recipe',
      minShort: 'min',
    },
    detail: {
      backToCollection: 'Back to Collection',
      saved: 'Saved',
      save: 'Save',
      share: 'Share',
      print: 'Print',
      prepTime: 'Prep Time',
      cookTime: 'Cook Time',
      servings: 'Servings',
      tipTitle: 'Chef Fazalina Ismail’s Tip',
      startCookingMode: 'Start Cooking Mode',
      askChef: 'Ask Chef Fazalina',
      ingredientsTitle: 'Ingredients',
      checkedPrefix: '',
      checkedOf: 'of',
      checkedDone: 'ingredients checked',
      reset: 'Reset',
      instructionsTitle: 'Cooking Instructions',
      stepsCompleteCount: 'complete steps from the book',
      openStepByStep: 'Open Step-by-Step Mode',
      savedToast: 'saved to Favourites!',
      removedToast: 'removed from Favourites.',
      sharedToast: 'Recipe shared successfully!',
      copiedToast: 'Recipe copied! Ready to paste and share.',
      copyFailToast: 'Could not copy recipe automatically.',
      planMealBtn: 'Add to Meal Planner',
      addToShoppingBtn: 'Add to Shopping List',
      addedShoppingToast: 'Ingredients added to your Shopping List!',
      notesTitle: 'Personal Cooking Notes',
      notesSubtitle: 'Save your own adjustments like spice level, extra ginger, or family favourites.',
      notesPlaceholder: 'Write a personal note for this recipe (e.g. Less black pepper, tastes great warm)...',
      notesSaveBtn: 'Save Note',
      notesSavedToast: 'Cooking note saved!',
      notesEmptyTitle: 'No personal notes yet',
      notesEmptyDesc: 'Write a quick reminder below for the next time you cook this dish.',
      notesQuickTags: ['Tasty & nourishing!', 'Less spicy', 'Extra young ginger', 'Family favourite'],
      notesUpdatedLabel: 'Saved:',
    },
    cooking: {
      modeLabel: 'Interactive Cooking Mode',
      backToRecipe: 'View Recipe',
      closeIngredients: 'Hide Ingredients',
      checkIngredients: 'Check Ingredients',
      progressLabel: 'Cooking Progress:',
      stepsDoneOf: 'steps completed',
      restart: 'Start Over',
      ingredientsHeading: 'Ingredients List',
      voiceGuideTitle: 'Chef Fazalina Voice Guide',
      voiceGuideReady: 'Tap Play to hear this cooking step.',
      voiceGuideLoading: 'Preparing Chef Fazalina’s voice...',
      voiceGuideSpeaking: 'Chef Fazalina is reading this step aloud...',
      voiceGuidePaused: 'Narration paused. Tap Resume to continue.',
      voiceGuideMuted: 'Voice is muted. Enable it in the Sound menu to hear steps aloud.',
      stopReading: 'Stop',
      readStep: 'Play',
      pauseReading: 'Pause',
      resumeReading: 'Resume',
      replayReading: 'Replay',
      stepOf: 'OF',
      stepDone: 'Step Completed',
      markDone: 'Mark Complete',
      prevStep: 'Previous Step',
      doneAndNext: 'Done & Next Step',
      finishCooking: 'Finish Cooking!',
      congratsTitle: 'Well Done! Dish Is Ready!',
      congratsDesc: 'is cooked and ready. Serve it warm and enjoy!',
      cookAgain: 'Cook Again',
      backToDetailBtn: 'Back to Recipe Details',
      celebrateBubble: 'Congratulations! Your recipe is ready to serve warm!',
      timerTitle: 'Kitchen Countdown Timer',
      timerStart: 'Start',
      timerPause: 'Pause',
      timerReset: 'Reset',
      timerDoneToast: 'Ding! Your cooking timer is finished!',
      achievementEarned: 'Kitchen Achievement Badge',
      achievementCountLabel: 'dishes completed so far',
      microReady: 'Recipe is ready!',
    },
    planner: {
      kicker: '7-Day Meal Schedule · Postpartum & Family Care',
      title: 'Weekly Meal Planner',
      subtitle: 'Organise breakfast, lunch, and dinner across seven days with ease.',
      autoFillBtn: 'Auto-Plan 7 Days',
      clearAllBtn: 'Clear Schedule',
      generateShoppingBtn: 'Generate Shopping List',
      autoFillToast: 'Your 7-day meal planner is filled with nourishing dishes!',
      clearedToast: 'Weekly schedule cleared.',
      addMealBtn: 'Choose Recipe',
      changeMealBtn: 'Swap',
      pickRecipeTitle: 'Pick a Recipe for This Slot',
      pickRecipeSubtitle: 'Choose any of the 23 authentic dishes from Chef Fazalina’s book.',
      searchRecipesPlaceholder: 'Search recipes...',
      mealsCountLabel: 'meals planned this week',
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      slots: {
        breakfast: 'Breakfast',
        lunch: 'Lunch',
        dinner: 'Dinner',
      },
    },
    shopping: {
      kicker: 'Smart Pantry Checklist · Auto-Generated',
      title: 'Smart Shopping List',
      subtitle: 'Automatically generate your grocery ingredients from selected recipes or your Weekly Meal Planner.',
      fromPlannerBtn: 'Load from Weekly Planner',
      selectRecipesTitle: 'Select Recipes to Generate List',
      selectRecipesSubtitle: 'Tick the recipes you plan to cook and ingredients update automatically.',
      addCustomPlaceholder: 'Add custom item (e.g. Young ginger, Sunkist orange)...',
      addCustomBtn: 'Add',
      copyListBtn: 'Copy List',
      clearCheckedBtn: 'Remove Checked',
      clearAllBtn: 'Clear All',
      emptyTitle: 'Your shopping list is empty',
      emptyDesc: 'Select recipes on the side or import directly from your Weekly Meal Planner.',
      emptyCtaPlanner: 'Open Meal Planner',
      checkedSummary: 'of',
      copiedToast: 'Shopping list copied to clipboard!',
      fromPlannerToast: 'Ingredients loaded from Weekly Meal Planner!',
      forRecipePrefix: 'For:',
      customCategory: 'Custom Item',
    },
    assistant: {
      kicker: 'PERSONAL AI & VOICE COOKING ASSISTANT',
      name: 'Chef Fazalina',
      stateIdle: 'Ready to listen & chat with you',
      stateListening: 'Listening to your voice...',
      stateProcessing: 'Chef Fazalina is checking the cookbook...',
      stateSpeaking: 'Chef Fazalina is speaking...',
      bubbleListening: 'I’m listening... go ahead and speak!',
      bubbleProcessing: 'One moment, let me check the confinement cookbook...',
      bubbleSpeaking: 'Listen to Chef Fazalina’s cooking advice!',
      bubbleIdle: 'Tap the microphone to chat directly with your voice—no typing needed!',
      micStop: 'Stop & Send Voice',
      micStart: 'Tap to Talk (Hands-Free Voice)',
      micHintRecording: 'Recording your voice... Tap again when you finish speaking.',
      micHintListening: 'Listening... Just speak your question and it will send automatically!',
      micHintIdle: 'Tap this big microphone button to ask Chef Fazalina using your voice.',
      handsFreeLabel: 'Auto-Send & Spoken Reply',
      handsFreeDesc: 'Voice questions send automatically and reply aloud',
      detectedText: 'Detected Speech:',
      sendDetectedNow: 'Send Now',
      replayVoice: 'Replay',
      pauseVoice: 'Pause',
      resumeVoice: 'Resume',
      stopSpeaking: 'Stop',
      stopListeningBanner: 'Listening to Chef Fazalina’s voice',
      voiceOn: 'Voice On',
      voiceOff: 'Voice Muted',
      chatTitle: 'Chat With Chef Fazalina',
      contextPrefix: 'Current recipe context:',
      defaultContext: 'Grounded in all 23 official recipes from Resipi Ibu Berpantang',
      restartChat: 'New Chat',
      listenReply: 'Replay',
      thinkingNote: 'Chef Fazalina is checking the recipe book...',
      inputPlaceholder: 'Or type your question here (e.g. Any fish recipe for today?)...',
      sendBtn: 'Send',
      quickSuggestions: [
        'Chef Fazalina, I want to cook fish today. Any suggestions?',
        'What recipes are suitable after a Caesarean delivery?',
        'I have pegaga leaves and dried gelama fish, what can I make?',
        'Explain how to cook Sup Ikan Haruan step by step.',
      ],
      welcomeMessage:
        'Hi there! I’m Chef Fazalina. You don’t even have to type—just tap the microphone button to speak directly with me, or type any question about our 23 confinement recipes. What would you like to cook today?',
    },
    floating: {
      title: 'Talk to Chef Fazalina',
      subtitle: 'Voice & Text (BM / EN)',
    },
    footer: {
      credit:
        'Based on the book Resipi Ibu Berpantang by Chef Fazalina Ismail · 23 Traditional & Modern Recipes',
      developerPrefix: 'Web application created by',
      developerName: 'NAZZATUL UMAIRAH BINTI NAZRI',
      allRecipes: 'All Recipes',
      chefLabel: 'Chef Fazalina',
    },
    toasts: {
      sfxOn: 'Interface & food emoji sound effects enabled.',
      sfxOff: 'Interface & food emoji sound effects muted.',
      voiceOn: 'Chef Fazalina voice output enabled.',
      voiceOff: 'Chef Fazalina voice output muted.',
      bgmOn: 'Soft restaurant background music playing.',
      bgmOff: 'Background music paused.',
      langChanged: 'Language switched to English.',
    },
  },
};
