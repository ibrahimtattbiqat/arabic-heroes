export interface ArabicLetterInfo {
  letter: string;
  nameAr: string;
  nameEn: string;
  soundEn: string;
  forms: {
    isolated: string;
    initial: string;
    medial: string;
    final: string;
  };
  nonJoining: boolean; // أ د ذ ر ز و (حروف رافسة)
  isSun: boolean;
  dots: number;
  dotPos: 'none' | 'above' | 'below' | 'inside';
  exampleAr: string;
  examplePlain: string;
  exampleEn: string;
  exampleEmoji: string;
  color: string;
}

export const NON_JOINING_SET = new Set(['أ', 'ا', 'إ', 'آ', 'د', 'ذ', 'ر', 'ز', 'و', 'ؤ', 'ة', 'ى']);

export const ARABIC_LETTERS: ArabicLetterInfo[] = [
  { letter: 'أ', nameAr: 'أَلِف', nameEn: 'Alif', soundEn: 'a', forms: { isolated: 'أ', initial: 'أ', medial: 'ـأ', final: 'ـأ' }, nonJoining: true, isSun: false, dots: 0, dotPos: 'none', exampleAr: 'أَسَد', examplePlain: 'أسد', exampleEn: 'Lion', exampleEmoji: '🦁', color: '#059669' },
  { letter: 'ب', nameAr: 'بَاء', nameEn: 'Ba', soundEn: 'b', forms: { isolated: 'ب', initial: 'بـ', medial: 'ـبـ', final: 'ـب' }, nonJoining: false, isSun: false, dots: 1, dotPos: 'below', exampleAr: 'بَطَّة', examplePlain: 'بطة', exampleEn: 'Duck', exampleEmoji: '🦆', color: '#0EA5E9' },
  { letter: 'ت', nameAr: 'تَاء', nameEn: 'Ta', soundEn: 't', forms: { isolated: 'ت', initial: 'تـ', medial: 'ـتـ', final: 'ـت' }, nonJoining: false, isSun: true, dots: 2, dotPos: 'above', exampleAr: 'تُفَّاح', examplePlain: 'تفاح', exampleEn: 'Apple', exampleEmoji: '🍎', color: '#F43F5E' },
  { letter: 'ث', nameAr: 'ثَاء', nameEn: 'Tha', soundEn: 'th', forms: { isolated: 'ث', initial: 'ثـ', medial: 'ـثـ', final: 'ـث' }, nonJoining: false, isSun: true, dots: 3, dotPos: 'above', exampleAr: 'ثَعْلَب', examplePlain: 'ثعلب', exampleEn: 'Fox', exampleEmoji: '🦊', color: '#F59E0B' },
  { letter: 'ج', nameAr: 'جِيم', nameEn: 'Jeem', soundEn: 'j', forms: { isolated: 'ج', initial: 'جـ', medial: 'ـجـ', final: 'ـج' }, nonJoining: false, isSun: false, dots: 1, dotPos: 'inside', exampleAr: 'جَمَل', examplePlain: 'جمل', exampleEn: 'Camel', exampleEmoji: '🐪', color: '#D97706' },
  { letter: 'ح', nameAr: 'حَاء', nameEn: 'Haa', soundEn: 'h', forms: { isolated: 'ح', initial: 'حـ', medial: 'ـحـ', final: 'ـح' }, nonJoining: false, isSun: false, dots: 0, dotPos: 'none', exampleAr: 'حِصَان', examplePlain: 'حصان', exampleEn: 'Horse', exampleEmoji: '🐴', color: '#8B5CF6' },
  { letter: 'خ', nameAr: 'خَاء', nameEn: 'Khaa', soundEn: 'kh', forms: { isolated: 'خ', initial: 'خـ', medial: 'ـخـ', final: 'ـخ' }, nonJoining: false, isSun: false, dots: 1, dotPos: 'above', exampleAr: 'خَرُوف', examplePlain: 'خروف', exampleEn: 'Sheep', exampleEmoji: '🐑', color: '#14B8A6' },
  { letter: 'د', nameAr: 'دَال', nameEn: 'Dal', soundEn: 'd', forms: { isolated: 'د', initial: 'د', medial: 'ـد', final: 'ـد' }, nonJoining: true, isSun: true, dots: 0, dotPos: 'none', exampleAr: 'دُبّ', examplePlain: 'دب', exampleEn: 'Bear', exampleEmoji: '🐻', color: '#EC4899' },
  { letter: 'ذ', nameAr: 'ذَال', nameEn: 'Thal', soundEn: 'dh', forms: { isolated: 'ذ', initial: 'ذ', medial: 'ـذ', final: 'ـذ' }, nonJoining: true, isSun: true, dots: 1, dotPos: 'above', exampleAr: 'ذُرَة', examplePlain: 'ذرة', exampleEn: 'Corn', exampleEmoji: '🌽', color: '#FBBF24' },
  { letter: 'ر', nameAr: 'رَاء', nameEn: 'Ra', soundEn: 'r', forms: { isolated: 'ر', initial: 'ر', medial: 'ـر', final: 'ـر' }, nonJoining: true, isSun: true, dots: 0, dotPos: 'none', exampleAr: 'رُمَّان', examplePlain: 'رمان', exampleEn: 'Pomegranate', exampleEmoji: '🍎', color: '#E11D48' },
  { letter: 'ز', nameAr: 'زَاي', nameEn: 'Zay', soundEn: 'z', forms: { isolated: 'ز', initial: 'ز', medial: 'ـز', final: 'ـز' }, nonJoining: true, isSun: true, dots: 1, dotPos: 'above', exampleAr: 'زَرَافَة', examplePlain: 'زرافة', exampleEn: 'Giraffe', exampleEmoji: '🦒', color: '#F59E0B' },
  { letter: 'س', nameAr: 'سِين', nameEn: 'Seen', soundEn: 's', forms: { isolated: 'س', initial: 'سـ', medial: 'ـسـ', final: 'ـس' }, nonJoining: false, isSun: true, dots: 0, dotPos: 'none', exampleAr: 'سَمَكَة', examplePlain: 'سمكة', exampleEn: 'Fish', exampleEmoji: '🐟', color: '#0EA5E9' },
  { letter: 'ش', nameAr: 'شِين', nameEn: 'Sheen', soundEn: 'sh', forms: { isolated: 'ش', initial: 'شـ', medial: 'ـشـ', final: 'ـش' }, nonJoining: false, isSun: true, dots: 3, dotPos: 'above', exampleAr: 'شَمْس', examplePlain: 'شمس', exampleEn: 'Sun', exampleEmoji: '☀️', color: '#F59E0B' },
  { letter: 'ص', nameAr: 'صَاد', nameEn: 'Sad', soundEn: 'S', forms: { isolated: 'ص', initial: 'صـ', medial: 'ـصـ', final: 'ـص' }, nonJoining: false, isSun: true, dots: 0, dotPos: 'none', exampleAr: 'صَقْر', examplePlain: 'صقر', exampleEn: 'Falcon', exampleEmoji: '🦅', color: '#10B981' },
  { letter: 'ض', nameAr: 'ضَاد', nameEn: 'Dad', soundEn: 'D', forms: { isolated: 'ض', initial: 'ضـ', medial: 'ـضـ', final: 'ـض' }, nonJoining: false, isSun: true, dots: 1, dotPos: 'above', exampleAr: 'ضِفْدَع', examplePlain: 'ضفدع', exampleEn: 'Frog', exampleEmoji: '🐸', color: '#22C55E' },
  { letter: 'ط', nameAr: 'طَاء', nameEn: 'Taa', soundEn: 'T', forms: { isolated: 'ط', initial: 'طـ', medial: 'ـطـ', final: 'ـط' }, nonJoining: false, isSun: true, dots: 0, dotPos: 'none', exampleAr: 'طَائِرَة', examplePlain: 'طائرة', exampleEn: 'Plane', exampleEmoji: '✈️', color: '#3B82F6' },
  { letter: 'ظ', nameAr: 'ظَاء', nameEn: 'Zaa', soundEn: 'Z', forms: { isolated: 'ظ', initial: 'ظـ', medial: 'ـظـ', final: 'ـظ' }, nonJoining: false, isSun: true, dots: 1, dotPos: 'above', exampleAr: 'ظَرْف', examplePlain: 'ظرف', exampleEn: 'Envelope', exampleEmoji: '✉️', color: '#6366F1' },
  { letter: 'ع', nameAr: 'عَيْن', nameEn: 'Ayn', soundEn: 'a`', forms: { isolated: 'ع', initial: 'عـ', medial: 'ـعـ', final: 'ـع' }, nonJoining: false, isSun: false, dots: 0, dotPos: 'none', exampleAr: 'عِنَب', examplePlain: 'عنب', exampleEn: 'Grapes', exampleEmoji: '🍇', color: '#9333EA' },
  { letter: 'غ', nameAr: 'غَيْن', nameEn: 'Ghayn', soundEn: 'gh', forms: { isolated: 'غ', initial: 'غـ', medial: 'ـغـ', final: 'ـغ' }, nonJoining: false, isSun: false, dots: 1, dotPos: 'above', exampleAr: 'غَزَال', examplePlain: 'غزال', exampleEn: 'Gazelle', exampleEmoji: '🦌', color: '#EA580C' },
  { letter: 'ف', nameAr: 'فَاء', nameEn: 'Fa', soundEn: 'f', forms: { isolated: 'ف', initial: 'فـ', medial: 'ـفـ', final: 'ـف' }, nonJoining: false, isSun: false, dots: 1, dotPos: 'above', exampleAr: 'فِيل', examplePlain: 'فيل', exampleEn: 'Elephant', exampleEmoji: '🐘', color: '#64748B' },
  { letter: 'ق', nameAr: 'قَاف', nameEn: 'Qaf', soundEn: 'q', forms: { isolated: 'ق', initial: 'قـ', medial: 'ـقـ', final: 'ـق' }, nonJoining: false, isSun: false, dots: 2, dotPos: 'above', exampleAr: 'قَمَر', examplePlain: 'قمر', exampleEn: 'Moon', exampleEmoji: '🌙', color: '#4F46E5' },
  { letter: 'ك', nameAr: 'كَاف', nameEn: 'Kaf', soundEn: 'k', forms: { isolated: 'ك', initial: 'كـ', medial: 'ـكـ', final: 'ـك' }, nonJoining: false, isSun: false, dots: 0, dotPos: 'none', exampleAr: 'كِتَاب', examplePlain: 'كتاب', exampleEn: 'Book', exampleEmoji: '📖', color: '#0D9488' },
  { letter: 'ل', nameAr: 'لَام', nameEn: 'Lam', soundEn: 'l', forms: { isolated: 'ل', initial: 'لـ', medial: 'ـلـ', final: 'ـل' }, nonJoining: false, isSun: true, dots: 0, dotPos: 'none', exampleAr: 'لَيْمُون', examplePlain: 'ليمون', exampleEn: 'Lemon', exampleEmoji: '🍋', color: '#EAB308' },
  { letter: 'م', nameAr: 'مِيم', nameEn: 'Meem', soundEn: 'm', forms: { isolated: 'م', initial: 'مـ', medial: 'ـمـ', final: 'ـم' }, nonJoining: false, isSun: false, dots: 0, dotPos: 'none', exampleAr: 'مَوْز', examplePlain: 'موز', exampleEn: 'Banana', exampleEmoji: '🍌', color: '#FACC15' },
  { letter: 'ن', nameAr: 'نُون', nameEn: 'Noon', soundEn: 'n', forms: { isolated: 'ن', initial: 'نـ', medial: 'ـنـ', final: 'ـن' }, nonJoining: false, isSun: true, dots: 1, dotPos: 'above', exampleAr: 'نَجْمَة', examplePlain: 'نجمة', exampleEn: 'Star', exampleEmoji: '⭐', color: '#F59E0B' },
  { letter: 'ه', nameAr: 'هَاء', nameEn: 'Ha', soundEn: 'h', forms: { isolated: 'ه', initial: 'هـ', medial: 'ـهـ', final: 'ـه' }, nonJoining: false, isSun: false, dots: 0, dotPos: 'none', exampleAr: 'هِلَال', examplePlain: 'هلال', exampleEn: 'Crescent', exampleEmoji: '🌙', color: '#7C3AED' },
  { letter: 'و', nameAr: 'وَاو', nameEn: 'Waw', soundEn: 'w', forms: { isolated: 'و', initial: 'و', medial: 'ـو', final: 'ـو' }, nonJoining: true, isSun: false, dots: 0, dotPos: 'none', exampleAr: 'وَرْدَة', examplePlain: 'وردة', exampleEn: 'Flower', exampleEmoji: '🌸', color: '#EC4899' },
  { letter: 'ي', nameAr: 'يَاء', nameEn: 'Ya', soundEn: 'y', forms: { isolated: 'ي', initial: 'يـ', medial: 'ـيـ', final: 'ـي' }, nonJoining: false, isSun: false, dots: 2, dotPos: 'below', exampleAr: 'يَد', examplePlain: 'يد', exampleEn: 'Hand', exampleEmoji: '✋', color: '#10B981' },
];

