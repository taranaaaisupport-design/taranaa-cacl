export interface CurrencyInfo {
  code: string;
  name: string;
  nameBn: string;
  symbol: string;
  flag: string;
  priority?: number;
}

export interface ExchangeRateState {
  base: string;
  rates: Record<string, number>;
  updatedAt: number; // epoch ms
  source: 'live' | 'cache' | 'fallback';
}

export const DEFAULT_BASE_CURRENCY = 'USD';
export const DEFAULT_TARGET_CURRENCY = 'BDT';
export const DEFAULT_PINNED_CURRENCIES = [
  'BDT',
  'EUR',
  'GBP',
  'SAR',
  'AED',
  'INR',
  'CAD',
  'AUD',
  'JPY',
  'SGD',
  'MYR',
];

const FX_CACHE_KEY = 'prismcalc_fx_rates_v1';
const FX_API_URL = 'https://open.er-api.com/v6/latest/USD';

// Featured currencies first, followed by 155+ world currencies
export const CURRENCIES: CurrencyInfo[] = [
  { code: 'USD', name: 'US Dollar', nameBn: 'মার্কিন ডলার', symbol: '$', flag: '🇺🇸', priority: 1 },
  { code: 'BDT', name: 'Bangladeshi Taka', nameBn: 'বাংলাদেশি টাকা', symbol: '৳', flag: '🇧🇩', priority: 2 },
  { code: 'EUR', name: 'Euro', nameBn: 'ইউরো', symbol: '€', flag: '🇪🇺', priority: 3 },
  { code: 'GBP', name: 'British Pound', nameBn: 'ব্রিটিশ পাউন্ড', symbol: '£', flag: '🇬🇧', priority: 4 },
  { code: 'SAR', name: 'Saudi Riyal', nameBn: 'সৌদি রিয়াল', symbol: '﷼', flag: '🇸🇦', priority: 5 },
  { code: 'AED', name: 'UAE Dirham', nameBn: 'আমিরাত দিরহাম', symbol: 'د.إ', flag: '🇦🇪', priority: 6 },
  { code: 'INR', name: 'Indian Rupee', nameBn: 'ভারতীয় রুপি', symbol: '₹', flag: '🇮🇳', priority: 7 },
  { code: 'CAD', name: 'Canadian Dollar', nameBn: 'কানাডিয়ান ডলার', symbol: 'C$', flag: '🇨🇦', priority: 8 },
  { code: 'AUD', name: 'Australian Dollar', nameBn: 'অস্ট্রেলিয়ান ডলার', symbol: 'A$', flag: '🇦🇺', priority: 9 },
  { code: 'JPY', name: 'Japanese Yen', nameBn: 'জাপানি ইয়েন', symbol: '¥', flag: '🇯🇵', priority: 10 },
  { code: 'SGD', name: 'Singapore Dollar', nameBn: 'সিঙ্গাপুর ডলার', symbol: 'S$', flag: '🇸🇬', priority: 11 },
  { code: 'MYR', name: 'Malaysian Ringgit', nameBn: 'মালয়েশিয়ান রিঙ্গিত', symbol: 'RM', flag: '🇲🇾', priority: 12 },

  { code: 'AFN', name: 'Afghan Afghani', nameBn: 'আফগান আফগানি', symbol: '؋', flag: '🇦🇫' },
  { code: 'ALL', name: 'Albanian Lek', nameBn: 'আলবেনিয়ান লেক', symbol: 'L', flag: '🇦🇱' },
  { code: 'AMD', name: 'Armenian Dram', nameBn: 'আর্মেনিয়ান দ্রাম', symbol: '֏', flag: '🇦🇲' },
  { code: 'ANG', name: 'Netherlands Antillean Guilder', nameBn: 'ডাচ গিল্ডার', symbol: 'ƒ', flag: '🇨🇼' },
  { code: 'AOA', name: 'Angolan Kwanza', nameBn: 'অ্যাঙ্গোলান কোয়ানজা', symbol: 'Kz', flag: '🇦🇴' },
  { code: 'ARS', name: 'Argentine Peso', nameBn: 'আর্জেন্টাইন পেসো', symbol: '$', flag: '🇦🇷' },
  { code: 'AWG', name: 'Aruban Florin', nameBn: 'আরুবান ফ্লোরিন', symbol: 'ƒ', flag: '🇦🇼' },
  { code: 'AZN', name: 'Azerbaijani Manat', nameBn: 'আজারবাইজানি মানাত', symbol: '₼', flag: '🇦🇿' },
  { code: 'BAM', name: 'Bosnia-Herzegovina Convertible Mark', nameBn: 'বসনিয়ান মার্ক', symbol: 'KM', flag: '🇧🇦' },
  { code: 'BBD', name: 'Barbadian Dollar', nameBn: 'বার্বাডিয়ান ডলার', symbol: '$', flag: '🇧🇧' },
  { code: 'BGN', name: 'Bulgarian Lev', nameBn: 'বুলগেরিয়ান লেভ', symbol: 'лв', flag: '🇧🇬' },
  { code: 'BHD', name: 'Bahraini Dinar', nameBn: 'বাহরাইনি দিনার', symbol: '.د.ب', flag: '🇧🇭' },
  { code: 'BIF', name: 'Burundian Franc', nameBn: 'বুরুন্ডিয়ান ফ্রাঁ', symbol: 'FBu', flag: '🇧🇮' },
  { code: 'BMD', name: 'Bermudan Dollar', nameBn: 'বার্মুডান ডলার', symbol: '$', flag: '🇧🇲' },
  { code: 'BND', name: 'Brunei Dollar', nameBn: 'ব্রুনাই ডলার', symbol: 'B$', flag: '🇧🇳' },
  { code: 'BOB', name: 'Bolivian Boliviano', nameBn: 'বলিভিয়ান বলিভিয়ানো', symbol: 'Bs.', flag: '🇧🇴' },
  { code: 'BRL', name: 'Brazilian Real', nameBn: 'ব্রাজিলিয়ান রিয়াল', symbol: 'R$', flag: '🇧🇷' },
  { code: 'BSD', name: 'Bahamian Dollar', nameBn: 'বাহামিয়ান ডলার', symbol: '$', flag: '🇧🇸' },
  { code: 'BTN', name: 'Bhutanese Ngultrum', nameBn: 'ভুটানিজ গুলট্রাম', symbol: 'Nu.', flag: '🇧🇹' },
  { code: 'BWP', name: 'Botswanan Pula', nameBn: 'বতসোয়ানান পুলা', symbol: 'P', flag: '🇧🇼' },
  { code: 'BYN', name: 'Belarusian Ruble', nameBn: 'বেলারুশিয়ান রুবেল', symbol: 'Br', flag: '🇧🇾' },
  { code: 'BZD', name: 'Belize Dollar', nameBn: 'বেলিজ ডলার', symbol: 'BZ$', flag: '🇧🇿' },
  { code: 'CDF', name: 'Congolese Franc', nameBn: 'কঙ্গোলিজ ফ্রাঁ', symbol: 'FC', flag: '🇨🇩' },
  { code: 'CHF', name: 'Swiss Franc', nameBn: 'সুইস ফ্রাঁ', symbol: 'CHF', flag: '🇨🇭' },
  { code: 'CLP', name: 'Chilean Peso', nameBn: 'চিলিয়ান পেসো', symbol: '$', flag: '🇨🇱' },
  { code: 'CNY', name: 'Chinese Yuan', nameBn: 'চাইনিজ ইউয়ান', symbol: '¥', flag: '🇨🇳' },
  { code: 'COP', name: 'Colombian Peso', nameBn: 'কলম্বিয়ান পেসো', symbol: '$', flag: '🇨🇴' },
  { code: 'CRC', name: 'Costa Rican Colón', nameBn: 'কোস্টা রিকান কোলন', symbol: '₡', flag: '🇨🇷' },
  { code: 'CUP', name: 'Cuban Peso', nameBn: 'কিউবান পেসো', symbol: '$', flag: '🇨🇺' },
  { code: 'CVE', name: 'Cape Verdean Escudo', nameBn: 'কেপ ভার্দিয়ান এস্কুডো', symbol: '$', flag: '🇨🇻' },
  { code: 'CZK', name: 'Czech Koruna', nameBn: 'চেক কোরুনা', symbol: 'Kč', flag: '🇨🇿' },
  { code: 'DJF', name: 'Djiboutian Franc', nameBn: 'জিবুতিয়ান ফ্রাঁ', symbol: 'Fdj', flag: '🇩🇯' },
  { code: 'DKK', name: 'Danish Krone', nameBn: 'ড্যানিশ ক্রোন', symbol: 'kr', flag: '🇩🇰' },
  { code: 'DOP', name: 'Dominican Peso', nameBn: 'ডোমিনিকান পেসো', symbol: 'RD$', flag: '🇩🇴' },
  { code: 'DZD', name: 'Algerian Dinar', nameBn: 'আলজেরিয়ান দিনার', symbol: 'د.ج', flag: '🇩🇿' },
  { code: 'EGP', name: 'Egyptian Pound', nameBn: 'মিশরীয় পাউন্ড', symbol: 'E£', flag: '🇪🇬' },
  { code: 'ERN', name: 'Eritrean Nakfa', nameBn: 'ইরিত্রিয়ান নাকফা', symbol: 'Nfk', flag: '🇪🇷' },
  { code: 'ETB', name: 'Ethiopian Birr', nameBn: 'ইথিওপিয়ান বির', symbol: 'Br', flag: '🇪🇹' },
  { code: 'FJD', name: 'Fijian Dollar', nameBn: 'ফিজিয়ান ডলার', symbol: 'FJ$', flag: '🇫🇯' },
  { code: 'FKP', name: 'Falkland Islands Pound', nameBn: 'ফকল্যান্ড পাউন্ড', symbol: '£', flag: '🇫🇰' },
  { code: 'FOK', name: 'Faroese Króna', nameBn: 'ফ্যারোইজ ক্রোনা', symbol: 'kr', flag: '🇫🇴' },
  { code: 'GEL', name: 'Georgian Lari', nameBn: 'জর্জিয়ান লারি', symbol: '₾', flag: '🇬🇪' },
  { code: 'GGP', name: 'Guernsey Pound', nameBn: 'গার্নসি পাউন্ড', symbol: '£', flag: '🇬🇬' },
  { code: 'GHS', name: 'Ghanaian Cedi', nameBn: 'ঘানাইয়ান সেডি', symbol: '₵', flag: '🇬🇭' },
  { code: 'GIP', name: 'Gibraltar Pound', nameBn: 'জিব্রাল্টার পাউন্ড', symbol: '£', flag: '🇬🇮' },
  { code: 'GMD', name: 'Gambian Dalasi', nameBn: 'গাম্বিয়ান দালাসি', symbol: 'D', flag: '🇬🇲' },
  { code: 'GNF', name: 'Guinean Franc', nameBn: 'গিনিয়ান ফ্রাঁ', symbol: 'FG', flag: '🇬🇳' },
  { code: 'GTQ', name: 'Guatemalan Quetzal', nameBn: 'গুয়াতেমালান কেতসাল', symbol: 'Q', flag: '🇬🇹' },
  { code: 'GYD', name: 'Guyanaese Dollar', nameBn: 'গায়ানিজ ডলার', symbol: '$', flag: '🇬🇾' },
  { code: 'HKD', name: 'Hong Kong Dollar', nameBn: 'হংকং ডলার', symbol: 'HK$', flag: '🇭🇰' },
  { code: 'HNL', name: 'Honduran Lempira', nameBn: 'হন্ডুরান লেম্পিরা', symbol: 'L', flag: '🇭🇳' },
  { code: 'HRK', name: 'Croatian Kuna', nameBn: 'ক্রোয়েশিয়ান কুনা', symbol: 'kn', flag: '🇭🇷' },
  { code: 'HTG', name: 'Haitian Gourde', nameBn: 'হাইতিয়ান গুর্দ', symbol: 'G', flag: '🇭🇹' },
  { code: 'HUF', name: 'Hungarian Forint', nameBn: 'হাঙ্গেরিয়ান ফোরিন্ট', symbol: 'Ft', flag: '🇭🇺' },
  { code: 'IDR', name: 'Indonesian Rupiah', nameBn: 'ইন্দোনেশিয়ান রুপিয়ার', symbol: 'Rp', flag: '🇮🇩' },
  { code: 'ILS', name: 'Israeli New Shekel', nameBn: 'ইসরায়েলি শেকেল', symbol: '₪', flag: '🇮🇱' },
  { code: 'IMP', name: 'Manx Pound', nameBn: 'ম্যানক্স পাউন্ড', symbol: '£', flag: '🇮🇲' },
  { code: 'IQD', name: 'Iraqi Dinar', nameBn: 'ইরাকি দিনার', symbol: 'ع.দ', flag: '🇮🇶' },
  { code: 'IRR', name: 'Iranian Rial', nameBn: 'ইরানি রিয়াল', symbol: '﷼', flag: '🇮🇷' },
  { code: 'ISK', name: 'Icelandic Króna', nameBn: 'আইসল্যান্ডিক ক্রোনা', symbol: 'kr', flag: '🇮🇸' },
  { code: 'JEP', name: 'Jersey Pound', nameBn: 'জার্সি পাউন্ড', symbol: '£', flag: '🇯🇪' },
  { code: 'JMD', name: 'Jamaican Dollar', nameBn: 'জ্যামাইকান ডলার', symbol: 'J$', flag: '🇯🇲' },
  { code: 'JOD', name: 'Jordanian Dinar', nameBn: 'জর্দানিয়ান দিনার', symbol: 'د.ا', flag: '🇯🇴' },
  { code: 'KES', name: 'Kenyan Shilling', nameBn: 'কেনিয়ান শিলিং', symbol: 'KSh', flag: '🇰🇪' },
  { code: 'KGS', name: 'Kyrgystani Som', nameBn: 'কিরগিজস্তানি সোম', symbol: 'с', flag: '🇰🇬' },
  { code: 'KHR', name: 'Cambodian Riel', nameBn: 'কম্বোডিয়ান রিয়েল', symbol: '៛', flag: '🇰🇭' },
  { code: 'KID', name: 'Kiribati Dollar', nameBn: 'কিরিবাতি ডলার', symbol: '$', flag: '🇰🇮' },
  { code: 'KMF', name: 'Comorian Franc', nameBn: 'কোমোরিয়ান ফ্রাঁ', symbol: 'CF', flag: '🇰🇲' },
  { code: 'KRW', name: 'South Korean Won', nameBn: 'দক্ষিণ কোরিয়ান ওন', symbol: '₩', flag: '🇰🇷' },
  { code: 'KWD', name: 'Kuwaiti Dinar', nameBn: 'কুয়েতি দিনার', symbol: 'د.ك', flag: '🇰🇼' },
  { code: 'KYD', name: 'Cayman Islands Dollar', nameBn: 'কেম্যান ডলার', symbol: '$', flag: '🇰🇾' },
  { code: 'KZT', name: 'Kazakhstani Tenge', nameBn: 'কাজাখস্তানি টেঙ্গে', symbol: '₸', flag: '🇰🇿' },
  { code: 'LAK', name: 'Laotian Kip', nameBn: 'লাওশিয়ান কিপ', symbol: '₭', flag: '🇱🇦' },
  { code: 'LBP', name: 'Lebanese Pound', nameBn: 'লেবানিজ পাউন্ড', symbol: 'ل.ل', flag: '🇱🇧' },
  { code: 'LKR', name: 'Sri Lankan Rupee', nameBn: 'শ্রীলঙ্কান রুপি', symbol: 'Rs', flag: '🇱🇰' },
  { code: 'LRD', name: 'Liberian Dollar', nameBn: 'লাইবেরিয়ান ডলার', symbol: '$', flag: '🇱🇷' },
  { code: 'LSL', name: 'Lesotho Loti', nameBn: 'লেসোথো লোটি', symbol: 'L', flag: '🇱🇸' },
  { code: 'LYD', name: 'Libyan Dinar', nameBn: 'লিবিয়ান দিনার', symbol: 'ل.দ', flag: '🇱🇾' },
  { code: 'MAD', name: 'Moroccan Dirham', nameBn: 'মরোক্কান দিরহাম', symbol: 'د.م.', flag: '🇲🇦' },
  { code: 'MDL', name: 'Moldovan Leu', nameBn: 'মলদোভান লেউ', symbol: 'L', flag: '🇲🇩' },
  { code: 'MGA', name: 'Malagasy Ariary', nameBn: 'মালাগাসি আরিয়ারি', symbol: 'Ar', flag: '🇲🇬' },
  { code: 'MKD', name: 'Macedonian Denar', nameBn: 'ম্যাসেডোনিয়ান দিনার', symbol: 'ден', flag: '🇲🇰' },
  { code: 'MMK', name: 'Myanmar Kyat', nameBn: 'মিয়ানমার কিয়াত', symbol: 'K', flag: '🇲🇲' },
  { code: 'MNT', name: 'Mongolian Tugrik', nameBn: 'মঙ্গোলিয়ান তুগরিক', symbol: '₮', flag: '🇲🇳' },
  { code: 'MOP', name: 'Macanese Pataca', nameBn: 'ম্যাকানিজ পাতাকা', symbol: 'MOP$', flag: '🇲🇴' },
  { code: 'MRU', name: 'Mauritanian Ouguiya', nameBn: 'মৌরিতানিয়ান ওগুইয়া', symbol: 'UM', flag: '🇲🇷' },
  { code: 'MUR', name: 'Mauritian Rupee', nameBn: 'মরিশিয়ান রুপি', symbol: '₨', flag: '🇲🇺' },
  { code: 'MVR', name: 'Maldivian Rufiyaa', nameBn: 'মালদ্বীপিয়ান রুফিয়া', symbol: 'Rf', flag: '🇲🇻' },
  { code: 'MWK', name: 'Malawian Kwacha', nameBn: 'মালাউইয়ান কোয়াচা', symbol: 'MK', flag: '🇲🇼' },
  { code: 'MXN', name: 'Mexican Peso', nameBn: 'মেক্সিকান পেসো', symbol: '$', flag: '🇲🇽' },
  { code: 'MZN', name: 'Mozambican Metical', nameBn: 'মোজাম্বিকান মেটিকাল', symbol: 'MT', flag: '🇲🇿' },
  { code: 'NAD', name: 'Namibian Dollar', nameBn: 'নামিবিয়ান ডলার', symbol: '$', flag: '🇳🇦' },
  { code: 'NGN', name: 'Nigerian Naira', nameBn: 'নাইজেরিয়ান নাইরা', symbol: '₦', flag: '🇳🇬' },
  { code: 'NIO', name: 'Nicaraguan Córdoba', nameBn: 'নিকারাগুয়ান কর্ডোবা', symbol: 'C$', flag: '🇳🇮' },
  { code: 'NOK', name: 'Norwegian Krone', nameBn: 'নরওয়েজিয়ান ক্রোন', symbol: 'kr', flag: '🇳🇴' },
  { code: 'NPR', name: 'Nepalese Rupee', nameBn: 'নেপালি রুপি', symbol: '₨', flag: '🇳🇵' },
  { code: 'NZD', name: 'New Zealand Dollar', nameBn: 'নিউজিল্যান্ড ডলার', symbol: 'NZ$', flag: '🇳🇿' },
  { code: 'OMR', name: 'Omani Rial', nameBn: 'ওমানি রিয়াল', symbol: '﷼', flag: '🇴🇲' },
  { code: 'PAB', name: 'Panamanian Balboa', nameBn: 'পানামানিয়ান বালবোয়া', symbol: 'B/.', flag: '🇵🇦' },
  { code: 'PEN', name: 'Peruvian Sol', nameBn: 'পেরুভিয়ান সোল', symbol: 'S/', flag: '🇵🇪' },
  { code: 'PGK', name: 'Papua New Guinean Kina', nameBn: 'পাপুয়া নিউ গিনি কিনা', symbol: 'K', flag: '🇵🇬' },
  { code: 'PHP', name: 'Philippine Peso', nameBn: 'ফিলিপাইন পেসো', symbol: '₱', flag: '🇵🇭' },
  { code: 'PKR', name: 'Pakistani Rupee', nameBn: 'পাকিস্তানি রুপি', symbol: '₨', flag: '🇵🇰' },
  { code: 'PLN', name: 'Polish Zloty', nameBn: 'পোলিশ জ্লোটি', symbol: 'zł', flag: '🇵🇱' },
  { code: 'PYG', name: 'Paraguayan Guarani', nameBn: 'প্যারাগুয়ান গুয়ারানি', symbol: '₲', flag: '🇵🇾' },
  { code: 'QAR', name: 'Qatari Rial', nameBn: 'কাতারি রিয়াল', symbol: '﷼', flag: '🇶🇦' },
  { code: 'RON', name: 'Romanian Leu', nameBn: 'রোমানিয়ান লেউ', symbol: 'lei', flag: '🇷🇴' },
  { code: 'RSD', name: 'Serbian Dinar', nameBn: 'সার্বিয়ান দিনার', symbol: 'дин.', flag: '🇷🇸' },
  { code: 'RUB', name: 'Russian Ruble', nameBn: 'রাশিয়ান রুবেল', symbol: '₽', flag: '🇷🇺' },
  { code: 'RWF', name: 'Rwandan Franc', nameBn: 'রুয়ান্ডান ফ্রাঁ', symbol: 'FRw', flag: '🇷🇼' },
  { code: 'SBD', name: 'Solomon Islands Dollar', nameBn: 'সলোমন ডলার', symbol: '$', flag: '🇸🇧' },
  { code: 'SCR', name: 'Seychellois Rupee', nameBn: 'সেশেলোইস রুপি', symbol: '₨', flag: '🇸🇨' },
  { code: 'SDG', name: 'Sudanese Pound', nameBn: 'সুদানিজ পাউন্ড', symbol: 'ج.س.', flag: '🇸🇩' },
  { code: 'SEK', name: 'Swedish Krona', nameBn: 'সুইডিশ ক্রোনা', symbol: 'kr', flag: '🇸🇪' },
  { code: 'SHP', name: 'Saint Helena Pound', nameBn: 'সেন্ট হেলেনা পাউন্ড', symbol: '£', flag: '🇸🇭' },
  { code: 'SLE', name: 'Sierra Leonean Leone', nameBn: 'সিয়েরা লিওন লিওন', symbol: 'Le', flag: '🇸🇱' },
  { code: 'SOS', name: 'Somali Shilling', nameBn: 'সোমালি শিলিং', symbol: 'Sh', flag: '🇸🇴' },
  { code: 'SRD', name: 'Surinamese Dollar', nameBn: 'সুরিনামিজ ডলার', symbol: '$', flag: '🇸🇷' },
  { code: 'SSP', name: 'South Sudanese Pound', nameBn: 'দক্ষিণ সুদানিজ পাউন্ড', symbol: '£', flag: '🇸🇸' },
  { code: 'STN', name: 'São Tomé & Príncipe Dobra', nameBn: 'সাঁও তোমে ডোবরা', symbol: 'Db', flag: '🇸🇹' },
  { code: 'SYP', name: 'Syrian Pound', nameBn: 'সিরিয়ান পাউন্ড', symbol: '£', flag: '🇸🇾' },
  { code: 'SZL', name: 'Swazi Lilangeni', nameBn: 'সোয়াজি লিলাঙ্গেনি', symbol: 'L', flag: '🇸🇿' },
  { code: 'THB', name: 'Thai Baht', nameBn: 'থাই বাত', symbol: '฿', flag: '🇹🇭' },
  { code: 'TJS', name: 'Tajikistani Somoni', nameBn: 'তাজিকিস্তানি সোমোনি', symbol: 'SM', flag: '🇹🇯' },
  { code: 'TMT', name: 'Turkmenistani Manat', nameBn: 'তুর্কমেনিস্তানি মানাত', symbol: 'm', flag: '🇹🇲' },
  { code: 'TND', name: 'Tunisian Dinar', nameBn: 'তিউনিসিয়ান দিনার', symbol: 'د.ت', flag: '🇹🇳' },
  { code: 'TOP', name: 'Tongan Paʻanga', nameBn: 'টোঙ্গান পাঙ্গা', symbol: 'T$', flag: '🇹🇴' },
  { code: 'TRY', name: 'Turkish Lira', nameBn: 'তুর্কি লিরা', symbol: '₺', flag: '🇹🇷' },
  { code: 'TTD', name: 'Trinidad & Tobago Dollar', nameBn: 'ত্রিনিদাদ ডলার', symbol: 'TT$', flag: '🇹🇹' },
  { code: 'TVD', name: 'Tuvaluan Dollar', nameBn: 'টুভালুয়ান ডলার', symbol: '$', flag: '🇹🇻' },
  { code: 'TWD', name: 'New Taiwan Dollar', nameBn: 'নতুন তাইওয়ান ডলার', symbol: 'NT$', flag: '🇹🇼' },
  { code: 'TZS', name: 'Tanzanian Shilling', nameBn: 'তানজানিয়ান শিলিং', symbol: 'TSh', flag: '🇹🇿' },
  { code: 'UAH', name: 'Ukrainian Hryvnia', nameBn: 'ইউক্রেনিয়ান রিভনিয়া', symbol: '₴', flag: '🇺🇦' },
  { code: 'UGX', name: 'Ugandan Shilling', nameBn: 'উগান্ডান শিলিং', symbol: 'USh', flag: '🇺🇬' },
  { code: 'UYU', name: 'Uruguayan Peso', nameBn: 'উরুগুয়ান পেসো', symbol: '$U', flag: '🇺🇾' },
  { code: 'UZS', name: 'Uzbekistan Som', nameBn: 'উজবেকিস্তান সোম', symbol: 'soʻm', flag: '🇺🇿' },
  { code: 'VES', name: 'Venezuelan Bolívar', nameBn: 'ভেনেজুয়েলান বলিভার', symbol: 'Bs.S', flag: '🇻🇪' },
  { code: 'VND', name: 'Vietnamese Dong', nameBn: 'ভিয়েতনামি ডং', symbol: '₫', flag: '🇻🇳' },
  { code: 'VUV', name: 'Vanuatu Vatu', nameBn: 'ভানুয়াতু ভাতু', symbol: 'VT', flag: '🇻🇺' },
  { code: 'WST', name: 'Samoan Tala', nameBn: 'সামোয়ান তালা', symbol: 'T', flag: '🇼🇸' },
  { code: 'XAF', name: 'Central African CFA Franc', nameBn: 'মধ্য আফ্রিকান ফ্রাঁ', symbol: 'FCFA', flag: '🇨🇲' },
  { code: 'XCD', name: 'East Caribbean Dollar', nameBn: 'পূর্ব ক্যারিবিয়ান ডলার', symbol: '$', flag: '🇦🇬' },
  { code: 'XDR', name: 'Special Drawing Rights', nameBn: 'স্পেশাল ড্রয়িং রাইটস', symbol: 'SDR', flag: '🌐' },
  { code: 'XOF', name: 'West African CFA Franc', nameBn: 'পশ্চিম আফ্রিকান ফ্রাঁ', symbol: 'CFA', flag: '🇸🇳' },
  { code: 'XPF', name: 'CFP Franc', nameBn: 'সিএফপি ফ্রাঁ', symbol: '₣', flag: '🇵🇫' },
  { code: 'YER', name: 'Yemeni Rial', nameBn: 'ইয়েমেনি রিয়াল', symbol: '﷼', flag: '🇾🇪' },
  { code: 'ZAR', name: 'South African Rand', nameBn: 'দক্ষিণ আফ্রিকান র‍্যান্ড', symbol: 'R', flag: '🇿🇦' },
  { code: 'ZMW', name: 'Zambian Kwacha', nameBn: 'জাম্বিয়ান কোয়াচা', symbol: 'ZK', flag: '🇿🇲' },
  { code: 'ZWL', name: 'Zimbabwean Dollar', nameBn: 'জিম্বাবুয়ে ডলার', symbol: 'Z$', flag: '🇿🇼' },
];

