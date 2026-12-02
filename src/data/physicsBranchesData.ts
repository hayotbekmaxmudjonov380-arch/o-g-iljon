import type {
  PhysicsExercise,
  PhysicsFormula,
  TheoryTopic,
} from '../types/fizlab';
import { GRADE_7_CURRICULUM, type GradeChapter } from './grade7Curriculum';
import { GRADE_8_CURRICULUM } from './grade8Curriculum';
import { GRADE_9_CURRICULUM } from './grade9Curriculum';
import { GRADE_10_CURRICULUM } from './grade10Curriculum';
import { GRADE_11_CURRICULUM } from './grade11Curriculum';
import { GRADE_9_TEST_CHAPTERS, type Grade9TestChapter } from './grade9TestsData';
import { PRACTICAL_LABS } from './practicalLabsData';
import {
  PHYSICS_EXERCISES,
  PHYSICS_FORMULAS,
  THEORY_TOPICS,
} from './molecularPhysicsData';

export type PhysicsBranchId =
  | 'mexanika'
  | 'molekulyar'
  | 'elektr'
  | 'optika'
  | 'atom'
  | 'boshqa';

export type BranchModuleId = 'nazariya' | 'amaliy' | 'tajriba' | 'testlar';
export type TajribaMode = 'opisaniya' | 'bajarish';

export type BenchExperimentKind =
  | 'mexanika-pendulum'
  | 'mexanika-hooke'
  | 'elektr-ohm'
  | 'atom-photoelectric'
  | 'atom-decay';

export type BranchExperimentExecution =
  | { kind: 'practical-lab'; practicalId: 'molecule-size' | 'heat-equilibrium' }
  | { kind: 'molecular-3d'; labId: 'gas-laws' | 'brownian' | 'states' | 'maxwell' }
  | { kind: 'chapter-3d'; chapterId: string }
  | { kind: 'bench'; benchId: BenchExperimentKind };

export interface BranchExperimentSpec {
  id: string;
  code: string;
  title: string;
  shortTitle: string;
  goal: string;
  formula: string;
  theory: string[];
  equipment: string[];
  steps: string[];
  conclusion: string;
  execution: BranchExperimentExecution;
}

export interface BranchCurriculumGroup {
  gradeLabel: string;
  gradeNumber: 7 | 8 | 9 | 10 | 11;
  chapters: GradeChapter[];
}

export interface PhysicsBranchMeta {
  id: PhysicsBranchId;
  orderLabel: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  accentHex: string;
  highlights: string[];
}

export const PHYSICS_BRANCHES: readonly PhysicsBranchMeta[] = [
  {
    id: 'mexanika',
    orderLabel: '01',
    title: 'Mexanika',
    shortTitle: 'Mexanika',
    subtitle: 'Kinematika, dinamika, saqlanish qonunlari va mexanik tebranishlar',
    accentHex: '#2563EB',
    highlights: ['7 va 10-sinf', 'Mayatnik & Guk stendi', 'Nazariya · Tajriba · Test'],
  },
  {
    id: 'molekulyar',
    orderLabel: '02',
    title: 'Molekulyar fizika',
    shortTitle: 'Molekulyar fizika',
    subtitle: 'MKN asoslari, ideal gaz qonunlari, termodinamika va agregat holatlar',
    accentHex: '#1D4ED8',
    highlights: ['3D WebGL laboratoriya', 'Moy plyonkasi 3D', '400+ test savollari'],
  },
  {
    id: 'elektr',
    orderLabel: '03',
    title: 'Elektr va magnetizm',
    shortTitle: 'Elektr va magnetizm',
    subtitle: 'Elektrostatika, o‘zgarmas tok, Om qonuni va elektromagnit induksiya',
    accentHex: '#B45309',
    highlights: ['8, 10 va 11-sinf', 'Zanjir & Om stendi', 'Nazariya · Tajriba · Test'],
  },
  {
    id: 'optika',
    orderLabel: '04',
    title: 'Optika',
    shortTitle: 'Optika',
    subtitle: 'Yorug‘likning sinishi, prizma, linzalar va to‘lqin optikasi',
    accentHex: '#0284C7',
    highlights: ['V bob 3D simulyatsiya', 'Snell & Linza 3D', '100+ test savollari'],
  },
  {
    id: 'atom',
    orderLabel: '05',
    title: 'Atom va yadro fizikasi',
    shortTitle: 'Atom va yadro',
    subtitle: 'Fotoeffekt, Bor atom modeli, radioaktiv yemirilish va yadro energiyasi',
    accentHex: '#DC2626',
    highlights: ['11-sinf Kvant bo‘limi', 'Fotoeffekt stendi', 'Nazariya · Tajriba · Test'],
  },
  {
    id: 'boshqa',
    orderLabel: '06',
    title: 'Boshqa',
    shortTitle: 'Boshqa',
    subtitle: 'Kutubxona (PDF darsliklar), Basic_Fizika AI ustoz, Gelioenergetika va Nisbiylik',
    accentHex: '#3B82F6',
    highlights: ['Kutubxona 7–11', 'Gemini AI ustoz', 'VI bob 3D Quyosh'],
  },
] as const;

export const BRANCH_MODULES: readonly {
  id: BranchModuleId;
  orderLabel: string;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'nazariya',
    orderLabel: '01',
    title: 'Nazariya',
    subtitle: 'Mavzular mundarijasi, qonunlar, asosiy formulalar va konspektlar',
  },
  {
    id: 'amaliy',
    orderLabel: '02',
    title: 'Amaliy mashg‘ulot',
    subtitle: 'Interaktiv formula kalkulyatori va masalalarni bosqichma-bosqich yechish',
  },
  {
    id: 'tajriba',
    orderLabel: '03',
    title: 'Tajriba',
    subtitle: 'Tajriba opisaniyasi (tavsifi) hamda amaliy 3D / interaktiv bajarish',
  },
  {
    id: 'testlar',
    orderLabel: '04',
    title: 'Testlar',
    subtitle: 'Mavzular bo‘yicha nazorat testlari, avtomatik baholash va tahlil',
  },
] as const;

const g7AllChapters: GradeChapter[] = GRADE_7_CURRICULUM.parts.flatMap(
  (part) => part.chapters
);
const g8Chapters: GradeChapter[] = GRADE_8_CURRICULUM.chapters;
const g9Chapters: GradeChapter[] = GRADE_9_CURRICULUM.parts.flatMap(
  (part) => part.chapters
);
const g10Chapters: GradeChapter[] = GRADE_10_CURRICULUM.chapters;
const g11Chapters: GradeChapter[] = GRADE_11_CURRICULUM.chapters;