export const HARAKAT_META = {
  fatha: { mark: 'َ', nameAr: 'فَتْحَة', nameEn: 'Fatha (a)', soundTag: 'a', color: '#F43F5E', position: 'above' as const },
  kasra: { mark: 'ِ', nameAr: 'كَسْرَة', nameEn: 'Kasra (i)', soundTag: 'i', color: '#0EA5E9', position: 'below' as const },
  damma: { mark: 'ُ', nameAr: 'ضَمَّة', nameEn: 'Damma (u)', soundTag: 'u', color: '#F59E0B', position: 'above' as const },
  sukun: { mark: 'ْ', nameAr: 'سُكُون', nameEn: 'Sukun (stop)', soundTag: '0', color: '#64748B', position: 'above' as const },
};

export interface VocabWord {
  ar: string; // vowelized
  plain: string; // unvowelized clean letters
  en: string;
  emoji: string;
  category: 'animals' | 'food' | 'nature' | 'home' | 'school' | 'vehicles' | 'family' | 'clothes' | 'body' | 'places';
  madd?: 'alif' | 'waw' | 'ya';
  shadda?: boolean;
  level: 1 | 2 | 3; // 1: 2-3 letters, 2: 3-4 letters, 3: 4-6 letters
}

export const VOCAB_WORDS: VocabWord[] = [
  // Animals (Level 1-3)
  { ar: 'أَسَد', plain: 'أسد', en: 'Lion', emoji: '🦁', category: 'animals', level: 1 },
  { ar: 'قِطّ', plain: 'قط', en: 'Cat', emoji: '🐱', category: 'animals', shadda: true, level: 1 },
  { ar: 'كَلْب', plain: 'كلب', en: 'Dog', emoji: '🐶', category: 'animals', level: 1 },
  { ar: 'دُبّ', plain: 'دب', en: 'Bear', emoji: '🐻', category: 'animals', shadda: true, level: 1 },
  { ar: 'بَطَّة', plain: 'بطة', en: 'Duck', emoji: '🦆', category: 'animals', shadda: true, level: 2 },
  { ar: 'جَمَل', plain: 'جمل', en: 'Camel', emoji: '🐪', category: 'animals', level: 1 },
  { ar: 'فِيل', plain: 'فيل', en: 'Elephant', emoji: '🐘', category: 'animals', madd: 'ya', level: 1 },
  { ar: 'قِرْد', plain: 'قرد', en: 'Monkey', emoji: '🐵', category: 'animals', level: 1 },
  { ar: 'نَمِر', plain: 'نمر', en: 'Tiger', emoji: '🐯', category: 'animals', level: 1 },
  { ar: 'أَرْنَب', plain: 'أرنب', en: 'Rabbit', emoji: '🐰', category: 'animals', level: 2 },
  { ar: 'حِصَان', plain: 'حصان', en: 'Horse', emoji: '🐴', category: 'animals', madd: 'alif', level: 2 },
  { ar: 'بَقَرَة', plain: 'بقرة', en: 'Cow', emoji: '🐮', category: 'animals', level: 2 },
  { ar: 'خَرُوف', plain: 'خروف', en: 'Sheep', emoji: '🐑', category: 'animals', madd: 'waw', level: 2 },
  { ar: 'سَمَكَة', plain: 'سمكة', en: 'Fish', emoji: '🐟', category: 'animals', level: 2 },
  { ar: 'طَائِر', plain: 'طائر', en: 'Bird', emoji: '🐦', category: 'animals', madd: 'alif', level: 2 },
  { ar: 'نَحْلَة', plain: 'نحلة', en: 'Bee', emoji: '🐝', category: 'animals', level: 2 },
  { ar: 'ضِفْدَع', plain: 'ضفدع', en: 'Frog', emoji: '🐸', category: 'animals', level: 2 },
  { ar: 'ثَعْلَب', plain: 'ثعلب', en: 'Fox', emoji: '🦊', category: 'animals', level: 2 },
  { ar: 'زَرَافَة', plain: 'زرافة', en: 'Giraffe', emoji: '🦒', category: 'animals', madd: 'alif', level: 3 },
  { ar: 'غَزَال', plain: 'غزال', en: 'Deer', emoji: '🦌', category: 'animals', madd: 'alif', level: 2 },
  { ar: 'صَقْر', plain: 'صقر', en: 'Falcon', emoji: '🦅', category: 'animals', level: 1 },
  { ar: 'بُومَة', plain: 'بومة', en: 'Owl', emoji: '🦉', category: 'animals', madd: 'waw', level: 2 },
  { ar: 'نَمْلَة', plain: 'نملة', en: 'Ant', emoji: '🐜', category: 'animals', level: 2 },
  { ar: 'فَرَاشَة', plain: 'فراشة', en: 'Butterfly', emoji: '🦋', category: 'animals', madd: 'alif', level: 3 },
  { ar: 'سُلَحْفَاة', plain: 'سلحفاة', en: 'Turtle', emoji: '🐢', category: 'animals', madd: 'alif', level: 3 },
  { ar: 'تِمْسَاح', plain: 'تمساح', en: 'Crocodile', emoji: '🐊', category: 'animals', madd: 'alif', level: 3 },
  { ar: 'حُوت', plain: 'حوت', en: 'Whale', emoji: '🐳', category: 'animals', madd: 'waw', level: 1 },
  { ar: 'دَلْفِين', plain: 'دلفين', en: 'Dolphin', emoji: '🐬', category: 'animals', madd: 'ya', level: 3 },
  { ar: 'دِيك', plain: 'ديك', en: 'Rooster', emoji: '🐓', category: 'animals', madd: 'ya', level: 1 },
  { ar: 'بَغْبَغَاء', plain: 'بغبغاء', en: 'Parrot', emoji: '🦜', category: 'animals', madd: 'alif', level: 3 },
  { ar: 'ذِئْب', plain: 'ذئب', en: 'Wolf', emoji: '🐺', category: 'animals', level: 1 },
  { ar: 'بَانْدَا', plain: 'باندا', en: 'Panda', emoji: '🐼', category: 'animals', madd: 'alif', level: 3 },
  { ar: 'دَجَاجَة', plain: 'دجاجة', en: 'Hen', emoji: '🐔', category: 'animals', madd: 'alif', level: 3 },

  // Food & Fruits
  { ar: 'مَوْز', plain: 'موز', en: 'Banana', emoji: '🍌', category: 'food', level: 1 },
  { ar: 'عِنَب', plain: 'عنب', en: 'Grapes', emoji: '🍇', category: 'food', level: 1 },
  { ar: 'تَمْر', plain: 'تمر', en: 'Dates', emoji: '🌴', category: 'food', level: 1 },
  { ar: 'تِين', plain: 'تين', en: 'Fig', emoji: '🫐', category: 'food', madd: 'ya', level: 1 },
  { ar: 'تُوت', plain: 'توت', en: 'Berry', emoji: '🍓', category: 'food', madd: 'waw', level: 1 },
  { ar: 'خُبْز', plain: 'خبز', en: 'Bread', emoji: '🍞', category: 'food', level: 1 },
  { ar: 'عَسَل', plain: 'عسل', en: 'Honey', emoji: '🍯', category: 'food', level: 1 },
  { ar: 'لَبَن', plain: 'لبن', en: 'Milk', emoji: '🥛', category: 'food', level: 1 },
  { ar: 'مَاء', plain: 'ماء', en: 'Water', emoji: '💧', category: 'food', madd: 'alif', level: 1 },
  { ar: 'بَيْض', plain: 'بيض', en: 'Egg', emoji: '🥚', category: 'food', level: 1 },
  { ar: 'أُرْز', plain: 'أرز', en: 'Rice', emoji: '🍚', category: 'food', level: 1 },
  { ar: 'جُبْن', plain: 'جبن', en: 'Cheese', emoji: '🧀', category: 'food', level: 1 },
  { ar: 'فُول', plain: 'فول', en: 'Beans', emoji: '🫘', category: 'food', madd: 'waw', level: 1 },
  { ar: 'تُفَّاح', plain: 'تفاح', en: 'Apple', emoji: '🍎', category: 'food', madd: 'alif', shadda: true, level: 2 },
  { ar: 'بُرْتُقَال', plain: 'برتقال', en: 'Orange', emoji: '🍊', category: 'food', madd: 'alif', level: 3 },
  { ar: 'لَيْمُون', plain: 'ليمون', en: 'Lemon', emoji: '🍋', category: 'food', madd: 'waw', level: 3 },
  { ar: 'فَرَاوِلَة', plain: 'فراولة', en: 'Strawberry', emoji: '🍓', category: 'food', madd: 'alif', level: 3 },
  { ar: 'بِطِّيخ', plain: 'بطيخ', en: 'Watermelon', emoji: '🍉', category: 'food', madd: 'ya', shadda: true, level: 2 },
  { ar: 'جَزَر', plain: 'جزر', en: 'Carrot', emoji: '🥕', category: 'food', level: 1 },
  { ar: 'ذُرَة', plain: 'ذرة', en: 'Corn', emoji: '🌽', category: 'food', level: 1 },
  { ar: 'خِيَار', plain: 'خيار', en: 'Cucumber', emoji: '🥒', category: 'food', madd: 'alif', level: 2 },
  { ar: 'طَمَاطِم', plain: 'طماطم', en: 'Tomato', emoji: '🍅', category: 'food', madd: 'alif', level: 3 },
  { ar: 'كَعْك', plain: 'كعك', en: 'Cake', emoji: '🎂', category: 'food', level: 1 },
  { ar: 'عَصِير', plain: 'عصير', en: 'Juice', emoji: '🧃', category: 'food', madd: 'ya', level: 2 },
  { ar: 'سُكَّر', plain: 'سكر', en: 'Sugar', emoji: '🍬', category: 'food', shadda: true, level: 1 },
  { ar: 'شَاي', plain: 'شاي', en: 'Tea', emoji: '🍵', category: 'food', madd: 'alif', level: 1 },
  { ar: 'بَسْكَوِيت', plain: 'بسكويت', en: 'Cookie', emoji: '🍪', category: 'food', madd: 'ya', level: 3 },
  { ar: 'رُمَّان', plain: 'رمان', en: 'Pomegranate', emoji: '🍎', category: 'food', madd: 'alif', shadda: true, level: 2 },

  // Nature
  { ar: 'شَمْس', plain: 'شمس', en: 'Sun', emoji: '☀️', category: 'nature', level: 1 },
  { ar: 'قَمَر', plain: 'قمر', en: 'Moon', emoji: '🌙', category: 'nature', level: 1 },
  { ar: 'نَجْمَة', plain: 'نجمة', en: 'Star', emoji: '⭐', category: 'nature', level: 2 },
  { ar: 'بَحْر', plain: 'بحر', en: 'Sea', emoji: '🌊', category: 'nature', level: 1 },
  { ar: 'نَهْر', plain: 'نهر', en: 'River', emoji: '🏞️', category: 'nature', level: 1 },
  { ar: 'جَبَل', plain: 'جبل', en: 'Mountain', emoji: '⛰️', category: 'nature', level: 1 },
  { ar: 'مَطَر', plain: 'مطر', en: 'Rain', emoji: '🌧️', category: 'nature', level: 1 },
  { ar: 'نَار', plain: 'نار', en: 'Fire', emoji: '🔥', category: 'nature', madd: 'alif', level: 1 },
  { ar: 'ثَلْج', plain: 'ثلج', en: 'Snow', emoji: '❄️', category: 'nature', level: 1 },
  { ar: 'وَرْدَة', plain: 'وردة', en: 'Flower', emoji: '🌸', category: 'nature', level: 2 },
  { ar: 'شَجَرَة', plain: 'شجرة', en: 'Tree', emoji: '🌳', category: 'nature', level: 2 },
  { ar: 'سَمَاء', plain: 'سماء', en: 'Sky', emoji: '🌤️', category: 'nature', madd: 'alif', level: 2 },
  { ar: 'سَحَاب', plain: 'سحاب', en: 'Cloud', emoji: '☁️', category: 'nature', madd: 'alif', level: 2 },
  { ar: 'غَابَة', plain: 'غابة', en: 'Forest', emoji: '🌲', category: 'nature', madd: 'alif', level: 2 },
  { ar: 'حَجَر', plain: 'حجر', en: 'Stone', emoji: '🪨', category: 'nature', level: 1 },
  { ar: 'وَرَقَة', plain: 'ورقة', en: 'Leaf', emoji: '🍃', category: 'nature', level: 2 },
  { ar: 'بَرْق', plain: 'برق', en: 'Lightning', emoji: '⚡', category: 'nature', level: 1 },
  { ar: 'هِلَال', plain: 'هلال', en: 'Crescent', emoji: '🌙', category: 'nature', madd: 'alif', level: 2 },
  { ar: 'لَيْل', plain: 'ليل', en: 'Night', emoji: '🌃', category: 'nature', level: 1 },
  { ar: 'يَوْم', plain: 'يوم', en: 'Day', emoji: '🌞', category: 'nature', level: 1 },

  // Home & Everyday
  { ar: 'بَيْت', plain: 'بيت', en: 'House', emoji: '🏠', category: 'home', level: 1 },
  { ar: 'بَاب', plain: 'باب', en: 'Door', emoji: '🚪', category: 'home', madd: 'alif', level: 1 },
  { ar: 'سَرِير', plain: 'سرير', en: 'Bed', emoji: '🛏️', category: 'home', madd: 'ya', level: 2 },
  { ar: 'كُرْسِيّ', plain: 'كرسي', en: 'Chair', emoji: '🪑', category: 'home', shadda: true, level: 2 },
  { ar: 'كُوب', plain: 'كوب', en: 'Cup', emoji: '🥤', category: 'home', madd: 'waw', level: 1 },
  { ar: 'طَبَق', plain: 'طبق', en: 'Plate', emoji: '🍽️', category: 'home', level: 1 },
  { ar: 'سَاعَة', plain: 'ساعة', en: 'Clock', emoji: '⏰', category: 'home', madd: 'alif', level: 2 },
  { ar: 'هَاتِف', plain: 'هاتف', en: 'Phone', emoji: '📱', category: 'home', madd: 'alif', level: 2 },
  { ar: 'شُمُوع', plain: 'شموع', en: 'Candles', emoji: '🕯️', category: 'home', madd: 'waw', level: 2 },
  { ar: 'مِفْتَاح', plain: 'مفتاح', en: 'Key', emoji: '🔑', category: 'home', madd: 'alif', level: 3 },
  { ar: 'صُنْدُوق', plain: 'صندوق', en: 'Box', emoji: '📦', category: 'home', madd: 'waw', level: 3 },
  { ar: 'سِكِّين', plain: 'سكين', en: 'Knife', emoji: '🔪', category: 'home', madd: 'ya', shadda: true, level: 2 },
  { ar: 'شَبَّاك', plain: 'شباك', en: 'Window', emoji: '🪟', category: 'home', madd: 'alif', shadda: true, level: 2 },
  { ar: 'مِصْبَاح', plain: 'مصباح', en: 'Lamp', emoji: '💡', category: 'home', madd: 'alif', level: 3 },
  { ar: 'وِسَادَة', plain: 'وسادة', en: 'Pillow', emoji: '🛋️', category: 'home', madd: 'alif', level: 3 },
  { ar: 'مِرْآة', plain: 'مرآة', en: 'Mirror', emoji: '🪞', category: 'home', level: 2 },
  { ar: 'هَدِيَّة', plain: 'هدية', en: 'Gift', emoji: '🎁', category: 'home', shadda: true, level: 2 },
  { ar: 'ظَرْف', plain: 'ظرف', en: 'Envelope', emoji: '✉️', category: 'home', level: 1 },
  { ar: 'كُرَة', plain: 'كرة', en: 'Ball', emoji: '⚽', category: 'home', level: 1 },

  // School
  { ar: 'قَلَم', plain: 'قلم', en: 'Pen', emoji: '✏️', category: 'school', level: 1 },
  { ar: 'كِتَاب', plain: 'كتاب', en: 'Book', emoji: '📖', category: 'school', madd: 'alif', level: 2 },
  { ar: 'دَفْتَر', plain: 'دفتر', en: 'Notebook', emoji: '📓', category: 'school', level: 2 },
  { ar: 'حَقِيبَة', plain: 'حقيبة', en: 'Bag', emoji: '🎒', category: 'school', madd: 'ya', level: 3 },
  { ar: 'مَقَصّ', plain: 'مقص', en: 'Scissors', emoji: '✂️', category: 'school', shadda: true, level: 1 },
  { ar: 'مِسْطَرَة', plain: 'مسطرة', en: 'Ruler', emoji: '📏', category: 'school', level: 3 },
  { ar: 'مَدْرَسَة', plain: 'مدرسة', en: 'School', emoji: '🏫', category: 'school', level: 3 },
  { ar: 'مُعَلِّم', plain: 'معلم', en: 'Teacher', emoji: '🧑‍🏫', category: 'school', shadda: true, level: 2 },
  { ar: 'رَسْم', plain: 'رسم', en: 'Drawing', emoji: '🎨', category: 'school', level: 1 },
  { ar: 'حَرْف', plain: 'حرف', en: 'Letter', emoji: '🔤', category: 'school', level: 1 },

  // Vehicles
  { ar: 'سَيَّارَة', plain: 'سيارة', en: 'Car', emoji: '🚗', category: 'vehicles', madd: 'alif', shadda: true, level: 3 },
  { ar: 'حَافِلَة', plain: 'حافلة', en: 'Bus', emoji: '🚌', category: 'vehicles', madd: 'alif', level: 3 },
  { ar: 'قِطَار', plain: 'قطار', en: 'Train', emoji: '🚆', category: 'vehicles', madd: 'alif', level: 2 },
  { ar: 'طَائِرَة', plain: 'طائرة', en: 'Plane', emoji: '✈️', category: 'vehicles', madd: 'alif', level: 3 },
  { ar: 'سَفِينَة', plain: 'سفينة', en: 'Ship', emoji: '🚢', category: 'vehicles', madd: 'ya', level: 3 },
  { ar: 'قَارِب', plain: 'قارب', en: 'Boat', emoji: '⛵', category: 'vehicles', madd: 'alif', level: 2 },
  { ar: 'صَارُوخ', plain: 'صاروخ', en: 'Rocket', emoji: '🚀', category: 'vehicles', madd: 'waw', level: 3 },
  { ar: 'دَرَّاجَة', plain: 'دراجة', en: 'Bicycle', emoji: '🚲', category: 'vehicles', madd: 'alif', shadda: true, level: 3 },

  // Body
  { ar: 'يَد', plain: 'يد', en: 'Hand', emoji: '✋', category: 'body', level: 1 },
  { ar: 'عَيْن', plain: 'عين', en: 'Eye', emoji: '👁️', category: 'body', level: 1 },
  { ar: 'أُذُن', plain: 'أذن', en: 'Ear', emoji: '👂', category: 'body', level: 1 },
  { ar: 'أَنْف', plain: 'أنف', en: 'Nose', emoji: '👃', category: 'body', level: 1 },
  { ar: 'فَم', plain: 'فم', en: 'Mouth', emoji: '👄', category: 'body', level: 1 },
  { ar: 'قَدَم', plain: 'قدم', en: 'Foot', emoji: '🦶', category: 'body', level: 1 },
  { ar: 'رَأْس', plain: 'رأس', en: 'Head', emoji: '🙂', category: 'body', level: 1 },
  { ar: 'قَلْب', plain: 'قلب', en: 'Heart', emoji: '❤️', category: 'body', level: 1 },
  { ar: 'سِنّ', plain: 'سن', en: 'Tooth', emoji: '🦷', category: 'body', shadda: true, level: 1 },
  { ar: 'شَعْر', plain: 'شعر', en: 'Hair', emoji: '💇', category: 'body', level: 1 },

  // Family
  { ar: 'أَب', plain: 'أب', en: 'Father', emoji: '👨', category: 'family', level: 1 },
  { ar: 'أُمّ', plain: 'أم', en: 'Mother', emoji: '👩', category: 'family', shadda: true, level: 1 },
  { ar: 'أَخ', plain: 'أخ', en: 'Brother', emoji: '👦', category: 'family', level: 1 },
  { ar: 'أُخْت', plain: 'أخت', en: 'Sister', emoji: '👧', category: 'family', level: 1 },
  { ar: 'جَدّ', plain: 'جد', en: 'Grandpa', emoji: '👴', category: 'family', shadda: true, level: 1 },
  { ar: 'جَدَّة', plain: 'جدة', en: 'Grandma', emoji: '👵', category: 'family', shadda: true, level: 2 },
  { ar: 'طِفْل', plain: 'طفل', en: 'Child', emoji: '👶', category: 'family', level: 1 },
  { ar: 'وَلَد', plain: 'ولد', en: 'Boy', emoji: '🧒', category: 'family', level: 1 },
  { ar: 'بِنْت', plain: 'بنت', en: 'Girl', emoji: '👧', category: 'family', level: 1 },

  // Clothes & Places
  { ar: 'تَاج', plain: 'تاج', en: 'Crown', emoji: '👑', category: 'clothes', madd: 'alif', level: 1 },
  { ar: 'ثَوْب', plain: 'ثوب', en: 'Dress / Thobe', emoji: '👗', category: 'clothes', level: 1 },
  { ar: 'قَمِيص', plain: 'قميص', en: 'Shirt', emoji: '👕', category: 'clothes', madd: 'ya', level: 2 },
  { ar: 'حِذَاء', plain: 'حذاء', en: 'Shoe', emoji: '👟', category: 'clothes', madd: 'alif', level: 2 },
  { ar: 'قُبَّعَة', plain: 'قبعة', en: 'Hat', emoji: '🧢', category: 'clothes', shadda: true, level: 2 },
  { ar: 'نَظَّارَة', plain: 'نظارة', en: 'Glasses', emoji: '👓', category: 'clothes', madd: 'alif', shadda: true, level: 3 },
  { ar: 'مَسْجِد', plain: 'مسجد', en: 'Mosque', emoji: '🕌', category: 'places', level: 2 },
  { ar: 'حَدِيقَة', plain: 'حديقة', en: 'Park', emoji: '🏞️', category: 'places', madd: 'ya', level: 3 },
  { ar: 'مَلْعَب', plain: 'ملعب', en: 'Playground', emoji: '🏟️', category: 'places', level: 2 },
  { ar: 'مَطَار', plain: 'مطار', en: 'Airport', emoji: '🛫', category: 'places', madd: 'alif', level: 2 },
];

