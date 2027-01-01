export type LanguageCode = 'en' | 'tr' | 'fa' | 'ar' | 'es' | 'fr';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  flag: string;
  dir: 'ltr' | 'rtl';
  speechLocale: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'en', label: 'English', flag: '🇬🇧', dir: 'ltr', speechLocale: 'en-US' },
  { code: 'tr', label: 'Türkçe', flag: '🇹🇷', dir: 'ltr', speechLocale: 'tr-TR' },
  { code: 'fa', label: 'فارسی', flag: '🇮🇷', dir: 'rtl', speechLocale: 'fa-IR' },
  { code: 'ar', label: 'العربية', flag: '🇸🇦', dir: 'rtl', speechLocale: 'ar-SA' },
  { code: 'es', label: 'Español', flag: '🇪🇸', dir: 'ltr', speechLocale: 'es-ES' },
  { code: 'fr', label: 'Français', flag: '🇫🇷', dir: 'ltr', speechLocale: 'fr-FR' },
];

export interface TranslationPack {
  tagline: string;
  enterNameLabel: string;
  enterNamePlaceholder: string;
  passengerLabel: string;
  startBtn: string;
  stageOf: string;
  locked: string;
  beltsLabel: string;
  bagsLabel: string;
  bestLabel: string;
  goalLabel: string;
  sendBagsTo: string;
  startCity: string;
  clearStageFirst: string;
  departure: string;
  destination: string;
  passenger: string;
  flight: string;
  gate: string;
  boarding: string;
  seat: string;
  group: string;
  moreBelt: string;
  moreBelts: string;
  briefingGoal: string;
  backToMap: string;
  letRushBegin: string;
  airportItemChip: string;
  airportItemSub: string;
  airportItemHint: string;
  airportItemPassed: string;
  airportItemPenalty: string;
  wrongBelt: string;
  contrabandLabel: string;
  rejectBtn: string;
  paused: string;
  beltOnHold: string;
  pausedCopy: string;
  resume: string;
  restart: string;
  settings: string;
  airportMap: string;
  home: string;
  win5: string;
  win4: string;
  win3: string;
  loseTitle: string;
  loseCopy: string;
  everyBagRight: string;
  unlockedCity: string;
  coins: string;
  newRecord: string;
  score: string;
  correct: string;
  bestChain: string;
  nextAirport: string;
  playAgain: string;
  tryAgain: string;
  replay: string;
  returnToMap: string;
  soundEffects: string;
  soundEffectsDesc: string;
  ambientMusic: string;
  ambientMusicDesc: string;
  colorblindShapes: string;
  colorblindShapesDesc: string;
  reduceMotion: string;
  reduceMotionDesc: string;
  language: string;
  languageDesc: string;
  passengerName: string;
  beltSpeedAutoNote: string;
  resetProgress: string;
  resetConfirm: string;
  done: string;
  boardingPassTorn: string;
  flightMissed: string;
  cancelled: string;
  noMorePasses: string;
  openingMap: string;
  returningMap: string;
  preparingTerminal: string;
  shop: string;
  equipped: string;
  equip: string;
  unlock: string;
  paGameplay: string[];
  paDelayed: string; // {flight}
  regions: Record<string, string>;
  missions: string;
  dispatcherRank: string;
  passportStamps: string;
  claim: string;
  claimed: string;
  slowMo: string;
  slowMoReady: string;
  endlessRush: string;
  endlessBest: string;
  clearStage1Endless: string;
  bossShift: string;
  rankedUp: string;
  endlessComplete: string;
  xpLabel: string;
  baggageJam: string;
  myTerminal: string;
  arcadeMode: string;
  puzzleLevel: string;
  holdingTray: string;
  nextUp: string;
  undo: string;
  shuffle: string;
  vipMagnet: string;
  tapFreeBagsHint: string;
  bayCleared: string;
  terminalJam: string;
  terminalJamCopy: string;
  rescueSlot: string;
  upgradeTerminal: string;
  nextLevel: string;
  streakLabel: string;
  buildZone: string;
  maxLevel: string;
  terminalTier: string;
  playPuzzle: string;
  freeLabel: string;
  openingPuzzle: string;
  openingTerminal: string;
}