export const CURRENCY_MAP: Record<string, CurrencyInfo> = Object.fromEntries(
  CURRENCIES.map((c) => [c.code, c])
);

// Realistic baseline USD-based rates for offline resilience
export const FALLBACK_RATES_USD: Record<string, number> = {
  USD: 1,
  BDT: 121.5,
  EUR: 0.92,
  GBP: 0.79,
  SAR: 3.75,
  AED: 3.6725,
  INR: 85.4,
  CAD: 1.41,
  AUD: 1.56,
  JPY: 153.2,
  SGD: 1.34,
  MYR: 4.42,
  CNY: 7.25,
  CHF: 0.88,
  KRW: 1410,
  TRY: 35.1,
  KWD: 0.307,
  QAR: 3.64,
  OMR: 0.385,
  BHD: 0.376,
  PKR: 278.5,
  LKR: 292.0,
  NPR: 136.6,
  THB: 34.4,
  IDR: 16120,
  VND: 25400,
  PHP: 58.2,
  HKD: 7.78,
  TWD: 32.5,
  NZD: 1.72,
  SEK: 10.95,
  NOK: 11.1,
  DKK: 6.86,
  PLN: 4.08,
  CZK: 23.4,
  HUF: 382,
  RON: 4.58,
  BGN: 1.8,
  RUB: 98.5,
  UAH: 41.6,
  ZAR: 18.1,
  EGP: 50.6,
  NGN: 1550,
  KES: 129.2,
  MAD: 9.95,
  BRL: 6.05,
  MXN: 20.3,
  ARS: 1020,
  CLP: 975,
  COP: 4380,
  PEN: 3.73,
  ILS: 3.63,
  JOD: 0.709,
  IQD: 1310,
  LBP: 89500,
  AFN: 70.5,
  MMK: 2100,
  BTN: 85.4,
  MVR: 15.4,
  BND: 1.34,
  GEL: 2.79,
  KZT: 520,
  UZS: 12880,
  GHS: 14.8,
  ETB: 126,
  TZS: 2450,
  UGX: 3680,
  XAF: 603.5,
  XOF: 603.5,
};