export interface SunMoonWord {
  word: string; // with ال and harakat
  plain: string;
  en: string;
  emoji: string;
  isSun: boolean;
}

export const SUN_MOON_WORDS: SunMoonWord[] = [
  // Sun words (شمسية)
  { word: 'الشَّمْس', plain: 'الشمس', en: 'The sun', emoji: '☀️', isSun: true },
  { word: 'التُّفَّاح', plain: 'التفاح', en: 'The apple', emoji: '🍎', isSun: true },
  { word: 'الثَّعْلَب', plain: 'الثعلب', en: 'The fox', emoji: '🦊', isSun: true },
  { word: 'الدُّبّ', plain: 'الدب', en: 'The bear', emoji: '🐻', isSun: true },
  { word: 'الذُّرَة', plain: 'الذرة', en: 'The corn', emoji: '🌽', isSun: true },
  { word: 'الرُّمَّان', plain: 'الرمان', en: 'The pomegranate', emoji: '🍎', isSun: true },
  { word: 'الزَّرَافَة', plain: 'الزرافة', en: 'The giraffe', emoji: '🦒', isSun: true },
  { word: 'السَّمَكَة', plain: 'السمكة', en: 'The fish', emoji: '🐟', isSun: true },
  { word: 'الشَّجَرَة', plain: 'الشجرة', en: 'The tree', emoji: '🌳', isSun: true },
  { word: 'الصَّقْر', plain: 'الصقر', en: 'The falcon', emoji: '🦅', isSun: true },
  { word: 'الضِّفْدَع', plain: 'الضفدع', en: 'The frog', emoji: '🐸', isSun: true },
  { word: 'الطَّائِرَة', plain: 'الطائرة', en: 'The plane', emoji: '✈️', isSun: true },
  { word: 'الظَّرْف', plain: 'الظرف', en: 'The envelope', emoji: '✉️', isSun: true },
  { word: 'اللَّيْمُون', plain: 'الليمون', en: 'The lemon', emoji: '🍋', isSun: true },
  { word: 'النَّجْمَة', plain: 'النجمة', en: 'The star', emoji: '⭐', isSun: true },
  { word: 'النَّحْلَة', plain: 'النحلة', en: 'The bee', emoji: '🐝', isSun: true },
  { word: 'السَّيَّارَة', plain: 'السيارة', en: 'The car', emoji: '🚗', isSun: true },
  { word: 'الدَّرَّاجَة', plain: 'الدراجة', en: 'The bicycle', emoji: '🚲', isSun: true },
  // Moon words (قمرية)
  { word: 'الْقَمَر', plain: 'القمر', en: 'The moon', emoji: '🌙', isSun: false },
  { word: 'الْأَسَد', plain: 'الأسد', en: 'The lion', emoji: '🦁', isSun: false },
  { word: 'الْبَيْت', plain: 'البيت', en: 'The house', emoji: '🏠', isSun: false },
  { word: 'الْجَمَل', plain: 'الجمل', en: 'The camel', emoji: '🐪', isSun: false },
  { word: 'الْحِصَان', plain: 'الحصان', en: 'The horse', emoji: '🐴', isSun: false },
  { word: 'الْخَرُوف', plain: 'الخروف', en: 'The sheep', emoji: '🐑', isSun: false },
  { word: 'الْعِنَب', plain: 'العنب', en: 'The grapes', emoji: '🍇', isSun: false },
  { word: 'الْغَزَال', plain: 'الغزال', en: 'The deer', emoji: '🦌', isSun: false },
  { word: 'الْفِيل', plain: 'الفيل', en: 'The elephant', emoji: '🐘', isSun: false },
  { word: 'الْكِتَاب', plain: 'الكتاب', en: 'The book', emoji: '📖', isSun: false },
  { word: 'الْمَوْز', plain: 'الموز', en: 'The banana', emoji: '🍌', isSun: false },
  { word: 'الْوَرْدَة', plain: 'الوردة', en: 'The flower', emoji: '🌸', isSun: false },
  { word: 'الْيَد', plain: 'اليد', en: 'The hand', emoji: '✋', isSun: false },
  { word: 'الْهِلَال', plain: 'الهلال', en: 'The crescent', emoji: '🌙', isSun: false },
  { word: 'الْقَلَم', plain: 'القلم', en: 'The pen', emoji: '✏️', isSun: false },
  { word: 'الْبَحْر', plain: 'البحر', en: 'The sea', emoji: '🌊', isSun: false },
  { word: 'الْمَدْرَسَة', plain: 'المدرسة', en: 'The school', emoji: '🏫', isSun: false },
  { word: 'الْكُرَة', plain: 'الكرة', en: 'The ball', emoji: '⚽', isSun: false },
];

