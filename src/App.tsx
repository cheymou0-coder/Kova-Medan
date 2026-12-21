import { useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";
import {
  ArrowRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  MapPin,
  Moon,
  Navigation,
  Quote,
  Star,
  Sun,
} from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

// ============================================================================
// 1. KOVA COFFEE SHOP DATA, STOCK IMAGES & BILINGUAL CONTENT (ID | EN)
// ============================================================================

type Lang = "id" | "en";
type MenuCategory =
  | "Coffee"
  | "Black & Americano"
  | "Einspanner"
  | "Non Coffee"
  | "Tea & Juice"
  | "Food";
type OptionPreset = "drink" | "food-sweet" | "food-savory" | "simple";

interface LocalizedText {
  id: string;
  en: string;
}

interface MenuItem {
  id: string;
  name: string;
  category: MenuCategory;
  optionPreset: OptionPreset;
  badge?: string;
  description: LocalizedText;
  notes: Record<Lang, string[]>;
  temperature: "Iced" | "Hot" | "Hot / Iced" | "Serve";
}

interface HighlightPillar {
  id: string;
  number: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  description: LocalizedText;
  morningAtmosphere: LocalizedText;
  eveningAtmosphere: LocalizedText;
  amenities: Record<Lang, string[]>;
  morningImageUrl: string;
  eveningImageUrl: string;
  fallbackImageUrl: string;
}

interface GoogleReview {
  id: string;
  author: string;
  meta: LocalizedText;
  rating: number;
  date: LocalizedText;
  quote: LocalizedText;
}

interface CoffeeRipple {
  id: number;
  x: number;
  y: number;
  isLight: boolean;
}

const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

// Auto-slide gambar menu: transisi perlahan 0.8s + cooldown 1 detik (1000ms)
const MENU_SLIDE_DURATION_SEC = 0.8;
const MENU_SLIDE_COOLDOWN_MS = 1000;

// Fallback otomatis antara hero-coffee.png dan hero-coffe.png di folder public/
const HERO_COFFEE_CANDIDATES = [
  "/hero-coffee.png",
  "/hero-coffe.png",
] as const;

// Kandidat file gambar biji kopi asli di folder public/ (fallback ke SVG bila belum tersedia)
const COFFEE_BEAN_CANDIDATES = [
  "/coffee-bean.png",
  "/coffee-bean.webp",
  "/biji-kopi.png",
] as const;

const pexels = (id: string, width = 1200) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;

const unsplash = (id: string, width = 1000) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=85`;

const UNSPLASH_FALLBACK = unsplash("1514432324607-a09d9b4aefdd", 1600);

// Pool stok lama (Pexels) + tambahan variasi baru (Unsplash)
const STOCK_PHOTOS = {
  // --- Pexels asli ---
  caramelLatte: pexels("5305639", 1000),
  icedLatte: pexels("40481603", 1000),
  espresso: pexels("30910217", 1000),
  blackDark: pexels("30910206", 1000),
  icedBlack: pexels("28901490", 1000),
  americano: pexels("5741238", 1000),
  einspanner: pexels("17506108", 1000),
  whippedCream: pexels("4664307", 1000),
  matcha: pexels("29173450", 1000),
  chocolate: pexels("13238604", 1000),
  tea: pexels("33573170", 1000),
  mangoJuice: pexels("9151284", 1000),
  avocadoJuice: pexels("11009209", 1000),
  friedRice: pexels("31423007", 1000),
  ramen: pexels("28177414", 1000),
  spaghetti: pexels("4431588", 1000),
  tteokbokki: pexels("12963392", 1000),
  fries: pexels("37924772", 1000),
  toast: pexels("8700715", 1000),

  // --- Tambahan variasi Coffee ---
  coffeePour: unsplash("1511920170033-f8396924c348"),
  latteArtCup: unsplash("1541167760496-1628856ab772"),
  icedCoffeeGlass: unsplash("1461023058943-07fcbe16d735"),
  caramelDrip: unsplash("1572442388796-11668a67e53d"),
  espressoShot: unsplash("1510591509098-f4fdc6d0ff04"),
  icedLatteTall: unsplash("1517701550927-30cf4ba1dba5"),
  coldBrewGlass: unsplash("1517701604599-bb29b565090c"),
  mochaCup: unsplash("1578314675249-a6910f80cc4e"),
  cappuccinoWarm: unsplash("1534778101976-62847782c213"),
  coffeeBeansCup: unsplash("1495474472287-4d71bcdd2085"),
  sangerMilkCoffee: unsplash("1509042239860-f550ce710b93"),

  // --- Tambahan variasi Black & Americano ---
  blackCup: unsplash("1497935586351-b67a49e012bf"),
  icedAmericanoCup: unsplash("1514432324607-a09d9b4aefdd"),
  blackPourOver: unsplash("1447933601403-0c6688de566e"),
  coffeeCitrus: unsplash("1504630083234-14187a9df0f5"),
  honeyCoffee: unsplash("1511537190424-bbbab87ac5eb"),

  // --- Tambahan variasi Einspanner ---
  creamTopCoffee: unsplash("1577968897966-3d4325b36b61"),
  icedCreamLatte: unsplash("1485808191679-5f86510681a2"),
  cocoaCreamTop: unsplash("1542990253-0d0f5be5f0ed"),

  // --- Tambahan variasi Non Coffee ---
  matchaLatte: unsplash("1515823662972-da6a2e4d3002"),
  icedMatcha: unsplash("1536256263959-770b48d82b0a"),
  darkCocoa: unsplash("1517578239113-b03992dcdd25"),
  chocolateMalt: unsplash("1572490122747-3968b75cc699"),
  mineralWaterGlass: unsplash("1548839140-29a749e1cf4d"),

  // --- Tambahan variasi Tea & Juice ---
  jasmineHotTea: unsplash("1544787219-7f47ccb76574"),
  icedLemonTea: unsplash("1556679343-c7306c1976bc"),
  peachIcedTea: unsplash("1499638673689-79a0b5115d87"),
  freshOrangeJuice: unsplash("1600271886742-f049cd451bba"),
  freshMangoJuice: unsplash("1546173159-315724a31696"),
  avocadoSmoothie: unsplash("1623065422902-30a2d299bbe4"),

  // --- Tambahan variasi Food ---
  nasiGoreng: unsplash("1603133872878-684f208fb84b"),
  friedNoodles: unsplash("1585032226651-759b368d7246"),
  ramenBowl: unsplash("1569718212165-3a8278d5f624"),
  spaghettiPlate: unsplash("1551183053-bf91a1d81141"),
  frenchFries: unsplash("1576107232684-1279f390859f"),
  chickenNuggets: unsplash("1562967914-608f82629710"),
  sausageSnack: unsplash("1541592106381-b31e9677c0e5"),
  chocolateToast: unsplash("1525351484163-7529414344d8"),
  sweetToast: unsplash("1484723091739-30a097e66928"),
  sweetPotatoFries: unsplash("1598679253544-2c97992403ea"),
  whiteRiceBowl: unsplash("1516684732162-798a0062be99"),
  friedEgg: unsplash("1525351326368-efbb5cb6814d"),
};

// Daftar fallback berantai per kategori
const CATEGORY_FALLBACKS: Record<MenuCategory, string[]> = {
  Coffee: [
    STOCK_PHOTOS.icedLatte,
    STOCK_PHOTOS.caramelLatte,
    STOCK_PHOTOS.espresso,
    UNSPLASH_FALLBACK,
  ],
  "Black & Americano": [
    STOCK_PHOTOS.americano,
    STOCK_PHOTOS.icedBlack,
    STOCK_PHOTOS.blackDark,
    UNSPLASH_FALLBACK,
  ],
  Einspanner: [
    STOCK_PHOTOS.einspanner,
    STOCK_PHOTOS.whippedCream,
    STOCK_PHOTOS.icedLatte,
    UNSPLASH_FALLBACK,
  ],
  "Non Coffee": [
    STOCK_PHOTOS.chocolate,
    STOCK_PHOTOS.matcha,
    STOCK_PHOTOS.icedBlack,
    UNSPLASH_FALLBACK,
  ],
  "Tea & Juice": [
    STOCK_PHOTOS.tea,
    STOCK_PHOTOS.mangoJuice,
    STOCK_PHOTOS.avocadoJuice,
    UNSPLASH_FALLBACK,
  ],
  Food: [
    STOCK_PHOTOS.friedRice,
    STOCK_PHOTOS.ramen,
    STOCK_PHOTOS.fries,
    STOCK_PHOTOS.toast,
    UNSPLASH_FALLBACK,
  ],
};

// Setiap item memiliki foto utama + alternatif spesifik sebelum fallback kategori
const MENU_IMAGE_CANDIDATES: Record<string, string[]> = {
  // Coffee (11)
  "kova-coffee": [STOCK_PHOTOS.icedLatte, STOCK_PHOTOS.icedCoffeeGlass],
  "irish-latte": [STOCK_PHOTOS.coffeePour, STOCK_PHOTOS.caramelLatte],
  "caramel-macchiato": [STOCK_PHOTOS.caramelDrip, STOCK_PHOTOS.caramelLatte],
  "caramel-bliss-macchiato": [
    STOCK_PHOTOS.caramelLatte,
    STOCK_PHOTOS.icedLatteTall,
  ],
  "butterscotch-latte": [
    STOCK_PHOTOS.cappuccinoWarm,
    STOCK_PHOTOS.caramelLatte,
  ],
  mochaccino: [STOCK_PHOTOS.mochaCup, STOCK_PHOTOS.chocolate],
  "toffeenut-aren-latte": [
    STOCK_PHOTOS.icedCoffeeGlass,
    STOCK_PHOTOS.icedLatte,
  ],
  "spanish-latte": [STOCK_PHOTOS.icedLatteTall, STOCK_PHOTOS.icedLatte],
  latte: [STOCK_PHOTOS.latteArtCup, STOCK_PHOTOS.icedLatte],
  sanger: [STOCK_PHOTOS.sangerMilkCoffee, STOCK_PHOTOS.coffeeBeansCup],
  espresso: [STOCK_PHOTOS.espressoShot, STOCK_PHOTOS.espresso],

  // Black & Americano (12)
  "kova-black": [STOCK_PHOTOS.blackDark, STOCK_PHOTOS.blackCup],
  "aren-black": [STOCK_PHOTOS.icedBlack, STOCK_PHOTOS.coldBrewGlass],
  "toffeenut-aren-black": [STOCK_PHOTOS.coldBrewGlass, STOCK_PHOTOS.icedBlack],
  "royal-peach-black": [STOCK_PHOTOS.coffeeCitrus, STOCK_PHOTOS.americano],
  "honey-black": [STOCK_PHOTOS.honeyCoffee, STOCK_PHOTOS.icedBlack],
  "irish-black": [STOCK_PHOTOS.blackPourOver, STOCK_PHOTOS.blackDark],
  "mont-blanc": [STOCK_PHOTOS.creamTopCoffee, STOCK_PHOTOS.einspanner],
  americano: [STOCK_PHOTOS.icedAmericanoCup, STOCK_PHOTOS.americano],
  "aren-americano": [STOCK_PHOTOS.americano, STOCK_PHOTOS.icedBlack],
  "toffeenut-aren-americano": [STOCK_PHOTOS.blackCup, STOCK_PHOTOS.americano],
  "royal-peach-americano": [
    STOCK_PHOTOS.coffeeCitrus,
    STOCK_PHOTOS.peachIcedTea,
  ],
  "honey-americano": [STOCK_PHOTOS.honeyCoffee, STOCK_PHOTOS.americano],

  // Einspanner (5)
  "kova-einspanner": [STOCK_PHOTOS.einspanner, STOCK_PHOTOS.creamTopCoffee],
  "cocoa-einspanner": [STOCK_PHOTOS.cocoaCreamTop, STOCK_PHOTOS.whippedCream],
  "ceremonial-matcha-einspanner": [
    STOCK_PHOTOS.icedMatcha,
    STOCK_PHOTOS.matcha,
  ],
  "butterscotch-latte-einspanner": [
    STOCK_PHOTOS.icedCreamLatte,
    STOCK_PHOTOS.einspanner,
  ],
  "toffeenut-latte-einspanner": [
    STOCK_PHOTOS.whippedCream,
    STOCK_PHOTOS.einspanner,
  ],

  // Non Coffee (8)
  "ceremonial-oat-matcha": [STOCK_PHOTOS.matchaLatte, STOCK_PHOTOS.matcha],
  "ceremonial-oat-honey-matcha": [STOCK_PHOTOS.matcha, STOCK_PHOTOS.icedMatcha],
  "creamy-cocoa": [STOCK_PHOTOS.darkCocoa, STOCK_PHOTOS.chocolate],
  "butterscotch-cocoa": [STOCK_PHOTOS.cocoaCreamTop, STOCK_PHOTOS.chocolate],
  "toffeenut-cocoa": [STOCK_PHOTOS.chocolate, STOCK_PHOTOS.darkCocoa],
  milo: [STOCK_PHOTOS.chocolateMalt, STOCK_PHOTOS.chocolate],
  "milo-king-kong": [STOCK_PHOTOS.chocolateMalt, STOCK_PHOTOS.cocoaCreamTop],
  "mineral-water": [STOCK_PHOTOS.mineralWaterGlass, STOCK_PHOTOS.icedBlack],

  // Tea & Juice (6)
  "jasmine-tea": [STOCK_PHOTOS.jasmineHotTea, STOCK_PHOTOS.tea],
  "lemon-tea": [STOCK_PHOTOS.icedLemonTea, STOCK_PHOTOS.tea],
  "honey-peach-tea": [STOCK_PHOTOS.peachIcedTea, STOCK_PHOTOS.tea],
  "mango-juice": [STOCK_PHOTOS.freshMangoJuice, STOCK_PHOTOS.mangoJuice],
  "avocado-juice": [STOCK_PHOTOS.avocadoSmoothie, STOCK_PHOTOS.avocadoJuice],
  "orange-juice": [STOCK_PHOTOS.freshOrangeJuice, STOCK_PHOTOS.mangoJuice],

  // Food (16)
  "nasi-goreng-sosis-telur": [STOCK_PHOTOS.nasiGoreng, STOCK_PHOTOS.friedRice],
  "indomie-goreng": [STOCK_PHOTOS.friedNoodles, STOCK_PHOTOS.ramen],
  "spicy-ramen": [STOCK_PHOTOS.ramenBowl, STOCK_PHOTOS.ramen],
  "spaghetti-aglio-e-olio": [
    STOCK_PHOTOS.spaghettiPlate,
    STOCK_PHOTOS.spaghetti,
  ],
  topokki: [STOCK_PHOTOS.tteokbokki, STOCK_PHOTOS.ramenBowl],
  rapokki: [STOCK_PHOTOS.ramenBowl, STOCK_PHOTOS.tteokbokki],
  "french-fries": [STOCK_PHOTOS.frenchFries, STOCK_PHOTOS.fries],
  nugget: [STOCK_PHOTOS.chickenNuggets, STOCK_PHOTOS.fries],
  sosis: [STOCK_PHOTOS.sausageSnack, STOCK_PHOTOS.fries],
  "roti-bakar-coklat": [STOCK_PHOTOS.chocolateToast, STOCK_PHOTOS.toast],
  "roti-bakar-coklat-keju": [STOCK_PHOTOS.sweetToast, STOCK_PHOTOS.toast],
  "bakwan-goreng": [STOCK_PHOTOS.fries, STOCK_PHOTOS.chickenNuggets],
  "pisang-goreng-coklat-keju": [STOCK_PHOTOS.toast, STOCK_PHOTOS.sweetToast],
  "sweet-potatoes": [STOCK_PHOTOS.sweetPotatoFries, STOCK_PHOTOS.fries],
  "nasi-putih": [STOCK_PHOTOS.whiteRiceBowl, STOCK_PHOTOS.friedRice],
  telur: [STOCK_PHOTOS.friedEgg, STOCK_PHOTOS.friedRice],
};

function getMenuImageSources(item: MenuItem): string[] {
  const specific = MENU_IMAGE_CANDIDATES[item.id] ?? [];
  const fallbacks = CATEGORY_FALLBACKS[item.category] ?? [UNSPLASH_FALLBACK];
  return Array.from(new Set([...specific, ...fallbacks]));
}

const KOVA_INFO = {
  brandName: "KOVA",
  legalName: "KOVA Coffee Shop",
  taglineShort: "Your everyday coffee",
  address:
    "Jl. Karya No.194 E, Karang Berombak, Kec. Medan Bar., Kota Medan, Sumatera Utara 20117",
  shortAddress: "Jl. Karya, Medan Barat",
  coordinates: {
    lat: 3.6166041,
    lng: 98.6659893,
    label: "3.6166041, 98.6659893",
  },
  plusCode: "JM88+J9 Karang Berombak, Kota Medan",
  rating: "4,1",
  ratingEn: "4.1",
  reviewCount: 34,
  priceRangeLabel: {
    id: "Kisaran di Google Maps: Rp 1–25.000 / orang",
    en: "Listed range on Google Maps: IDR 1–25K / person",
  },
  openingHours: {
    id: "Setiap Hari: Buka 24 Jam",
    en: "Daily: Open 24 Hours",
  },
  googleMapsUrl: "https://maps.app.goo.gl/cZPNgw1HwPNaf43TA",
  googleMapsEmbedUrl:
    "https://maps.google.com/maps?q=3.6166041,98.6659893&z=16&output=embed",
  socials: {
    instagram: "@kova_coffeeshop",
    instagramUrl: "https://www.instagram.com/kova_coffeeshop/",
  },
};

const UI_COPY = {
  id: {
    nav: {
      home: "Beranda",
      highlights: "Keunggulan",
      menu: "Menu",
      reviews: "Ulasan",
      location: "Lokasi",
      igBtn: "Instagram",
    },
    hero: {
      titleLine1: "KOPI HARIAN",
      titleLine2: "KOVA 24 JAM",
      hoursLabel: "Jam Buka",
      hoursValue: "24 Jam Setiap Hari",
      locationLabel: "Lokasi",
      desc: "Tempat ngopi, nugas, dan nongkrong di Jl. Karya yang buka nonstop 24 jam. Tersedia ruang AC, area lantai 2 & lantai 3, serta smoking area.",
      ctaMenu: "Lihat Menu",
      ctaVisit: "Lihat Lokasi",
    },
    highlights: {
      title: "Nyaman untuk nugas, ngobrol santai, dan mampir kapan saja.",
      dayBtn: "Pagi / Siang",
      nightBtn: "Malam / 24 Jam",
      dayLabel: "Pagi / Siang",
      nightLabel: "Malam / 24 Jam",
    },
    menu: {
      sidebarLabel: "KATEGORI MENU",
      iced: "Dingin",
      hot: "Panas",
      hotOrIced: "Panas / Dingin",
      serve: "Sajian",
    },
    reviews: {
      title: "Google Review",
      reviewsUnit: "ulasan",
      openMaps: "Buka di Google Maps",
    },
    visit: {
      eyebrow: "LOKASI",
      title: "Mampir kapan saja di Jl. Karya.",
      subtitle: "Buka 24 jam setiap hari di kawasan Jl. Karya, Medan Barat.",
      addressTitle: "Alamat Lengkap",
      copyAddress: "Salin Alamat",
      copied: "Tersalin",
      openMaps: "Petunjuk Arah",
      hoursTitle: "Jam Operasional",
      coordTitle: "Koordinat & Plus Code",
      mapTitle: "Peta Lokasi KOVA Coffee Shop",
    },
    footer: {
      tagline: "Your everyday coffee, open 24 hours on Jl. Karya, Medan Barat.",
      rights: "Seluruh informasi mengikuti listing publik KOVA Coffee Shop.",
    },
  },
  en: {
    nav: {
      home: "Home",
      highlights: "Highlights",
      menu: "Menu",
      reviews: "Reviews",
      location: "Location",
      igBtn: "Instagram",
    },
    hero: {
      titleLine1: "YOUR EVERYDAY",
      titleLine2: "KOVA COFFEE",
      hoursLabel: "Opening Hours",
      hoursValue: "Open 24 Hours",
      locationLabel: "Location",
      desc: "Your nonstop 24-hour spot on Jl. Karya for coffee, studying, and hangouts. Air-conditioned rooms, 2nd & 3rd floor seating, and smoking area available.",
      ctaMenu: "Explore Menu",
      ctaVisit: "Find Location",
    },
    highlights: {
      title:
        "Comfortable for studying, casual catch-ups, and stopping by anytime.",
      dayBtn: "Morning / Day",
      nightBtn: "Night / 24H",
      dayLabel: "Morning / Day",
      nightLabel: "Night / 24H",
    },
    menu: {
      sidebarLabel: "MENU CATEGORIES",
      iced: "Iced",
      hot: "Hot",
      hotOrIced: "Hot / Iced",
      serve: "Serve",
    },
    reviews: {
      title: "Google Review",
      reviewsUnit: "reviews",
      openMaps: "View on Google Maps",
    },
    visit: {
      eyebrow: "LOCATION",
      title: "Drop by anytime on Jl. Karya.",
      subtitle: "Open 24 hours daily along Jl. Karya, Medan Barat.",
      addressTitle: "Full Address",
      copyAddress: "Copy Address",
      copied: "Copied",
      openMaps: "Directions",
      hoursTitle: "Opening Hours",
      coordTitle: "Coordinates & Plus Code",
      mapTitle: "KOVA Coffee Shop Map",
    },
    footer: {
      tagline: "Your everyday coffee, open 24 hours on Jl. Karya, Medan Barat.",
      rights: "Details follow KOVA Coffee Shop's public listing.",
    },
  },
};

const HIGHLIGHT_PILLARS: HighlightPillar[] = [
  {
    id: "open-24h",
    number: "01",
    title: {
      id: "Buka 24 Jam Nonstop",
      en: "Open 24 Hours Nonstop",
    },
    subtitle: {
      id: "Siap Menemani Kapan Saja",
      en: "Ready Whenever You Need Coffee",
    },
    description: {
      id: "Mau ngopi pagi, nugas sampai lewat tengah malam, atau cari camilan dini hari, KOVA buka 24 jam setiap hari untuk dine-in maupun takeaway.",
      en: "Whether it's an early morning cup, midnight study session, or late-night snack run, KOVA stays open 24 hours daily for dine-in and takeaway.",
    },
    morningAtmosphere: {
      id: "Suasana terang di pagi hingga sore hari untuk memulai rutinitas bersama segelas kopi.",
      en: "Bright daytime atmosphere from morning through afternoon to kick off your day.",
    },
    eveningAtmosphere: {
      id: "Tetap buka melewati tengah malam hingga dini hari bagi kamu yang aktif di malam hari.",
      en: "Stays open past midnight into the early hours for night owls and late-night catch-ups.",
    },
    amenities: {
      id: ["Buka 24 Jam", "Dine-In & Takeaway", "Layanan Dini Hari"],
      en: ["Open 24 Hours", "Dine-In & Takeaway", "Late-Night Service"],
    },
    morningImageUrl: pexels("35335908", 1600),
    eveningImageUrl: pexels("41460813", 1600),
    fallbackImageUrl: UNSPLASH_FALLBACK,
  },
  {
    id: "three-floors",
    number: "02",
    title: {
      id: "3 Lantai, Ruang AC & Smoking Area",
      en: "3 Floors, AC Room & Smoking Area",
    },
    subtitle: {
      id: "Pilih Spot Sesuai Kenyamananmu",
      en: "Pick the Spot That Fits Your Mood",
    },
    description: {
      id: "Dilengkapi ruang ber-AC yang nyaman, area indoor lantai 2, area lantai 3, serta smoking area untuk bersantai maupun mengerjakan tugas.",
      en: "Equipped with a comfortable air-conditioned room, 2nd-floor indoor seating, 3rd-floor space, and a smoking area suited for relaxing or getting work done.",
    },
    morningAtmosphere: {
      id: "Area ber-AC yang sejuk dan area atas yang lapang untuk fokus belajar atau bekerja di siang hari.",
      en: "Cool air-conditioned space and open upper floors ideal for focusing during warm Medan afternoons.",
    },
    eveningAtmosphere: {
      id: "Pilihan area lantai 2, lantai 3, dan smoking area yang pas untuk nongkrong bareng teman.",
      en: "2nd floor, 3rd floor, and smoking areas ready for group hangouts through the night.",
    },
    amenities: {
      id: ["Ruang AC Nyaman", "Area Lantai 2 & Lantai 3", "Area Smoking"],
      en: ["Air-Conditioned Room", "2nd & 3rd Floor Seating", "Smoking Area"],
    },
    morningImageUrl: pexels("40534836", 1600),
    eveningImageUrl: pexels("15626998", 1600),
    fallbackImageUrl: UNSPLASH_FALLBACK,
  },
  {
    id: "jl-karya",
    number: "03",
    title: {
      id: "Terjangkau di Jl. Karya",
      en: "Affordable on Jl. Karya",
    },
    subtitle: {
      id: "Lokasi Strategis Medan Barat",
      en: "Convenient Medan Barat Spot",
    },
    description: {
      id: "Mudah dijangkau di koridor Jl. Karya, Karang Berombak, dengan pilihan kopi, teh, jus, dan makanan berat maupun camilan yang bersahabat di kantong.",
      en: "Easy to reach along Jl. Karya in Karang Berombak, serving coffee, tea, juice, meals, and snacks at budget-friendly everyday prices.",
    },
    morningAtmosphere: {
      id: "Akses cepat untuk mampir ambil kopi sebelum berangkat aktivitas di kawasan Medan Barat.",
      en: "Quick stop along Jl. Karya to grab everyday coffee before heading into your day.",
    },
    eveningAtmosphere: {
      id: "Pilihan hemat untuk nongkrong santai tanpa bingung cari tempat makan malam.",
      en: "Wallet-friendly menu for evening catch-ups with both drinks and filling bites.",
    },
    amenities: {
      id: [
        "Jl. Karya, Medan Barat",
        "Harga Ramah Kantong",
        "Menu Minum & Makan",
      ],
      en: ["Jl. Karya, Medan Barat", "Budget-Friendly", "Drinks & Food Menu"],
    },
    morningImageUrl: pexels("33084135", 1600),
    eveningImageUrl: pexels("35560151", 1600),
    fallbackImageUrl: UNSPLASH_FALLBACK,
  },
];

// Seluruh 58 item asli KOVA Coffee Shop
const MENU_ITEMS: MenuItem[] = [
  // ---- COFFEE (11) ----
  {
    id: "kova-coffee",
    name: "Kova Coffee",
    category: "Coffee",
    optionPreset: "drink",
    badge: "Signature",
    description: {
      id: "Kopi susu andalan KOVA dengan rasa seimbang untuk teman harian.",
      en: "KOVA's signature everyday milk coffee with a balanced finish.",
    },
    notes: {
      id: ["Signature", "Creamy"],
      en: ["Signature", "Creamy"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "irish-latte",
    name: "Irish Latte",
    category: "Coffee",
    optionPreset: "drink",
    description: {
      id: "Perpaduan espresso, susu lembut, dan sentuhan aroma Irish non-alkohol.",
      en: "Espresso, steamed or chilled milk, and smooth Irish-style aroma.",
    },
    notes: {
      id: ["Aromatik", "Manis Lembut"],
      en: ["Aromatic", "Smooth"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "caramel-macchiato",
    name: "Caramel Macchiato",
    category: "Coffee",
    optionPreset: "drink",
    badge: "+ Sea Salt Cream",
    description: {
      id: "Espresso berlapis susu creamy dan manisnya karamel klasik.",
      en: "Layered espresso with creamy milk and classic caramel drizzle.",
    },
    notes: {
      id: ["Karamel", "Opsional Sea Salt"],
      en: ["Caramel", "Optional Sea Salt"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "caramel-bliss-macchiato",
    name: "Caramel Bliss Macchiato",
    category: "Coffee",
    optionPreset: "drink",
    badge: "+ Sea Salt Cream",
    description: {
      id: "Varian karamel ekstra lembut dengan profil manis lebih kaya.",
      en: "Richer, silkier caramel macchiato twist for sweet-tooth coffee fans.",
    },
    notes: {
      id: ["Rich Caramel", "Creamy"],
      en: ["Rich Caramel", "Creamy"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "butterscotch-latte",
    name: "Butterscotch Latte",
    category: "Coffee",
    optionPreset: "drink",
    badge: "+ Sea Salt Cream",
    description: {
      id: "Espresso berpadu susu dan sirup butterscotch gurih wangi.",
      en: "Espresso paired with milk and buttery butterscotch sweetness.",
    },
    notes: {
      id: ["Butterscotch", "Gurih Manis"],
      en: ["Butterscotch", "Toasty Sweet"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "mochaccino",
    name: "Mochaccino",
    category: "Coffee",
    optionPreset: "drink",
    badge: "+ Sea Salt Cream",
    description: {
      id: "Kombinasi seimbang antara karakter kopi dan cokelat lembut.",
      en: "Balanced blend of espresso warmth and smooth cocoa.",
    },
    notes: {
      id: ["Kopi & Cokelat", "Lembut"],
      en: ["Coffee & Cocoa", "Smooth"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "toffeenut-aren-latte",
    name: "Toffeenut Aren Latte",
    category: "Coffee",
    optionPreset: "drink",
    description: {
      id: "Perpaduan kacang panggang toffeenut dan manis khas gula aren.",
      en: "Nutty toffeenut paired with Indonesian palm sugar richness.",
    },
    notes: {
      id: ["Toffeenut", "Gula Aren"],
      en: ["Toffeenut", "Palm Sugar"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "spanish-latte",
    name: "Spanish Latte",
    category: "Coffee",
    optionPreset: "drink",
    description: {
      id: "Kopi susu lebih creamy dan manis pas untuk penikmat kopi ringan.",
      en: "Creamy, lightly sweet milk coffee tailored for smooth sipping.",
    },
    notes: {
      id: ["Creamy", "Sweet Balanced"],
      en: ["Creamy", "Sweet Balanced"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "latte",
    name: "Latte",
    category: "Coffee",
    optionPreset: "drink",
    badge: "+ Honey",
    description: {
      id: "Caffè latte klasik yang halus, bisa dinikmati dengan opsi madu.",
      en: "Classic velvety caffè latte with an optional honey finish.",
    },
    notes: {
      id: ["Klasik", "Halus"],
      en: ["Classic", "Velvety"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "sanger",
    name: "Sanger",
    category: "Coffee",
    optionPreset: "drink",
    description: {
      id: "Cita rasa kopi tarik khas dengan sentuhan susu manis yang akrab.",
      en: "Comforting classic milk coffee with a rich local-style body.",
    },
    notes: {
      id: ["Bold", "Manis Khas"],
      en: ["Bold", "Classic Sweet"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "espresso",
    name: "Espresso",
    category: "Coffee",
    optionPreset: "drink",
    description: {
      id: "Ekstraksi kopi murni pekat untuk tambahan energi fokus cepat.",
      en: "Concentrated pure espresso shot for an instant focus boost.",
    },
    notes: {
      id: ["Bold", "Murni"],
      en: ["Bold", "Pure Shot"],
    },
    temperature: "Hot",
  },

  // ---- BLACK & AMERICANO (12) ----
  {
    id: "kova-black",
    name: "Kova Black",
    category: "Black & Americano",
    optionPreset: "drink",
    badge: "Signature",
    description: {
      id: "Kopi hitam racikan khas KOVA dengan aroma tajam dan aftertaste bersih.",
      en: "KOVA's signature black coffee with bold aroma and clean finish.",
    },
    notes: {
      id: ["Signature", "Clean Finish"],
      en: ["Signature", "Clean Finish"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "aren-black",
    name: "Aren Black",
    category: "Black & Americano",
    optionPreset: "drink",
    description: {
      id: "Kopi hitam segar yang diberi manis alami gula aren.",
      en: "Crisp black coffee sweetened lightly with palm sugar.",
    },
    notes: {
      id: ["Ringan", "Gula Aren"],
      en: ["Light Body", "Palm Sugar"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "toffeenut-aren-black",
    name: "Toffeenut Aren Black",
    category: "Black & Americano",
    optionPreset: "drink",
    description: {
      id: "Karakter kopi hitam wangi toffeenut dengan sentuhan gula aren.",
      en: "Black coffee lifted with toasted toffeenut and palm sugar notes.",
    },
    notes: {
      id: ["Wangi Kacang", "Segar"],
      en: ["Nutty Aroma", "Refreshing"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "royal-peach-black",
    name: "Royal Peach Black",
    category: "Black & Americano",
    optionPreset: "drink",
    description: {
      id: "Kopi hitam dingin berpadu segarnya buah peach yang ringan.",
      en: "Chilled black coffee infused with bright peach fruitiness.",
    },
    notes: {
      id: ["Fruity", "Segar"],
      en: ["Fruity", "Crisp"],
    },
    temperature: "Iced",
  },
  {
    id: "honey-black",
    name: "Honey Black",
    category: "Black & Americano",
    optionPreset: "drink",
    description: {
      id: "Kopi hitam dengan kelembutan rasa manis madu alami.",
      en: "Smooth black coffee balanced by floral honey sweetness.",
    },
    notes: {
      id: ["Madu", "Clean"],
      en: ["Honey", "Clean"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "irish-black",
    name: "Irish Black",
    category: "Black & Americano",
    optionPreset: "drink",
    description: {
      id: "Kopi hitam beraroma Irish yang wangi tanpa susu.",
      en: "Aromatic Irish-style black coffee served clean without milk.",
    },
    notes: {
      id: ["Aromatik", "Tanpa Susu"],
      en: ["Aromatic", "Dairy-Free"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "mont-blanc",
    name: "Mont Blanc",
    category: "Black & Americano",
    optionPreset: "drink",
    description: {
      id: "Kopi dingin segar dengan lapisan krim lembut dan wangi sitrus.",
      en: "Refreshing cold black coffee topped with silky aromatic cream.",
    },
    notes: {
      id: ["Cold Foam", "Sitrus"],
      en: ["Cold Foam", "Citrusy"],
    },
    temperature: "Iced",
  },
  {
    id: "americano",
    name: "Americano",
    category: "Black & Americano",
    optionPreset: "drink",
    description: {
      id: "Espresso klasik berpadu air mineral, ringan dan menyegarkan.",
      en: "Classic espresso diluted with water for a crisp, steady sip.",
    },
    notes: {
      id: ["Klasik", "Tanpa Gula"],
      en: ["Classic", "Unsweetened"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "aren-americano",
    name: "Aren Americano",
    category: "Black & Americano",
    optionPreset: "drink",
    description: {
      id: "Americano segar dengan tambahan manis gula aren secukupnya.",
      en: "Bright Americano softened by a touch of palm sugar.",
    },
    notes: {
      id: ["Segar", "Aren"],
      en: ["Crisp", "Palm Sugar"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "toffeenut-aren-americano",
    name: "Toffeenut Aren Americano",
    category: "Black & Americano",
    optionPreset: "drink",
    description: {
      id: "Americano wangi kacang toffeenut dengan manis aren yang ringan.",
      en: "Aromatic toffeenut and palm sugar Americano.",
    },
    notes: {
      id: ["Toffeenut", "Light"],
      en: ["Toffeenut", "Light"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "royal-peach-americano",
    name: "Royal Peach Americano",
    category: "Black & Americano",
    optionPreset: "drink",
    description: {
      id: "Americano dingin rasa buah peach yang pas untuk siang Medan.",
      en: "Iced peach Americano tailored for warm afternoons.",
    },
    notes: {
      id: ["Peach", "Iced Only"],
      en: ["Peach", "Iced Only"],
    },
    temperature: "Iced",
  },
  {
    id: "honey-americano",
    name: "Honey Americano",
    category: "Black & Americano",
    optionPreset: "drink",
    description: {
      id: "Americano ringan dengan aksen manis lembut dari madu.",
      en: "Light Americano rounded out with natural honey.",
    },
    notes: {
      id: ["Madu", "Ringan"],
      en: ["Honey", "Smooth"],
    },
    temperature: "Hot / Iced",
  },

  // ---- EINSPANNER (5) ----
  {
    id: "kova-einspanner",
    name: "Kova Einspanner",
    category: "Einspanner",
    optionPreset: "drink",
    badge: "Einspanner",
    description: {
      id: "Racikan kopi KOVA dingin dengan lapisan krim tebal dan lembut di atasnya.",
      en: "Chilled KOVA coffee crowned with a thick, velvety cream cap.",
    },
    notes: {
      id: ["Cream Top", "Signature"],
      en: ["Cream Top", "Signature"],
    },
    temperature: "Iced",
  },
  {
    id: "cocoa-einspanner",
    name: "Cocoa Einspanner",
    category: "Einspanner",
    optionPreset: "drink",
    badge: "Einspanner",
    description: {
      id: "Minuman cokelat pekat dingin bertopping krim lembut gurih.",
      en: "Rich iced cocoa topped with plush sweet-savory cream.",
    },
    notes: {
      id: ["Cokelat", "Cream Cap"],
      en: ["Cocoa", "Cream Cap"],
    },
    temperature: "Iced",
  },
  {
    id: "ceremonial-matcha-einspanner",
    name: "Ceremonial Matcha Einspanner",
    category: "Einspanner",
    optionPreset: "drink",
    badge: "Einspanner",
    description: {
      id: "Matcha ceremonial lembut dingin ditutup krim susu kocok halus.",
      en: "Chilled ceremonial-grade matcha finished with silky cream.",
    },
    notes: {
      id: ["Matcha", "Creamy"],
      en: ["Matcha", "Creamy"],
    },
    temperature: "Iced",
  },
  {
    id: "butterscotch-latte-einspanner",
    name: "Butterscotch Latte Einspanner",
    category: "Einspanner",
    optionPreset: "drink",
    badge: "Einspanner",
    description: {
      id: "Latte butterscotch wangi yang makin kaya dengan topping krim einspanner.",
      en: "Toasty butterscotch latte elevated by thick einspanner cream.",
    },
    notes: {
      id: ["Butterscotch", "Velvet"],
      en: ["Butterscotch", "Velvet"],
    },
    temperature: "Iced",
  },
  {
    id: "toffeenut-latte-einspanner",
    name: "Toffeenut Latte Einspanner",
    category: "Einspanner",
    optionPreset: "drink",
    badge: "Einspanner",
    description: {
      id: "Latte toffeenut aromatik berpadu krim tebal yang lumer di tiap tegukan.",
      en: "Nutty toffeenut latte topped with cloud-like whipped cream.",
    },
    notes: {
      id: ["Toffeenut", "Cream Top"],
      en: ["Toffeenut", "Cream Top"],
    },
    temperature: "Iced",
  },

  // ---- NON COFFEE (8) ----
  {
    id: "ceremonial-oat-matcha",
    name: "Ceremonial Oat Matcha",
    category: "Non Coffee",
    optionPreset: "drink",
    badge: "+ Sea Salt Cream",
    description: {
      id: "Matcha lembut berpadu susu oat yang ringan dan tidak enek.",
      en: "Ceremonial matcha blended smoothly with creamy oat milk.",
    },
    notes: {
      id: ["Oat Milk", "Matcha"],
      en: ["Oat Milk", "Matcha"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "ceremonial-oat-honey-matcha",
    name: "Ceremonial Oat Honey Matcha",
    category: "Non Coffee",
    optionPreset: "drink",
    badge: "+ Sea Salt Cream",
    description: {
      id: "Oat matcha dengan manis alami madu yang seimbang dan menenangkan.",
      en: "Oat matcha gently sweetened with aromatic honey.",
    },
    notes: {
      id: ["Oat Milk", "Honey"],
      en: ["Oat Milk", "Honey"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "creamy-cocoa",
    name: "Creamy Cocoa",
    category: "Non Coffee",
    optionPreset: "drink",
    badge: "+ Sea Salt Cream",
    description: {
      id: "Cokelat klasik creamy dan hangat di lidah, cocok untuk segala waktu.",
      en: "Comforting, velvety chocolate drink suited for any hour.",
    },
    notes: {
      id: ["Cokelat", "Rich"],
      en: ["Chocolate", "Rich"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "butterscotch-cocoa",
    name: "Butterscotch Cocoa",
    category: "Non Coffee",
    optionPreset: "drink",
    description: {
      id: "Cokelat lembut berpadu aroma butterscotch yang manis gurih.",
      en: "Smooth cocoa enriched with buttery butterscotch flavor.",
    },
    notes: {
      id: ["Cokelat", "Butterscotch"],
      en: ["Cocoa", "Butterscotch"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "toffeenut-cocoa",
    name: "Toffeenut Cocoa",
    category: "Non Coffee",
    optionPreset: "drink",
    description: {
      id: "Rasa cokelat dan kacang toffeenut yang hangat untuk teman nugas malam.",
      en: "Cozy cocoa accented with roasted toffeenut sweetness.",
    },
    notes: {
      id: ["Toffeenut", "Non-Coffee"],
      en: ["Toffeenut", "Non-Coffee"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "milo",
    name: "Milo",
    category: "Non Coffee",
    optionPreset: "drink",
    description: {
      id: "Minuman malt cokelat favorit sepanjang masa, panas maupun dingin.",
      en: "All-time favorite chocolate malt served hot or iced.",
    },
    notes: {
      id: ["Malt", "Klasik"],
      en: ["Malt", "Classic"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "milo-king-kong",
    name: "Milo King Kong",
    category: "Non Coffee",
    optionPreset: "drink",
    description: {
      id: "Versi ekstra pekat dan melimpah untuk penggemar berat Milo dingin.",
      en: "Extra-rich, indulgent iced Milo crafted for chocolate malt lovers.",
    },
    notes: {
      id: ["Extra Rich", "Favorit"],
      en: ["Extra Rich", "Fan Favorite"],
    },
    temperature: "Iced",
  },
  {
    id: "mineral-water",
    name: "Mineral Water",
    category: "Non Coffee",
    optionPreset: "simple",
    description: {
      id: "Air mineral kemasan untuk menemani kopi atau makan malammu.",
      en: "Chilled or room-temp bottled mineral water.",
    },
    notes: {
      id: ["Segar", "Hidrasi"],
      en: ["Fresh", "Hydration"],
    },
    temperature: "Serve",
  },

  // ---- TEA & JUICE (6) ----
  {
    id: "jasmine-tea",
    name: "Jasmine Tea",
    category: "Tea & Juice",
    optionPreset: "drink",
    description: {
      id: "Teh melati wangi yang ringan dan menenangkan.",
      en: "Fragrant jasmine tea with a gentle, soothing finish.",
    },
    notes: {
      id: ["Melati", "Ringan"],
      en: ["Floral", "Light"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "lemon-tea",
    name: "Lemon Tea",
    category: "Tea & Juice",
    optionPreset: "drink",
    description: {
      id: "Teh segar berpadu perasan lemon asam manis yang menyegarkan.",
      en: "Crisp brewed tea balanced with bright citrus lemon.",
    },
    notes: {
      id: ["Asam Manis", "Segar"],
      en: ["Citrusy", "Refreshing"],
    },
    temperature: "Hot / Iced",
  },
  {
    id: "honey-peach-tea",
    name: "Honey Peach Tea",
    category: "Tea & Juice",
    optionPreset: "drink",
    description: {
      id: "Teh dingin aroma buah peach yang manis alami berpadu madu.",
      en: "Chilled peach tea lifted by mellow honey sweetness.",
    },
    notes: {
      id: ["Peach", "Honey"],
      en: ["Peach", "Honey"],
    },
    temperature: "Iced",
  },
  {
    id: "mango-juice",
    name: "Mango Juice",
    category: "Tea & Juice",
    optionPreset: "drink",
    description: {
      id: "Jus mangga dingin kental manis segar untuk pelepas dahaga.",
      en: "Freshly blended sweet tropical mango juice served cold.",
    },
    notes: {
      id: ["Buah Segar", "Tropis"],
      en: ["Fresh Fruit", "Tropical"],
    },
    temperature: "Iced",
  },
  {
    id: "avocado-juice",
    name: "Avocado Juice",
    category: "Tea & Juice",
    optionPreset: "drink",
    description: {
      id: "Jus alpukat lembut dan mengenyangkan, pas untuk teman santai.",
      en: "Creamy, hearty blended avocado juice served chilled.",
    },
    notes: {
      id: ["Creamy", "Mengenyangkan"],
      en: ["Creamy", "Filling"],
    },
    temperature: "Iced",
  },
  {
    id: "orange-juice",
    name: "Orange Juice",
    category: "Tea & Juice",
    optionPreset: "drink",
    description: {
      id: "Jus jeruk dingin segar yang pas diminum pagi maupun malam.",
      en: "Bright chilled orange juice refreshing any time of day.",
    },
    notes: {
      id: ["Sitrus", "Dingin"],
      en: ["Citrus", "Chilled"],
    },
    temperature: "Iced",
  },

  // ---- FOOD (16) ----
  {
    id: "nasi-goreng-sosis-telur",
    name: "Nasi Goreng Sosis Telur",
    category: "Food",
    optionPreset: "food-savory",
    description: {
      id: "Nasi goreng gurih hangat lengkap dengan potongan sosis dan telur.",
      en: "Savory hot fried rice topped with sausage and fried egg.",
    },
    notes: {
      id: ["Makan Berat", "Gurih"],
      en: ["Main Dish", "Savory"],
    },
    temperature: "Serve",
  },
  {
    id: "indomie-goreng",
    name: "Indomie Goreng",
    category: "Food",
    optionPreset: "food-savory",
    badge: "Jumbo",
    description: {
      id: "Mie goreng favorit anak nongkrong porsi mantap untuk dini hari.",
      en: "Classic crowd-favorite fried noodles served in a hearty portion.",
    },
    notes: {
      id: ["Porsi Jumbo", "Favorit Malam"],
      en: ["Hearty", "Late-Night Hit"],
    },
    temperature: "Serve",
  },
  {
    id: "spicy-ramen",
    name: "Spicy Ramen",
    category: "Food",
    optionPreset: "food-savory",
    description: {
      id: "Ramen kuah pedas gurih hangat yang pas disantap saat hujan atau malam.",
      en: "Hot, spicy savory ramen bowl ideal for late-night cravings.",
    },
    notes: {
      id: ["Pedas", "Berkuah Hangat"],
      en: ["Spicy", "Warm Broth"],
    },
    temperature: "Serve",
  },
  {
    id: "spaghetti-aglio-e-olio",
    name: "Spaghetti Aglio E Olio",
    category: "Food",
    optionPreset: "food-savory",
    description: {
      id: "Pasta klasik tumis bawang putih dan cabai kering yang ringan dan wangi.",
      en: "Classic garlic and chili flake spaghetti tossed light and aromatic.",
    },
    notes: {
      id: ["Pasta", "Gurih Pedas"],
      en: ["Pasta", "Garlicky"],
    },
    temperature: "Serve",
  },
  {
    id: "topokki",
    name: "Topokki",
    category: "Food",
    optionPreset: "food-savory",
    badge: "Original / Rose",
    description: {
      id: "Kue beras kenyal khas Korea dengan pilihan saus Original pedas atau Rose creamy.",
      en: "Chewy Korean rice cakes in Original spicy or creamy Rose sauce.",
    },
    notes: {
      id: ["Korea", "Original / Rose"],
      en: ["Korean", "Original / Rose"],
    },
    temperature: "Serve",
  },
  {
    id: "rapokki",
    name: "Rapokki",
    category: "Food",
    optionPreset: "food-savory",
    badge: "Original / Rose",
    description: {
      id: "Perpaduan ramen kenyal dan topokki dalam saus Original atau Rose.",
      en: "Comforting combo of ramen noodles and rice cakes in rich sauce.",
    },
    notes: {
      id: ["Ramen + Topokki", "Porsi Puas"],
      en: ["Noodles + Tteok", "Filling"],
    },
    temperature: "Serve",
  },
  {
    id: "french-fries",
    name: "French Fries",
    category: "Food",
    optionPreset: "food-savory",
    description: {
      id: "Kentang goreng renyah hangat untuk camilan bareng teman.",
      en: "Crispy golden fries ideal for sharing around the table.",
    },
    notes: {
      id: ["Renyah", "Sharing"],
      en: ["Crispy", "Shareable"],
    },
    temperature: "Serve",
  },
  {
    id: "nugget",
    name: "Nugget",
    category: "Food",
    optionPreset: "food-savory",
    description: {
      id: "Nugget ayam goreng garing hangat lengkap dengan cocolan saus.",
      en: "Golden fried chicken nuggets served warm with dipping sauce.",
    },
    notes: {
      id: ["Gurih", "Camilan"],
      en: ["Savory", "Snack"],
    },
    temperature: "Serve",
  },
  {
    id: "sosis",
    name: "Sosis",
    category: "Food",
    optionPreset: "food-savory",
    description: {
      id: "Sosis goreng hangat gurih praktis sebagai teman minum kopi.",
      en: "Warm crispy sausages great alongside iced coffee or tea.",
    },
    notes: {
      id: ["Gurih", "Camilan"],
      en: ["Savory", "Snack"],
    },
    temperature: "Serve",
  },
  {
    id: "roti-bakar-coklat",
    name: "Roti Bakar Coklat",
    category: "Food",
    optionPreset: "food-sweet",
    description: {
      id: "Roti panggang hangat renyah dengan isian selai cokelat lumer.",
      en: "Toasted warm bread filled generously with melted chocolate.",
    },
    notes: {
      id: ["Manis", "Hangat"],
      en: ["Sweet", "Warm"],
    },
    temperature: "Serve",
  },
  {
    id: "roti-bakar-coklat-keju",
    name: "Roti Bakar Coklat Keju",
    category: "Food",
    optionPreset: "food-sweet",
    description: {
      id: "Kombinasi manis cokelat dan gurih parutan keju di atas roti panggang.",
      en: "Warm toasted bread layered with rich chocolate and grated cheese.",
    },
    notes: {
      id: ["Manis Gurih", "Favorit"],
      en: ["Sweet & Savory", "Favorite"],
    },
    temperature: "Serve",
  },
  {
    id: "bakwan-goreng",
    name: "Bakwan Goreng",
    category: "Food",
    optionPreset: "food-savory",
    description: {
      id: "Gorengan sayur renyah gurih hangat yang akrab di lidah Medan.",
      en: "Crispy traditional savory vegetable fritters served hot.",
    },
    notes: {
      id: ["Tradisional", "Garing"],
      en: ["Local Classic", "Crispy"],
    },
    temperature: "Serve",
  },
  {
    id: "pisang-goreng-coklat-keju",
    name: "Pisang Goreng Coklat Keju",
    category: "Food",
    optionPreset: "food-sweet",
    description: {
      id: "Pisang goreng krispi hangat bertopping cokelat dan parutan keju.",
      en: "Crispy fried banana finished with chocolate drizzle and cheese.",
    },
    notes: {
      id: ["Manis", "Garing"],
      en: ["Sweet", "Crispy"],
    },
    temperature: "Serve",
  },
  {
    id: "sweet-potatoes",
    name: "Sweet Potatoes",
    category: "Food",
    optionPreset: "food-sweet",
    description: {
      id: "Potongan ubi goreng renyah dengan rasa manis alami lembut.",
      en: "Crisp golden sweet potato fries with natural sweetness.",
    },
    notes: {
      id: ["Manis Alami", "Camilan"],
      en: ["Naturally Sweet", "Snack"],
    },
    temperature: "Serve",
  },
  {
    id: "nasi-putih",
    name: "Nasi Putih",
    category: "Food",
    optionPreset: "simple",
    description: {
      id: "Porsi tambahan nasi putih pulen hangat.",
      en: "Side serving of warm steamed white rice.",
    },
    notes: {
      id: ["Tambahan", "Hangat"],
      en: ["Add-on", "Warm"],
    },
    temperature: "Serve",
  },
  {
    id: "telur",
    name: "Telur",
    category: "Food",
    optionPreset: "simple",
    description: {
      id: "Tambahan telur goreng/rebus pelengkap pesanan mie atau nasi.",
      en: "Optional egg add-on to top your noodles or rice.",
    },
    notes: {
      id: ["Add-on", "Protein"],
      en: ["Add-on", "Protein"],
    },
    temperature: "Serve",
  },
];

const GOOGLE_REVIEWS: GoogleReview[] = [
  {
    id: "robert-okawa",
    author: "Robert Okawa",
    meta: {
      id: "Local Guide · 13 ulasan · 7 foto",
      en: "Local Guide · 13 reviews · 7 photos",
    },
    rating: 5,
    date: {
      id: "3 bulan lalu",
      en: "3 months ago",
    },
    quote: {
      id: "Vibes dapet, kopi mantap! KOVA emang the best buat tempat pelarian abis kerja. Langsung meluncur ya...",
      en: "Great vibes and solid coffee! KOVA is a great spot to unwind after work.",
    },
  },
  {
    id: "herlina-sitorus",
    author: "Herlina Sitorus",
    meta: {
      id: "3 ulasan · 2 foto",
      en: "3 reviews · 2 photos",
    },
    rating: 5,
    date: {
      id: "8 bulan lalu",
      en: "8 months ago",
    },
    quote: {
      id: "Pesan di Grab jam 1 pagi tadi, suka sama kopinya dan manisnya pas banget di lidah. Makasih ya kak / bang...",
      en: "Ordered at 1 AM—really liked the coffee and the sweetness was just right. Thank you!",
    },
  },
  {
    id: "rizki-ramadhan",
    author: "RIZKI RAMADHAN",
    meta: {
      id: "Local Guide · 132 ulasan · 266 foto",
      en: "Local Guide · 132 reviews · 266 photos",
    },
    rating: 5,
    date: {
      id: "6 bulan lalu",
      en: "6 months ago",
    },
    quote: {
      id: "Kopinya pas sesuai harga. Untuk tempatnya enak nyaman apalagi ada smoking indoor lt.2 nya, rekomend untuk tugas.",
      en: "Good coffee for the price. Comfortable place, especially with the indoor smoking area on the 2nd floor—recommended for studying.",
    },
  },
];

const CATEGORIES: MenuCategory[] = [
  "Coffee",
  "Black & Americano",
  "Einspanner",
  "Non Coffee",
  "Tea & Juice",
  "Food",
];

async function copyTextSafely(text: string): Promise<boolean> {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // fallback below
    }
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function getTempDisplay(temp: MenuItem["temperature"], lang: Lang): string {
  const tMenu = UI_COPY[lang].menu;
  if (temp === "Iced") return tMenu.iced;
  if (temp === "Hot") return tMenu.hot;
  if (temp === "Hot / Iced") return tMenu.hotOrIced;
  return tMenu.serve;
}

function getAuthorInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

function detectLightSurface(el: Element | null): boolean {
  let node: Element | null = el;
  while (node) {
    const themed = node.getAttribute("data-cursor-theme");
    if (themed === "light") return true;
    if (themed === "dark") return false;
    const bg = window.getComputedStyle(node).backgroundColor;
    const match = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (match) {
      const alpha = match[4] !== undefined ? parseFloat(match[4]) : 1;
      if (alpha > 0.35) {
        const lum =
          0.2126 * Number(match[1]) +
          0.7152 * Number(match[2]) +
          0.0722 * Number(match[3]);
        return lum > 155;
      }
    }
    node = node.parentElement;
  }
  return false;
}

// ============================================================================
// 2. SMALL UI COMPONENTS (HERO BEAN PHOTO, SPLIT WORDS GSAP, LOGO, SAFE IMAGE, CURSOR)
// ============================================================================

function CoffeeBeanFloat({
  id,
  className = "",
}: {
  id: string;
  className?: string;
}) {
  const [imgIdx, setImgIdx] = useState(0);

  if (imgIdx < COFFEE_BEAN_CANDIDATES.length) {
    return (
      <img
        src={COFFEE_BEAN_CANDIDATES[imgIdx]}
        alt=""
        aria-hidden="true"
        loading="eager"
        decoding="async"
        onError={() => setImgIdx((prev) => prev + 1)}
        className={`${className} object-contain select-none drop-shadow-[0_14px_24px_rgba(0,0,0,0.68)]`}
      />
    );
  }

  return (
    <svg
      viewBox="0 0 120 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`bean-grad-${id}`} cx="35%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#6D4325" />
          <stop offset="48%" stopColor="#3B2110" />
          <stop offset="100%" stopColor="#140A04" />
        </radialGradient>
        <filter
          id={`bean-shadow-${id}`}
          x="-25%"
          y="-25%"
          width="150%"
          height="150%"
        >
          <feDropShadow
            dx="0"
            dy="12"
            stdDeviation="10"
            floodColor="#000000"
            floodOpacity="0.6"
          />
        </filter>
      </defs>
      <g filter={`url(#bean-shadow-${id})`}>
        <ellipse
          cx="60"
          cy="42"
          rx="44"
          ry="31"
          fill={`url(#bean-grad-${id})`}
        />
        <path
          d="M22 40C38 28 52 54 68 41C79 32 88 38 98 44"
          stroke="#120803"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M25 38C40 27 52 51 67 39C77 31 86 36 95 42"
          stroke="#8D5A36"
          strokeOpacity="0.45"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <ellipse
          cx="44"
          cy="26"
          rx="14"
          ry="5"
          fill="#A97449"
          fillOpacity="0.22"
          transform="rotate(-12 44 26)"
        />
      </g>
    </svg>
  );
}