const EN: TranslationPack = {
  tagline: 'Sort Luggage to the Right Planes!',
  enterNameLabel: 'Your name for your boarding pass',
  enterNamePlaceholder: 'Enter your name',
  passengerLabel: 'Passenger',
  startBtn: 'Let the rush begin!',
  stageOf: 'Stage',
  locked: 'Locked',
  beltsLabel: 'belts',
  bagsLabel: 'bags',
  bestLabel: 'Best',
  goalLabel: 'Goal',
  sendBagsTo: 'Sort bags for',
  startCity: 'Start',
  clearStageFirst: 'Clear Stage',
  departure: 'DEPARTURE',
  destination: 'DESTINATION',
  passenger: 'PASSENGER',
  flight: 'FLIGHT',
  gate: 'GATE',
  boarding: 'BOARDING',
  seat: 'SEAT',
  group: 'GROUP',
  moreBelt: 'more belt',
  moreBelts: 'more belts',
  briefingGoal: 'Get every bag on the right plane! Let airport equipment pass untouched.',
  backToMap: 'Back to airport map',
  letRushBegin: 'Start Sorting!',
  airportItemChip: 'AIRPORT ITEM',
  airportItemSub: 'LET IT PASS',
  airportItemHint: 'Airport-owned item — do not sort! Let it pass along the belt.',
  airportItemPassed: 'Passed safely!',
  airportItemPenalty: 'Let airport items pass!',
  wrongBelt: 'Wrong belt!',
  contrabandLabel: 'X-RAY',
  rejectBtn: 'Reject',
  paused: 'Paused',
  beltOnHold: 'Belt on hold',
  pausedCopy: 'Take a breather — your bags are waiting.',
  resume: 'Resume',
  restart: 'Restart',
  settings: 'Settings',
  airportMap: 'Airport map',
  home: 'Home',
  win5: 'Masterful Luggage Rush management!',
  win4: 'Great Luggage Rush management!',
  win3: 'You managed the luggages!',
  loseTitle: 'All 3 boarding passes torn!',
  loseCopy: 'Your departure has been delayed. Ready to sort the next rush?',
  everyBagRight: 'Every bag reached the right plane!',
  unlockedCity: 'Unlocked',
  coins: 'coins',
  newRecord: 'New Record!',
  score: 'Score',
  correct: 'Correct',
  bestChain: 'Best chain',
  nextAirport: 'Next Airport:',
  playAgain: 'Play again',
  tryAgain: 'Try again',
  replay: 'Replay',
  returnToMap: 'Return to Airport Map',
  soundEffects: 'Sound effects',
  soundEffectsDesc: 'PA announcements, chimes, bumps & rips',
  ambientMusic: 'Ambient music',
  ambientMusicDesc: 'Minimal calm airport atmosphere',
  colorblindShapes: 'Colorblind shapes',
  colorblindShapesDesc: 'Show ● ▲ ■ ★ ◆ ⬟ on tags & belts',
  reduceMotion: 'Reduce motion',
  reduceMotionDesc: 'Calmer bobbing & no screen shake',
  language: 'Language',
  languageDesc: 'Choose game & announcement language',
  passengerName: 'Passenger name',
  beltSpeedAutoNote: 'Belt speed increases automatically as you advance through the 30 airports.',
  resetProgress: 'Reset saved progress',
  resetConfirm: 'Tap again to erase all stars, coins & unlocks',
  done: 'Done',
  boardingPassTorn: 'Boarding pass torn!',
  flightMissed: 'Departure delayed!',
  cancelled: 'DELAYED',
  noMorePasses: 'NO MORE PASSES',
  openingMap: 'Opening airport map...',
  returningMap: 'Returning to airport map...',
  preparingTerminal: 'Opening terminal',
  shop: 'Luggage Shop',
  equipped: 'Equipped',
  equip: 'Equip',
  unlock: 'Unlock',
  paGameplay: [
    'Attention please. Please sort all passenger luggage to the correct departure gate.',
    'Airport reminder. Please allow airport equipment to pass untouched along the conveyor belt.',
    'Notice to baggage crew. Express departure loading is now underway.',
  ],
  paDelayed: 'Attention passengers. Flight {flight} has been delayed. We apologize for the inconvenience.',
  regions: {
    'middle-east': 'Mid East',
    africa: 'Africa',
    europe: 'Europe',
    americas: 'Americas',
    'asia-pacific': 'Asia-Pac',
  },
  missions: 'Missions',
  dispatcherRank: 'Dispatcher Rank',
  passportStamps: 'Passport Stamps',
  claim: 'Claim',
  claimed: 'Claimed',
  slowMo: 'Slow-Mo',
  slowMoReady: 'READY',
  endlessRush: 'Endless Rush',
  endlessBest: 'Best',
  clearStage1Endless: 'Clear Stage 1 for Endless',
  bossShift: 'Boss Shift',
  rankedUp: 'Rank Up!',
  endlessComplete: 'Endless Rush Complete!',
  xpLabel: 'XP',
  baggageJam: 'Baggage Jam',
  myTerminal: 'My Terminal',
  arcadeMode: 'Arcade',
  puzzleLevel: 'Bay',
  holdingTray: 'Holding Tray',
  nextUp: 'Next',
  undo: 'Undo',
  shuffle: 'Shuffle',
  vipMagnet: 'VIP Magnet',
  tapFreeBagsHint: 'Tap free suitcases with a clear path to the top exit!',
  bayCleared: 'Baggage Bay Cleared!',
  terminalJam: 'Holding Tray Full!',
  terminalJamCopy: 'No open tray slots left for this color. Add a rescue slot or retry!',
  rescueSlot: '+1 Slot Rescue',
  upgradeTerminal: 'Upgrade My Terminal',
  nextLevel: 'Next Bay',
  streakLabel: 'Streak',
  buildZone: 'Upgrade',
  maxLevel: 'MAX',
  terminalTier: 'Terminal Rank',
  playPuzzle: 'Play Baggage Jam',
  freeLabel: 'FREE',
  openingPuzzle: 'Loading Baggage Jam...',
  openingTerminal: 'Entering My Terminal...',
};