export interface OppositePair {
  a: string;
  aEn: string;
  aEmoji: string;
  b: string;
  bEn: string;
  bEmoji: string;
}

export const OPPOSITE_PAIRS: OppositePair[] = [
  { a: 'كَبِير', aEn: 'Big', aEmoji: '🐘', b: 'صَغِير', bEn: 'Small', bEmoji: '🐜' },
  { a: 'طَوِيل', aEn: 'Tall / Long', aEmoji: '🦒', b: 'قَصِير', bEn: 'Short', bEmoji: '🐇' },
  { a: 'سَعِيد', aEn: 'Happy', aEmoji: '😄', b: 'حَزِين', bEn: 'Sad', bEmoji: '😢' },
  { a: 'سَرِيع', aEn: 'Fast', aEmoji: '🚀', b: 'بَطِيء', bEn: 'Slow', bEmoji: '🐢' },
  { a: 'حَارّ', aEn: 'Hot', aEmoji: '🔥', b: 'بَارِد', bEn: 'Cold', bEmoji: '❄️' },
  { a: 'لَيْل', aEn: 'Night', aEmoji: '🌙', b: 'نَهَار', bEn: 'Day', bEmoji: '☀️' },
  { a: 'فَوْق', aEn: 'Up / Above', aEmoji: '⬆️', b: 'تَحْت', bEn: 'Down / Under', bEmoji: '⬇️' },
  { a: 'أَمَام', aEn: 'Front', aEmoji: '➡️', b: 'خَلْف', bEn: 'Behind', bEmoji: '⬅️' },
  { a: 'مَفْتُوح', aEn: 'Open', aEmoji: '📖', b: 'مُغْلَق', bEn: 'Closed', bEmoji: '📕' },
  { a: 'جَدِيد', aEn: 'New', aEmoji: '✨', b: 'قَدِيم', bEn: 'Old', bEmoji: '🏺' },
  { a: 'نَظِيف', aEn: 'Clean', aEmoji: '🧼', b: 'مُتَّسِخ', bEn: 'Dirty', bEmoji: '🪣' },
  { a: 'ثَقِيل', aEn: 'Heavy', aEmoji: '🪨', b: 'خَفِيف', bEn: 'Light', bEmoji: '🪶' },
  { a: 'قَرِيب', aEn: 'Near', aEmoji: '📍', b: 'بَعِيد', bEn: 'Far', bEmoji: '🏔️' },
  { a: 'قَوِيّ', aEn: 'Strong', aEmoji: '💪', b: 'ضَعِيف', bEn: 'Weak', bEmoji: '🥀' },
  { a: 'مُمْتَلِئ', aEn: 'Full', aEmoji: '🥛', b: 'فَارِغ', bEn: 'Empty', bEmoji: '🫙' },
  { a: 'صَبَاح', aEn: 'Morning', aEmoji: '🌅', b: 'مَسَاء', bEn: 'Evening', bEmoji: '🌆' },
  { a: 'يَمِين', aEn: 'Right', aEmoji: '👉', b: 'يَسَار', bEn: 'Left', bEmoji: '👈' },
  { a: 'أَبْيَض', aEn: 'White', aEmoji: '⚪', b: 'أَسْوَد', bEn: 'Black', bEmoji: '⚫' },
  { a: 'حُلْو', aEn: 'Sweet', aEmoji: '🍯', b: 'مُرّ', bEn: 'Bitter', bEmoji: '🍋' },
  { a: 'سَهْل', aEn: 'Easy', aEmoji: '👍', b: 'صَعْب', bEn: 'Hard', bEmoji: '🧩' },
  { a: 'كَثِير', aEn: 'Many', aEmoji: '🌟', b: 'قَلِيل', bEn: 'Few', bEmoji: '⭐' },
  { a: 'نَائِم', aEn: 'Asleep', aEmoji: '😴', b: 'مُسْتَيْقِظ', bEn: 'Awake', bEmoji: '😃' },
  { a: 'دَاخِل', aEn: 'Inside', aEmoji: '🏠', b: 'خَارِج', bEn: 'Outside', bEmoji: '🌳' },
  { a: 'جَافّ', aEn: 'Dry', aEmoji: '🏜️', b: 'مُبَلَّل', bEn: 'Wet', bEmoji: '🌧️' },
];