function KovaStampBadge({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="KOVA Coffee Shop Medan Barat"
    >
      <defs>
        <path id="kovaStampTop" d="M 28,90 A 62,62 0 0,1 152,90" />
        <path id="kovaStampBottom" d="M 20,90 A 70,70 0 0,0 160,90" />
      </defs>
      <circle
        cx="90"
        cy="90"
        r="84"
        stroke="#FAF7F2"
        strokeOpacity="0.78"
        strokeWidth="2"
        strokeDasharray="4 4"
      />
      <circle
        cx="90"
        cy="90"
        r="49"
        stroke="#FAF7F2"
        strokeOpacity="0.78"
        strokeWidth="1.5"
      />
      <text
        fill="#FAF7F2"
        fillOpacity="0.92"
        fontSize="11"
        fontWeight="700"
        letterSpacing="2.8"
      >
        <textPath href="#kovaStampTop" startOffset="50%" textAnchor="middle">
          • KOVA COFFEE SHOP •
        </textPath>
      </text>
      <text
        fill="#FAF7F2"
        fillOpacity="0.82"
        fontSize="10"
        fontWeight="600"
        letterSpacing="2.2"
      >
        <textPath href="#kovaStampBottom" startOffset="50%" textAnchor="middle">
          MEDAN BARAT • 24 HOURS
        </textPath>
      </text>
      <g transform="translate(65, 62)">
        <ellipse
          cx="18"
          cy="24"
          rx="12"
          ry="17"
          transform="rotate(-18 18 24)"
          fill="#FAF7F2"
        />
        <path
          d="M15 9C16 18 14 28 21 38"
          stroke="#1C0E05"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <ellipse
          cx="35"
          cy="30"
          rx="11"
          ry="15"
          transform="rotate(22 35 30)"
          fill="#FAF7F2"
          fillOpacity="0.92"
        />
        <path
          d="M37 16C34 25 36 33 31 43"
          stroke="#1C0E05"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

function SplitWords({
  text,
  className = "",
  immediate = false,
  delay = 0,
}: {
  text: string;
  className?: string;
  immediate?: boolean;
  delay?: number;
}) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const words = useMemo(() => text.trim().split(/\s+/), [text]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const wordEls = el.querySelectorAll<HTMLElement>(".split-word");
    if (!wordEls.length) return;

    if (prefersReduced) {
      gsap.set(wordEls, { opacity: 1, y: 0, clearProps: "transform,opacity" });
      return;
    }

    const ctx = gsap.context(() => {
      if (immediate) {
        gsap.fromTo(
          wordEls,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.06,
            delay,
            ease: "power3.out",
            clearProps: "transform",
          },
        );
      } else {
        gsap.fromTo(
          wordEls,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.055,
            delay,
            ease: "power3.out",
            clearProps: "transform",
            scrollTrigger: {
              trigger: el,
              start: "top 92%",
              once: true,
              invalidateOnRefresh: true,
            },
          },
        );
      }
    }, el);

    return () => ctx.revert();
  }, [text, immediate, delay]);

  return (
    <span ref={containerRef} className={`inline-block ${className}`}>
      {words.map((word, index) => (
        <span
          key={`${word}-${index}`}
          className="split-word inline-block will-change-transform"
        >
          {word}
          {index < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </span>
  );
}

function InstagramIcon({
  className = "w-[1rem] h-[1rem]",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function CoffeeBeanIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 2C7.4 2 4 6.5 4 12s3.4 10 8 10 8-4.5 8-10S16.6 2 12 2zm-.6 16.9c-2.2-.8-3.8-3.7-3.4-6.9.2-1.9 1.1-3.6 2.3-4.8-.6 1.7-.7 3.7 0 5.4.8 1.9 2.2 3.2 1.1 6.3zm2.3-1.4c.5-1.9.1-3.6-.7-5.3-.9-1.9-1.5-3.8-.3-6.6 2.1 1 3.5 3.7 3.2 6.7-.2 2.1-1.1 4-2.2 5.2z" />
    </svg>
  );
}

function CoffeeCursor() {
  const [enabled, setEnabled] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isSuspended, setIsSuspended] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);
  const [isPressed, setIsPressed] = useState(false);
  const [isLightSurface, setIsLightSurface] = useState(false);
  const [ripples, setRipples] = useState<CoffeeRipple[]>([]);

  const rawX = useMotionValue(-180);
  const rawY = useMotionValue(-180);
  const ringX = useSpring(rawX, { stiffness: 360, damping: 28, mass: 0.45 });
  const ringY = useSpring(rawY, { stiffness: 360, damping: 28, mass: 0.45 });
  const isVisibleRef = useRef(false);
  const rippleIdRef = useRef(0);

  useEffect(() => {
    const pointerQuery = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    );
    const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () =>
      setEnabled(pointerQuery.matches && !reducedQuery.matches);
    sync();
    pointerQuery.addEventListener("change", sync);
    reducedQuery.addEventListener("change", sync);
    return () => {
      pointerQuery.removeEventListener("change", sync);
      reducedQuery.removeEventListener("change", sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    const handleMove = (e: PointerEvent) => {
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      if (!isVisibleRef.current) {
        isVisibleRef.current = true;
        setIsVisible(true);
      }
      const target = e.target instanceof Element ? e.target : null;
      const suspended = Boolean(
        target?.closest("input, textarea, select, [contenteditable='true']"),
      );
      setIsSuspended(suspended);
      const interactive = Boolean(
        target?.closest("a, button, [data-cursor-interactive='true']"),
      );
      setIsInteractive(interactive);
      setIsLightSurface(detectLightSurface(target));
    };
    const handleDown = (e: PointerEvent) => {
      setIsPressed(true);
      const target = e.target instanceof Element ? e.target : null;
      const id = ++rippleIdRef.current;
      setRipples((prev) => [
        ...prev.slice(-3),
        { id, x: e.clientX, y: e.clientY, isLight: detectLightSurface(target) },
      ]);
      window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 650);
    };
    const handleUp = () => setIsPressed(false);
    const handleLeave = () => {
      isVisibleRef.current = false;
      setIsVisible(false);
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerdown", handleDown, { passive: true });
    window.addEventListener("pointerup", handleUp, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      document.removeEventListener("mouseleave", handleLeave);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[120] overflow-hidden">
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            initial={{ opacity: 0.45, scale: 0.25 }}
            animate={{ opacity: 0, scale: 2.3 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: EASE_EDITORIAL }}
            style={{ left: r.x, top: r.y }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 w-[2.5rem] h-[2.5rem] rounded-full border-[1px] ${
              r.isLight ? "border-[#9E5A36]" : "border-[#DFA978]"
            }`}
          />
        ))}
      </AnimatePresence>

      <motion.div
        style={{ x: ringX, y: ringY }}
        animate={{
          opacity: isVisible && !isSuspended ? 1 : 0,
          scale: isPressed ? 0.85 : isInteractive ? 1.3 : 1,
        }}
        transition={{ duration: 0.2, ease: EASE_EDITORIAL }}
        className={`absolute -top-[1.15rem] -left-[1.15rem] w-[2.3rem] h-[2.3rem] rounded-full border-[1px] flex items-center justify-center shadow-sm backdrop-blur-[1px] ${
          isLightSurface
            ? "border-[#1C1613]/40 bg-[#FAF7F2]/75 text-[#6F3E24]"
            : "border-[#DFA978]/60 bg-[#120E0B]/60 text-[#DFA978]"
        }`}
      >
        <CoffeeBeanIcon className="w-[0.75rem] h-[0.75rem]" />
      </motion.div>
    </div>
  );
}

function KovaLogo({
  className = "w-[2.25rem] h-[2.25rem]",
}: {
  className?: string;
}) {
  const [imgError, setImgError] = useState(false);

  if (imgError) {
    return (
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        aria-hidden="true"
      >
        <circle
          cx="50"
          cy="50"
          r="46"
          fill="#18120D"
          stroke="#DFA978"
          strokeWidth="3"
        />
        <text
          x="50"
          y="63"
          textAnchor="middle"
          fontFamily="Cormorant Garamond, Georgia, serif"
          fontSize="48"
          fontWeight="700"
          fill="#DFA978"
        >
          K
        </text>
      </svg>
    );
  }

  return (
    <img
      src="/logo.png"
      alt="Logo KOVA Coffee Shop"
      onError={() => setImgError(true)}
      className={`${className} rounded-full object-cover border-[1px] border-[#DFA978]/35 bg-[#120E0B]`}
    />
  );
}

function SafeImage({
  src,
  sources,
  fallbackSrc = UNSPLASH_FALLBACK,
  alt,
  className = "",
  loading = "lazy",
}: {
  src?: string;
  sources?: string[];
  fallbackSrc?: string;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
}) {
  const candidatesKey = useMemo(() => {
    const raw = [
      ...(sources ?? []),
      ...(src ? [src] : []),
      fallbackSrc,
      UNSPLASH_FALLBACK,
    ];
    return Array.from(new Set(raw.filter(Boolean))).join("|");
  }, [sources, src, fallbackSrc]);

  const candidates = useMemo(
    () => (candidatesKey ? candidatesKey.split("|") : []),
    [candidatesKey],
  );

  const [attemptIndex, setAttemptIndex] = useState(0);

  useEffect(() => {
    setAttemptIndex(0);
  }, [candidatesKey]);

  const activeSrc = candidates[attemptIndex];

  if (!activeSrc) {
    return (
      <div
        className={`w-[100%] h-[100%] flex flex-col items-center justify-center bg-[#1C1613] text-[#EAE1D3] p-[1.5rem] text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="font-serif italic text-[1.25rem] text-[#C68B59]">
          KOVA
        </span>
        <span className="mt-[0.25rem] text-[0.6875rem] tracking-[0.2em] uppercase text-[#D6C8B4]/70">
          Medan Barat • North Sumatra
        </span>
      </div>
    );
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      onError={() => setAttemptIndex((prev) => prev + 1)}
      className={className}
    />
  );
}

// ============================================================================
// 3. MAIN PAGE COMPONENT
// ============================================================================

export function App() {
  const [lang, setLang] = useState<Lang>("id");
  const [scrolled, setScrolled] = useState(false);
  const [heroCoffeeIdx, setHeroCoffeeIdx] = useState(0);

  // Day / Night Highlights state + radial expanding background circle state
  const [selectedPillarId, setSelectedPillarId] = useState<string>(
    HIGHLIGHT_PILLARS[0].id,
  );
  const [lightingMood, setLightingMood] = useState<"morning" | "evening">(
    "morning",
  );
  const [baseMood, setBaseMood] = useState<"morning" | "evening">("morning");
  const [moodTransitionKey, setMoodTransitionKey] = useState(0);

  // Menu explorer (tanpa kategori "All", langsung mulai dari "Coffee")
  const [activeCategory, setActiveCategory] = useState<MenuCategory>("Coffee");
  const [previewItemId, setPreviewItemId] = useState<string>(MENU_ITEMS[0].id);

  // Visit / Copy Address state
  const [copied, setCopied] = useState(false);

  const lenisRef = useRef<Lenis | null>(null);
  const heroBgRef = useRef<HTMLDivElement>(null);

  const t = UI_COPY[lang];
  const isEvening = lightingMood === "evening";

  const handleMoodSwitch = (nextMood: "morning" | "evening") => {
    if (nextMood === lightingMood) return;
    setLightingMood(nextMood);
    setMoodTransitionKey((prev) => prev + 1);
  };

  // Lenis smooth scroll tersinkron dengan GSAP ticker & ScrollTrigger
  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (x) => Math.min(1, 1.001 - Math.pow(2, -10 * x)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);

    const updateLenis = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 250);
    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(() => ScrollTrigger.refresh());
    }

    return () => {
      window.clearTimeout(refreshTimer);
      gsap.ticker.remove(updateLenis);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!heroBgRef.current) return;
    const ctx = gsap.context(() => {
      gsap.to(heroBgRef.current, {
        yPercent: 14,
        ease: "none",
        scrollTrigger: {
          trigger: "#home",
          start: "top top",
          end: "bottom top",
          scrub: true,
        },
      });
    });
    return () => ctx.revert();
  }, []);

  // Refresh ScrollTrigger saat tinggi section menu atau mode berubah
  useEffect(() => {
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 140);
    return () => window.clearTimeout(id);
  }, [activeCategory, lightingMood, lang]);

  const scrollToTarget = (selector: string) => {
    const el = document.querySelector(selector);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el as HTMLElement, { offset: -64 });
    } else {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const activePillar =
    HIGHLIGHT_PILLARS.find((p) => p.id === selectedPillarId) ??
    HIGHLIGHT_PILLARS[0];

  const filteredMenu = useMemo(
    () => MENU_ITEMS.filter((item) => item.category === activeCategory),
    [activeCategory],
  );

  // Preload foto kategori aktif + foto fallback kategori
  useEffect(() => {
    const seen = new Set<string>();
    const preloadUrl = (url: string) => {
      if (!url || seen.has(url)) return;
      seen.add(url);
      const img = new Image();
      img.src = url;
    };

    filteredMenu.forEach((item) => {
      getMenuImageSources(item).slice(0, 2).forEach(preloadUrl);
    });
    Object.values(CATEGORY_FALLBACKS).flat().forEach(preloadUrl);
  }, [filteredMenu]);

  const handleSelectCategory = (cat: MenuCategory) => {
    setActiveCategory(cat);
    const firstMatch = MENU_ITEMS.find((m) => m.category === cat);
    if (firstMatch) setPreviewItemId(firstMatch.id);
  };

  const activePreviewItem = useMemo(() => {
    return (
      filteredMenu.find((m) => m.id === previewItemId) ??
      filteredMenu[0] ??
      MENU_ITEMS[0]
    );
  }, [filteredMenu, previewItemId]);

  const activePreviewSources = useMemo(
    () => getMenuImageSources(activePreviewItem),
    [activePreviewItem],
  );

  const activePreviewIndex = Math.max(
    0,
    filteredMenu.findIndex((m) => m.id === activePreviewItem.id),
  );

  // Auto-slide gambar menu perlahan dengan cooldown 1 detik
  useEffect(() => {
    if (filteredMenu.length <= 1) return;
    const timer = window.setTimeout(
      () => {
        const nextIdx = (activePreviewIndex + 1) % filteredMenu.length;
        setPreviewItemId(filteredMenu[nextIdx].id);
      },
      MENU_SLIDE_DURATION_SEC * 1000 + MENU_SLIDE_COOLDOWN_MS,
    );
    return () => window.clearTimeout(timer);
  }, [activePreviewIndex, filteredMenu]);

  const dotWindow = useMemo(() => {
    const count = filteredMenu.length;
    if (count <= 5) return filteredMenu;
    const start = Math.max(0, Math.min(activePreviewIndex - 2, count - 5));
    return filteredMenu.slice(start, start + 5);
  }, [filteredMenu, activePreviewIndex]);

  const stepPreview = (delta: number) => {
    if (filteredMenu.length === 0) return;
    const nextIdx =
      (activePreviewIndex + delta + filteredMenu.length) % filteredMenu.length;
    setPreviewItemId(filteredMenu[nextIdx].id);
  };

  const handleCopyAddress = async () => {
    const ok = await copyTextSafely(
      `${KOVA_INFO.legalName} — ${KOVA_INFO.address} (${KOVA_INFO.googleMapsUrl})`,
    );
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const renderMenuRow = (item: MenuItem, index: number) => {
    const isActivePreview = activePreviewItem.id === item.id;

    return (
      <motion.button
        key={`${activeCategory}-${item.id}`}
        type="button"
        onClick={() => setPreviewItemId(item.id)}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.35,
          delay: Math.min(index * 0.03, 0.24),
          ease: EASE_EDITORIAL,
        }}
        whileHover={{
          x: 5,
          transition: { duration: 0.18, ease: EASE_EDITORIAL },
        }}
        whileTap={{ scale: 0.99 }}
        className={`w-[100%] text-left py-[0.95rem] border-b-[1px] transition-colors duration-200 flex items-start justify-between gap-[0.875rem] group ${
          isActivePreview
            ? "border-[#DFA978]/70 bg-white/5 px-[0.75rem] -mx-[0.75rem] rounded-[4px]"
            : "border-white/10 hover:border-[#DFA978]/50"
        }`}
      >
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-[0.5rem]">
            <span
              className={`text-[0.875rem] sm:text-[0.9375rem] font-semibold uppercase tracking-[0.04em] transition-colors ${
                isActivePreview
                  ? "text-[#DFA978]"
                  : "text-[#FAF7F2] group-hover:text-[#DFA978]"
              }`}
            >
              {item.name}
            </span>
            {item.badge && (
              <span className="text-[0.625rem] uppercase tracking-[0.08em] px-[0.45rem] py-[0.125rem] rounded-full border-[1px] border-[#DFA978]/35 text-[#DFA978] bg-[#DFA978]/10">
                {item.badge}
              </span>
            )}
          </div>
          <p className="mt-[0.25rem] text-[0.78rem] leading-relaxed text-[#D6C8B4]/75 line-clamp-2">
            {item.description[lang]}
          </p>
        </div>

        <span className="text-[0.65rem] font-mono uppercase tracking-wider text-[#D6C8B4]/65 shrink-0 pt-[0.2rem]">
          {getTempDisplay(item.temperature, lang)}
        </span>
      </motion.button>
    );
  };

  return (
    <div className="min-h-screen w-[100vw] overflow-x-clip bg-[#14100D] text-[#FAF7F2] font-sans selection:bg-[#DFA978] selection:text-[#120E0B]">
      <CoffeeCursor />

      {/* ==================== TOP NAVBAR ==================== */}
      <header
        className={`fixed top-0 left-0 right-0 w-[100vw] z-50 transition-all duration-300 ${
          scrolled
            ? "bg-[#120A04]/95 backdrop-blur-md border-b-[1px] border-white/15 shadow-lg py-[0.75rem]"
            : "bg-transparent border-b-[1px] border-transparent py-[1.25rem]"
        }`}
      >
        <div className="w-[92%] md:w-[90%] lg:w-[88%] mx-auto flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr] gap-[0.75rem] lg:gap-[1.25rem]">
          {/* Kiri: Logo & Wordmark KOVA */}
          <button
            type="button"
            onClick={() => scrollToTarget("#home")}
            className="flex items-center justify-start gap-[0.6rem] shrink-0 lg:justify-self-start"
          >
            <KovaLogo className="w-[2.15rem] h-[2.15rem]" />
            <span className="font-['Bebas_Neue',Impact,sans-serif] text-[1.6rem] lg:text-[1.8rem] tracking-[0.14em] text-[#FAF7F2] leading-none pt-[0.1rem]">
              KOVA
            </span>
          </button>

          {/* Tengah: Link Navigasi */}
          <nav className="hidden md:flex items-center justify-center gap-[1.15rem] lg:gap-[2rem] xl:gap-[2.5rem] lg:justify-self-center">
            {(
              [
                ["#home", t.nav.home],
                ["#highlights", t.nav.highlights],
                ["#menu", t.nav.menu],
                ["#reviews", t.nav.reviews],
              ] as [string, string][]
            ).map(([href, label]) => (
              <button
                key={href}
                type="button"
                onClick={() => scrollToTarget(href)}
                className="text-[0.8125rem] lg:text-[0.9375rem] font-medium tracking-[0.04em] text-[#EAE1D3]/95 hover:text-[#DFA978] transition-colors whitespace-nowrap"
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Kanan: Switcher Bahasa + Tombol Lokasi & Menu */}
          <div className="flex items-center justify-end gap-[0.45rem] lg:gap-[0.65rem] shrink-0 lg:justify-self-end">
            <div className="inline-flex rounded-[2px] border-[1px] border-white/20 bg-[#1B1007]/80 p-[0.15rem]">
              {(["id", "en"] as Lang[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={`px-[0.45rem] py-[0.2rem] text-[0.6875rem] font-semibold uppercase tracking-wider transition-colors ${
                    lang === code
                      ? "bg-[#FAF7F2] text-[#120A04]"
                      : "text-[#D6C8B4]/80 hover:text-[#FAF7F2]"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => scrollToTarget("#location")}
              className="hidden sm:inline-flex items-center justify-center bg-[#FAF7F2] hover:bg-[#EADBC7] text-[#120A04] px-[0.8rem] lg:px-[1rem] py-[0.48rem] rounded-[2px] text-[0.75rem] lg:text-[0.8125rem] font-semibold tracking-[0.03em] transition-colors whitespace-nowrap"
            >
              {t.nav.location}
            </button>

            <button
              type="button"
              onClick={() => scrollToTarget("#menu")}
              className="inline-flex items-center justify-center bg-[#C96B1E] hover:bg-[#DD7B29] text-[#FAF7F2] px-[0.9rem] lg:px-[1.1rem] py-[0.48rem] rounded-[2px] text-[0.75rem] lg:text-[0.8125rem] font-semibold tracking-[0.03em] transition-colors whitespace-nowrap"
            >
              {t.hero.ctaMenu}
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* ==================== 1. HERO (FULL-SCREEN SECTION: vw) ==================== */}
        <section
          id="home"
          data-cursor-theme="dark"
          className="relative w-[100vw] min-h-[100svh] flex flex-col justify-between overflow-hidden bg-[#120A04]"
        >
          {/* Radial Studio Spotlight Cokelat-Amber dengan overscan untuk parallax */}
          <div
            ref={heroBgRef}
            aria-hidden="true"
            className="pointer-events-none absolute -top-[15%] left-0 right-0 -bottom-[15%] z-0"
            style={{
              background:
                "radial-gradient(circle at 50% 58%, #8C4A13 0%, #4E2608 32%, #210F05 64%, #0E0703 100%)",
            }}
          />

          {/* Biji Kopi Asli Melayang Kiri Atas, Kanan Atas, Kanan Bawah */}
          <motion.div
            aria-hidden="true"
            animate={{ y: [0, -10, 0], rotate: [-32, -24, -32] }}
            transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none hidden sm:block absolute top-[21%] left-[6%] lg:left-[8%] w-[10%] lg:w-[8.5%] max-w-[7rem] z-[3]"
          >
            <CoffeeBeanFloat id="tl" className="w-[100%] h-auto" />
          </motion.div>

          <motion.div
            aria-hidden="true"
            animate={{ y: [0, 12, 0], rotate: [24, 32, 24] }}
            transition={{ duration: 7.2, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none hidden sm:block absolute top-[17%] right-[6%] lg:right-[9%] w-[9%] lg:w-[7.5%] max-w-[6.2rem] z-[3]"
          >
            <CoffeeBeanFloat id="tr" className="w-[100%] h-auto" />
          </motion.div>

          <motion.div
            aria-hidden="true"
            animate={{ y: [0, -9, 0], rotate: [-16, -8, -16] }}
            transition={{ duration: 5.8, repeat: Infinity, ease: "easeInOut" }}
            className="pointer-events-none hidden md:block absolute bottom-[34%] right-[11%] lg:right-[14%] w-[10%] lg:w-[8.2%] max-w-[6.8rem] z-[4]"
          >
            <CoffeeBeanFloat id="br" className="w-[100%] h-auto" />
          </motion.div>

          {/* Judul Condensed Raksasa di Tengah (Di belakang Gelas Kopi) */}
          <div className="relative z-[2] w-[92%] md:w-[90%] lg:w-[88%] mx-auto pt-[22vw] sm:pt-[13vw] lg:pt-[7vw] text-center select-none">
            <h1 className="font-['Bebas_Neue',Impact,sans-serif] uppercase text-[#FAF7F2] text-[3.85rem] sm:text-[6.25rem] md:text-[7.5rem] lg:text-[9.25rem] xl:text-[10.5rem] leading-[0.86] tracking-[0.01em] drop-shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
              <span className="block">
                <SplitWords text={t.hero.titleLine1} immediate />
              </span>
              <span className="block">
                <SplitWords text={t.hero.titleLine2} immediate delay={0.18} />
              </span>
            </h1>
          </div>

          {/* Gelas Kopi Utama (Center terkunci oleh wrapper luar, tampilan lebih besar & close-up) */}
          <div className="pointer-events-none relative lg:absolute lg:inset-x-0 lg:-bottom-[12svh] xl:-bottom-[13svh] z-[5] -mt-[10vw] sm:-mt-[8vw] lg:mt-0 flex items-end justify-center">
            <motion.div
              initial={{ opacity: 0, y: 40, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.25, ease: EASE_EDITORIAL }}
              className="w-[82%] sm:w-[56%] lg:w-[44%] xl:w-[42%] h-[60svh] sm:h-[68svh] lg:h-[74svh] xl:h-[77svh] flex items-end justify-center origin-bottom"
            >
              {heroCoffeeIdx < HERO_COFFEE_CANDIDATES.length && (
                <img
                  src={HERO_COFFEE_CANDIDATES[heroCoffeeIdx]}
                  alt="Es Kopi Karamel KOVA Coffee Shop"
                  loading="eager"
                  decoding="async"
                  onError={() => setHeroCoffeeIdx((prev) => prev + 1)}
                  className="w-[100%] h-[100%] object-contain object-bottom drop-shadow-[0_24px_48px_rgba(0,0,0,0.72)]"
                />
              )}
            </motion.div>
          </div>

          {/* Gradient gelap tipis di bagian bawah agar teks sudut selalu terbaca jelas */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[18vw] lg:h-[11vw] z-[6] bg-gradient-to-t from-[#0E0703]/90 via-[#0E0703]/45 to-transparent"
          />

          {/* Konten Sudut Bawah: Stempel + Info (Kiri) & Deskripsi + Tombol CTA (Kanan) */}
          <div className="relative lg:absolute lg:bottom-[3.2vw] lg:left-0 lg:right-0 z-[7] w-[92%] md:w-[90%] lg:w-[88%] mx-auto pb-[8vw] sm:pb-[5vw] lg:pb-0 -mt-[4vw] lg:mt-0 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-[1.75rem]">
            {/* Kiri Bawah */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.4,
                ease: EASE_EDITORIAL,
              }}
              className="w-[100%] sm:w-[44%] lg:w-[29%] flex flex-col items-start gap-[1.25rem]"
            >
              <KovaStampBadge className="hidden lg:block w-[42%] max-w-[8.25rem] h-auto ml-[12%] -rotate-6 opacity-95" />

              <div className="flex items-center gap-[1rem] sm:gap-[1.25rem]">
                <div className="pr-[1rem] sm:pr-[1.25rem] border-r-[1px] border-white/25">
                  <p className="text-[0.6875rem] text-[#D6C8B4]/75 tracking-[0.04em]">
                    {t.hero.hoursLabel}
                  </p>
                  <p className="mt-[0.15rem] text-[0.875rem] font-semibold text-[#FAF7F2]">
                    {t.hero.hoursValue}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => scrollToTarget("#location")}
                  className="text-left group"
                >
                  <p className="text-[0.6875rem] text-[#D6C8B4]/75 tracking-[0.04em]">
                    {t.hero.locationLabel}
                  </p>
                  <p className="mt-[0.15rem] text-[0.875rem] font-semibold text-[#FAF7F2] group-hover:text-[#DFA978] transition-colors">
                    {KOVA_INFO.shortAddress}
                  </p>
                </button>
              </div>
            </motion.div>

            {/* Kanan Bawah */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.65,
                delay: 0.48,
                ease: EASE_EDITORIAL,
              }}
              className="w-[100%] sm:w-[44%] lg:w-[26%] flex flex-col items-start sm:items-end lg:items-start text-left sm:text-right lg:text-left"
            >
              <p className="text-[0.82rem] sm:text-[0.875rem] leading-[1.6] text-[#EAE1D3]/85">
                {t.hero.desc}
              </p>

              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => scrollToTarget("#menu")}
                className="mt-[1.1rem] inline-flex items-center gap-[0.6rem] bg-[#C96B1E] hover:bg-[#DD7B29] text-[#FAF7F2] px-[1.35rem] py-[0.75rem] rounded-[2px] text-[0.75rem] font-semibold tracking-[0.06em] uppercase transition-colors shadow-lg"
              >
                <span>{t.hero.ctaMenu}</span>
                <ArrowRight className="w-[0.9rem] h-[0.9rem]" />
              </motion.button>
            </motion.div>
          </div>
        </section>

        {/* ==================== 2. HIGHLIGHTS (FULL-SCREEN SECTION: vw) ==================== */}
        <section
          id="highlights"
          data-cursor-theme={isEvening ? "dark" : "light"}
          className={`relative scroll-mt-[4rem] overflow-hidden w-[100vw] py-[12vw] sm:py-[7vw] lg:py-[5.5vw] ${
            baseMood === "evening" ? "bg-[#17120E]" : "bg-[#FAF7F2]"
          } ${isEvening ? "text-[#F6F1E9]" : "text-[#1C1613]"}`}
        >
          <motion.div
            key={moodTransitionKey}
            aria-hidden="true"
            initial={
              moodTransitionKey === 0
                ? { clipPath: "circle(150% at 50% 50%)" }
                : { clipPath: "circle(0px at 50% 50%)" }
            }
            animate={{ clipPath: "circle(150% at 50% 50%)" }}
            transition={{
              duration: 1.25,
              ease: [0.35, 0, 0.2, 1],
            }}
            onAnimationComplete={() => setBaseMood(lightingMood)}
            className={`pointer-events-none absolute inset-0 z-0 will-change-[clip-path] ${
              isEvening ? "bg-[#17120E]" : "bg-[#FAF7F2]"
            }`}
          />

          <div className="relative z-10 w-[94%] lg:w-[92%] mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-[1.5rem] pb-[2.25rem] sm:pb-[2.75rem]">
              <div className="w-[100%] md:w-[58%]">
                <h2
                  className={`font-serif text-[2rem] sm:text-[2.6rem] lg:text-[3.15rem] font-semibold leading-[1.08] transition-colors duration-700 ${
                    isEvening ? "text-[#FAF7F2]" : "text-[#1C1613]"
                  }`}
                >
                  <SplitWords text={t.highlights.title} />
                </h2>
              </div>

              <div
                className={`grid grid-cols-2 sm:inline-flex w-[100%] sm:w-auto p-[0.25rem] rounded-[4px] border-[1px] shrink-0 transition-colors duration-700 ${
                  isEvening
                    ? "border-white/15 bg-[#221B16]"
                    : "border-[#1C1613]/15 bg-[#EDE6DA]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleMoodSwitch("morning")}
                  className={`inline-flex items-center justify-center gap-[0.45rem] px-[1rem] py-[0.6rem] text-[0.72rem] font-semibold uppercase tracking-wider rounded-[3px] transition-all duration-500 ${
                    !isEvening
                      ? "bg-[#FAF7F2] text-[#1C1613] shadow-sm"
                      : "text-[#D6C8B4]/75 hover:text-[#FAF7F2]"
                  }`}
                >
                  <Sun className="w-[0.875rem] h-[0.875rem] text-[#9E5A36] shrink-0" />
                  <span>{t.highlights.dayBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleMoodSwitch("evening")}
                  className={`inline-flex items-center justify-center gap-[0.45rem] px-[1rem] py-[0.6rem] text-[0.72rem] font-semibold uppercase tracking-wider rounded-[3px] transition-all duration-500 ${
                    isEvening
                      ? "bg-[#17120E] text-[#FAF7F2] border-[1px] border-[#DFA978]/35 shadow-sm"
                      : "text-[#1C1613]/75 hover:text-[#1C1613]"
                  }`}
                >
                  <Moon className="w-[0.875rem] h-[0.875rem] text-[#DFA978] shrink-0" />
                  <span>{t.highlights.nightBtn}</span>
                </button>
              </div>
            </div>

            <div className="w-[100%] grid grid-cols-1 lg:grid-cols-12 gap-[1.5rem] items-stretch">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
                whileHover={{
                  y: -4,
                  transition: { duration: 0.25, ease: EASE_EDITORIAL },
                }}
                className="lg:col-span-8 xl:col-span-9 w-[100%] relative rounded-[8px] overflow-hidden min-h-[85vw] sm:min-h-[54vw] lg:min-h-[44vw] bg-[#120E0B] shadow-2xl"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${activePillar.id}-${lightingMood}`}
                    initial={{ opacity: 0.35, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.25 }}
                    transition={{ duration: 0.65, ease: EASE_EDITORIAL }}
                    className="absolute inset-0"
                  >
                    <SafeImage
                      src={
                        isEvening
                          ? activePillar.eveningImageUrl
                          : activePillar.morningImageUrl
                      }
                      fallbackSrc={activePillar.fallbackImageUrl}
                      alt={`${activePillar.title[lang]} — ${
                        isEvening
                          ? t.highlights.nightLabel
                          : t.highlights.dayLabel
                      }`}
                      loading="eager"
                      className="w-[100%] h-[100%] object-cover"
                    />
                  </motion.div>
                </AnimatePresence>

                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-[65%]"
                  style={{
                    background:
                      "linear-gradient(to top, rgba(14,11,9,0.92) 0%, rgba(14,11,9,0.62) 48%, rgba(14,11,9,0) 100%)",
                  }}
                />

                <div className="relative z-10 h-[100%] min-h-[85vw] sm:min-h-[54vw] lg:min-h-[44vw] flex flex-col justify-end p-[1.5rem] sm:p-[2.5rem] lg:p-[3rem]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={`${activePillar.id}-${lightingMood}-${lang}-copy`}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.4, ease: EASE_EDITORIAL }}
                      className="w-[100%] md:w-[78%]"
                    >
                      <h3 className="font-serif text-[1.85rem] sm:text-[2.4rem] lg:text-[3rem] font-semibold leading-[1.08] text-[#FAF7F2]">
                        {activePillar.title[lang]}
                      </h3>
                      <p className="mt-[0.75rem] text-[0.95rem] sm:text-[1.05rem] leading-relaxed text-[#EAE1D3]/95">
                        {isEvening
                          ? activePillar.eveningAtmosphere[lang]
                          : activePillar.morningAtmosphere[lang]}
                      </p>
                      <p className="mt-[0.625rem] text-[0.875rem] leading-relaxed text-[#D6C8B4]/85">
                        {activePillar.description[lang]}
                      </p>

                      <div className="mt-[1.35rem] flex flex-wrap gap-[0.55rem]">
                        {activePillar.amenities[lang].map((amenity) => (
                          <span
                            key={amenity}
                            className="inline-flex items-center gap-[0.375rem] rounded-full border-[1px] border-white/25 bg-[#120E0B]/60 backdrop-blur-sm px-[0.875rem] py-[0.4rem] text-[0.75rem] font-medium text-[#FAF7F2]"
                          >
                            <Check className="w-[0.75rem] h-[0.75rem] text-[#DFA978]" />
                            {amenity}
                          </span>
                        ))}
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </motion.div>

              <div className="lg:col-span-4 xl:col-span-3 w-[100%] flex flex-col gap-[0.875rem] justify-between">
                {HIGHLIGHT_PILLARS.map((pillar, index) => {
                  const isSelected = pillar.id === activePillar.id;
                  const thumb = isEvening
                    ? pillar.eveningImageUrl
                    : pillar.morningImageUrl;

                  return (
                    <motion.button
                      key={pillar.id}
                      type="button"
                      onClick={() => setSelectedPillarId(pillar.id)}
                      initial={{ opacity: 0, x: 24 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true, amount: "some" }}
                      transition={{
                        duration: 0.48,
                        delay: index * 0.08,
                        ease: EASE_EDITORIAL,
                      }}
                      whileHover={{
                        y: -4,
                        scale: 1.015,
                        transition: { duration: 0.2, ease: EASE_EDITORIAL },
                      }}
                      whileTap={{ scale: 0.99 }}
                      className={`group flex-1 w-[100%] text-left rounded-[6px] border-[1px] p-[0.875rem] flex items-center gap-[0.875rem] transition-colors duration-300 ${
                        isSelected
                          ? isEvening
                            ? "bg-[#241C16] border-[#DFA978]/55 text-[#FAF7F2] shadow-lg"
                            : "bg-[#1C1613] border-[#1C1613] text-[#FAF7F2] shadow-lg"
                          : isEvening
                            ? "bg-[#1F1813]/85 border-white/10 text-[#EAE1D3]/85 hover:border-[#DFA978]/40"
                            : "bg-white/90 border-[#1C1613]/15 text-[#1C1613] hover:border-[#9E5A36]/50"
                      }`}
                    >
                      <div className="w-[26%] sm:w-[22%] lg:w-[30%] aspect-[4/5] rounded-[4px] overflow-hidden shrink-0 bg-[#120E0B]">
                        <SafeImage
                          src={thumb}
                          fallbackSrc={pillar.fallbackImageUrl}
                          alt={pillar.title[lang]}
                          className="w-[100%] h-[100%] object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <span
                          className={`font-mono text-[0.6875rem] tracking-widest ${
                            isSelected ? "text-[#DFA978]" : "text-[#9E5A36]"
                          }`}
                        >
                          {pillar.number}
                        </span>
                        <h4 className="mt-[0.2rem] font-serif text-[1.15rem] sm:text-[1.25rem] font-semibold leading-[1.18]">
                          {pillar.title[lang]}
                        </h4>
                        <p
                          className={`mt-[0.3rem] text-[0.75rem] line-clamp-2 ${
                            isSelected || isEvening
                              ? "text-[#D6C8B4]/75"
                              : "text-[#1C1613]/65"
                          }`}
                        >
                          {pillar.subtitle[lang]}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 3. MENU (FULL-SCREEN SECTION: vw, LAYOUT: %) ==================== */}
        <section
          id="menu"
          data-cursor-theme="dark"
          className="relative scroll-mt-[4rem] w-[100vw] bg-[#1C1815] text-[#FAF7F2] border-t-[1px] border-white/10"
        >
          <div className="w-[100%] flex flex-col lg:flex-row">
            {/* SIDEBAR KIRI KHUSUS MENU */}
            <aside className="w-[100%] lg:w-[24%] xl:w-[19%] shrink-0 bg-[#120E0B] border-b-[1px] lg:border-b-[0px] lg:border-r-[1px] border-white/10 lg:sticky lg:top-[4rem] lg:self-start lg:h-[calc(100svh-4rem)] flex flex-col justify-between z-20">
              <div className="w-[100%] p-[1rem] sm:p-[1.25rem] lg:px-[1.5rem] lg:py-[2rem]">
                <div className="hidden lg:flex items-center gap-[0.625rem] pb-[1.75rem] border-b-[1px] border-white/10">
                  <KovaLogo className="w-[2.2rem] h-[2.2rem]" />
                  <div>
                    <p className="font-serif text-[1.15rem] font-semibold tracking-[0.08em] text-[#FAF7F2] leading-none">
                      KOVA
                    </p>
                    <p className="mt-[0.2rem] text-[0.625rem] uppercase tracking-[0.22em] text-[#DFA978]">
                      {t.menu.sidebarLabel}
                    </p>
                  </div>
                </div>

                <nav
                  aria-label="Kategori Menu KOVA"
                  className="w-[100%] flex lg:flex-col gap-[0.5rem] lg:gap-[0.35rem] overflow-x-auto lg:overflow-visible pb-[0.25rem] lg:pb-0 lg:mt-[1.75rem]"
                >
                  {CATEGORIES.map((category) => {
                    const isActive = activeCategory === category;
                    const count = MENU_ITEMS.filter(
                      (m) => m.category === category,
                    ).length;

                    return (
                      <motion.button
                        key={category}
                        type="button"
                        whileHover={{
                          x: 4,
                          transition: { duration: 0.16, ease: EASE_EDITORIAL },
                        }}
                        onClick={() => handleSelectCategory(category)}
                        className={`shrink-0 lg:w-[100%] flex items-center justify-between gap-[0.625rem] px-[0.875rem] lg:px-[0.5rem] py-[0.55rem] lg:py-[0.65rem] rounded-full lg:rounded-[4px] border-[1px] lg:border-[0px] text-[0.75rem] lg:text-[0.8125rem] font-semibold uppercase tracking-[0.11em] transition-colors ${
                          isActive
                            ? "border-[#DFA978] bg-[#DFA978]/15 lg:bg-transparent text-[#DFA978]"
                            : "border-white/15 text-[#EAE1D3]/75 hover:text-[#FAF7F2]"
                        }`}
                      >
                        <span className="inline-flex items-center gap-[0.55rem]">
                          <span
                            className={`w-[0.6rem] h-[0.6rem] rounded-full border-[2px] transition-all ${
                              isActive
                                ? "border-[#DFA978] bg-[#DFA978]/25 scale-110"
                                : "border-white/25 bg-transparent"
                            }`}
                          />
                          <span className="whitespace-nowrap">{category}</span>
                        </span>
                        <span className="text-[0.6875rem] font-mono text-[#D6C8B4]/55">
                          {count}
                        </span>
                      </motion.button>
                    );
                  })}
                </nav>
              </div>
            </aside>

            {/* AREA KONTEN MENU */}
            <div className="relative w-[100%] lg:w-[76%] xl:w-[81%] overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activePreviewItem.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 0.25 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7 }}
                    className="absolute inset-0 scale-110 blur-[70px]"
                  >
                    <SafeImage
                      sources={activePreviewSources}
                      alt=""
                      loading="eager"
                      className="w-[100%] h-[100%] object-cover"
                    />
                  </motion.div>
                </AnimatePresence>
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(to right, rgba(26,21,18,0.82) 0%, rgba(29,24,21,0.9) 50%, rgba(27,23,20,0.96) 100%)",
                  }}
                />
              </div>

              <div className="relative z-10 w-[100%] px-[5%] sm:px-[4%] xl:px-[5%] py-[8vw] sm:py-[5vw] lg:py-[4vw]">
                <div className="w-[100%] grid grid-cols-1 xl:grid-cols-12 gap-[2.5rem] xl:gap-[3rem] items-start">
                  {/* KOLOM PREVIEW LINGKARAN BERSIH + KONTROL DI BAWAH */}
                  <div className="xl:col-span-5 xl:sticky xl:top-[6rem] w-[100%] flex flex-col items-center text-center">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.94 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true, amount: "some" }}
                      whileHover={{
                        scale: 1.03,
                        transition: {
                          type: "spring",
                          stiffness: 240,
                          damping: 20,
                        },
                      }}
                      className="relative w-[74%] sm:w-[46%] md:w-[42%] xl:w-[78%] aspect-square rounded-full p-[0.45rem] bg-gradient-to-br from-[#DFA978]/55 via-white/10 to-[#9E5A36]/40 shadow-[0_24px_64px_rgba(0,0,0,0.65)]"
                    >
                      <div className="relative w-[100%] h-[100%] rounded-full overflow-hidden bg-[#120E0B]">
                        <AnimatePresence mode="wait">
                          <motion.div
                            key={activePreviewItem.id}
                            initial={{ opacity: 0.3, scale: 1.07 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0.3, scale: 0.98 }}
                            transition={{
                              duration: MENU_SLIDE_DURATION_SEC,
                              ease: EASE_EDITORIAL,
                            }}
                            className="w-[100%] h-[100%]"
                          >
                            <SafeImage
                              sources={activePreviewSources}
                              alt={activePreviewItem.name}
                              loading="eager"
                              className="w-[100%] h-[100%] object-cover object-center"
                            />
                          </motion.div>
                        </AnimatePresence>
                      </div>
                    </motion.div>

                    {/* Kontrol geser & titik di bawah gambar */}
                    {filteredMenu.length > 1 && (
                      <div className="mt-[1.35rem] inline-flex items-center gap-[0.55rem] px-[0.95rem] py-[0.5rem] rounded-full bg-[#120E0B]/85 border-[1px] border-white/15">
                        <button
                          type="button"
                          aria-label="Sebelumnya"
                          onClick={() => stepPreview(-1)}
                          className="text-[#FAF7F2]/80 hover:text-[#DFA978] transition-colors"
                        >
                          <ChevronLeft className="w-[0.95rem] h-[0.95rem]" />
                        </button>
                        <div className="flex items-center gap-[0.4rem]">
                          {dotWindow.map((dotItem) => {
                            const active = dotItem.id === activePreviewItem.id;
                            return (
                              <button
                                key={dotItem.id}
                                type="button"
                                aria-label={dotItem.name}
                                onClick={() => setPreviewItemId(dotItem.id)}
                                className={`rounded-full transition-all duration-300 ${
                                  active
                                    ? "w-[0.7rem] h-[0.7rem] bg-[#DFA978]"
                                    : "w-[0.45rem] h-[0.45rem] bg-white/60 hover:bg-white"
                                }`}
                              />
                            );
                          })}
                        </div>
                        <button
                          type="button"
                          aria-label="Berikutnya"
                          onClick={() => stepPreview(1)}
                          className="text-[#FAF7F2]/80 hover:text-[#DFA978] transition-colors"
                        >
                          <ChevronRight className="w-[0.95rem] h-[0.95rem]" />
                        </button>
                      </div>
                    )}

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${activePreviewItem.id}-${lang}-meta`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.3 }}
                        className="mt-[1.35rem] w-[100%] sm:w-[82%]"
                      >
                        <p className="text-[0.6875rem] font-mono uppercase tracking-[0.2em] text-[#DFA978]">
                          {activePreviewItem.category} •{" "}
                          {getTempDisplay(activePreviewItem.temperature, lang)}
                        </p>
                        <h3 className="mt-[0.35rem] font-serif text-[1.65rem] sm:text-[1.9rem] lg:text-[2.15rem] font-semibold uppercase tracking-[0.04em] text-[#FAF7F2] leading-[1.15]">
                          {activePreviewItem.name}
                        </h3>
                        <p className="mt-[0.6rem] text-[0.875rem] leading-relaxed text-[#EAE1D3]/80">
                          {activePreviewItem.description[lang]}
                        </p>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* KOLOM LIST MENU PER KATEGORI */}
                  <div className="xl:col-span-7 w-[100%]">
                    <div className="w-[100%] flex items-end justify-between pb-[0.75rem] border-b-[2px] border-[#FAF7F2]/80">
                      <h3 className="font-serif text-[1.85rem] font-semibold uppercase tracking-[0.06em] text-[#FAF7F2]">
                        <SplitWords text={activeCategory} immediate />
                      </h3>
                      <span className="text-[0.75rem] font-mono text-[#DFA978]">
                        {filteredMenu.length} menu
                      </span>
                    </div>
                    <div className="mt-[0.35rem] w-[100%] grid grid-cols-1 md:grid-cols-2 gap-x-[2.25rem]">
                      {filteredMenu.map((item, idx) =>
                        renderMenuRow(item, idx),
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ==================== 4. GOOGLE REVIEW (FULL-SCREEN SECTION: vw) ==================== */}
        <section
          id="reviews"
          data-cursor-theme="light"
          className="scroll-mt-[4rem] w-[100vw] py-[12vw] sm:py-[7vw] lg:py-[5.5vw] bg-[#F6F1E9] text-[#1C1613]"
        >
          <div className="w-[92%] md:w-[90%] lg:w-[88%] mx-auto">
            <div className="text-center w-[100%] sm:w-[70%] lg:w-[50%] mx-auto">
              <h2 className="font-serif text-[2.35rem] sm:text-[2.95rem] lg:text-[3.5rem] font-semibold leading-[1.08] text-[#1C1613]">
                <SplitWords text={t.reviews.title} />
              </h2>
              <div className="mt-[1.1rem] mx-auto w-[12%] h-[2px] bg-[#9E5A36]" />

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                whileHover={{
                  y: -2,
                  transition: { duration: 0.2, ease: EASE_EDITORIAL },
                }}
                transition={{ duration: 0.45, ease: EASE_EDITORIAL }}
                className="mt-[1.5rem] inline-flex flex-wrap items-center justify-center gap-[0.85rem] rounded-full bg-white border-[1px] border-[#1C1613]/15 px-[1.35rem] py-[0.65rem] shadow-sm"
              >
                <div className="flex items-center gap-[0.2rem]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-[1rem] h-[1rem] ${
                        i < 4
                          ? "fill-[#C68B59] text-[#C68B59]"
                          : "fill-[#C68B59]/25 text-[#C68B59]"
                      }`}
                    />
                  ))}
                </div>
                <span className="font-serif text-[1.4rem] font-semibold leading-none text-[#1C1613]">
                  {lang === "id" ? KOVA_INFO.rating : KOVA_INFO.ratingEn} / 5
                </span>
                <span className="text-[0.78rem] text-[#1C1613]/65">
                  ({KOVA_INFO.reviewCount} {t.reviews.reviewsUnit})
                </span>
              </motion.div>
            </div>

            <div className="mt-[3rem] w-[100%] grid grid-cols-1 md:grid-cols-3 gap-[1.5rem]">
              {GOOGLE_REVIEWS.map((review, index) => (
                <motion.article
                  key={review.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: "some" }}
                  transition={{
                    duration: 0.52,
                    delay: index * 0.08,
                    ease: EASE_EDITORIAL,
                  }}
                  whileHover={{
                    y: -7,
                    boxShadow: "0 20px 40px -16px rgba(28, 22, 19, 0.24)",
                    transition: { duration: 0.22, ease: EASE_EDITORIAL },
                  }}
                  className="w-[100%] p-[1.85rem] bg-white rounded-[8px] border-[1px] border-[#1C1613]/10 border-t-[3px] border-t-[#9E5A36] shadow-md flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-[0.2rem]">
                        {Array.from({ length: review.rating }).map((_, idx) => (
                          <Star
                            key={idx}
                            className="w-[0.95rem] h-[0.95rem] fill-[#C68B59] text-[#C68B59]"
                          />
                        ))}
                      </div>
                      <Quote className="w-[1.35rem] h-[1.35rem] text-[#9E5A36]/30" />
                    </div>
                    <p className="mt-[1.25rem] text-[0.95rem] leading-[1.72] text-[#1C1613]/85">
                      “{review.quote[lang]}”
                    </p>
                  </div>

                  <div className="mt-[1.75rem] pt-[1rem] border-t-[1px] border-[#1C1613]/10 flex items-center gap-[0.75rem]">
                    <div className="w-[2.45rem] h-[2.45rem] rounded-full bg-[#1C1613] text-[#DFA978] font-serif text-[0.95rem] font-semibold flex items-center justify-center shrink-0">
                      {getAuthorInitials(review.author)}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-[0.9rem] text-[#1C1613] truncate">
                        {review.author}
                      </p>
                      <p className="text-[0.72rem] text-[#1C1613]/60">
                        {review.meta[lang]} • {review.date[lang]}
                      </p>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>

            <div className="mt-[2.5rem] text-center">
              <motion.a
                href={KOVA_INFO.googleMapsUrl}
                target="_blank"
                rel="noreferrer"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.98 }}
                className="inline-flex items-center gap-[0.5rem] rounded-[4px] bg-[#1C1613] hover:bg-[#9E5A36] text-[#FAF7F2] px-[1.5rem] py-[0.8rem] text-[0.75rem] font-semibold uppercase tracking-[0.15em] transition-colors shadow-sm"
              >
                <span>{t.reviews.openMaps}</span>
                <ExternalLink className="w-[0.85rem] h-[0.85rem]" />
              </motion.a>
            </div>
          </div>
        </section>

        {/* ==================== 5. LOCATION (FULL-SCREEN SECTION: vw) ==================== */}
        <section
          id="location"
          data-cursor-theme="dark"
          className="scroll-mt-[4rem] w-[100vw] py-[12vw] sm:py-[7vw] lg:py-[5.5vw] bg-[#14100D] text-[#FAF7F2] border-t-[1px] border-white/10"
        >
          <div className="w-[92%] md:w-[90%] lg:w-[88%] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-[2.5rem] lg:gap-[3.5rem] items-stretch">
            {/* Info Lokasi */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.55, ease: EASE_EDITORIAL }}
              className="lg:col-span-5 w-[100%] flex flex-col justify-center space-y-[1.75rem]"
            >
              <div>
                <p className="text-[0.72rem] font-semibold uppercase tracking-[0.2em] text-[#DFA978]">
                  {t.visit.eyebrow}
                </p>
                <h2 className="mt-[0.5rem] font-serif text-[2rem] sm:text-[2.45rem] lg:text-[2.85rem] font-semibold leading-[1.1] text-[#FAF7F2]">
                  <SplitWords text={t.visit.title} />
                </h2>
                <p className="mt-[0.875rem] text-[0.92rem] leading-relaxed text-[#D6C8B4]/80">
                  {t.visit.subtitle}
                </p>
              </div>

              <div className="space-y-[1.25rem] border-t-[1px] border-white/15 pt-[1.5rem]">
                <div className="flex gap-[0.875rem]">
                  <MapPin className="w-[1.1rem] h-[1.1rem] text-[#DFA978] shrink-0 mt-[0.2rem]" />
                  <div>
                    <p className="text-[0.72rem] uppercase tracking-widest text-[#D6C8B4]/65">
                      {t.visit.addressTitle}
                    </p>
                    <p className="mt-[0.25rem] text-[0.92rem] leading-relaxed text-[#FAF7F2]">
                      {KOVA_INFO.address}
                    </p>
                    <div className="mt-[0.85rem] flex flex-wrap gap-[0.5rem]">
                      <motion.button
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={handleCopyAddress}
                        className="inline-flex items-center gap-[0.4rem] border-[1px] border-white/20 px-[0.85rem] py-[0.5rem] text-[0.72rem] font-medium hover:border-[#DFA978] hover:text-[#DFA978] transition-colors"
                      >
                        {copied ? (
                          <Check className="w-[0.8rem] h-[0.8rem] text-[#DFA978]" />
                        ) : (
                          <Copy className="w-[0.8rem] h-[0.8rem]" />
                        )}
                        <span>
                          {copied ? t.visit.copied : t.visit.copyAddress}
                        </span>
                      </motion.button>
                      <motion.a
                        href={KOVA_INFO.googleMapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        className="inline-flex items-center gap-[0.4rem] bg-[#9E5A36] hover:bg-[#B46B43] px-[0.95rem] py-[0.5rem] text-[0.72rem] font-semibold uppercase tracking-wider text-[#FAF7F2] transition-colors"
                      >
                        <Navigation className="w-[0.8rem] h-[0.8rem]" />
                        <span>{t.visit.openMaps}</span>
                      </motion.a>
                    </div>
                  </div>
                </div>

                <div className="flex gap-[0.875rem]">
                  <Clock className="w-[1.1rem] h-[1.1rem] text-[#DFA978] shrink-0 mt-[0.2rem]" />
                  <div>
                    <p className="text-[0.72rem] uppercase tracking-widest text-[#D6C8B4]/65">
                      {t.visit.hoursTitle}
                    </p>
                    <p className="mt-[0.2rem] text-[0.92rem] text-[#FAF7F2]">
                      {KOVA_INFO.openingHours[lang]}
                    </p>
                    <p className="mt-[0.2rem] text-[0.78rem] text-[#D6C8B4]/75">
                      {KOVA_INFO.priceRangeLabel[lang]}
                    </p>
                  </div>
                </div>

                <div className="flex gap-[0.875rem]">
                  <Calendar className="w-[1.1rem] h-[1.1rem] text-[#DFA978] shrink-0 mt-[0.2rem]" />
                  <div>
                    <p className="text-[0.72rem] uppercase tracking-widest text-[#D6C8B4]/65">
                      {t.visit.coordTitle}
                    </p>
                    <p className="mt-[0.2rem] font-mono text-[0.82rem] text-[#D6C8B4]/85">
                      {KOVA_INFO.coordinates.label}
                    </p>
                    <p className="text-[0.78rem] text-[#D6C8B4]/65">
                      {KOVA_INFO.plusCode}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Google Maps Embed */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: "some" }}
              transition={{ duration: 0.6, delay: 0.1, ease: EASE_EDITORIAL }}
              whileHover={{
                y: -4,
                transition: { duration: 0.25, ease: EASE_EDITORIAL },
              }}
              className="lg:col-span-7 w-[100%] h-[65vw] sm:h-[42vw] lg:h-[100%] lg:min-h-[34vw] rounded-[8px] overflow-hidden border-[1px] border-white/15 bg-[#1D1713] shadow-2xl"
            >
              <iframe
                title={t.visit.mapTitle}
                src={KOVA_INFO.googleMapsEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
                className="w-[100%] h-[100%] border-[0px]"
              />
            </motion.div>
          </div>
        </section>
      </main>

      {/* ==================== 6. FOOTER ==================== */}
      <footer className="w-[100vw] bg-[#0F0C0A] border-t-[1px] border-white/10 py-[6vw] sm:py-[3.5vw] lg:py-[2.5vw] text-[#D6C8B4]/75">
        <div className="w-[92%] md:w-[90%] lg:w-[88%] mx-auto flex flex-col sm:flex-row items-center justify-between gap-[1rem] text-center sm:text-left">
          <div className="flex items-center gap-[0.625rem]">
            <KovaLogo className="w-[1.9rem] h-[1.9rem]" />
            <div>
              <p className="font-serif text-[1.1rem] text-[#FAF7F2] font-semibold">
                {KOVA_INFO.legalName}
              </p>
              <p className="text-[0.72rem]">{t.footer.tagline}</p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-[0.75rem] sm:gap-[1.25rem]">
            <a
              href={KOVA_INFO.socials.instagramUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-[0.4rem] border-[1px] border-white/20 px-[0.8rem] py-[0.4rem] rounded-[2px] text-[0.7rem] font-medium uppercase tracking-[0.12em] text-[#FAF7F2] hover:border-[#DFA978] hover:text-[#DFA978] transition-colors"
            >
              <InstagramIcon className="w-[0.85rem] h-[0.85rem]" />
              <span>{KOVA_INFO.socials.instagram}</span>
            </a>
            <p className="text-[0.72rem]">{t.footer.rights}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;