const TR: TranslationPack = {
  ...EN,
  tagline: 'Bagajları Doğru Uçaklara Ayır!',
  enterNameLabel: 'Biniş kartı için adınız',
  enterNamePlaceholder: 'Adınızı girin',
  passengerLabel: 'Yolcu',
  startBtn: 'Haydi Başlayalım!',
  stageOf: 'Bölüm',
  locked: 'Kilitli',
  beltsLabel: 'bant',
  bagsLabel: 'bagaj',
  bestLabel: 'En İyi',
  goalLabel: 'Hedef',
  sendBagsTo: 'Bagaj ayır:',
  startCity: 'Başla',
  clearStageFirst: 'Önce Bölümü Bitir',
  departure: 'KALKIŞ',
  destination: 'VARIŞ',
  passenger: 'YOLCU',
  flight: 'UÇUŞ',
  gate: 'KAPI',
  boarding: 'BİNİŞ',
  seat: 'KOLTUK',
  group: 'GRUP',
  moreBelt: 'bant daha',
  moreBelts: 'bant daha',
  briefingGoal: 'Her bagajı doğru uçağa gönder! Havalimanı eşyalarının geçmesine izin ver.',
  backToMap: 'Haritaya dön',
  letRushBegin: 'Ayırmaya Başla!',
  airportItemChip: 'HAVALİMANI',
  airportItemSub: 'DOKUNMA GEÇSİN',
  airportItemHint: 'Havalimanı ekipmanı — ayırma! Banttan geçmesine izin ver.',
  airportItemPassed: 'Güvenle geçti!',
  airportItemPenalty: 'Havalimanı eşyası geçmeli!',
  wrongBelt: 'Yanlış bant!',
  rejectBtn: 'Reddet',
  paused: 'Duraklatıldı',
  beltOnHold: 'Bant beklemede',
  pausedCopy: 'Kısa bir mola — bagajlar bekliyor.',
  resume: 'Devam Et',
  restart: 'Yeniden',
  settings: 'Ayarlar',
  airportMap: 'Havalimanı haritası',
  home: 'Ana Menü',
  win5: 'Harika Bagaj Yönetimi!',
  win4: 'Çok İyi Bagaj Yönetimi!',
  win3: 'Bagajları başarıyla yönettin!',
  loseTitle: '3 biniş kartı da yırtıldı!',
  loseCopy: 'Seferiniz gecikti. Tekrar denemeye hazır mısınız?',
  everyBagRight: 'Her bagaj doğru uçağa ulaştı!',
  unlockedCity: 'Açıldı:',
  coins: 'altın',
  newRecord: 'Yeni Rekor!',
  score: 'Skor',
  correct: 'Doğru',
  bestChain: 'En İyi Seri',
  nextAirport: 'Sonraki Havalimanı:',
  playAgain: 'Tekrar oyna',
  tryAgain: 'Tekrar dene',
  replay: 'Tekrar',
  returnToMap: 'Havalimanı Haritasına Dön',
  soundEffects: 'Ses efektleri',
  soundEffectsDesc: 'Anonslar, ziller, çarpma ve yırtılma',
  ambientMusic: 'Ortam müziği',
  ambientMusicDesc: 'Sakin minimal havalimanı atmosferi',
  colorblindShapes: 'Renk körü şekilleri',
  colorblindShapesDesc: 'Etiketlerde ● ▲ ■ ★ ◆ ⬟ göster',
  reduceMotion: 'Hareketi azalt',
  reduceMotionDesc: 'Daha sakin animasyon',
  language: 'Dil',
  languageDesc: 'Oyun ve anons dilini seçin',
  passengerName: 'Yolcu adı',
  beltSpeedAutoNote: 'Bant hızı 30 havalimanında ilerledikçe otomatik artar.',
  resetProgress: 'İlerlemeyi sıfırla',
  resetConfirm: 'Tüm yıldız ve altınları silmek için tekrar dokun',
  done: 'Tamam',
  boardingPassTorn: 'Biniş kartı yırtıldı!',
  flightMissed: 'Uçuş gecikti!',
  cancelled: 'GECİKTİ',
  noMorePasses: 'KART KALMADI',
  openingMap: 'Harita açılıyor...',
  returningMap: 'Haritaya dönülüyor...',
  preparingTerminal: 'Terminal açılıyor',
  paGameplay: [
    'Sayın yolcular, lütfen tüm bagajları doğru kalkış kapısına yönlendirin.',
    'Hatırlatma: Havalimanı ekipmanlarının banttan dokunulmadan geçmesine izin verin.',
  ],
  paDelayed: 'Sayın yolcular, {flight} numaralı sefer gecikmiştir. Özür dileriz.',
  regions: {
    'middle-east': 'Orta Doğu',
    africa: 'Afrika',
    europe: 'Avrupa',
    americas: 'Amerika',
    'asia-pacific': 'Asya-Pas',
  },
  missions: 'Görevler',
  dispatcherRank: 'Sevk Rütbesi',
  passportStamps: 'Pasaport Damgaları',
  claim: 'Al',
  claimed: 'Alındı',
  slowMo: 'Yavaş Çekim',
  slowMoReady: 'HAZIR',
  endlessRush: 'Sonsuz Mod',
  endlessBest: 'En İyi',
  clearStage1Endless: '1. Bölümü Bitir',
  bossShift: 'Boss Vardiya',
  rankedUp: 'Rütbe Atladın!',
  endlessComplete: 'Sonsuz Mod Bitti!',
  xpLabel: 'XP',
  baggageJam: 'Bagaj Bulmaca',
  myTerminal: 'Terminalim',
  arcadeMode: 'Arcade',
  puzzleLevel: 'Peron',
  holdingTray: 'Bekleme Tepsisi',
  nextUp: 'Sıradaki',
  undo: 'Geri Al',
  shuffle: 'Karıştır',
  vipMagnet: 'VIP Mıknatıs',
  tapFreeBagsHint: 'Üst çıkışa yolu açık bavullara dokun!',
  bayCleared: 'Peron Temizlendi!',
  terminalJam: 'Tepsi Doldu!',
  terminalJamCopy: 'Boş yuva kalmadı. Kurtarma yuvası ekle veya tekrar dene!',
  rescueSlot: '+1 Yuva Kurtar',
  upgradeTerminal: 'Terminalimi Geliştir',
  nextLevel: 'Sonraki Peron',
  streakLabel: 'Seri',
  buildZone: 'Geliştir',
  maxLevel: 'MAKS',
  terminalTier: 'Terminal Seviyesi',
  playPuzzle: 'Bagaj Bulmaca Oyna',
  freeLabel: 'ÜCRETSİZ',
  openingPuzzle: 'Bagaj Bulmaca açılıyor...',
  openingTerminal: 'Terminalime giriliyor...',
};