export const BRANCH_CURRICULA: Record<PhysicsBranchId, BranchCurriculumGroup[]> = {
  mexanika: [
    {
      gradeLabel: '7-sinf · Kinematika, Dinamika va Saqlanish qonunlari',
      gradeNumber: 7,
      chapters: g7AllChapters,
    },
    {
      gradeLabel: '10-sinf · Mexanika va Tebranishlar (I–V bob)',
      gradeNumber: 10,
      chapters: g10Chapters.slice(0, 5),
    },
  ],
  molekulyar: [
    {
      gradeLabel: '9-sinf · Molekulyar fizika va Termodinamika (I–IV bob)',
      gradeNumber: 9,
      chapters: g9Chapters.slice(0, 4),
    },
    {
      gradeLabel: '10-sinf · Termodinamika asoslari (VI bob)',
      gradeNumber: 10,
      chapters: g10Chapters.slice(5, 6),
    },
  ],
  elektr: [
    {
      gradeLabel: '8-sinf · Elektr zaryad, Tok va Magnit hodisalari',
      gradeNumber: 8,
      chapters: g8Chapters,
    },
    {
      gradeLabel: '10-sinf · Elektrodinamika va O‘zgarmas tok (VII–IX bob)',
      gradeNumber: 10,
      chapters: g10Chapters.slice(6, 9),
    },
    {
      gradeLabel: '11-sinf · Magnit maydon va Induksiya (I–III bob)',
      gradeNumber: 11,
      chapters: g11Chapters.slice(0, 3),
    },
  ],
  optika: [
    {
      gradeLabel: '9-sinf · Geometrik optika va optik asboblar (V bob)',
      gradeNumber: 9,
      chapters: g9Chapters.slice(4, 5),
    },
    {
      gradeLabel: '11-sinf · Elektromagnit to‘lqinlar va to‘lqin optikasi (IV bob)',
      gradeNumber: 11,
      chapters: g11Chapters.slice(3, 4),
    },
  ],
  atom: [
    {
      gradeLabel: '11-sinf · Kvant fizikasi, Atom va Yadro (VI bob)',
      gradeNumber: 11,
      chapters: g11Chapters.slice(5, 6),
    },
  ],
  boshqa: [
    {
      gradeLabel: '9-sinf · Geliotexnika va Olam manzarasi (VI bob)',
      gradeNumber: 9,
      chapters: g9Chapters.slice(5, 6),
    },
    {
      gradeLabel: '11-sinf · Nisbiylik nazariyasi (V bob)',
      gradeNumber: 11,
      chapters: g11Chapters.slice(4, 5),
    },
  ],
};

export const BRANCH_THEORY_NOTES: Record<PhysicsBranchId, TheoryTopic[]> = {
  mexanika: [
    {
      id: 'mex-kinematika',
      chapterLabel: 'Mexanika · Kinematika',
      title: 'To‘g‘ri chiziqli tekis va tekis o‘zgaruvchan harakat',
      subtitle: 'Koordinata, tezlik, tezlanish va bosib o‘tilgan yo‘l tenglamalari',
      readTime: '5 daqiqa',
      relatedLab: 'gas-laws',
      summary:
        'Mexanik harakat jismning fazodagi vaziyatining vaqt o‘tishi bilan boshqa jismlarga nisbatan o‘zgarishidir. Kinematika harakatni uning sabablaridan qat’i nazar geometrik nuqtai nazardan tavsiflaydi.',
      keyEquations: [
        { expression: 'v = v₀ + a·t', meaning: 'Tekis tezlanuvchan harakatda oniy tezlik' },
        { expression: 'S = v₀·t + (a·t²)/2', meaning: 'Bosib o‘tilgan yo‘l formulasi' },
        { expression: 'aₘ = v² / R', meaning: 'Aylanma harakatda markazga intilma tezlanish' },
      ],
      principles: [
        {
          heading: '1. Harakat nisbiyligi',
          body: 'Biror jismning trayektoriyasi, yo‘li va tezligi tanlangan sanoq sistemasiga bog‘liq.',
        },
        {
          heading: '2. Erkin tushish tezlanishi',
          body: 'Havoning qarshiligi bo‘lmaganda barcha jismlar Yer sirti yaqinida g ≈ 9,81 m/s² doimiy tezlanish bilan tushadi.',
        },
      ],
      experimentTip:
        'Tajriba bo‘limida matematik mayatnik uzunligini o‘zgartirib, erkin tushish tezlanishi g ni o‘lchab ko‘ring.',
      schematicType: 'mkn-pressure',
    },
    {
      id: 'mex-dinamika',
      chapterLabel: 'Mexanika · Dinamika va Saqlanish',
      title: 'Nyuton qonunlari, Guk qonuni va mexanik energiya',
      subtitle: 'Kuch, massa, elastiklik hamda impuls va energiyaning saqlanish qonunlari',
      readTime: '6 daqiqa',
      relatedLab: 'gas-laws',
      summary:
        'Dinamika jismlar harakatining vujudga kelish va o‘zgarish sabablarini — kuch va massaning rolini o‘rganadi. Yopiq sistemada to‘liq mexanik energiya va impuls o‘zgarmas saqlanadi.',
      keyEquations: [
        { expression: 'F = m · a', meaning: 'Nyutonning ikkinchi qonuni' },
        { expression: 'Fₑ = k · x', meaning: 'Guk qonuni — prujina elastiklik kuchi' },
        { expression: 'E = m·v²/2 + m·g·h', meaning: 'To‘liq mexanik energiya' },
      ],
      principles: [
        {
          heading: 'Inersiya va massa',
          body: 'Jismning o‘z tezligini saqlash xususiyati inertlik, uning miqdoriy o‘lchovi esa massa deyiladi.',
        },
        {
          heading: 'Energiyaning saqlanishi',
          body: 'Ishqalanish bo‘lmaganda potensial va kinetik energiyalar o‘zaro bir-biriga to‘liq aylanadi.',
        },
      ],
      experimentTip:
        'Prujina bikirligini aniqlash stendida yuk massasini oshirib cho‘zilish Δx bilan bog‘liqlikni tekshiring.',
      schematicType: 'isoprocesses',
    },
  ],
  molekulyar: THEORY_TOPICS,
  elektr: [
    {
      id: 'el-om-qonuni',
      chapterLabel: 'Elektr va magnetizm · O‘zgarmas tok',
      title: 'Elektr maydon, kuchlanish va zanjir uchun Om qonuni',
      subtitle: 'Kulon qonuni, tok kuchi, qarshilik hamda ketma-ket va parallel ulash',
      readTime: '6 daqiqa',
      relatedLab: 'gas-laws',
      summary:
        'Elektr toki zaryadlangan zarralarning tartibli harakatidir. Metall o‘tkazgichda tok kuchi uchlaridagi kuchlanishga to‘g‘ri, qarshilikka esa teskari proporsionaldir.',
      keyEquations: [
        { expression: 'I = U / R', meaning: 'Zanjirning bir qismi uchun Om qonuni' },
        { expression: 'R = ρ · l / S', meaning: 'O‘tkazgich qarshiligining geometriyaga bog‘liqligi' },
        { expression: 'P = U · I = I² · R', meaning: 'Elektr tokining quvvati va Joul–Lens issiqligi' },
      ],
      principles: [
        {
          heading: 'Ketma-ket ulash',
          body: 'Iste’molchilardan bir xil tok o‘tadi (I = const), umumiy qarshilik qo‘shiladi: R = R₁ + R₂.',
        },
        {
          heading: 'Parallel ulash',
          body: 'Tarmoqlarda kuchlanish bir xil (U = const), umumiy o‘tkazuvchanlik ortadi: 1/R = 1/R₁ + 1/R₂.',
        },
      ],
      experimentTip:
        'Tajriba -> Bajarish bo‘limida kuchlanish va qarshilikni o‘zgartirib ampermetr ko‘rsatkichini kuzating.',
      schematicType: 'mkn-pressure',
    },
  ],
  optika: [
    {
      id: 'opt-geometrik',
      chapterLabel: 'Optika · Geometrik va To‘lqin optikasi',
      title: 'Yorug‘likning qaytishi, sinishi va yupqa linza formulasi',
      subtitle: 'Snell qonuni, to‘la ichki qaytish burchagi hamda yig‘uvchi linza',
      readTime: '5 daqiqa',
      relatedLab: 'gas-laws',
      summary:
        'Yorug‘lik bir jinsli muhitda to‘g‘ri chiziq bo‘ylab tarqaladi. Ikki muhit chegarasida yorug‘lik qisman qaytadi va sinish ko‘rsatkichi n ga ko‘ra yo‘nalishini o‘zgartiradi.',
      keyEquations: [
        { expression: 'n₁ · sin(α) = n₂ · sin(γ)', meaning: 'Snell — yorug‘lik sinish qonuni' },
        { expression: 'sin(α₀) = 1 / n', meaning: 'To‘la ichki qaytishning chegaraviy burchagi' },
        { expression: '1/F = 1/d + 1/f', meaning: 'Yupqa linza formulasi' },
      ],
      principles: [
        {
          heading: 'Optik zichlik va sinish',
          body: 'Nur optik zichroq muhitga o‘tganda normalga yaqinlashadi, siyrakroq muhitda esa uzoqlashadi.',
        },
        {
          heading: 'To‘la ichki qaytish',
          body: 'Optik tolali aloqada yorug‘lik chegaraviy burchakdan katta burchakda tushib, yo‘qotishsiz qaytadi.',
        },
      ],
      experimentTip:
        'Optika tajribasida 3D Snell nurlari va optik prizmani real vaqtda aylantirib sinab ko‘ring.',
      schematicType: 'isoprocesses',
    },
  ],
  atom: [
    {
      id: 'atom-kvant',
      chapterLabel: 'Atom va yadro · Kvant fizikasi',
      title: 'Fotoelektr effekt, Bor postulatlari va radioaktivlik',
      subtitle: 'Eynshteyn fotoeffekt tenglamasi, foton energiyasi va yarim yemirilish davri',
      readTime: '6 daqiqa',
      relatedLab: 'maxwell',
      summary:
        'Kvant fizikasi mikrodunyo qonuniyatlarini — yorug‘lik kvantlari (fotonlar), atomning energetik sathlari va yadro reaksiyalarini tushuntiradi.',
      keyEquations: [
        { expression: 'h·ν = A_chiq + E_k,max', meaning: 'Eynshteynning fotoeffekt tenglamasi' },
        { expression: 'E = h·ν = h·c / λ', meaning: 'Foton energiyasi (h = 6,626×10⁻³⁴ J·s)' },
        { expression: 'N(t) = N₀ · 2^(-t / T)', meaning: 'Radioaktiv yemirilish qonuni' },
      ],
      principles: [
        {
          heading: 'Qizil chegara',
          body: 'Fotoeffekt sodir bo‘lishi uchun foton energiyasi elektronning metalldan chiqish ishidan katta bo‘lishi shart.',
        },
        {
          heading: 'Yarim yemirilish davri T',
          body: 'Har bir T vaqt oralig‘ida radioaktiv yadrolarning yarmi parchalanib boshqa elementga aylanadi.',
        },
      ],
      experimentTip:
        'Tajriba bo‘limida katod materialini va yorug‘lik to‘lqin uzunligini o‘zgartirib elektronlar uchib chiqishini tekshiring.',
      schematicType: 'kinetic-temp',
    },
  ],
  boshqa: [
    {
      id: 'boshqa-gelio',
      chapterLabel: 'Geliotexnika · Nisbiylik',
      title: 'Quyosh energetikasi va maxsus nisbiylik asoslari',
      subtitle: 'Quyosh nurlanish oqimi, FIK hamda Eynshteyn massa-energiya bog‘lanishi',
      readTime: '5 daqiqa',
      relatedLab: 'states',
      summary:
        'Zamonaviy fizika qayta tiklanuvchi quyosh energiyasi texnologiyalarini hamda katta tezliklarda vaqt va fazoning relyativistik xossalarini o‘z ichiga oladi.',
      keyEquations: [
        { expression: 'P = I · S · η · cos(θ)', meaning: 'Quyosh paneli elektr quvvati' },
        { expression: 'E = m · c²', meaning: 'Eynshteyn energiya va massa ekvivalentligi' },
      ],
      principles: [
        {
          heading: 'Kosinus qonuni',
          body: 'Quyosh nurlari panel sirtiga tik (θ = 0°) tushganda maksimal quvvat olinadi.',
        },
      ],
      experimentTip:
        'Boshqa -> Tajriba bo‘limida 3D Quyosh batareyasi va Kosmos gravitatsiyasini ishga tushiring.',
      schematicType: 'phase-curve',
    },
  ],
};

