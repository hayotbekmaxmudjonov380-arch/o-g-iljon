import type { TheoryBlock } from './grade7TheoryContent';

export const GRADE_9_THEORY_BOB_3_4: Record<string, TheoryBlock[]> = {
  // ==================== III BOB ====================
  'g9-mavzu-26': [
    {
      type: 'sectionTitle',
      text: 'Ichki yonuv dvigatellari va bug‘ turbinalari',
    },
    {
      type: 'paragraph',
      text: 'Yoqilg‘ining ichki energiyasini mexanik energiyaga aylantiruvchi qurilmalar issiqlik dvigatellari deyiladi. Zamonaviy transportda — avtomobillar, traktorlar, teplovozlar va kemalarda ichki yonuv dvigatellari (IYD) eng ko‘p ishlatiladi. Bunday dvigatelda yoqilg‘i bevosita ishchi silindrning ichida yonadi.',
    },
    {
      type: 'definition',
      text: 'Ichki yonuv dvigateli (IYD) — silindr ichida benzin, dizel yoki gaz yoqilg‘isining yonishi natijasida hosil bo‘lgan yuqori bosimli gazlar porshenni harakatga keltiradigan issiqlik mashinasidir.',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-17-4takt-dvigatel.svg',
      caption: '17-rasm. To‘rt taktli ichki yonuv dvigatelining ishlash sikli',
      span: 2,
      size: 'wide',
    },
    {
      type: 'numberedList',
      intro: 'To‘rt taktli karbyuratorli (benzinli) dvigatelning ishlash taktlari:',
      items: [
        '1-takt (So‘rish): Kirish klapani ochiladi, porshen pastga tushadi va silindrga havo-benzin aralashmasi so‘riladi.',
        '2-takt (Siqish): Ikkala klapan yopiladi, porshen yuqoriga ko‘tarilib aralashmani kuchli siqadi va qizdiradi.',
        '3-takt (Ishchi yo‘l): Shamdan elektr uchquni chiqib aralashmani yoqadi; keskin kengaygan gazlar porshenni pastga itarib foydali ish bajaradi.',
        '4-takt (Chiqarish): Chiqarish klapani ochiladi, porshen yuqoriga chiqib yonish mahsulotlarini tashqariga haydaydi.',
      ],
    },
    {
      type: 'paragraph',
      text: 'Dizel dvigatelida faqat toza havo kuchli siqilib ~700 °C gacha qiziydi va yuqori bosim ostida purkalgan dizel yoqilg‘isi o‘z-o‘zidan alangalanadi. Elektr stansiyalarida esa porshensiz ishlaydigan bug‘ va gaz turbinalari qo‘llaniladi.',
    },
    {
      type: 'keyTerms',
      terms: ['issiqlik dvigateli', 'ichki yonuv dvigateli', 'takt', 'ishchi yo‘l', 'dizel', 'bug‘ turbinasi'],
    },
    {
      type: 'questions',
      items: [
        'To‘rt taktli ichki yonuv dvigatelining qaysi taktida mexanik ish bajariladi?',
        'Karbyuratorli dvigatel bilan dizel dvigatelining asosiy farqi nimada?',
        'Nima uchun ko‘p silindrli dvigatellarda ish tekisroq bo‘ladi?',
      ],
    },
  ],

  'g9-mavzu-27': [
    {
      type: 'sectionTitle',
      text: 'Issiqlik dvigatellarining ishlash prinsipi va FIK',
    },
    {
      type: 'paragraph',
      text: 'Har qanday issiqlik dvigateli (porshenli dvigatel, turbina yoki reaktiv dvigatel) uchta asosiy qismdan tashkil topadi: isitgich (yuqori temperaturali T₁ manba), ishchi jism (gaz yoki suv bug‘i) va sovutkich (atrof-muhit yoki kondensator, temperaturasi T₂ < T₁).',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-16-karno-dvigatel.svg',
      caption: '16-rasm. Issiqlik dvigatelining energetik sxemasi va FIK',
      span: 2,
      size: 'wide',
    },
    {
      type: 'definition',
      text: 'Issiqlik dvigatelining foydali ish koeffitsiyenti (FIK, η) deb, dvigatel bajargan foydali ish A ning isitgichdan olingan Q₁ issiqlik miqdoriga nisbatiga aytiladi: η = A / Q₁ = (Q₁ − Q₂) / Q₁ (yoki foizlarda · 100%).',
    },
    {
      type: 'paragraph',
      text: '1824-yilda fransuz muhandisi Sadi Karno ideal issiqlik mashinasining nazariy mumkin bo‘lgan eng katta FIK ini topdi. U faqat isitgich va sovutkichning mutlaq temperaturalariga bog‘liq:',
    },
    {
      type: 'definition',
      text: 'Ideal Karno mashinasining FIK i: η_max = (T₁ − T₂) / T₁ = 1 − T₂ / T₁. Real dvigatelning FIK i har doim η_max dan kichik bo‘ladi (masalan, benzinli dvigatelda ~25–30%, dizelda ~40%).',
    },
    {
      type: 'keyTerms',
      terms: ['isitgich', 'ishchi jism', 'sovutkich', 'foydali ish koeffitsiyenti (FIK)', 'Karno sikli'],
    },
    {
      type: 'questions',
      items: [
        'Nima uchun sovutkichsiz issiqlik dvigateli davriy ishlay olmaydi?',
        'Dvigatel isitgichdan 1000 J issiqlik olib, sovutkichga 600 J issiqlik bersa, uning FIK i qancha?',
        'Issiqlik dvigatelining FIK ini oshirishning qanday usullari bor?',
      ],
    },
  ],

  'g9-mavzu-28': [
    {
      type: 'sectionTitle',
      text: 'Issiqlik dvigatellarining FIK ini hisoblashga doir masalalar',
    },
    {
      type: 'example',
      title: '1-masala. Issiqlik mashinasining foydali ishi va FIK',
      given: ['Q₁ = 50 kJ', 'Q₂ = 35 kJ'],
      find: ['A — ?', 'η — ?'],
      formula: ['A = Q₁ − Q₂', 'η = (A / Q₁) · 100%'],
      solution: ['A = 50 − 35 = 15 kJ', 'η = (15 / 50) · 100% = 30%'],
      answer: 'A = 15 kJ, η = 30%',
    },
    {
      type: 'example',
      title: '2-masala. Ideal Karno dvigatelining maksimal FIK i',
      given: ['t₁ = 527 °C ⇒ T₁ = 800 K', 't₂ = 27 °C ⇒ T₂ = 300 K'],
      find: ['η_max — ?'],
      formula: ['η_max = ((T₁ − T₂) / T₁) · 100%'],
      solution: ['η_max = ((800 − 300) / 800) · 100% = (500 / 800) · 100% = 62,5%'],
      answer: 'η_max = 62,5%',
    },
    {
      type: 'questions',
      title: 'Mustaqil yechish uchun masalalar',
      items: [
        'FIK i 25% bo‘lgan dvigatel 100 MJ foydali ish bajarishi uchun isitgichdan qancha issiqlik olishi kerak?',
        'Isitgich temperaturasi 600 K, sovutkich temperaturasi 300 K bo‘lgan ideal issiqlik mashinasining FIK ini toping.',
      ],
    },
  ],

  'g9-mavzu-29': [
    {
      type: 'sectionTitle',
      text: 'Issiqlik mashinalari va tabiatni muhofaza qilish',
    },
    {
      type: 'paragraph',
      text: 'Dunyo bo‘yicha ishlab chiqarilayotgan elektr va transport energiyasining katta qismi issiqlik elektr stansiyalari (IES) hamda ichki yonuv dvigatellari hissasiga to‘g‘ri keladi. Biroq issiqlik mashinalaridan keng foydalanish ekologiya uchun jiddiy muammolar keltirib chiqaradi.',
    },
    {
      type: 'numberedList',
      intro: 'Issiqlik mashinalarining atrof-muhitga asosiy salbiy ta’sirlari:',
      items: [
        'Atmosferaning zaharli gazlar (CO, azot oksidlari, oltingugurt gazi) va tutun bilan ifloslanishi.',
        'Karbonat angidrid (CO₂) miqdorining ortishi tufayli issiqxona effekti va global iqlim isishi.',
        'Sovutkichlarga chiqariladigan katta miqdordagi issiqlik tufayli daryo va havolarning issiqlik ifloslanishi.',
        'Kislorod sarflanishi va tiklanmaydigan yoqilg‘i zaxiralarining kamayishi.',
      ],
    },
    {
      type: 'definition',
      text: 'Ekologik yechimlar: dvigatellarga katalitik neytralizator o‘rnatish, yoqilg‘ini to‘liq yoqish, elektromobillar va quyosh, shamol hamda gidroenergetika kabi muqobil toza energiya manbalariga o‘tish.',
    },
    {
      type: 'keyTerms',
      terms: ['ekologiya', 'issiqxona effekti', 'issiqlik ifloslanishi', 'muqobil energiya'],
    },
    {
      type: 'questions',
      items: [
        'Issiqlik elektr stansiyalari va avtomobillar atmosferaga qanday zarar yetkazadi?',
        'O‘zbekistonda quyosh va shamol elektr stansiyalarini rivojlantirishning ekologik ahamiyati nimada?',
      ],
    },
  ],

  'g9-mavzu-30': [
    {
      type: 'sectionTitle',
      text: 'Yoqilg‘i sarfi va dvigatel quvvatiga doir masalalar yechish',
    },
    {
      type: 'example',
      title: '1-masala. Avtomobil dvigatelining sarflagan benzini',
      given: [
        'N = 46 kW = 46 000 W',
        'τ = 1 soat = 3600 s',
        'η = 25% = 0,25',
        'q(benzin) = 4,6 · 10⁷ J/kg',
      ],
      find: ['m — ?'],
      formula: ['A = N · τ', 'η = A / (q · m)  ⇒  m = (N · τ) / (η · q)'],
      solution: [
        'A = 46 000 · 3600 = 1,656 · 10⁸ J',
        'm = 1,656 · 10⁸ / (0,25 · 4,6 · 10⁷) = 14,4 kg',
      ],
      answer: 'm = 14,4 kg',
    },
    {
      type: 'questions',
      title: 'Mustaqil yechish uchun masalalar',
      items: [
        '10 kg benzin yoqqan va FIK i 30% bo‘lgan avtomobil dvigateli qancha foydali mexanik ish bajaradi?',
        'Quvvati 60 kW va FIK i 30% bo‘lgan dvigatel 2 soat ishlaganda sovutkichga qancha issiqlik chiqaradi?',
      ],
    },
  ],

  'g9-bob3-test': [
    {
      type: 'sectionTitle',
      text: 'III bob yuzasidan test mashqlari va takrorlash',
    },
    {
      type: 'paragraph',
      text: 'III bobda ichki yonuv dvigatellarining tuzilishi, ishlash taktlari, issiqlik mashinasining FIK i, Karno formulasi hamda ekologiya masalalari o‘rganildi. To‘liq test topshiriqlarini «Testlar» bo‘limida ishlashingiz mumkin.',
    },
    {
      type: 'questions',
      title: 'Namuna test savollari',
      items: [
        'To‘rt taktli IYD da tirsakli val 10 marta aylansa, nechta ishchi yo‘l sodir bo‘ladi? (A) 10  (B) 5  (C) 20  (D) 4',
        'Issiqlik mashinasining FIK i formulasi qaysi? (A) Q₂/Q₁  (B) (Q₁−Q₂)/Q₁  (C) Q₁/(Q₁−Q₂)  (D) T₁/T₂',
        'Ideal Karno dvigateli uchun T₁ = 500 K, T₂ = 300 K bo‘lsa, FIK qancha? (A) 20%  (B) 40%  (C) 60%  (D) 80%',
      ],
    },
  ],

  'g9-bob3-xulosa': [
    {
      type: 'sectionTitle',
      text: 'III bob yuzasidan eng muhim xulosalar',
    },
    {
      type: 'numberedList',
      intro: 'Issiqlik dvigatellari bo‘yicha asosiy bilish zarur qoidalar:',
      items: [
        'Har qanday issiqlik dvigateli isitgich, ishchi jism va sovutkichdan iborat.',
        'Dvigatelning foydali ishi: A = Q₁ − Q₂.',
        'FIK: η = A / Q₁ = (Q₁ − Q₂) / Q₁; ideal mashina uchun η_max = (T₁ − T₂) / T₁.',
        'Hech qanday issiqlik mashinasining FIK i 100% ga yeta olmaydi.',
      ],
    },
    {
      type: 'keyTerms',
      terms: ['η = (Q₁ − Q₂)/Q₁', 'η_max = (T₁ − T₂)/T₁', '4-takt sikl', 'ekologik xavfsizlik'],
    },
  ],

  // ==================== IV BOB ====================
  'g9-mavzu-31': [
    {
      type: 'sectionTitle',
      text: 'Suyuqlikning tuzilishi va sirt taranglik hodisasi',
    },
    {
      type: 'paragraph',
      text: 'Suyuqliklar qattiq jismlar bilan gazlar orasidagi oraliq holatni egallaydi: ular deyarli siqilmaydi va ma’lum hajmga ega, biroq gazlar kabi oquvchan bo‘lib, idish shaklini oladi. Suv tomchisining sharsimon bo‘lishi, ignaning suv yuzasida botmay turishi yoki suv o‘rgimchagining suv ustida yurishi suyuqlik sirt tarangligi bilan izohlanadi.',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-18-sirt-taranglik.svg',
      caption: '18-rasm. Suyuqlik ichidagi va sirtidagi molekulalarga ta’sir etuvchi kuchlar',
      span: 2,
      size: 'wide',
    },
    {
      type: 'paragraph',
      text: 'Suyuqlik ichidagi molekulaga qo‘shni molekulalar hamma tomondan bir xil ta’sir ko‘rsatgani uchun natijaviy kuch nolga teng. Sirt qavatidagi molekulalar ustida esa suyuqlik molekulalari yo‘q, shuning uchun ular ichkariga qarab tortiladi. Natijada suyuqlik o‘z sirt yuzasini minimal (berilgan hajm uchun eng kichik sirt — shar) qilishga intiladi.',
    },
    {
      type: 'definition',
      text: 'Sirt taranglik kuchi sirt chegarasining l uzunligiga to‘g‘ri proporsional: F = σ · l. Bu yerda σ (sigma) — suyuqlikning sirt taranglik koeffitsiyenti (birligi N/m yoki J/m²).',
    },
    {
      type: 'keyTerms',
      terms: ['suyuqlik sirti', 'sirt taranglik kuchi', 'sirt taranglik koeffitsiyenti (σ)', 'minimal sirt'],
    },
    {
      type: 'questions',
      items: [
        'Nima uchun kichik suv va simob tomchilari sharsimon shaklga intiladi?',
        'Harorat oshganda va sovun eritmasi qo‘shilganda suvning sirt taranglik koeffitsiyenti qanday o‘zgaradi?',
      ],
    },
  ],

  'g9-mavzu-32': [
    {
      type: 'sectionTitle',
      text: 'Ho‘llash va ho‘llamaslik hodisalari',
    },
    {
      type: 'paragraph',
      text: 'Suyuqlik qattiq jism sirtiga tekkanda ikki xil natija kuzatiladi. Agar suyuqlik molekulalarining qattiq jism molekulalariga tortishish kuchi suyuqlik molekulalarining o‘zaro tortishishidan katta bo‘lsa, suyuqlik qattiq jism sirtiga yoyiladi — bu ho‘llash deyiladi (masalan, toza shishadagi suv). Aksincha bo‘lsa, suyuqlik shar shaklida yig‘ilib qoladi — bu ho‘llamaslik (masalan, shisha yoki yog‘och ustidagi simob, g‘oz patidagi suv).',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-19-kapillyar.svg',
      caption: '19-rasm. Ho‘llaydigan va ho‘llamaydigan suyuqliklarda kapillyar hodisalar',
      span: 2,
      size: 'wide',
    },
    {
      type: 'sectionTitle',
      text: 'Kapillyar hodisalar',
    },
    {
      type: 'paragraph',
      text: 'Ichki diametri juda kichik bo‘lgan ingichka naychalar kapillyarlar deyiladi (lotincha «capillus» — qil). Ho‘llaydigan suyuqlik kapillyar nay ichida botiq menisk hosil qilib yuqoriga ko‘tariladi, ho‘llamaydigan suyuqlik esa qavariq menisk hosil qilib pastga tushadi.',
    },
    {
      type: 'definition',
      text: 'Kapillyar nayda suyuqlikning ko‘tarilish (yoki tushish) balandligi: h = (2 σ) / (ρ g r), bu yerda r — kapillyar radiusi, ρ — suyuqlik zichligi.',
    },
    {
      type: 'paragraph',
      text: 'Kapillyarlik tabiatda va qishloq xo‘jaligida ulkan ahamiyatga ega: o‘simliklar ildizidan barglariga suv va minerallarning ko‘tarilishi, tuproqdagi namlikning saqlanishi, sochiq va salfetkaning suvni shimishi kapillyar hodisadir.',
    },
    {
      type: 'keyTerms',
      terms: ['ho‘llash', 'ho‘llamaslik', 'menisk', 'kapillyar hodisa', 'tuproq namligi'],
    },
    {
      type: 'questions',
      items: [
        'Nima uchun yozda ekinlar orasidagi tuproq tez-tez yumshatiladi (chopiq qilinadi)?',
        'Kapillyar nayning radiusi 2 marta kichraytirilsa, undagi suvning ko‘tarilish balandligi qanday o‘zgaradi?',
      ],
    },
  ],

  'g9-mavzu-33': [
    {
      type: 'sectionTitle',
      text: 'Sirt taranglik va kapillyarlik bo‘yicha masalalar yechish',
    },
    {
      type: 'example',
      title: '1-masala. Kapillyar nayda suvning ko‘tarilishi',
      given: [
        'r = 0,2 mm = 2 · 10⁻⁴ m',
        'σ = 0,073 N/m',
        'ρ = 1000 kg/m³',
        'g = 10 m/s²',
      ],
      find: ['h — ?'],
      formula: ['h = 2 σ / (ρ g r)'],
      solution: ['h = (2 · 0,073) / (1000 · 10 · 2 · 10⁻⁴) = 0,146 / 2 = 0,073 m'],
      answer: 'h = 7,3 sm',
    },
    {
      type: 'questions',
      title: 'Mustaqil yechish uchun masalalar',
      items: [
        'Uzunligi 5 sm bo‘lgan yupqa sim ramkani suv sirtidan uzish uchun qancha sirt taranglik kuchini yengish kerak? (Ramkaning ikki tomoni ham suvga tegadi, σ = 0,073 N/m)',
        'Spirt (σ = 0,022 N/m, ρ = 800 kg/m³) radiusi 0,5 mm bo‘lgan kapillyar nayda necha millimetrga ko‘tariladi?',
      ],
    },
  ],

  'g9-mavzu-34': [
    {
      type: 'sectionTitle',
      text: 'Laboratoriya ishi. Suyuqlikning sirt taranglik koeffitsiyentini aniqlash',
    },
    {
      type: 'paragraph',
      text: 'Tomchi uzilish usuli bilan suvning sirt taranglik koeffitsiyenti σ ni aniqlash mumkin. Pipetka yoki byuretka uchidan tomchi uzilayotgan paytda tomchining og‘irlik kuchi P = m₀ g bo‘yincha chegarasidagi sirt taranglik kuchiga F = σ · π d teng bo‘ladi.',
    },
    {
      type: 'numberedList',
      intro: 'Laboratoriya ishini bajarish tartibi:',
      items: [
        'Bo‘sh stakan massasi m₁ ni elektron tarozida o‘lchang.',
        'Pipetkadan stakanga n = 50 yoki 100 ta tomchi tomizing va stakanning umumiy massasi m₂ ni o‘lchang.',
        'Bitta tomchining massasini hisoblang: m₀ = (m₂ − m₁) / n.',
        'Pipetka uchining ichki diametri d ni shtangensirkul yordamida o‘lchang va σ = (m₀ g) / (π d) formuladan foydalaning.',
      ],
    },
    {
      type: 'definition',
      text: 'Hisoblash formulasi: σ = (m₂ − m₁) g / (n π d). Olingan qiymatni jadvaldagi suvning σ ≈ 0,073 N/m qiymati bilan taqqoslang.',
    },
  ],

  'g9-mavzu-35': [
    {
      type: 'sectionTitle',
      text: 'Kristall va amorf jismlar',
    },
    {
      type: 'paragraph',
      text: 'Qattiq jismlar ichki tuzilishiga ko‘ra ikkita katta guruhga bo‘linadi: kristall jismlar va amorf jismlar. Kristall jismlarda atom va molekulalar fazoda qat’iy davriy tartibda joylashib, kristall panjara hosil qiladi (osh tuzi, qand, muz, barcha metallar). Amorf jismlarda esa bunday uzoq tartib yo‘q (shisha, smola, mum, plastmassa).',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-20-kristall-amorf.svg',
      caption: '20-rasm. Kristall panjara va amorf modda tuzilishining qiyosiy chizmasi',
      span: 2,
      size: 'wide',
    },
    {
      type: 'definition',
      text: 'Anizotropiya — monokristallarning fizik xossalari (mustahkamligi, issiqlik va elektr o‘tkazuvchanligi, yorug‘lik sindirishi) turli yo‘nalishlarda turlicha bo‘lish xususiyatidir. Polikristallar va amorf jismlar esa izotropdir (xossalari hamma yo‘nalishda bir xil).',
    },
    {
      type: 'keyTerms',
      terms: ['kristall panjara', 'monokristall', 'polikristall', 'amorf jism', 'anizotropiya', 'izotropiya'],
    },
    {
      type: 'questions',
      items: [
        'Kristall va amorf jismlarning ichki tuzilishidagi asosiy farq nimada?',
        'Nima uchun metallar polikristall bo‘lsa ham izotrop xossa ko‘rsatadi?',
        'Kundalik turmushdan kristall va amorf jismlarga 4 tadan misol keltiring.',
      ],
    },
  ],

  'g9-mavzu-36': [
    {
      type: 'sectionTitle',
      text: 'Deformatsiya turlari va Guk qonuni',
    },
    {
      type: 'paragraph',
      text: 'Tashqi kuch ta’sirida qattiq jism shakli va o‘lchamlarining o‘zgarishi deformatsiya deyiladi. Asosiy deformatsiya turlari: cho‘zilish, siqilish, siljish, egilish va buralish. Agar tashqi kuch olingandan so‘ng jism o‘z dastlabki shaklini to‘liq tiklasa — elastik deformatsiya, shakl tiklanmasa — plastik deformatsiya deyiladi.',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-21-guk-diagramma.svg',
      caption: '21-rasm. Qattiq jismning cho‘zilish diagrammasi va Guk qonuni sohasi',
      span: 2,
      size: 'wide',
    },
    {
      type: 'paragraph',
      text: 'Sterjenni cho‘zishda ko‘ndalang kesim yuzasiga S to‘g‘ri keluvchi elastiklik kuchi F ning nisbati mexanik kuchlanish σ = F / S deyiladi. Uzunlik o‘zgarishi Δl ning boshlang‘ich uzunlik l₀ ga nisbati esa nisbiy uzayish ε = Δl / l₀ dir.',
    },
    {
      type: 'definition',
      text: 'Guk qonuni (umumiy ko‘rinish): Elastik deformatsiyada mexanik kuchlanish nisbiy uzayishga to‘g‘ri proporsional: σ = E · |ε|  yoki  F = (E S / l₀) Δl. Bu yerda E — materialning Yung moduli (elastiklik moduli, Pa).',
    },
    {
      type: 'keyTerms',
      terms: ['deformatsiya', 'elastik va plastik deformatsiya', 'mexanik kuchlanish (σ)', 'nisbiy uzayish (ε)', 'Yung moduli (E)'],
    },
    {
      type: 'questions',
      items: [
        'Mexanik kuchlanish va nisbiy uzayish qanday birliklarda o‘lchanadi?',
        'Yung modulining fizik ma’nosi nimadan iborat?',
        'Mustahkamlik chegarasi deganda nimani tushunasiz?',
      ],
    },
  ],

  'g9-mavzu-37': [
    {
      type: 'sectionTitle',
      text: 'Qattiq jismlarning mexanik xossalari bo‘yicha masalalar yechish',
    },
    {
      type: 'example',
      title: '1-masala. Po‘lat trosdagi kuchlanish va uzayish',
      given: [
        'l₀ = 10 m',
        'S = 2 mm² = 2 · 10⁻⁶ m²',
        'F = 400 N',
        'E(po‘lat) = 2 · 10¹¹ Pa',
      ],
      find: ['σ — ?', 'Δl — ?'],
      formula: ['σ = F / S', 'Δl = (F · l₀) / (E · S)'],
      solution: [
        'σ = 400 / (2 · 10⁻⁶) = 2 · 10⁸ Pa = 200 MPa',
        'Δl = (400 · 10) / (2 · 10¹¹ · 2 · 10⁻⁶) = 4000 / (4 · 10⁵) = 0,01 m = 1 sm',
      ],
      answer: 'σ = 200 MPa, Δl = 1 sm',
    },
    {
      type: 'questions',
      title: 'Mustaqil yechish uchun masalalar',
      items: [
        'Ko‘ndalang kesim yuzasi 5 mm² bo‘lgan mis simga 1000 N kuch qo‘yilganda undagi mexanik kuchlanishni toping.',
        'Uzunligi 4 m, kesimi 4 mm² bo‘lgan alyuminiy sim (E = 7 · 10¹⁰ Pa) 280 N kuch ostida necha millimetrga uzayadi?',
      ],
    },
  ],

  'g9-mavzu-38': [
    {
      type: 'sectionTitle',
      text: 'Qattiq jismlarning erishi va qotishi (kristallanish)',
    },
    {
      type: 'paragraph',
      text: 'Moddaning qattiq kristall holatdan suyuq holatga o‘tish jarayoni erish, teskari jarayon — suyuq holatdan qattiq holatga o‘tishi esa qotish (kristallanish) deyiladi. Har bir sof kristall modda normal bosimda aniq bir erish temperaturasiga ega (muz: 0 °C, qo‘rg‘oshin: 327 °C, temir: 1538 °C).',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-22-erish-grafigi.svg',
      caption: '22-rasm. Kristall jismning qizishi, erishi, suyuqlanmasi va qotish grafigi',
      span: 2,
      size: 'wide',
    },
    {
      type: 'definition',
      text: 'Muhim qonuniyat: Kristall jism eriyotgan vaqtda unga uzluksiz issiqlik berilishiga qaramay, jismning temperaturasi butun modda erib tugamaguncha o‘zgarmaydi. Berilayotgan issiqlik kristall panjarani buzishga (molekulalarning potensial energiyasini oshirishga) sarflanadi.',
    },
    {
      type: 'paragraph',
      text: 'Kristallanish (qotish) ham xuddi erish temperaturasida ro‘y beradi va bunda jism atrof-muhitga avval yutgan issiqligiga teng miqdorda energiya chiqaradi.',
    },
    {
      type: 'keyTerms',
      terms: ['erish', 'qotish (kristallanish)', 'erish temperaturasi', 'kristall panjarani buzish'],
    },
    {
      type: 'questions',
      items: [
        'Nima uchun muz eriyotganda suv va muz aralashmasining temperaturasi 0 °C da o‘zgarmay turadi?',
        'Qaysi metall eng qiyin eriydi (volfram, 3422 °C) va u qayerda ishlatiladi?',
      ],
    },
  ],

  'g9-mavzu-39': [
    {
      type: 'sectionTitle',
      text: 'Solishtirma erish issiqligi va amorf jismlarning erishi',
    },
    {
      type: 'paragraph',
      text: 'Erish temperaturasida turgan massasi 1 kg kristall moddani suyuqlikka aylantirish uchun zarur bo‘lgan issiqlik miqdori solishtirma erish issiqligi deyiladi va λ (lyambda) harfi bilan belgilanadi (birligi J/kg).',
    },
    {
      type: 'definition',
      text: 'Erish (yoki qotish) jarayonida yutiladigan/ajraladigan issiqlik miqdori: Q = λ · m. Masalan, muz uchun λ = 3,34 · 10⁵ J/kg.',
    },
    {
      type: 'paragraph',
      text: 'Amorf jismlarda (shisha, smola, plastmassa) kristall panjara bo‘lmagani uchun ularning aniq erish temperaturasi mavjud emas. Qizdirilganda amorf jism asta-sekin yumshaydi, harorati esa uzluksiz ko‘tarilib boradi — shuning uchun shishani qizdirib istalgan shaklga puflash mumkin.',
    },
    {
      type: 'example',
      title: 'Namuna masala — Muzni eritish',
      given: ['m = 2 kg muz (0 °C da)', 'λ = 3,34 · 10⁵ J/kg'],
      find: ['Q — ?'],
      formula: ['Q = λ · m'],
      solution: ['Q = 3,34 · 10⁵ · 2 = 6,68 · 10⁵ J = 668 kJ'],
      answer: 'Q = 668 kJ',
    },
    {
      type: 'keyTerms',
      terms: ['solishtirma erish issiqligi (λ)', 'amorf jism yumshashi', 'Q = λ m'],
    },
    {
      type: 'questions',
      items: [
        'Muzning solishtirma erish issiqligi 334 kJ/kg ekanligi nimani bildiradi?',
        '−10 °C li muzni eritib, 20 °C li suvga aylantirish uchun qanday uch bosqichda issiqlik sarflanadi?',
      ],
    },
  ],

  'g9-mavzu-40': [
    {
      type: 'sectionTitle',
      text: 'Bug‘lanish, kondensatsiya va to‘yingan bug‘',
    },
    {
      type: 'paragraph',
      text: 'Moddaning suyuq holatdan gaz (bug‘) holatiga o‘tishi bug‘ hosil bo‘lishi deyiladi. Uning ikki ko‘rinishi bor: suyuqlikning erkin sirtidan istalgan temperaturada sodir bo‘ladigan bug‘lanish hamda butun hajm bo‘ylab pufakchalar bilan kechadigan qaynash.',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-23-buglanish.svg',
      caption: '23-rasm. Bug‘lanish, kondensatsiya va dinamik muvozanat (to‘yingan bug‘)',
      span: 2,
      size: 'wide',
    },
    {
      type: 'paragraph',
      text: 'Suyuqlikdan eng tezkor molekulalar uchib chiqib ketgani uchun bug‘lanishda suyuqlik soviydi. Teskari jarayon — bug‘ molekulalarining suyuqlikka qaytishi kondensatsiya deyiladi. Yopiq idishda suyuqlikdan chiqayotgan va unga qaytayotgan molekulalar soni tenglashganda dinamik muvozanat qaror topadi.',
    },
    {
      type: 'definition',
      text: 'O‘z suyuqligi bilan dinamik muvozanatda turgan bug‘ to‘yingan bug‘ deyiladi. Qaynash — suyuqlik ichidagi to‘yingan bug‘ bosimi tashqi bosimga tenglashganda ro‘y beradigan jadal bug‘ hosil bo‘lish jarayonidir. Qaynashdagi issiqlik miqdori: Q = r · m.',
    },
    {
      type: 'keyTerms',
      terms: ['bug‘lanish', 'kondensatsiya', 'to‘yingan bug‘', 'qaynash', 'solishtirma bug‘lanish issiqligi (r)'],
    },
    {
      type: 'questions',
      items: [
        'Suyuqlikning bug‘lanish tezligi qanday omillarga (harorat, sirt yuzasi, shamol, suyuqlik turi) bog‘liq?',
        'Baland tog‘ cho‘qqisida suv nima uchun 100 °C dan pastroq temperaturada qaynaydi?',
      ],
    },
  ],

  'g9-mavzu-41': [
    {
      type: 'sectionTitle',
      text: 'Havoning namligi va atmosferadagi hodisalar',
    },
    {
      type: 'paragraph',
      text: 'Yer atmosferasida doimo suv bug‘lari mavjud. Havodagi suv bug‘ining miqdori iqlim, ob-havo, inson salomatligi va qishloq xo‘jaligi uchun juda muhim. Havoning namligi absolyut namlik va nisbiy namlik orqali tavsiflanadi.',
    },
    {
      type: 'definition',
      text: 'Absolyut namlik (ρ) — 1 m³ havoda mavjud bo‘lgan suv bug‘ining massasi (g/m³). Nisbiy namlik (φ) — havodagi suv bug‘i zichligi (yoki bosimi p) ning shu temperaturadagi to‘yingan bug‘ zichligi ρ₀ (yoki bosimi p₀) ga foiz nisbati: φ = (ρ / ρ₀) · 100% = (p / p₀) · 100%.',
    },
    {
      type: 'paragraph',
      text: 'Kechasi havo soviganda suv bug‘i to‘yingan holatga yetadigan temperatura shudring nuqtasi deyiladi. Shudring, tuman, bulutlar, yomg‘ir, qor va do‘l atmosferadagi suv bug‘ining kondensatsiyasi va kristallanishi natijasida hosil bo‘ladi.',
    },
    {
      type: 'keyTerms',
      terms: ['absolyut namlik', 'nisbiy namlik (φ)', 'shudring nuqtasi', 'tuman', 'kondensatsiya'],
    },
    {
      type: 'questions',
      items: [
        'Inson organizmi uchun eng qulay nisbiy namlik diapazoni necha foiz (40–60%)?',
        'Nima uchun yozning salqin tongida o‘t-o‘lanlarda shudring tushadi?',
      ],
    },
  ],

  'g9-mavzu-42': [
    {
      type: 'sectionTitle',
      text: 'Laboratoriya ishi. Havoning nisbiy namligini aniqlash',
    },
    {
      type: 'paragraph',
      text: 'Havoning nisbiy namligini o‘lchash uchun gigrometr va psixrometr asboblaridan foydalaniladi. Avgust psixrometri ikkita bir xil termometrdan iborat: biri quruq, ikkinchisining sharigi esa suv bilan ho‘llangan doka (bint) bilan o‘ralgan.',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-24-psixrometr.svg',
      caption: '24-rasm. Psixrometr tuzilishi va nisbiy namlikni aniqlash formulalari',
      span: 2,
      size: 'wide',
    },
    {
      type: 'numberedList',
      intro: 'Ishni bajarish tartibi:',
      items: [
        'Quruq termometr ko‘rsatishi t_q va ho‘l termometr ko‘rsatishi tₕ ni bir necha daqiqadan so‘ng yozib oling.',
        'Bug‘lanish issiqlik yutgani uchun ho‘l termometr har doim pastroq temperatura ko‘rsatadi (agar φ < 100%).',
        'Temperaturalar farqi Δt = t_q − tₕ ni hisoblang.',
        'Psixrometrik jadvaldan t_q qatori va Δt ustuni kesishmasidan havoning nisbiy namligi φ (%) ni aniqlang.',
      ],
    },
  ],

  'g9-mavzu-43': [
    {
      type: 'sectionTitle',
      text: 'Aggregat holat o‘zgarishlari va namlikka doir masalalar yechish',
    },
    {
      type: 'example',
      title: '1-masala. Muzni eritib, suvni qaynatish',
      given: [
        'm = 1 kg muz, boshlang‘ich t₀ = 0 °C',
        'λ = 3,34 · 10⁵ J/kg',
        'c_suv = 4200 J/(kg·°C)',
        'r = 2,26 · 10⁶ J/kg',
      ],
      find: ['Q_umumiy — ? (100 °C da to‘liq bug‘latish uchun)'],
      formula: ['Q = Q_erish + Q_isitish + Q_bug‘ = m(λ + cΔt + r)'],
      solution: [
        'Q_erish = 1 · 3,34 · 10⁵ = 334 kJ',
        'Q_isitish = 1 · 4200 · 100 = 420 kJ',
        'Q_bug‘ = 1 · 2,26 · 10⁶ = 2260 kJ',
        'Q_umumiy = 334 + 420 + 2260 = 3014 kJ',
      ],
      answer: 'Q ≈ 3,01 MJ',
    },
    {
      type: 'questions',
      title: 'Mustaqil yechish uchun masalalar',
      items: [
        '20 °C da to‘yingan suv bug‘ining zichligi 17,3 g/m³ ga teng. Agar havoda haqiqiy zichlik 10,38 g/m³ bo‘lsa, nisbiy namlik necha foiz?',
        '0,5 kg suv 100 °C da to‘liq bug‘langanda qancha issiqlik yutiladi?',
      ],
    },
  ],

  'g9-bob4-test': [
    {
      type: 'sectionTitle',
      text: 'IV bob yuzasidan test mashqlari va takrorlash',
    },
    {
      type: 'paragraph',
      text: 'IV bobda suyuqlikning sirt tarangligi, ho‘llash va kapillyarlik, kristall va amorf jismlar, Guk qonuni, erish va qotish, bug‘lanish va havo namligi mavzulari o‘rganildi. To‘liq testlarni «Testlar» bo‘limida yechishingiz mumkin.',
    },
    {
      type: 'questions',
      title: 'Namuna test savollari',
      items: [
        'Sirt taranglik koeffitsiyentining SI dagi birligi qaysi? (A) N  (B) N/m  (C) Pa  (D) J/kg',
        'Qaysi modda amorf jismga misol bo‘ladi? (A) osh tuzi  (B) temir  (C) shisha  (D) muz',
        'Havoning nisbiy namligi qaysi asbob bilan o‘lchanadi? (A) barometr  (B) dinamometr  (C) psixrometr  (D) kalorimetr',
      ],
    },
  ],

  'g9-bob4-xulosa': [
    {
      type: 'sectionTitle',
      text: 'IV bob yuzasidan eng muhim xulosalar',
    },
    {
      type: 'numberedList',
      intro: 'Suyuqlik va qattiq jismlar fizikasi bo‘yicha asosiy formulalar:',
      items: [
        'Sirt taranglik kuchi: F = σ l; kapillyar ko‘tarilish balandligi: h = 2 σ / (ρ g r).',
        'Qattiq jism uchun Guk qonuni: σ = E ε, bunda σ = F / S va ε = Δl / l₀.',
        'Erish va qotish issiqligi: Q = λ m; bug‘lanish va kondensatsiya issiqligi: Q = r m.',
        'Havoning nisbiy namligi: φ = (ρ / ρ₀) · 100% = (p / p₀) · 100%.',
      ],
    },
    {
      type: 'keyTerms',
      terms: ['F = σ l', 'h = 2σ/(ρgr)', 'σ = E ε', 'Q = λ m', 'Q = r m', 'φ = (p/p₀)·100%'],
    },
  ],
};