export interface ReadingPhrase {
  ar: string;
  en: string;
  emoji: string;
  level: 1 | 2 | 3;
}

export const READING_PHRASES: ReadingPhrase[] = [
  { ar: 'أَسَدٌ كَبِيرٌ', en: 'A big lion', emoji: '🦁', level: 1 },
  { ar: 'قِطَّةٌ صَغِيرَةٌ', en: 'A little cat', emoji: '🐱', level: 1 },
  { ar: 'تُفَّاحَةٌ حَمْرَاءُ', en: 'A red apple', emoji: '🍎', level: 1 },
  { ar: 'سَمَكَةٌ فِي الْمَاءِ', en: 'A fish in the water', emoji: '🐟', level: 2 },
  { ar: 'شَمْسٌ مُشْرِقَةٌ', en: 'A bright sun', emoji: '☀️', level: 1 },
  { ar: 'قَمَرٌ جَمِيلٌ', en: 'A pretty moon', emoji: '🌙', level: 1 },
  { ar: 'طَائِرٌ يَطِيرُ', en: 'A bird is flying', emoji: '🐦', level: 1 },
  { ar: 'وَلَدٌ يَقْرَأُ', en: 'A boy is reading', emoji: '📖', level: 1 },
  { ar: 'بِنْتٌ تَرْسُمُ', en: 'A girl is drawing', emoji: '🎨', level: 1 },
  { ar: 'سَيَّارَةٌ سَرِيعَةٌ', en: 'A fast car', emoji: '🚗', level: 1 },
  { ar: 'بَيْتٌ جَمِيلٌ', en: 'A lovely house', emoji: '🏠', level: 1 },
  { ar: 'وَرْدَةٌ حَمْرَاءُ', en: 'A red flower', emoji: '🌹', level: 1 },
  { ar: 'أَحْمَدُ يَلْعَبُ بِالْكُرَةِ', en: 'Ahmed plays with the ball', emoji: '⚽', level: 2 },
  { ar: 'أَحْمَدُ يَقْرَأُ كِتَابًا', en: 'Ahmed reads a book', emoji: '📚', level: 2 },
  { ar: 'أَحْمَدُ يَشْرَبُ الْحَلِيبَ', en: 'Ahmed drinks milk', emoji: '🥛', level: 2 },
  { ar: 'أَحْمَدُ يُحِبُّ الْعَرَبِيَّةَ', en: 'Ahmed loves Arabic', emoji: '💚', level: 2 },
  { ar: 'الطِّفْلُ يَنَامُ فِي السَّرِيرِ', en: 'The child sleeps in bed', emoji: '😴', level: 3 },
  { ar: 'النَّحْلَةُ تَصْنَعُ الْعَسَلَ', en: 'The bee makes honey', emoji: '🍯', level: 3 },
  { ar: 'السَّفِينَةُ فِي الْبَحْرِ', en: 'The ship is on the sea', emoji: '🚢', level: 2 },
  { ar: 'الصَّارُوخُ إِلَى الْفَضَاءِ', en: 'The rocket goes to space', emoji: '🚀', level: 3 },
  { ar: 'الْأَرْنَبُ يَأْكُلُ الْجَزَرَ', en: 'The rabbit eats carrots', emoji: '🥕', level: 3 },
  { ar: 'الْقِرْدُ يَأْكُلُ الْمَوْزَ', en: 'The monkey eats bananas', emoji: '🍌', level: 3 },
  { ar: 'الْمَطَرُ يَنْزِلُ مِنَ السَّمَاءِ', en: 'Rain falls from the sky', emoji: '🌧️', level: 3 },
  { ar: 'نَجْمَةٌ فِي السَّمَاءِ', en: 'A star in the sky', emoji: '⭐', level: 2 },
  { ar: 'أُمِّي تَصْنَعُ الْكَعْكَ', en: 'Mom makes a cake', emoji: '🎂', level: 3 },
  { ar: 'أَبِي يَقُودُ السَّيَّارَةَ', en: 'Dad drives the car', emoji: '🚙', level: 3 },
  { ar: 'أَنَا ذَاهِبٌ إِلَى الْمَدْرَسَةِ', en: 'I am going to school', emoji: '🏫', level: 3 },
  { ar: 'عِنَبٌ حُلْوٌ وَلَذِيذٌ', en: 'Sweet and yummy grapes', emoji: '🍇', level: 2 },
];