const FA: TranslationPack = {
  ...EN,
  tagline: 'چمدان‌ها را به هواپیمای درست برسان!',
  enterNameLabel: 'نام شما برای کارت پرواز',
  enterNamePlaceholder: 'نام خود را بنویسید',
  passengerLabel: 'مسافر',
  startBtn: 'شروع کنیم!',
  stageOf: 'مرحله',
  locked: 'قفل',
  beltsLabel: 'نوار',
  bagsLabel: 'چمدان',
  bestLabel: 'رکورد',
  goalLabel: 'هدف',
  sendBagsTo: 'مرتب‌سازی برای',
  startCity: 'شروع',
  clearStageFirst: 'ابتدا تمام کنید',
  departure: 'مبدأ',
  destination: 'مقصد',
  passenger: 'مسافر',
  flight: 'پرواز',
  gate: 'گیت',
  boarding: 'سوار شدن',
  seat: 'صندلی',
  group: 'گروه',
  moreBelt: 'نوار دیگر',
  moreBelts: 'نوار دیگر',
  briefingGoal: 'هر چمدان را به هواپیمای درست بفرستید! اجازه دهید وسایل فرودگاه بدون لمس عبور کنند.',
  backToMap: 'بازگشت به نقشه',
  letRushBegin: 'شروع مرتب‌سازی!',
  airportItemChip: 'وسایل فرودگاه',
  airportItemSub: 'اجازه عبور',
  airportItemHint: 'این وسیله متعلق به فرودگاه است — اجازه دهید عبور کند!',
  airportItemPassed: 'به‌درستی عبور کرد!',
  airportItemPenalty: 'به وسایل فرودگاه دست نزنید!',
  wrongBelt: 'نوار اشتباه!',
  rejectBtn: 'رد کردن',
  paused: 'توقف',
  beltOnHold: 'نوار متوقف شد',
  pausedCopy: 'یک استراحت کوتاه — چمدان‌ها منتظرند.',
  resume: 'ادامه',
  restart: 'شروع مجدد',
  settings: 'تنظیمات',
  airportMap: 'نقشه فرودگاه‌ها',
  home: 'خانه',
  win5: 'مدیریت فوق‌العاده چمدان‌ها!',
  win4: 'مدیریت عالی چمدان‌ها!',
  win3: 'چمدان‌ها را به‌خوبی مدیریت کردید!',
  loseTitle: 'هر ۳ کارت پرواز پاره شد!',
  loseCopy: 'پرواز با تأخیر مواجه شد. آماده تلاش دوباره هستید؟',
  everyBagRight: 'تمام چمدان‌ها به مقصد درست رسیدند!',
  unlockedCity: 'باز شد:',
  coins: 'سکه',
  newRecord: 'رکورد جدید!',
  score: 'امتیاز',
  correct: 'درست',
  bestChain: 'بهترین زنجیره',
  nextAirport: 'فرودگاه بعدی:',
  playAgain: 'بازی دوباره',
  tryAgain: 'تلاش دوباره',
  replay: 'تکرار',
  returnToMap: 'بازگشت به نقشه فرودگاه‌ها',
  soundEffects: 'جلوه‌های صوتی',
  soundEffectsDesc: 'اعلام فرودگاه، زنگ، برخورد و پاره شدن',
  ambientMusic: 'موسیقی محیطی',
  ambientMusicDesc: 'فضای آرام و مدرن فرودگاه',
  colorblindShapes: 'شکل‌های راهنما',
  colorblindShapesDesc: 'نمایش اشکال روی برچسب‌ها',
  reduceMotion: 'کاهش حرکت',
  reduceMotionDesc: 'حرکت آرام‌تر صفحه',
  language: 'زبان',
  languageDesc: 'انتخاب زبان بازی و اعلان‌ها',
  passengerName: 'نام مسافر',
  beltSpeedAutoNote: 'سرعت نوار با پیشروی در ۳۰ فرودگاه بیشتر می‌شود.',
  resetProgress: 'پاک کردن پیشرفت',
  resetConfirm: 'برای پاک کردن همه امتیازها دوباره بزنید',
  done: 'تأیید',
  boardingPassTorn: 'کارت پرواز پاره شد!',
  flightMissed: 'پرواز با تأخیر مواجه شد!',
  cancelled: 'تأخیر',
  noMorePasses: 'کارتی باقی نمانده',
  openingMap: 'در حال باز کردن نقشه...',
  returningMap: 'بازگشت به نقشه...',
  preparingTerminal: 'ورود به ترمینال',
  paGameplay: [
    'مسافران گرامی، لطفاً چمدان‌ها را به گیت درست هدایت کنید.',
    'توجه: اجازه دهید تجهیزات فرودگاه بدون تغییر از روی نوار عبور کنند.',
  ],
  paDelayed: 'مسافران گرامی، پرواز {flight} با تأخیر انجام خواهد شد.',
  regions: {
    'middle-east': 'خاورمیانه',
    africa: 'آفریقا',
    europe: 'اروپا',
    americas: 'آمریکا',
    'asia-pacific': 'آسیا',
  },
  missions: 'مأموریت‌ها',
  dispatcherRank: 'رتبه مدیریت',
  passportStamps: 'مهرهای گذرنامه',
  claim: 'دریافت',
  claimed: 'دریافت شد',
  slowMo: 'آهسته',
  slowMoReady: 'آماده',
  endlessRush: 'حالت بی‌نهایت',
  endlessBest: 'رکورد',
  clearStage1Endless: 'مرحله ۱ را تمام کنید',
  bossShift: 'شیفت ویژه',
  rankedUp: 'ارتقای رتبه!',
  endlessComplete: 'پایان حالت بی‌نهایت!',
  xpLabel: 'XP',
  baggageJam: 'پازل چمدان',
  myTerminal: 'ترمینال من',
  arcadeMode: 'آرکید',
  puzzleLevel: 'بخش',
  holdingTray: 'سینی انتظار',
  nextUp: 'بعدی',
  undo: 'برگشت',
  shuffle: 'بُر زدن',
  vipMagnet: 'آهنربای VIP',
  tapFreeBagsHint: 'روی چمدان‌هایی بزنید که راهشان به خروجی بالا باز است!',
  bayCleared: 'بخش چمدان پاکسازی شد!',
  terminalJam: 'سینی انتظار پر شد!',
  terminalJamCopy: 'جای خالی باقی نمانده. جایگاه اضافه باز کنید یا دوباره تلاش کنید!',
  rescueSlot: '+۱ جایگاه نجات',
  upgradeTerminal: 'ارتقای ترمینال من',
  nextLevel: 'مرحله بعدی',
  streakLabel: 'برد پیاپی',
  buildZone: 'ارتقا',
  maxLevel: 'کامل',
  terminalTier: 'رتبه ترمینال',
  playPuzzle: 'بازی پازل چمدان',
  freeLabel: 'رایگان',
  openingPuzzle: 'در حال باز کردن پازل چمدان...',
  openingTerminal: 'ورود به ترمینال من...',
};

