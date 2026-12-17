export type Language = 'en' | 'bn';

export interface Translations {
  appName: string;
  calcTab: string;
  currencyTab: string;
  scientificCalculator: string;
  currencyConverter: string;
  history: string;
  clearHistory: string;
  noHistoryTitle: string;
  noHistoryDesc: string;
  reuseExpr: string;
  reuseResult: string;
  sendToCurrency: string;
  sendToCalc: string;
  memoryActive: string;
  copyResult: string;
  copied: string;
  amount: string;
  from: string;
  to: string;
  swapCurrencies: string;
  multiCompareTitle: string;
  multiCompareSubtitle: string;
  pinCurrency: string;
  searchCurrency: string;
  unpin: string;
  refreshRates: string;
  refreshing: string;
  lastUpdated: string;
  liveRates: string;
  cachedRates: string;
  offlineFallbackBanner: string;
  unitRate: string;
  soundOn: string;
  soundOff: string;
  lightMode: string;
  darkMode: string;
  angleMode: string;
  secondFn: string;
  hyperbolicFn: string;
  errors: {
    DIVISION_BY_ZERO: string;
    SYNTAX_ERROR: string;
    DOMAIN_ERROR: string;
    OVERFLOW: string;
    INCOMPLETE: string;
    UNKNOWN: string;
  };
  noPinnedCurrencies: string;
  addFromList: string;
  compareAmountLabel: string;
  expressionPlaceholder: string;
  keyboardHint: string;
  installApp: string;
  installIOS: string;
  iosGuideTitle: string;
  iosGuideStep1: string;
  iosGuideStep2: string;
  close: string;
  offlineStatus: string;
}