export interface SentenceItem {
  words: string[];
  en: string;
  emoji: string;
  level: 1 | 2 | 3;
}

export const SENTENCE_ITEMS: SentenceItem[] = [
  { words: ['أَنَا', 'أُحِبُّ', 'أُمِّي'], en: 'I love my mom', emoji: '❤️', level: 1 },
  { words: ['أَنَا', 'أُحِبُّ', 'أَبِي'], en: 'I love my dad', emoji: '👨', level: 1 },
  { words: ['أَحْمَدُ', 'بَطَلٌ', 'ذَكِيٌّ'], en: 'Ahmed is a smart hero', emoji: '🦁', level: 1 },
  { words: ['هَذَا', 'بَيْتٌ', 'جَمِيلٌ'], en: 'This is a pretty house', emoji: '🏠', level: 1 },
  { words: ['هَذَا', 'قَلَمٌ', 'جَدِيدٌ'], en: 'This is a new pen', emoji: '✏️', level: 1 },
  { words: ['هَذَا', 'كِتَابٌ', 'مُمْتِعٌ'], en: 'This is a fun book', emoji: '📖', level: 1 },
  { words: ['الشَّمْسُ', 'فِي', 'السَّمَاءِ'], en: 'The sun is in the sky', emoji: '☀️', level: 1 },
  { words: ['الْقَمَرُ', 'يُنِيرُ', 'اللَّيْلَ'], en: 'The moon lights the night', emoji: '🌙', level: 2 },
  { words: ['السَّمَكَةُ', 'تَسْبَحُ', 'بِسُرْعَةٍ'], en: 'The fish swims fast', emoji: '🐟', level: 2 },
  { words: ['الْوَلَدُ', 'يَلْعَبُ', 'بِالْكُرَةِ'], en: 'The boy plays with the ball', emoji: '⚽', level: 2 },
  { words: ['أَحْمَدُ', 'يَقْرَأُ', 'كِتَابًا'], en: 'Ahmed reads a book', emoji: '📚', level: 2 },
  { words: ['الْقِرْدُ', 'يَأْكُلُ', 'الْمَوْزَ'], en: 'The monkey eats bananas', emoji: '🍌', level: 2 },
  { words: ['الْأَرْنَبُ', 'يَقْفِزُ', 'سَرِيعًا'], en: 'The rabbit jumps fast', emoji: '🐰', level: 2 },
  { words: ['أَحْمَدُ', 'يُحِبُّ', 'اللُّغَةَ', 'الْعَرَبِيَّةَ'], en: 'Ahmed loves the Arabic language', emoji: '💚', level: 3 },
  { words: ['الطَّائِرُ', 'يَطِيرُ', 'فَوْقَ', 'الشَّجَرَةِ'], en: 'The bird flies above the tree', emoji: '🐦', level: 3 },
  { words: ['أَنَا', 'أَشْرَبُ', 'الْحَلِيبَ', 'صَبَاحًا'], en: 'I drink milk in the morning', emoji: '🥛', level: 3 },
  { words: ['الْقِطُّ', 'يَنَامُ', 'فَوْقَ', 'الْكُرْسِيِّ'], en: 'The cat sleeps on the chair', emoji: '🐱', level: 3 },
  { words: ['أَذْهَبُ', 'إِلَى', 'الْمَدْرَسَةِ', 'بِالْحَافِلَةِ'], en: 'I go to school by bus', emoji: '🚌', level: 3 },
  { words: ['النَّحْلَةُ', 'تَصْنَعُ', 'عَسَلًا', 'لَذِيذًا'], en: 'The bee makes yummy honey', emoji: '🐝', level: 3 },
  { words: ['أَحْمَدُ', 'يَكْتُبُ', 'اسْمَهُ', 'بِخَطٍّ', 'جَمِيلٍ'], en: 'Ahmed writes his name neatly', emoji: '✍️', level: 3 },
];