const AR: TranslationPack = {
  ...EN,
  tagline: 'وجّه الأمتعة إلى الطائرات الصحيحة!',
  enterNameLabel: 'اسمك على بطاقة الصعود',
  enterNamePlaceholder: 'أدخل اسمك',
  passengerLabel: 'المسافر',
  startBtn: 'لنبدأ التحدي!',
  stageOf: 'المرحلة',
  locked: 'مقفل',
  beltsLabel: 'مسارات',
  bagsLabel: 'حقائب',
  bestLabel: 'الأفضل',
  goalLabel: 'الهدف',
  sendBagsTo: 'فرز الحقائب لـ',
  startCity: 'ابدأ',
  clearStageFirst: 'أنهِ المرحلة',
  departure: 'المغادرة',
  destination: 'الوجهة',
  passenger: 'المسافر',
  flight: 'الرحلة',
  gate: 'البوابة',
  boarding: 'الصعود',
  seat: 'المقعد',
  group: 'المجموعة',
  briefingGoal: 'أرسل كل حقيبة إلى الطائرة الصحيحة! دع معدات المطار تمر دون لمس.',
  backToMap: 'العودة إلى الخريطة',
  letRushBegin: 'ابدأ الفرز!',
  airportItemChip: 'معدات مطار',
  airportItemSub: 'اتركها تمر',
  airportItemHint: 'غرض تابع للمطار — لا تفرزه، اتركه يمر على السير.',
  airportItemPassed: 'مرّ بأمان!',
  airportItemPenalty: 'اترك معدات المطار تمر!',
  wrongBelt: 'مسار خاطئ!',
  paused: 'إيقاف مؤقت',
  resume: 'متابعة',
  restart: 'إعادة',
  settings: 'الإعدادات',
  airportMap: 'خريطة المطارات',
  home: 'الرئيسية',
  loseTitle: 'تمزّقت بطاقات الصعود الثلاث!',
  tryAgain: 'حاول مجدداً',
  returnToMap: 'العودة إلى خريطة المطارات',
  language: 'اللغة',
  languageDesc: 'اختر لغة اللعبة والإعلانات',
  passengerName: 'اسم المسافر',
  done: 'تم',
  boardingPassTorn: 'تمزقت بطاقة الصعود!',
  flightMissed: 'تأخرت الرحلة!',
  cancelled: 'متأخرة',
  noMorePasses: 'لا بطاقات متبقية',
  paGameplay: ['الرجاء توجيه كافة الأمتعة إلى البوابة الصحيحة.'],
  paDelayed: 'السادة المسافرون، نأسف لإبلاغكم بتأخر الرحلة {flight}.',
  regions: {
    'middle-east': 'الشرق الأوسط',
    africa: 'أفريقيا',
    europe: 'أوروبا',
    americas: 'الأمريكتان',
    'asia-pacific': 'آسيا',
  },
  missions: 'المهام',
  dispatcherRank: 'رتبة المنسق',
  passportStamps: 'أختام الجواز',
  claim: 'استلام',
  claimed: 'تم',
  slowMo: 'بطء الوقت',
  slowMoReady: 'جاهز',
  endlessRush: 'الوضع اللانهائي',
  endlessBest: 'الأفضل',
  clearStage1Endless: 'أكمل المرحلة 1',
  bossShift: 'مناوبة الزعيم',
  rankedUp: 'ترقية!',
  endlessComplete: 'انتهى الوضع اللانهائي!',
  xpLabel: 'XP',
  baggageJam: 'لغز الأمتعة',
  myTerminal: 'محطتي',
  arcadeMode: 'أركيد',
  puzzleLevel: 'رصيف',
  holdingTray: 'صينية الانتظار',
  nextUp: 'التالي',
  undo: 'تراجع',
  shuffle: 'خلط',
  vipMagnet: 'مغناطيس VIP',
  tapFreeBagsHint: 'اضغط على الحقائب التي لها مسار مفتوح نحو المخرج العلوي!',
  bayCleared: 'تم تفريغ الرصيف!',
  terminalJam: 'امتلات الصينية!',
  terminalJamCopy: 'لا توجد خانة فارغة. افتح خانة إنقاذ أو أعد المحاولة!',
  rescueSlot: '+1 خانة إنقاذ',
  upgradeTerminal: 'طوّر محطتي',
  nextLevel: 'الرصيف التالي',
  streakLabel: 'سلسلة',
  buildZone: 'ترقية',
  maxLevel: 'الأقصى',
  terminalTier: 'مستوى المحطة',
  playPuzzle: 'العب لغز الأمتعة',
  freeLabel: 'مجاني',
  openingPuzzle: 'جارٍ فتح لغز الأمتعة...',
  openingTerminal: 'جارٍ الدخول إلى محطتي...',
};