export const BRANCH_FORMULAS: Record<PhysicsBranchId, PhysicsFormula[]> = {
  mexanika: [
    {
      id: 'mex-f-ma',
      category: 'mkn',
      categoryLabel: 'Dinamika',
      title: 'Nyutonning II qonuni',
      equation: 'F = m · a',
      description: 'Jismga ta’sir etuvchi natijaviy kuchni massa va tezlanish orqali topish.',
      variables: [
        { symbol: 'm', name: 'Jism massasi', unit: 'kg', defaultValue: 5, min: 0.5, max: 200, step: 0.5 },
        { symbol: 'a', name: 'Tezlanish', unit: 'm/s²', defaultValue: 4, min: 0.1, max: 50, step: 0.1 },
      ],
      resultSymbol: 'F',
      resultName: 'Kuch',
      resultUnit: 'N',
      compute: (v) => v['m'] * v['a'],
      formatResult: (val) => val.toFixed(2),
    },
    {
      id: 'mex-pendulum-t',
      category: 'energy',
      categoryLabel: 'Tebranishlar',
      title: 'Matematik mayatnik tebranish davri',
      equation: 'T = 2π · √(l / g)',
      description: 'Uzunligi l bo‘lgan mayatnikning to‘liq bir tebranish vaqti (g = 9,81 m/s²).',
      variables: [
        { symbol: 'l', name: 'Ip uzunligi', unit: 'm', defaultValue: 1.0, min: 0.1, max: 5.0, step: 0.05 },
      ],
      resultSymbol: 'T',
      resultName: 'Tebranish davri',
      resultUnit: 's',
      compute: (v) => 2 * Math.PI * Math.sqrt(v['l'] / 9.81),
      formatResult: (val) => val.toFixed(3),
    },
    {
      id: 'mex-kinetic',
      category: 'energy',
      categoryLabel: 'Energiya',
      title: 'Kinetik energiya',
      equation: 'Eₖ = (m · v²) / 2',
      description: 'Harakatlanayotgan jismning kinetik energiyasini aniqlash.',
      variables: [
        { symbol: 'm', name: 'Massa', unit: 'kg', defaultValue: 4, min: 0.5, max: 100, step: 0.5 },
        { symbol: 'v', name: 'Tezlik', unit: 'm/s', defaultValue: 10, min: 0, max: 100, step: 1 },
      ],
      resultSymbol: 'Eₖ',
      resultName: 'Kinetik energiya',
      resultUnit: 'J',
      compute: (v) => 0.5 * v['m'] * v['v'] * v['v'],
      formatResult: (val) => val.toFixed(1),
    },
  ],
  molekulyar: PHYSICS_FORMULAS,
  elektr: [
    {
      id: 'el-ohm-formula',
      category: 'gas-laws',
      categoryLabel: 'O‘zgarmas tok',
      title: 'Zanjirning bir qismi uchun Om qonuni',
      equation: 'I = U / R',
      description: 'Kuchlanish U va qarshilik R bo‘yicha tok kuchini hisoblash.',
      variables: [
        { symbol: 'U', name: 'Kuchlanish', unit: 'V', defaultValue: 12, min: 1, max: 240, step: 1 },
        { symbol: 'R', name: 'Qarshilik', unit: 'Ω', defaultValue: 6, min: 1, max: 100, step: 0.5 },
      ],
      resultSymbol: 'I',
      resultName: 'Tok kuchi',
      resultUnit: 'A',
      compute: (v) => v['U'] / v['R'],
      formatResult: (val) => val.toFixed(2),
    },
    {
      id: 'el-power',
      category: 'energy',
      categoryLabel: 'Quvvat',
      title: 'Elektr toki quvvati',
      equation: 'P = U · I',
      description: 'Elektr zanjirida ajraladigan quvvatni aniqlash.',
      variables: [
        { symbol: 'U', name: 'Kuchlanish', unit: 'V', defaultValue: 220, min: 1, max: 400, step: 1 },
        { symbol: 'I', name: 'Tok kuchi', unit: 'A', defaultValue: 2.5, min: 0.1, max: 30, step: 0.1 },
      ],
      resultSymbol: 'P',
      resultName: 'Quvvat',
      resultUnit: 'W',
      compute: (v) => v['U'] * v['I'],
      formatResult: (val) => val.toFixed(1),
    },
  ],
  optika: [
    {
      id: 'opt-snell',
      category: 'energy',
      categoryLabel: 'Geometrik optika',
      title: 'Sinish burchagi (Snell qonuni)',
      equation: 'γ = arcsin(sin(α) / n)',
      description: 'Havodan (n₁=1) shishaga tushayotgan nurning sinish burchagi.',
      variables: [
        { symbol: 'α', name: 'Tushish burchagi', unit: '°', defaultValue: 45, min: 5, max: 85, step: 1 },
        { symbol: 'n', name: 'Sinish ko‘rsatkichi', unit: '', defaultValue: 1.5, min: 1.1, max: 2.5, step: 0.05 },
      ],
      resultSymbol: 'γ',
      resultName: 'Sinish burchagi',
      resultUnit: '°',
      compute: (v) => {
        const rad = (v['α'] * Math.PI) / 180;
        return (Math.asin(Math.min(1, Math.sin(rad) / v['n'])) * 180) / Math.PI;
      },
      formatResult: (val) => val.toFixed(1),
    },
    {
      id: 'opt-lens-d',
      category: 'mkn',
      categoryLabel: 'Linza',
      title: 'Linza optik kuchi',
      equation: 'D = 1 / F',
      description: 'Fokus masofasi F (metrda) bo‘lgan linzaning optik kuchi (dioptriya).',
      variables: [
        { symbol: 'F', name: 'Fokus masofasi', unit: 'm', defaultValue: 0.25, min: 0.05, max: 2.0, step: 0.05 },
      ],
      resultSymbol: 'D',
      resultName: 'Optik kuch',
      resultUnit: 'dptr',
      compute: (v) => 1 / v['F'],
      formatResult: (val) => val.toFixed(2),
    },
  ],
  atom: [
    {
      id: 'atom-photon-e',
      category: 'energy',
      categoryLabel: 'Kvant fizikasi',
      title: 'Foton energiyasi (elektron-voltda)',
      equation: 'E ≈ 1240 / λ(nm)',
      description: 'To‘lqin uzunligi λ nanometrda berilgan fotonning energiyasi (eV).',
      variables: [
        { symbol: 'λ', name: 'To‘lqin uzunligi', unit: 'nm', defaultValue: 400, min: 150, max: 800, step: 10 },
      ],
      resultSymbol: 'E',
      resultName: 'Foton energiyasi',
      resultUnit: 'eV',
      compute: (v) => 1239.84 / v['λ'],
      formatResult: (val) => val.toFixed(2),
    },
  ],
  boshqa: [
    {
      id: 'boshqa-solar-p',
      category: 'energy',
      categoryLabel: 'Gelioenergetika',
      title: 'Quyosh paneli chiqish quvvati',
      equation: 'P = I · S · η',
      description: 'Yuzasi S m² va FIK η% bo‘lgan quyosh batareyasi quvvati.',
      variables: [
        { symbol: 'I', name: 'Nurlanish', unit: 'W/m²', defaultValue: 900, min: 100, max: 1200, step: 25 },
        { symbol: 'S', name: 'Yuza', unit: 'm²', defaultValue: 2.0, min: 0.5, max: 20, step: 0.5 },
        { symbol: 'η', name: 'FIK', unit: '%', defaultValue: 20, min: 5, max: 40, step: 1 },
      ],
      resultSymbol: 'P',
      resultName: 'Elektr quvvati',
      resultUnit: 'W',
      compute: (v) => v['I'] * v['S'] * (v['η'] / 100),
      formatResult: (val) => val.toFixed(1),
    },
  ],
};