export function convertCurrency(
  amount: number,
  fromCode: string,
  toCode: string,
  rates: Record<string, number>
): number {
  if (!Number.isFinite(amount)) return 0;
  if (fromCode === toCode) return amount;

  const fromRate = rates[fromCode] ?? FALLBACK_RATES_USD[fromCode];
  const toRate = rates[toCode] ?? FALLBACK_RATES_USD[toCode];

  if (!fromRate || !toRate) return 0;

  // Convert via USD base cleanly
  const inUsd = amount / fromRate;
  const result = inUsd * toRate;
  return Number(result.toPrecision(12));
}

export function formatCurrencyAmount(amount: number, code: string): string {
  if (!Number.isFinite(amount)) return '0.00';
  const abs = Math.abs(amount);
  const zeroDecimalCurrencies = new Set(['JPY', 'KRW', 'VND', 'IDR', 'CLP', 'GNF', 'ISK', 'PYG', 'RWF', 'UGX', 'XAF', 'XOF']);

  let maximumFractionDigits = 2;
  let minimumFractionDigits = 2;

  if (zeroDecimalCurrencies.has(code)) {
    maximumFractionDigits = abs > 0 && abs < 1 ? 4 : 0;
    minimumFractionDigits = abs > 0 && abs < 1 ? 2 : 0;
  } else if (abs > 0 && abs < 0.01) {
    maximumFractionDigits = 6;
    minimumFractionDigits = 2;
  } else if (abs > 0 && abs < 1) {
    maximumFractionDigits = 4;
    minimumFractionDigits = 2;
  }

  return new Intl.NumberFormat('en-US', {
    minimumFractionDigits,
    maximumFractionDigits,
  }).format(amount);
}