export const AR_TENS = ['', 'عشرة', 'عشرون', 'ثلاثون', 'أربعون', 'خمسون', 'ستون', 'سبعون', 'ثمانون', 'تسعون'];
export const AR_ONES = ['', 'واحد', 'اثنان', 'ثلاثة', 'أربعة', 'خمسة', 'ستة', 'سبعة', 'ثمانية', 'تسعة'];
export const AR_TEENS = ['عشرة', 'أحد عشر', 'اثنا عشر', 'ثلاثة عشر', 'أربعة عشر', 'خمسة عشر', 'ستة عشر', 'سبعة عشر', 'ثمانية عشر', 'تسعة عشر'];

export function numberToArabicWord(n: number): string {
  if (n === 0) return 'صفر';
  if (n === 100) return 'مائة';
  if (n < 10) return AR_ONES[n];
  if (n < 20) return AR_TEENS[n - 10];
  const t = Math.floor(n / 10);
  const o = n % 10;
  if (o === 0) return AR_TENS[t];
  return `${AR_ONES[o]} و${AR_TENS[t]}`;
}

export function stripHarakat(text: string): string {
  return text.replace(/[\u064B-\u065F\u0670]/g, '');
}

export function normalizeArabic(text: string): string {
  return stripHarakat(text)
    .replace(/\u0640/g, '') // tatweel
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ')
    .trim();
}