export const BRANCH_EXERCISES: Record<PhysicsBranchId, PhysicsExercise[]> = {
  mexanika: [
    {
      id: 'mex-ex-1',
      number: 1,
      difficulty: 'Oson',
      topic: 'Kinematika',
      title: 'Tekis tezlanuvchan harakatda bosib o‘tilgan yo‘l',
      statement:
        'Tinch holatdan (v₀ = 0) a = 2 m/s² tezlanish bilan harakat boshlagan avtomobil t = 5 s vaqtda necha metr yo‘l bosadi?',
      given: ['v₀ = 0 m/s', 'a = 2 m/s²', 't = 5 s'],
      question: 'Bosib o‘tilgan yo‘l S necha metr?',
      targetSymbol: 'S',
      targetUnit: 'm',
      expectedAnswer: 25,
      tolerancePercent: 1,
      hint: 'Formula: S = (a · t²) / 2.',
      solutionSteps: ['S = (2 · 5²) / 2 = (2 · 25) / 2 = 25 m.'],
    },
    {
      id: 'mex-ex-2',
      number: 2,
      difficulty: 'Oson',
      topic: 'Dinamika',
      title: 'Prujinaning cho‘zilishi (Guk qonuni)',
      statement:
        'Bikirligi k = 200 N/m bo‘lgan prujinaga F = 40 N kuch bilan ta’sir qilindi.',
      given: ['k = 200 N/m', 'F = 40 N'],
      question: 'Prujina necha santimetr (sm) cho‘ziladi?',
      targetSymbol: 'x',
      targetUnit: 'sm',
      expectedAnswer: 20,
      tolerancePercent: 1,
      hint: 'x = F / k metrda topib, 100 ga ko‘paytiring.',
      solutionSteps: ['x = 40 / 200 = 0,2 m = 20 sm.'],
    },
    {
      id: 'mex-ex-3',
      number: 3,
      difficulty: "O'rta",
      topic: 'Energiya saqlanishi',
      title: 'Erkin tushayotgan jism tezligi',
      statement:
        'Massasi 2 kg bo‘lgan jism h = 20 m balandlikdan boshlang‘ich tezliksiz erkin tushmoqda (g = 10 m/s² deb oling).',
      given: ['h = 20 m', 'g = 10 m/s²', 'v₀ = 0'],
      question: 'Yerga urilish paytidagi tezlik v necha m/s?',
      targetSymbol: 'v',
      targetUnit: 'm/s',
      expectedAnswer: 20,
      tolerancePercent: 2,
      hint: 'm·g·h = m·v²/2 => v = √(2·g·h).',
      solutionSteps: ['v = √(2 · 10 · 20) = √400 = 20 m/s.'],
    },
  ],
  molekulyar: PHYSICS_EXERCISES,
  elektr: [
    {
      id: 'el-ex-1',
      number: 1,
      difficulty: 'Oson',
      topic: 'Om qonuni',
      title: 'Zanjirdagi tok kuchini aniqlash',
      statement:
        'Qarshiligi R = 15 Ω bo‘lgan rezistor uchlariga U = 60 V kuchlanish berildi.',
      given: ['U = 60 V', 'R = 15 Ω'],
      question: 'Rezistordan o‘tayotgan tok kuchi I necha Amper?',
      targetSymbol: 'I',
      targetUnit: 'A',
      expectedAnswer: 4,
      tolerancePercent: 1,
      hint: 'Om qonuni: I = U / R.',
      solutionSteps: ['I = 60 / 15 = 4 A.'],
    },
    {
      id: 'el-ex-2',
      number: 2,
      difficulty: "O'rta",
      topic: 'Zanjirlarni ulash',
      title: 'Parallel ulangan rezistorlar qarshiligi',
      statement:
        'Qarshiliklari R₁ = 6 Ω va R₂ = 12 Ω bo‘lgan ikkita rezistor o‘zaro parallel ulandi.',
      given: ['R₁ = 6 Ω', 'R₂ = 12 Ω'],
      question: 'Umumiy qarshilik R necha Om (Ω)?',
      targetSymbol: 'R',
      targetUnit: 'Ω',
      expectedAnswer: 4,
      tolerancePercent: 1,
      hint: 'R = (R₁ · R₂) / (R₁ + R₂).',
      solutionSteps: ['R = (6 · 12) / (6 + 12) = 72 / 18 = 4 Ω.'],
    },
  ],
  optika: [
    {
      id: 'opt-ex-1',
      number: 1,
      difficulty: 'Oson',
      topic: 'Linzalar',
      title: 'Yig‘uvchi linzaning optik kuchi',
      statement:
        'Yig‘uvchi linzaning fokus masofasi F = 20 sm = 0,2 m ga teng.',
      given: ['F = 0,2 m'],
      question: 'Linzaning optik kuchi D necha dioptriya?',
      targetSymbol: 'D',
      targetUnit: 'dptr',
      expectedAnswer: 5,
      tolerancePercent: 1,
      hint: 'D = 1 / F (metrda).',
      solutionSteps: ['D = 1 / 0,2 = 5 dptr.'],
    },
    {
      id: 'opt-ex-2',
      number: 2,
      difficulty: "O'rta",
      topic: 'Sinish qonuni',
      title: 'Muhitda yorug‘lik tezligi',
      statement:
        'Shishaning sindirish ko‘rsatkichi n = 1,5. Vakuumda yorug‘lik tezligi c = 3·10⁸ m/s.',
      given: ['n = 1,5', 'c = 3×10⁸ m/s'],
      question: 'Shisha ichida yorug‘lik tezligi v necha ×10⁸ m/s?',
      targetSymbol: 'v',
      targetUnit: '×10⁸ m/s',
      expectedAnswer: 2,
      tolerancePercent: 2,
      hint: 'v = c / n.',
      solutionSteps: ['v = 3×10⁸ / 1,5 = 2×10⁸ m/s.'],
    },
  ],
  atom: [
    {
      id: 'atom-ex-1',
      number: 1,
      difficulty: 'Oson',
      topic: 'Fotoeffekt',
      title: 'Fotoelektronning maksimal kinetik energiyasi',
      statement:
        'Metall sirtiga energiyasi hν = 4,5 eV bo‘lgan foton tushdi. Elektronning chiqish ishi A = 2,1 eV.',
      given: ['hν = 4,5 eV', 'A = 2,1 eV'],
      question: 'Fotoelektronning maksimal kinetik energiyasi E_k necha eV?',
      targetSymbol: 'E_k',
      targetUnit: 'eV',
      expectedAnswer: 2.4,
      tolerancePercent: 2,
      hint: 'Eynshteyn tenglamasi: E_k = hν − A.',
      solutionSteps: ['E_k = 4,5 − 2,1 = 2,4 eV.'],
    },
    {
      id: 'atom-ex-2',
      number: 2,
      difficulty: "O'rta",
      topic: 'Radioaktivlik',
      title: 'Radioaktiv yadrolar yemirilishi',
      statement:
        'Moddadagi boshlang‘ich radioaktiv yadrolar soni N₀ = 8000 ta, yarim yemirilish davri T = 4 kun.',
      given: ['N₀ = 8000', 'T = 4 kun', 't = 12 kun'],
      question: 't = 12 kundan keyin qancha yemirilmagan yadro qoladi?',
      targetSymbol: 'N',
      targetUnit: 'ta',
      expectedAnswer: 1000,
      tolerancePercent: 1,
      hint: 'N = N₀ · 2^(-t/T). Bu yerda t / T = 3.',
      solutionSteps: ['N = 8000 / 2³ = 8000 / 8 = 1000 ta.'],
    },
  ],
  boshqa: [
    {
      id: 'boshqa-ex-1',
      number: 1,
      difficulty: 'Oson',
      topic: 'Gelioenergetika',
      title: 'Quyosh batareyasi quvvati',
      statement:
        'Quyosh nurlanish oqimi zichligi I = 1000 W/m², panel yuzasi S = 3 m², FIK η = 20%.',
      given: ['I = 1000 W/m²', 'S = 3 m²', 'η = 0,20'],
      question: 'Quyosh panelining elektr quvvati P necha Vatt (W)?',
      targetSymbol: 'P',
      targetUnit: 'W',
      expectedAnswer: 600,
      tolerancePercent: 1,
      hint: 'P = I · S · η.',
      solutionSteps: ['P = 1000 · 3 · 0,20 = 600 W.'],
    },
  ],
};