export const DICTIONARY: Record<Language, Translations> = {
  en: {
    appName: 'PrismCalc',
    calcTab: 'Calculator',
    currencyTab: 'Currency',
    scientificCalculator: 'Scientific Calculator',
    currencyConverter: 'Live Currency Converter',
    history: 'History',
    clearHistory: 'Clear All',
    noHistoryTitle: 'No calculations yet',
    noHistoryDesc: 'Completed expressions will appear here so you can reuse formulas or results anytime.',
    reuseExpr: 'Expression',
    reuseResult: 'Result',
    sendToCurrency: 'To Currency',
    sendToCalc: 'Send to Calculator',
    memoryActive: 'Memory',
    copyResult: 'Copy result',
    copied: 'Copied',
    amount: 'Amount',
    from: 'From',
    to: 'To',
    swapCurrencies: 'Swap currencies',
    multiCompareTitle: 'Multi-Currency Compare',
    multiCompareSubtitle: 'Live side-by-side conversion for your pinned currencies',
    pinCurrency: 'Pin Currency',
    searchCurrency: 'Search code or country...',
    unpin: 'Unpin',
    refreshRates: 'Refresh',
    refreshing: 'Updating...',
    lastUpdated: 'Last updated',
    liveRates: 'Live rates',
    cachedRates: 'Cached rates',
    offlineFallbackBanner: 'Offline mode — showing built-in fallback rates. Connect to the internet and press Refresh for live market rates.',
    unitRate: 'Mid-market rate',
    soundOn: 'Sound & haptics on',
    soundOff: 'Sound & haptics off',
    lightMode: 'Switch to light theme',
    darkMode: 'Switch to dark theme',
    angleMode: 'Angle Unit',
    secondFn: '2nd',
    hyperbolicFn: 'HYP',
    errors: {
      DIVISION_BY_ZERO: 'Division by zero is undefined',
      SYNTAX_ERROR: 'Invalid expression syntax',
      DOMAIN_ERROR: 'Math domain error (invalid input)',
      OVERFLOW: 'Result exceeds numeric range',
      INCOMPLETE: 'Expression is incomplete',
      UNKNOWN: 'Unable to evaluate expression',
    },
    noPinnedCurrencies: 'No currencies pinned',
    addFromList: 'Pin currencies above to compare side-by-side.',
    compareAmountLabel: 'Compare Base',
    expressionPlaceholder: 'Type expression...',
    keyboardHint: 'Keyboard ready · Enter to evaluate · Esc to clear',
    installApp: 'Install App',
    installIOS: 'Install',
    iosGuideTitle: 'Install PrismCalc on iPhone / iPad',
    iosGuideStep1: '1. Tap the Share button in Safari toolbar.',
    iosGuideStep2: '2. Scroll down and tap Add to Home Screen.',
    close: 'Close',
    offlineStatus: 'Offline mode — Calculator and cached rates available',
  },
  bn: {
    appName: 'প্রিজমক্যালক',
    calcTab: 'ক্যালকুলেটর',
    currencyTab: 'মুদ্রা বিনিময়',
    scientificCalculator: 'সায়েন্টিফিক ক্যালকুলেটর',
    currencyConverter: 'লাইভ মুদ্রা রূপান্তরকারী',
    history: 'হিসাবের ইতিহাস',
    clearHistory: 'সব মুছুন',
    noHistoryTitle: 'এখনো কোনো হিসাব নেই',
    noHistoryDesc: 'সম্পন্ন করা সমীকরণগুলো এখানে সংরক্ষিত থাকবে যাতে পরে সহজেই ব্যবহার করতে পারেন।',
    reuseExpr: 'সমীকরণ',
    reuseResult: 'ফলাফল',
    sendToCurrency: 'মুদ্রায় পাঠান',
    sendToCalc: 'ক্যালকুলেটরে পাঠান',
    memoryActive: 'মেমোরি',
    copyResult: 'ফলাফল কপি করুন',
    copied: 'কপি হয়েছে',
    amount: 'পরিমাণ',
    from: 'থেকে',
    to: 'তে',
    swapCurrencies: 'মুদ্রা অদলবদল করুন',
    multiCompareTitle: 'বহু-মুদ্রা তুলনা বোর্ড',
    multiCompareSubtitle: 'পিন করা দেশগুলোর সাথে তাৎক্ষণিক বিনিময় হার দেখুন',
    pinCurrency: 'মুদ্রা পিন করুন',
    searchCurrency: 'কোড বা দেশের নাম খুঁজুন...',
    unpin: 'আনপিন',
    refreshRates: 'রিফ্রেশ',
    refreshing: 'আপডেট হচ্ছে...',
    lastUpdated: 'সর্বশেষ আপডেট',
    liveRates: 'লাইভ রেট',
    cachedRates: 'সংরক্ষিত রেট',
    offlineFallbackBanner: 'অফলাইন মোড — সংরক্ষিত ব্যাকআপ বিনিময় হার দেখানো হচ্ছে। লাইভ রেটের জন্য ইন্টারনেটে যুক্ত হয়ে রিফ্রেশ করুন।',
    unitRate: 'বিনিময় হার',
    soundOn: 'সাউন্ড ও হ্যাপটিক চালু',
    soundOff: 'সাউন্ড ও হ্যাপটিক বন্ধ',
    lightMode: 'লাইট থিম চালু করুন',
    darkMode: 'ডার্ক থিম চালু করুন',
    angleMode: 'কোণের একক',
    secondFn: '2nd',
    hyperbolicFn: 'HYP',
    errors: {
      DIVISION_BY_ZERO: 'শূন্য দিয়ে ভাগ করা সম্ভব নয়',
      SYNTAX_ERROR: 'সমীকরণের গঠন সঠিক নয়',
      DOMAIN_ERROR: 'গাণিতিক ডোমেইন ত্রুটি (ভুল ইনপুট)',
      OVERFLOW: 'ফলাফল নির্ধারিত সীমার বাইরে',
      INCOMPLETE: 'সমীকরণটি অসম্পূর্ণ',
      UNKNOWN: 'সমীকরণটি সমাধান করা যায়নি',
    },
    noPinnedCurrencies: 'কোনো মুদ্রা পিন করা নেই',
    addFromList: 'তুলনা করতে উপরে থেকে মুদ্রা পিন করুন।',
    compareAmountLabel: 'তুলনার ভিত্তি',
    expressionPlaceholder: 'সমীকরণ লিখুন...',
    keyboardHint: 'কীবোর্ড সক্রিয় · Enter চাপলে উত্তর · Esc চাপলে পরিষ্কার',
    installApp: 'ইনস্টল করুন',
    installIOS: 'ইনস্টল',
    iosGuideTitle: 'iPhone / iPad-এ PrismCalc ইনস্টল করুন',
    iosGuideStep1: '১. Safari টুলবারে Share বোতামে ট্যাপ করুন।',
    iosGuideStep2: '২. নিচে স্ক্রল করে Add to Home Screen ট্যাপ করুন।',
    close: 'বন্ধ করুন',
    offlineStatus: 'অফলাইন মোড — ক্যালকুলেটর এবং সংরক্ষিত রেট সচল আছে',
  },
};