const ES: TranslationPack = {
  ...EN,
  tagline: '¡Lleva cada maleta al avión correcto!',
  enterNameLabel: 'Tu nombre para tu tarjeta de embarque',
  enterNamePlaceholder: 'Escribe tu nombre',
  passengerLabel: 'Pasajero',
  startBtn: '¡Que comience la acción!',
  stageOf: 'Nivel',
  locked: 'Bloqueado',
  sendBagsTo: 'Clasificar para',
  briefingGoal: '¡Envía cada maleta al avión correcto! Deja pasar el equipo del aeropuerto.',
  backToMap: 'Volver al mapa',
  letRushBegin: '¡Empezar a clasificar!',
  airportItemChip: 'EQUIPO',
  airportItemSub: 'DÉJALO PASAR',
  airportItemHint: 'Objeto del aeropuerto — no lo clasifiques, déjalo pasar.',
  airportItemPassed: '¡Pasó seguro!',
  airportItemPenalty: '¡Deja pasar el equipo!',
  wrongBelt: '¡Cinta incorrecta!',
  paused: 'Pausa',
  resume: 'Continuar',
  restart: 'Reiniciar',
  settings: 'Ajustes',
  airportMap: 'Mapa de aeropuertos',
  tryAgain: 'Intentar de nuevo',
  returnToMap: 'Volver al Mapa de Aeropuertos',
  nextAirport: 'Siguiente Aeropuerto:',
  language: 'Idioma',
  languageDesc: 'Idioma del juego y anuncios',
  passengerName: 'Nombre del pasajero',
  done: 'Listo',
  boardingPassTorn: '¡Tarjeta rota!',
  flightMissed: '¡Salida retrasada!',
  cancelled: 'RETRASADO',
  paGameplay: ['Atención: dirija todo el equipaje a la puerta de embarque correcta.'],
  paDelayed: 'Atención pasajeros. El vuelo {flight} ha sido retrasado.',
  missions: 'Misiones',
  dispatcherRank: 'Rango',
  passportStamps: 'Sellos de Pasaporte',
  claim: 'Reclamar',
  claimed: 'Reclamado',
  slowMo: 'Cámara lenta',
  slowMoReady: 'LISTO',
  endlessRush: 'Sin fin',
  endlessBest: 'Mejor',
  clearStage1Endless: 'Supera el Nivel 1',
  bossShift: 'Turno Jefe',
  rankedUp: '¡Subiste de rango!',
  endlessComplete: '¡Modo Sin Fin terminado!',
  xpLabel: 'XP',
  baggageJam: 'Baggage Jam',
  myTerminal: 'Mi Terminal',
  arcadeMode: 'Arcade',
  puzzleLevel: 'Bahía',
  holdingTray: 'Bandeja',
  nextUp: 'Siguiente',
  undo: 'Deshacer',
  shuffle: 'Mezclar',
  vipMagnet: 'Imán VIP',
  tapFreeBagsHint: '¡Toca maletas libres con camino abierto arriba!',
  bayCleared: '¡Bahía despejada!',
  terminalJam: '¡Bandeja llena!',
  terminalJamCopy: 'No quedan espacios. ¡Añade un espacio de rescate o reintenta!',
  rescueSlot: '+1 Rescate',
  upgradeTerminal: 'Mejorar Mi Terminal',
  nextLevel: 'Siguiente Bahía',
  streakLabel: 'Racha',
  buildZone: 'Mejorar',
  maxLevel: 'MÁX',
  terminalTier: 'Nivel Terminal',
  playPuzzle: 'Jugar Baggage Jam',
  freeLabel: 'GRATIS',
  openingPuzzle: 'Cargando Baggage Jam...',
  openingTerminal: 'Abriendo Mi Terminal...',
};