export const BRANCH_EXPERIMENTS: Record<PhysicsBranchId, BranchExperimentSpec[]> = {
  mexanika: [
    {
      id: 'mex-exp-pendulum',
      code: 'Tajriba 01',
      title: 'Matematik mayatnik yordamida erkin tushish tezlanishini aniqlash',
      shortTitle: 'Matematik mayatnik (g)',
      goal: 'Matematik mayatnikning tebranish davrini ip uzunligiga bog‘lab o‘lchash va erkin tushish tezlanishi g ni tajriba yo‘li bilan aniqlash.',
      formula: 'T = 2π·√(l / g)   ⇒   g = 4π²·l / T²',
      theory: [
        'Kichik burchak ostida (α ≤ 6°) tebranayotgan matematik mayatnikning davri sharcha massasiga bog‘liq emas.',
        'Davr faqat ip uzunligi l va joyning erkin tushish tezlanishi g ga bog‘liq.',
      ],
      equipment: [
        'Shtativ va cho‘zilmas ip (0,3 – 2,0 m)',
        'Metall sharcha',
        'Sekundomer va chizg‘ich',
      ],
      steps: [
        'Ip uzunligi l ni tanlang (masalan, 1,00 m).',
        'Sharchani muvozanatdan chetlatib, 10 ta to‘liq tebranish vaqtini o‘lchang.',
        'T = t / N formuladan bitta tebranish davrini hisoblang.',
        'g = 4π²·l / T² formula bo‘yicha g ni toping va 9,81 m/s² bilan taqqoslang.',
      ],
      conclusion: 'Ip uzunligi 4 marta ortganda tebranish davri 2 marta ortadi; g ≈ 9,81 m/s² qiymati tasdiqlanadi.',
      execution: { kind: 'bench', benchId: 'mexanika-pendulum' },
    },
    {
      id: 'mex-exp-hooke',
      code: 'Tajriba 02',
      title: 'Prujina bikirligini aniqlash (Guk qonunini tekshirish)',
      shortTitle: 'Prujina bikirligi (Guk)',
      goal: 'Yuk massasi ta’sirida prujinaning cho‘zilishini o‘lchab, prujina bikirlik koeffitsienti k ni aniqlash.',
      formula: 'F = m·g = k·Δx   ⇒   k = (m·g) / Δx',
      theory: [
        'Elastik deformatsiyada paydo bo‘ladigan elastiklik kuchi prujina cho‘zilishiga to‘g‘ri proporsionaldir.',
        'k = F / Δx koeffitsient prujinaning bikirligini ifodalaydi va N/m da o‘lchanadi.',
      ],
      equipment: [
        'Shtativga osilgan po‘lat prujina',
        '100 g lik yuklar to‘plami',
        'Millimetrli chizg‘ich',
      ],
      steps: [
        'Yuk ilinmagan holda prujinaning boshlang‘ich ko‘rsatkichini belgilang.',
        'Yuklar sonini oshirib, har safar Δx cho‘zilishni mm da o‘lchang.',
        'k = m·g / Δx qiymatini hisoblab jadvalga kiriting.',
      ],
      conclusion: 'Deformatsiya kuchiga nisbatan Δx chiziqli o‘sadi, prujina bikirligi esa doimiy qoladi.',
      execution: { kind: 'bench', benchId: 'mexanika-hooke' },
    },
  ],
  molekulyar: [
    {
      id: 'mol-exp-oil',
      code: PRACTICAL_LABS[0].code,
      title: PRACTICAL_LABS[0].title,
      shortTitle: `${PRACTICAL_LABS[0].shortTitle} (3D)`,
      goal: PRACTICAL_LABS[0].goal,
      formula: PRACTICAL_LABS[0].formula,
      theory: PRACTICAL_LABS[0].theory,
      equipment: PRACTICAL_LABS[0].equipment,
      steps: PRACTICAL_LABS[0].steps,
      conclusion: PRACTICAL_LABS[0].conclusion,
      execution: { kind: 'practical-lab', practicalId: 'molecule-size' },
    },
    {
      id: 'mol-exp-heat',
      code: PRACTICAL_LABS[1].code,
      title: PRACTICAL_LABS[1].title,
      shortTitle: PRACTICAL_LABS[1].shortTitle,
      goal: PRACTICAL_LABS[1].goal,
      formula: PRACTICAL_LABS[1].formula,
      theory: PRACTICAL_LABS[1].theory,
      equipment: PRACTICAL_LABS[1].equipment,
      steps: PRACTICAL_LABS[1].steps,
      conclusion: PRACTICAL_LABS[1].conclusion,
      execution: { kind: 'practical-lab', practicalId: 'heat-equilibrium' },
    },
    {
      id: 'mol-exp-gas3d',
      code: '3D Tajriba 01',
      title: 'Ideal gaz qonunlari va porshenli 3D kamera',
      shortTitle: 'Ideal gaz (3D WebGL)',
      goal: 'Porshen hajmi V va harorat T ni o‘zgartirib, gaz bosimi P ning molekulyar urilishlar chastotasiga bog‘liqligini 3D kamerada tadqiq qilish.',
      formula: 'P·V = ν·R·T,   P = n·k·T',
      theory: [
        'Boyl-Mariott (T = const), Sharl (V = const) va Gey-Lyussak (P = const) qonunlari ideal gaz holat tenglamasining xususiy hollaridir.',
        'Harorat ko‘tarilganda molekulalarning o‘rtacha kvadratik tezligi ortib, devorga urilish impulsi kuchayadi.',
      ],
      equipment: [
        'Shaffof 3D silindr va harakatlanuvchi porshen',
        'Kelvin termometri va raqamli manometr',
        'Isitkich / sovitkich tizimi',
      ],
      steps: [
        'Haroratni 300 K da qulflab hajmni 7 L dan 2 L gacha siqing (izoterma).',
        'Bosim qiymatining teskari proporsional ortishini manometrda kuzating.',
        'Hajmni o‘zgarmas qoldirib haroratni 550 K gacha oshiring (izoxora).',
      ],
      conclusion: 'Ideal gaz bosimi molekulalar konsentratsiyasi va mutlaq harorat ko‘paytmasiga to‘g‘ri proporsional ekanligi 3D muhitda tasdiqlandi.',
      execution: { kind: 'molecular-3d', labId: 'gas-laws' },
    },
    {
      id: 'mol-exp-brown3d',
      code: '3D Tajriba 02',
      title: 'Broun harakati va molekulyar diffuziya (3D)',
      shortTitle: 'Broun harakati (3D)',
      goal: 'Suyuqlik molekulalarining tartibsiz issiqlik zarbalari ta’sirida kolloid zarrachaning fazoviy trayektoriyasini kuzatish.',
      formula: '⟨r²⟩ = 6·D·t',
      theory: [
        'Broun zarrachasiga barcha yo‘nalishlardan berilayotgan molekulyar zarbalar bir lahzada muvozanatlashmaydi.',
        'Harorat oshishi bilan suyuqlik yopishqoqligi kamayadi va zarracha tebranish amplitudasi o‘sadi.',
      ],
      equipment: [
        '3D mikroskop kamerasi va kolloid zarracha',
        'Harorat boshqaruvi (150 K – 600 K)',
        'Trayektoriya izi qayd etgichi',
      ],
      steps: [
        'Haroratni 250 K da ushlab zarracha izini 10 soniya kuzating.',
        'Haroratni 520 K ga ko‘tarib siljish ⟨r²⟩ ning tez o‘sishini qayd eting.',
      ],
      conclusion: 'Issiqlik harakati uzluksiz bo‘lib, harorat ko‘tarilganda diffuziya tezlashadi.',
      execution: { kind: 'molecular-3d', labId: 'brownian' },
    },
    {
      id: 'mol-exp-states3d',
      code: '3D Tajriba 03',
      title: 'Agregat holatlar va faza o‘tishlari (3D)',
      shortTitle: 'Agregat holatlar (3D)',
      goal: 'Moddaning qattiq kristall panjara, suyuqlik va gaz fazalari orasidagi uzluksiz o‘tishini 3D sahnada kuzatish.',
      formula: 'Q = ΔU + A,   U = (3/2)·ν·R·T',
      theory: [
        'Past haroratlarda molekulalar kristall tugunlarida tebranadi; erish haroratida bog‘lar uziladi va oquvchanlik paydo bo‘ladi.',
      ],
      equipment: ['3D kristall panjara stendi', 'Issiqlik kamerasi (60 K – 600 K)'],
      steps: [
        '80 K da kristall tartibni ko‘ring.',
        'Haroratni 250 K ga oshirib erish jarayonini kuzating.',
        '450 K dan yuqorida moddaning gazga aylanishini tekshiring.',
      ],
      conclusion: 'Moddaning agregat holati kinetik energiya va molekulalararo tortishish energiyasi nisbati bilan belgilanadi.',
      execution: { kind: 'molecular-3d', labId: 'states' },
    },
  ],
  elektr: [
    {
      id: 'el-exp-ohm',
      code: 'Tajriba 01',
      title: 'Zanjirning bir qismi uchun Om qonunini o‘rganish',
      shortTitle: 'Om qonuni stendi (I = U/R)',
      goal: 'Reostat va kuchlanish manbai yordamida tok kuchi I ning kuchlanish U va qarshilik R ga bog‘liqligini tajribada tekshirish.',
      formula: 'I = U / R,   P = U · I',
      theory: [
        'Doimiy qarshilikda tok kuchi kuchlanishga to‘g‘ri proporsional ortadi.',
        'O‘zgarmas kuchlanishda qarshilik ortishi bilan tok kuchi kamayadi.',
      ],
      equipment: [
        'O‘zgarmas tok manbai (1 – 24 V)',
        'O‘zgaruvchan rezistor (1 – 50 Ω)',
        'Ampermetr va Voltmetr',
      ],
      steps: [
        'Qarshilikni R = 10 Ω da qoldirib, kuchlanishni 4 V, 8 V, 12 V ga oshiring va I ni yozib oling.',
        'Kuchlanishni U = 12 V da saqlab, qarshilikni 5 Ω dan 20 Ω gacha o‘zgartiring.',
        'Har bir o‘lchovda I·R = U tengligini tekshiring.',
      ],
      conclusion: 'Tajriba natijalari I = U / R qonuniyatini to‘liq tasdiqlaydi.',
      execution: { kind: 'bench', benchId: 'elektr-ohm' },
    },
  ],
  optika: [
    {
      id: 'opt-exp-3d',
      code: '3D Tajriba · V bob',
      title: 'Yorug‘likning sinishi, To‘la ichki qaytish va Linza (3D)',
      shortTitle: 'Optika 3D laboratoriyasi',
      goal: 'Snell sinish qonuni, optik prizmada to‘la ichki qaytish hamda yig‘uvchi linzada tasvir hosil bo‘lishini 3D muhitda o‘rganish.',
      formula: 'n₁·sin(α) = n₂·sin(γ),   1/F = 1/d + 1/f',
      theory: [
        'Yorug‘lik nuri muhit chegarasida sinish ko‘rsatkichiga bog‘liq burchakka og‘adi.',
        'Sindirish ko‘rsatkichi katta muhitdan kichigiga o‘tishda chegaraviy burchakdan yuqorida to‘la ichki qaytish yuz beradi.',
      ],
      equipment: [
        'Lazer nurlari manbai',
        'Shisha prizma va ikki qavariq linza',
        '3D burchak o‘lchagich (transportir)',
      ],
      steps: [
        '1-sahnada tushish burchagini 20° dan 70° gacha o‘zgartirib sinish burchagini kuzating.',
        '2-sahnada to‘la ichki qaytish chegaraviy burchagini toping.',
        '3-sahnada predmet masofasi d ni fokus F ga nisbatan siljitib tasvir kattaligini tekshiring.',
      ],
      conclusion: 'Geometrik optika qonunlari nurlarning 3D yo‘nalishi va tasvir qurishda to‘liq o‘rinlidir.',
      execution: { kind: 'chapter-3d', chapterId: 'sim-bob-5' },
    },
  ],
  atom: [
    {
      id: 'atom-exp-photo',
      code: 'Tajriba 01',
      title: 'Fotoelektr effektni o‘rganish (Eynshteyn qonuni)',
      shortTitle: 'Fotoeffekt stendi',
      goal: 'Turli metallar uchun yorug‘lik to‘lqin uzunligini o‘zgartirib fotoelektronlar energiyasi va fotoeffektning qizil chegarasini aniqlash.',
      formula: 'h·c/λ = A_chiq + E_k,max',
      theory: [
        'Fotoelektronlar katoddan faqat tushayotgan foton energiyasi chiqish ishidan katta bo‘lgandagina uchib chiqadi.',
        'Yorug‘lik intensivligi oshganda uchib chiqayotgan elektronlar soni (fototok) ortadi.',
      ],
      equipment: [
        'Vakuumli fotoelement (Seziy, Natriy, Rux katodlari)',
        'Monoxromatik yorug‘lik manbai (200 – 750 nm)',
        'Mikroampermetr va tormozlovchi kuchlanish manbai',
      ],
      steps: [
        'Katod materialini tanlang (masalan, Seziy A = 2,14 eV).',
        'To‘lqin uzunligini 650 nm dan 250 nm gacha kamaytirib elektronlar chiqish boshlanadigan chegarani toping.',
        'Olingan E_k,max qiymatlarini qayd eting.',
      ],
      conclusion: 'Fotoeffekt yorug‘likning kvant (korpuskulyar) tabiatini isbotlaydi.',
      execution: { kind: 'bench', benchId: 'atom-photoelectric' },
    },
    {
      id: 'atom-exp-decay',
      code: 'Tajriba 02',
      title: 'Radioaktiv yemirilish qonunini modellashtirish',
      shortTitle: 'Radioaktiv yemirilish',
      goal: 'Yarim yemirilish davri T ga ko‘ra radioaktiv yadrolar sonining vaqt bo‘yicha kamayish egri chizig‘ini tekshirish.',
      formula: 'N(t) = N₀ · 2^(-t / T)',
      theory: [
        'Radioaktiv parchalanish tasodifiy kvant jarayoni bo‘lib, uning tezligi tashqi bosim yoki haroratga bog‘liq emas.',
      ],
      equipment: [
        'Geyger–Myuller hisoblagichi',
        'Izotop namunasi va vaqt taymeri',
      ],
      steps: [
        'Boshlang‘ich yadrolar soni N₀ va yarim yemirilish davri T ni tanlang.',
        't = T, 2T, 3T paytlardagi qoldiq yadrolar sonini qayd eting.',
      ],
      conclusion: 'Har bir T davrda yadrolar soni aniq ikki barobar kamayadi.',
      execution: { kind: 'bench', benchId: 'atom-decay' },
    },
  ],
  boshqa: [
    {
      id: 'boshqa-exp-solar3d',
      code: '3D Tajriba · VI bob',
      title: 'Quyosh batareyasi, Konsentrator va Gravitatsiya (3D)',
      shortTitle: 'Gelioenergetika & Olam (3D)',
      goal: 'Quyosh paneli nishab burchagining quvvatga ta’siri va sayyoralar gravitatsion harakatini 3D sahnada tadqiq qilish.',
      formula: 'P = I·S·η·cos(θ),   v = √(G·M / r)',
      theory: [
        'Quyosh nurlari panelga perpendikulyar tushganda (θ = 0°) maksimal foydali quvvat olinadi.',
      ],
      equipment: [
        '3D fotoelektr quyosh paneli',
        'Parabolik konsentrator va orbital model',
      ],
      steps: [
        'Quyosh balandligi va panel nishabini moslab cos(θ) = 1 holatini toping.',
        'Parabolik konsentrator va sayyoralar harakatini ishga tushiring.',
      ],
      conclusion: 'Optimal nishab burchagi quyosh elektr stansiyalari samaradorligini keskin oshiradi.',
      execution: { kind: 'chapter-3d', chapterId: 'sim-bob-6' },
    },
  ],
};