export function toArabicIndicDigits(n: number | string): string {
  const map = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(n).replace(/\d/g, (d) => map[Number(d)]);
}

export function splitWordToLetters(plainWord: string): string[] {
  return Array.from(stripHarakat(plainWord).replace(/\s+/g, ''));
}

export function getLetterByChar(char: string): ArabicLetterInfo | undefined {
  const clean = stripHarakat(char);
  if (clean === 'ا' || clean === 'إ' || clean === 'آ') return ARABIC_LETTERS[0];
  return ARABIC_LETTERS.find((l) => l.letter === clean);
}

/** Format a single letter's display form in a given position */
export function getContextualForm(plainLetters: string[], idx: number): string {
  const ch = plainLetters[idx];
  const info = getLetterByChar(ch);
  if (!info) return ch;
  const prev = idx > 0 ? plainLetters[idx - 1] : null;
  const prevConnects = prev !== null && !NON_JOINING_SET.has(prev);
  const next = idx < plainLetters.length - 1 ? plainLetters[idx + 1] : null;
  const selfConnects = !info.nonJoining && next !== null;

  if (prevConnects && selfConnects) return info.forms.medial;
  if (prevConnects && !selfConnects) return info.forms.final;
  if (!prevConnects && selfConnects) return info.forms.initial;
  return info.forms.isolated;
}