const FR: TranslationPack = {
  ...EN,
  tagline: 'Triez les bagages vers les bons avions !',
  enterNameLabel: 'Votre nom pour la carte d’embarquement',
  enterNamePlaceholder: 'Entrez votre nom',
  passengerLabel: 'Passager',
  startBtn: 'C’est parti !',
  stageOf: 'Niveau',
  locked: 'Verrouillé',
  sendBagsTo: 'Trier pour',
  briefingGoal: 'Placez chaque valise dans le bon avion ! Laissez passer les objets de l’aéroport.',
  backToMap: 'Retour à la carte',
  letRushBegin: 'Commencer le tri !',
  airportItemChip: 'AÉROPORT',
  airportItemSub: 'LAISSER PASSER',
  airportItemHint: 'Équipement de l’aéroport — laissez-le passer sur le tapis !',
  airportItemPassed: 'Bien passé !',
  airportItemPenalty: 'Laissez passer cet objet !',
  wrongBelt: 'Mauvais tapis !',
  paused: 'Pause',
  resume: 'Reprendre',
  restart: 'Recommencer',
  settings: 'Réglages',
  airportMap: 'Carte des aéroports',
  tryAgain: 'Réessayer',
  returnToMap: 'Retour à la Carte des Aéroports',
  nextAirport: 'Aéroport suivant :',
  language: 'Langue',
  languageDesc: 'Langue du jeu et des annonces',
  passengerName: 'Nom du passager',
  done: 'Terminé',
  boardingPassTorn: 'Carte déchirée !',
  flightMissed: 'Départ retardé !',
  cancelled: 'RETARDÉ',
  paGameplay: ['Attention, veuillez orienter tous les bagages vers la bonne porte d’embarquement.'],
  paDelayed: 'Attention passagers. Le vol {flight} est retardé.',
  missions: 'Missions',
  dispatcherRank: 'Rang',
  passportStamps: 'Tampons Passeport',
  claim: 'Récupérer',
  claimed: 'Reçu',
  slowMo: 'Ralenti',
  slowMoReady: 'PRÊT',
  endlessRush: 'Mode Infini',
  endlessBest: 'Record',
  clearStage1Endless: 'Finissez le Niveau 1',
  bossShift: 'Boss',
  rankedUp: 'Nouveau rang !',
  endlessComplete: 'Mode Infini terminé !',
  xpLabel: 'XP',
  baggageJam: 'Baggage Jam',
  myTerminal: 'Mon Terminal',
  arcadeMode: 'Arcade',
  puzzleLevel: 'Baie',
  holdingTray: 'Plateau',
  nextUp: 'Suivant',
  undo: 'Annuler',
  shuffle: 'Mélanger',
  vipMagnet: 'Aimant VIP',
  tapFreeBagsHint: 'Touchez les valises libres avec un chemin vers la sortie !',
  bayCleared: 'Baie vidée !',
  terminalJam: 'Plateau plein !',
  terminalJamCopy: 'Plus de place libre. Ajoutez un emplacement ou réessayez !',
  rescueSlot: '+1 Secours',
  upgradeTerminal: 'Améliorer Mon Terminal',
  nextLevel: 'Baie suivante',
  streakLabel: 'Série',
  buildZone: 'Améliorer',
  maxLevel: 'MAX',
  terminalTier: 'Rang Terminal',
  playPuzzle: 'Jouer à Baggage Jam',
  freeLabel: 'GRATUIT',
  openingPuzzle: 'Chargement Baggage Jam...',
  openingTerminal: 'Ouverture Mon Terminal...',
};

const PACKS: Record<LanguageCode, TranslationPack> = {
  en: EN,
  tr: TR,
  fa: FA,
  ar: AR,
  es: ES,
  fr: FR,
};

export function getTranslations(lang: LanguageCode): TranslationPack {
  return PACKS[lang] ?? EN;
}

export function getLanguageMeta(lang: LanguageCode): LanguageOption {
  return LANGUAGE_OPTIONS.find((l) => l.code === lang) ?? LANGUAGE_OPTIONS[0];
}