export const EXTRA_TEST_CHAPTERS: Record<
  'mexanika' | 'elektr' | 'atom',
  Grade9TestChapter[]
> = {
  mexanika: [
    {
      id: 'mex-test-1',
      title: 'Mexanika · Kinematika, Dinamika va Saqlanish qonunlari',
      topics: [
        {
          id: 'mex-topic-kinematics',
          sectionNumber: 1,
          title: 'Kinematika va Nyuton qonunlari (10 ta savol)',
          questions: [
            {
              id: 1,
              question: 'To‘g‘ri chiziqli tekis harakatda tezlik nimaga teng?',
              options: { A: 'v = S / t', B: 'v = S · t', C: 'v = a / t', D: 'v = m · g' },
              correctAnswer: 'A',
            },
            {
              id: 2,
              question: 'SI tizimida tezlanishning o‘lchov birligi qaysi?',
              options: { A: 'm/s', B: 'm/s²', C: 'N·s', D: 'kg·m/s' },
              correctAnswer: 'B',
            },
            {
              id: 3,
              question: 'Nyutonning ikkinchi qonunini ifodalovchi formula qaysi?',
              options: { A: 'F = m / a', B: 'F = m · v', C: 'F = m · a', D: 'F = k · x²' },
              correctAnswer: 'C',
            },
            {
              id: 4,
              question: 'Massasi 4 kg bo‘lgan jismga 20 N kuch ta’sir qilsa, u qanday tezlanish oladi?',
              options: { A: '80 m/s²', B: '0,2 m/s²', C: '5 m/s²', D: '16 m/s²' },
              correctAnswer: 'C',
            },
            {
              id: 5,
              question: 'Tinch holatdan a = 4 m/s² tezlanish bilan 3 s yurgan jismning bosib o‘tgan yo‘lini toping.',
              options: { A: '12 m', B: '18 m', C: '36 m', D: '6 m' },
              correctAnswer: 'B',
            },
            {
              id: 6,
              question: 'Guk qonunining matematik ifodasi qaysi?',
              options: { A: 'F = μ·N', B: 'F = k·Δx', C: 'F = m·g', D: 'p = m·v' },
              correctAnswer: 'B',
            },
            {
              id: 7,
              question: 'Jism impulsining formulasi qaysi?',
              options: { A: 'p = m · v', B: 'p = F / S', C: 'p = m · a', D: 'p = m·v²/2' },
              correctAnswer: 'A',
            },
            {
              id: 8,
              question: 'Kinetik energiya formulasini ko‘rsating.',
              options: { A: 'm·g·h', B: 'k·x²/2', C: 'm·v²/2', D: 'F·S' },
              correctAnswer: 'C',
            },
            {
              id: 9,
              question: 'Matematik mayatnik ipining uzunligi 4 marta orttirilsa, uning tebranish davri qanday o‘zgaradi?',
              options: { A: '2 marta ortadi', B: '4 marta ortadi', C: '2 marta kamayadi', D: 'O‘zgarmaydi' },
              correctAnswer: 'A',
            },
            {
              id: 10,
              question: 'Yer sirti yaqinida erkin tushish tezlanishi taxminan nechaga teng?',
              options: { A: '6,67 m/s²', B: '9,81 m/s²', C: '3,14 m/s²', D: '8,31 m/s²' },
              correctAnswer: 'B',
            },
          ],
        },
      ],
    },
  ],
  elektr: [
    {
      id: 'el-test-1',
      title: 'Elektr va magnetizm · Elektrostatika, Tok va Induksiya',
      topics: [
        {
          id: 'el-topic-core',
          sectionNumber: 1,
          title: 'Om qonuni va elektr zanjirlari (10 ta savol)',
          questions: [
            {
              id: 1,
              question: 'Elektr zaryadining SI tizimidagi o‘lchov birligi nima?',
              options: { A: 'Amper (A)', B: 'Volt (V)', C: 'Kulon (C)', D: 'Om (Ω)' },
              correctAnswer: 'C',
            },
            {
              id: 2,
              question: 'Zanjirning bir qismi uchun Om qonuni formulasini ko‘rsating.',
              options: { A: 'I = U · R', B: 'I = U / R', C: 'R = I / U', D: 'U = I / R' },
              correctAnswer: 'B',
            },
            {
              id: 3,
              question: 'Qarshiligi 8 Ω bo‘lgan o‘tkazgichga 24 V kuchlanish ulangan. Tok kuchini toping.',
              options: { A: '3 A', B: '192 A', C: '0,33 A', D: '16 A' },
              correctAnswer: 'A',
            },
            {
              id: 4,
              question: 'O‘tkazgichlarni ketma-ket ulaganda qaysi kattalik barcha qismlarda bir xil bo‘ladi?',
              options: { A: 'Kuchlanish', B: 'Tok kuchi', C: 'Qarshilik', D: 'Quvvat' },
              correctAnswer: 'B',
            },
            {
              id: 5,
              question: 'Har biri 10 Ω bo‘lgan ikkita rezistor parallel ulansa, umumiy qarshilik necha Ω bo‘ladi?',
              options: { A: '20 Ω', B: '10 Ω', C: '5 Ω', D: '2,5 Ω' },
              correctAnswer: 'C',
            },
            {
              id: 6,
              question: 'Tok kuchini o‘lchaydigan asbob zanjirga qanday ulanadi?',
              options: {
                A: 'Ampermetr parallel ulanadi',
                B: 'Ampermetr ketma-ket ulanadi',
                C: 'Voltmetr ketma-ket ulanadi',
                D: 'Ommetr kuchlanish ostida ulanadi',
              },
              correctAnswer: 'B',
            },
            {
              id: 7,
              question: 'Joul–Lens qonuniga ko‘ra o‘tkazgichda ajraladigan issiqlik miqdori qaysi formula bilan topiladi?',
              options: { A: 'Q = I²·R·t', B: 'Q = U·t', C: 'Q = I·R', D: 'Q = c·m·t' },
              correctAnswer: 'A',
            },
            {
              id: 8,
              question: 'Magnit maydon induksiyasi B ning birligi qaysi?',
              options: { A: 'Veber (Wb)', B: 'Tesla (T)', C: 'Genri (H)', D: 'Farad (F)' },
              correctAnswer: 'B',
            },
            {
              id: 9,
              question: 'Elektromagnit induksiya hodisasini kim kashf etgan?',
              options: { A: 'G. Om', B: 'M. Faradey', C: 'A. Amper', D: 'Sh. Kulon' },
              correctAnswer: 'B',
            },
            {
              id: 10,
              question: '220 V tarmoqqa ulangan dazmol 5 A tok iste’mol qilsa, uning quvvati qancha?',
              options: { A: '44 W', B: '1100 W', C: '225 W', D: '550 W' },
              correctAnswer: 'B',
            },
          ],
        },
      ],
    },
  ],
  atom: [
    {
      id: 'atom-test-1',
      title: 'Atom va yadro fizikasi · Kvantlar va Radioaktivlik',
      topics: [
        {
          id: 'atom-topic-core',
          sectionNumber: 1,
          title: 'Fotoeffekt, Bor modeli va Yadro (10 ta savol)',
          questions: [
            {
              id: 1,
              question: 'Foton energiyasi Plank formulasi bo‘yicha qanday topiladi?',
              options: { A: 'E = h · ν', B: 'E = h / ν', C: 'E = m · v', D: 'E = k · T' },
              correctAnswer: 'A',
            },
            {
              id: 2,
              question: 'Eynshteynning fotoeffekt tenglamasini ko‘rsating.',
              options: {
                A: 'hν = A − E_k',
                B: 'hν = A + E_k',
                C: 'E_k = A / hν',
                D: 'hν = m·g·h',
              },
              correctAnswer: 'B',
            },
            {
              id: 3,
              question: 'Atom yadrosi qanday zarrachalardan tashkil topgan?',
              options: {
                A: 'Elektron va protonlardan',
                B: 'Proton va neytronlardan',
                C: 'Faqat neytronlardan',
                D: 'Foton va elektronlardan',
              },
              correctAnswer: 'B',
            },
            {
              id: 4,
              question: 'Alfa (α) nurlanish qanday zarrachalar oqimidir?',
              options: {
                A: 'Elektronlar oqimi',
                B: 'Pozitronlar oqimi',
                C: 'Geliy atomi yadrolari (⁴₂He)',
                D: 'Yuqori chastotali fotonlar',
              },
              correctAnswer: 'C',
            },
            {
              id: 5,
              question: '2 ta yarim yemirilish davri o‘tgach, boshlang‘ich radioaktiv yadrolarning necha foizi qoladi?',
              options: { A: '50%', B: '25%', C: '12,5%', D: '0%' },
              correctAnswer: 'B',
            },
            {
              id: 6,
              question: 'Rezerford tajribasida atomning markazida musbat zaryadli nima borligi aniqlandi?',
              options: { A: 'Elektron buluti', B: 'Yadro', C: 'Neytrino', D: 'Foton' },
              correctAnswer: 'B',
            },
            {
              id: 7,
              question: 'Borning birinchi postulatiga ko‘ra atom statsionar holatda nima qilmaydi?',
              options: {
                A: 'Massaga ega bo‘lmaydi',
                B: 'Elektromagnit to‘lqin nurlatmaydi',
                C: 'Yadroga ega bo‘lmaydi',
                D: 'Harakatlanmaydi',
              },
              correctAnswer: 'B',
            },
            {
              id: 8,
              question: 'Massa va energiya orasidagi bog‘lanish formulasi (Eynshteyn) qaysi?',
              options: { A: 'E = m · c²', B: 'E = m · c', C: 'E = m / c²', D: 'E = h · c' },
              correctAnswer: 'A',
            },
          ],
        },
      ],
    },
  ],
};

export function getBranchById(id: string | null): PhysicsBranchMeta | undefined {
  if (!id) return undefined;
  return PHYSICS_BRANCHES.find((b) => b.id === id);
}

export function getTestChaptersForBranch(
  branchId: PhysicsBranchId
): Grade9TestChapter[] {
  if (branchId === 'molekulyar') {
    return GRADE_9_TEST_CHAPTERS.slice(0, 4);
  }
  if (branchId === 'optika') {
    return GRADE_9_TEST_CHAPTERS.slice(4, 5);
  }
  if (branchId === 'boshqa') {
    return GRADE_9_TEST_CHAPTERS.slice(5, 6);
  }
  return EXTRA_TEST_CHAPTERS[branchId];
}