export function getCachedRates(): ExchangeRateState | null {
  try {
    const raw = localStorage.getItem(FX_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ExchangeRateState;
    if (!parsed || typeof parsed.rates !== 'object' || !parsed.rates.USD) return null;
    return {
      ...parsed,
      source: 'cache',
    };
  } catch {
    return null;
  }
}

export function saveCachedRates(state: ExchangeRateState): void {
  try {
    localStorage.setItem(FX_CACHE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export async function fetchLiveExchangeRates(): Promise<ExchangeRateState> {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);
    const response = await fetch(FX_API_URL, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    if (data && data.result === 'success' && data.rates && typeof data.rates.USD === 'number') {
      const state: ExchangeRateState = {
        base: 'USD',
        rates: { ...FALLBACK_RATES_USD, ...data.rates },
        updatedAt: data.time_last_update_unix ? data.time_last_update_unix * 1000 : Date.now(),
        source: 'live',
      };
      saveCachedRates(state);
      return state;
    }
    throw new Error('Malformed API payload');
  } catch {
    const cached = getCachedRates();
    if (cached) {
      return cached;
    }
    return {
      base: 'USD',
      rates: { ...FALLBACK_RATES_USD },
      updatedAt: Date.now(),
      source: 'fallback',
    };
  }
}
