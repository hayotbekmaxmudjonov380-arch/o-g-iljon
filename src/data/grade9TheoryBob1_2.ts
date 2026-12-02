import type { TheoryBlock } from './grade7TheoryContent';

export const GRADE_9_THEORY_BOB_1_2: Record<string, TheoryBlock[]> = {
  // ==================== I BOB ====================
  'g9-mavzu-1': [
    {
      type: 'sectionTitle',
      text: 'Molekulyar-kinetik nazariyaning asosiy qoidalari',
    },
    {
      type: 'paragraph',
      text: 'Atrofimizdagi barcha jismlar — havo, suv, metallar, tog‘ jinslari va tirik organizmlar tashqi ko‘rinishidan yaxlit va uzluksizdek tuyuladi. Biroq chuqur fizik tajribalar va zamonaviy elektron mikroskoplar har qanday modda nihoyatda kichik zarralardan tuzilganligini isbotladi. Moddalarning ichki tuzilishi va issiqlik xossalarini o‘rganuvchi bo‘lim molekulyar fizika deb ataladi.',
    },
    {
      type: 'definition',
      text: 'Molekulyar-kinetik nazariya (MKN) — barcha jismlarning tuzilishi va xossalarini ularni tashkil etuvchi atom va molekulalarning harakati hamda o‘zaro ta’siri asosida tushuntiruvchi ta’limotdir.',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-1-mkn.svg',
      caption: '1-rasm. Qattiq jism, suyuqlik va gazlarda molekulalarning joylashuvi',
      span: 2,
      size: 'wide',
    },
    {
      type: 'numberedList',
      intro: 'Molekulyar-kinetik nazariya uchta asosiy tajribaviy qoidaga tayanadi:',
      items: [
        'Barcha moddalar juda kichik zarralar — atomlar va molekulalardan tashkil topgan.',
        'Atom va molekulalar to‘xtovsiz va tartibsiz (xaotik) harakatda bo‘ladi; bu harakat issiqlik harakati deyiladi.',
        'Zarralar orasida bir vaqtning o‘zida ham tortishish, ham itarilish kuchlari mavjud bo‘ladi.',
      ],
    },
    {
      type: 'sectionTitle',
      text: 'Broun harakati va diffuziya',
    },
    {
      type: 'paragraph',
      text: '1827-yilda ingliz botanigi Robert Broun mikroskop ostida suvda muallaq turgan gul changi zarralarining hech qanday tashqi sababsiz to‘xtovsiz, tartibsiz va siniq chiziq bo‘ylab harakatlanishini kashf etdi. Bu hodisa keyinchalik Broun harakati deb ataldi. Broun zarrachasi mikroskopda ko‘rinadi, suv molekulalari esa ko‘rinmaydi; har lahzada zarrachaga har tomondan urilayotgan suv molekulalarining zarbalari o‘zaro muvozanatlashmagani uchun zarracha turtib suriladi.',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-2-broun.svg',
      caption: '2-rasm. Broun harakatining tartibsiz trayektoriyasi va urilish mexanizmi',
      span: 2,
      size: 'normal',
    },
    {
      type: 'paragraph',
      text: 'Molekulalarning uzluksiz harakatini tasdiqlovchi yana bir muhim hodisa — diffuziyadir. Masalan, xonaning bir burchagida atir sepilsa, bir necha soniyadan so‘ng uning hidi butun xonaga tarqaladi. Suyuqliklarda diffuziya sekinroq, qattiq jismlarda esa nihoyatda sekin kechadi (masalan, yaxshi silliqlangan qo‘rg‘oshin va oltin plastinkalar bir necha yilda bir-biriga bir necha millimetr kirib boradi).',
    },
    {
      type: 'definition',
      text: 'Diffuziya deb, bir-biriga tegib turgan ikki modda molekulalarining o‘z-o‘zidan aralashib ketish hodisasiga aytiladi.',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-3-diffuziya.svg',
      caption: '3-rasm. Diffuziya jarayonida molekulalarning aralashishi',
      span: 2,
      size: 'normal',
    },
    {
      type: 'sectionTitle',
      text: 'Molekulalarning o‘zaro ta’siri va agregat holatlar',
    },
    {
      type: 'paragraph',
      text: 'Agar molekulalar orasida faqat itarilish bo‘lganida edi, barcha moddalar tarqalib ketar edi. Agar faqat tortishish bo‘lganida esa, moddalar bir nuqtaga yig‘ilib qolardi. Amalda masofa o‘zgarishi bilan kuchlar tabiati o‘zgaradi: molekulalar muvozanat masofasidan uzoqlashganda tortishish kuchlari ustunlik qiladi, haddan tashqari yaqinlashganda esa keskin itarilish kuchlari yuzaga chiqadi.',
    },
    {
      type: 'keyTerms',
      terms: [
        'Molekulyar-kinetik nazariya',
        'atom va molekula',
        'issiqlik harakati',
        'Broun harakati',
        'diffuziya',
        'o‘zaro ta’sir kuchlari',
      ],
    },
    {
      type: 'questions',
      items: [
        'Molekulyar-kinetik nazariyaning uchta asosiy qoidasini sanab bering.',
        'Broun harakati nimani isbotlaydi va temperatura oshganda u qanday o‘zgaradi?',
        'Nima uchun diffuziya gazlarda tez, qattiq jismlarda esa juda sekin kechadi?',
        'Qattiq jismlarni siqish ham, cho‘zish ham qiyin ekanini molekulalar o‘zaro ta’siri bilan tushuntiring.',
      ],
    },
  ],

  'g9-mavzu-2': [
    {
      type: 'sectionTitle',
      text: 'Molekulalarning o‘lchami',
    },
    {
      type: 'paragraph',
      text: 'Atom va molekulalar shu qadar kichikki, ularni oddiy optik mikroskopda ham ko‘rib bo‘lmaydi. Oddiy molekulalarning diametri taxminan d ≈ 10⁻¹⁰ m dan 10⁻⁹ m gacha bo‘ladi. Masalan, vodorod atomining diametri qariyb 10⁻¹⁰ m (0,1 nm) ga teng. Agar 1 sm uzunlikdagi kesmaga 100 millionta atomni yonma-yon terilsa, ular bir qator hosil qiladi.',
    },
    {
      type: 'definition',
      text: 'Molekula o‘lchamining tartibi ~10⁻¹⁰ m (angstrem yoki nanometrning o‘ndan bir ulushi) ga teng bo‘lib, gaz va suyuqlik xossalarini hisoblashda asosiy o‘lchov bo‘lib xizmat qiladi.',
    },
    {
      type: 'sectionTitle',
      text: 'Nisbiy molekulyar va atom massa',
    },
    {
      type: 'paragraph',
      text: 'Bitta molekulaning massasi nihoyatda kichik (masalan, suv molekulasining massasi m₀ ≈ 3 · 10⁻²⁶ kg). Bunday mayda sonlar bilan hisoblash qiyin bo‘lgani uchun fizikada va kimyoda massa atom birligi (m.a.b.) hamda nisbiy molekulyar massa tushunchasi qo‘llaniladi. Massa atom birligi sifatida uglerod ¹²C izotopi atomi massasining 1/12 qismi qabul qilingan: 1 m.a.b. ≈ 1,66 · 10⁻²⁷ kg.',
    },
    {
      type: 'definition',
      text: 'Moddaning nisbiy molekulyar massasi Mᵣ deb, shu modda bitta molekulasi massasining uglerod ¹²C atomi massasining 1/12 qismiga nisbatiga aytiladi: Mᵣ = m₀ / (m₀(C) / 12).',
    },
    {
      type: 'example',
      title: 'Namuna masala — Bitta molekulaning massasi',
      given: ['Modda: suv (H₂O)', 'Mᵣ(H₂O) = 18', '1 m.a.b. = 1,66 · 10⁻²⁷ kg'],
      find: ['m₀ — ?'],
      formula: ['m₀ = Mᵣ · 1 m.a.b.'],
      solution: ['m₀ = 18 · 1,66 · 10⁻²⁷ kg ≈ 2,99 · 10⁻²⁶ kg'],
      answer: 'm₀ ≈ 3 · 10⁻²⁶ kg',
    },
    {
      type: 'keyTerms',
      terms: [
        'molekula o‘lchami',
        'massa atom birligi (m.a.b.)',
        'nisbiy atom massa',
        'nisbiy molekulyar massa',
      ],
    },
    {
      type: 'questions',
      items: [
        'Oddiy atom va molekulalarning o‘lchamlari qanday tartibda bo‘ladi?',
        'Nima uchun molekulalarning absolyut massasi o‘rniga nisbiy molekulyar massa ishlatiladi?',
        'Karbonat angidrid (CO₂) molekulasining nisbiy massasi va absolyut massasini hisoblang.',
      ],
    },
  ],

  'g9-mavzu-3': [
    {
      type: 'sectionTitle',
      text: 'Modda miqdori va mol',
    },
    {
      type: 'paragraph',
      text: 'Makroskopik jismlardagi molekulalar soni nihoyatda katta (masalan, bir stakan suvda ~10²⁵ ta molekula bor). Shuning uchun molekulalar sonini donalab sanash o‘rniga «modda miqdori» deb ataladigan maxsus fizik kattalik — mol qo‘llaniladi.',
    },
    {
      type: 'definition',
      text: '1 mol — bu massasi 0,012 kg bo‘lgan uglerod (¹²C) da qancha atom bo‘lsa, o‘zida shuncha zarra (atom yoki molekula) saqlovchi modda miqdoridir.',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-4-mol-mass.svg',
      caption: '4-rasm. Turli moddalarning 1 mol miqdori va molyar massasi',
      span: 2,
      size: 'wide',
    },
    {
      type: 'sectionTitle',
      text: 'Avogadro doimiysi va molyar massa',
    },
    {
      type: 'paragraph',
      text: 'Har qanday moddaning 1 molidagi zarralar soni bir xil bo‘lib, u italyan olimi Amedeo Avogadro sharafiga Avogadro doimiysi deyiladi: Nₐ = 6,02 · 10²³ mol⁻¹. Modda miqdori ν (nyu) jismdagi molekulalar soni N ning Avogadro soniga nisbati bilan topiladi: ν = N / Nₐ.',
    },
    {
      type: 'paragraph',
      text: '1 mol moddaning massasiga molyar massa deyiladi va M harfi bilan belgilanadi (birligi kg/mol). Molyar massa nisbiy molekulyar massa bilan M = Mᵣ · 10⁻³ kg/mol formula orqali bog‘lanadi. Jism massasi m ma’lum bo‘lsa, modda miqdori ν = m / M bo‘ladi.',
    },
    {
      type: 'definition',
      text: 'Modda miqdori ν = N / Nₐ = m / M. Bitta molekulaning massasi esa m₀ = M / Nₐ tenglama orqali aniqlanadi.',
    },
    {
      type: 'keyTerms',
      terms: ['modda miqdori', 'mol', 'Avogadro doimiysi (Nₐ)', 'molyar massa (M)'],
    },
    {
      type: 'questions',
      items: [
        '1 mol modda deganda nimani tushunasiz?',
        'Avogadro doimiysining fizik ma’nosi va son qiymati nimaga teng?',
        '1 mol suv va 1 mol temirda molekulalar (atomlar) soni va massalari qanday farq qiladi?',
      ],
    },
  ],

  'g9-mavzu-4': [
    {
      type: 'sectionTitle',
      text: 'MKN asosiy tushunchalari va modda miqdorini hisoblash',
    },
    {
      type: 'paragraph',
      text: 'Ushbu mashg‘ulotda modda miqdori, molekulalar soni, bitta molekulaning massasi va konsentratsiyani aniqlashga doir tipik masalalarni yechish usullarini ko‘rib chiqamiz. Barcha kattaliklarni Xalqaro birliklar tizimi (SI) ga — kilogramm, metr, mol birliklariga keltirish muhim.',
    },
    {
      type: 'example',
      title: '1-masala. Suvdagi molekulalar sonini topish',
      given: ['m = 0,36 kg (360 g)', 'M = 0,018 kg/mol', 'Nₐ = 6,02 · 10²³ mol⁻¹'],
      find: ['ν — ?', 'N — ?'],
      formula: ['ν = m / M', 'N = ν · Nₐ'],
      solution: [
        'ν = 0,36 / 0,018 = 20 mol',
        'N = 20 · 6,02 · 10²³ = 1,204 · 10²⁵ ta',
      ],
      answer: 'ν = 20 mol, N ≈ 1,2 · 10²⁵ ta',
    },
    {
      type: 'example',
      title: '2-masala. Alyuminiydagi atomlar konsentratsiyasi',
      given: [
        'ρ = 2700 kg/m³',
        'M = 0,027 kg/mol',
        'Nₐ = 6,02 · 10²³ mol⁻¹',
      ],
      find: ['n — ? (1 m³ dagi atomlar soni)'],
      formula: ['n = N / V = (m / M) · Nₐ / V = (ρ · Nₐ) / M'],
      solution: [
        'n = (2700 · 6,02 · 10²³) / 0,027',
        'n = 10⁵ · 6,02 · 10²³ = 6,02 · 10²⁸ m⁻³',
      ],
      answer: 'n ≈ 6 · 10²⁸ m⁻³',
    },
    {
      type: 'questions',
      title: 'Mustaqil yechish uchun masalalar',
      items: [
        'Massasi 64 g bo‘lgan kislorod (O₂, M = 32 g/mol) necha mol va unda nechta molekula bor?',
        'Azot (N₂, M = 28 g/mol) bitta molekulasining massasini kilogrammlarda hisoblang.',
        '2 · 10²⁴ ta suv molekulasi necha gramm massaga ega bo‘ladi?',
      ],
    },
  ],

  'g9-mavzu-5': [
    {
      type: 'sectionTitle',
      text: 'Ideal gaz modeli va uning bosimi',
    },
    {
      type: 'paragraph',
      text: 'Real gaz molekulalari orasida ham tortishish, ham itarilish kuchlari mavjud, molekulalarning o‘zlari esa ma’lum hajmni egallaydi. Biroq siyraklashtirilgan gazlarda molekulalar orasidagi masofa ularning o‘lchamidan yuzlab marta katta bo‘ladi. Shuning uchun nazariy hisoblashlarda soddalashtirilgan fizik model — ideal gaz tushunchasi kiritiladi.',
    },
    {
      type: 'definition',
      text: 'Ideal gaz deb, molekulalarining xususiy hajmi idish hajmiga nisbatan nihoyatda kichik, molekulalar orasidagi o‘zaro tortishish kuchlari esa hisobga olinmaydigan darajada kuchsiz bo‘lgan gaz modeliga aytiladi.',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-5-ideal-gaz.svg',
      caption: '5-rasm. Ideal gaz molekulalarining idish devoriga urilishi va bosim hosil bo‘lishi',
      span: 2,
      size: 'wide',
    },
    {
      type: 'sectionTitle',
      text: 'MKN ning asosiy tenglamasi',
    },
    {
      type: 'paragraph',
      text: 'Gazning idish devoriga ko‘rsatadigan bosimi son-sanoqsiz molekulalarning devorga muttasil urilishi natijasida yuzaga keladi. Har bir molekula devordan elastik qaytganda impuls beradi. Idishning birlik hajmidagi molekulalar soni n = N / V konsentratsiya, bitta molekula massasi m₀ va o‘rtacha kvadratik tezligi v̄ bo‘lsa, MKN ning asosiy tenglamasi quyidagicha yoziladi:',
    },
    {
      type: 'definition',
      text: 'p = (1/3) · n · m₀ · v̄²  yoki  p = (2/3) · n · Eₖ — molekulyar-kinetik nazariyaning asosiy tenglamasi (Klauzius tenglamasi). Bu yerda Eₖ = m₀ v̄² / 2 — bitta molekulaning o‘rtacha kinetik energiyasi.',
    },
    {
      type: 'keyTerms',
      terms: ['ideal gaz', 'gaz bosimi', 'konsentratsiya (n)', 'MKN asosiy tenglamasi'],
    },
    {
      type: 'questions',
      items: [
        'Qanday sharoitda real gazni ideal gaz deb qarash mumkin?',
        'Gazning idish devoriga beradigan bosimi mikroskopik nuqtayi nazardan qanday paydo bo‘ladi?',
        'Gaz konsentratsiyasi 2 marta oshib, molekulalar o‘rtacha kvadratik tezligi o‘zgarmasa, bosim qanday o‘zgaradi?',
      ],
    },
  ],

  'g9-mavzu-6': [
    {
      type: 'sectionTitle',
      text: 'Issiqlik muvozanati va temperatura tushunchasi',
    },
    {
      type: 'paragraph',
      text: 'Kundalik hayotda «issiq», «iliq», «sovuq» degan tushunchalarni ko‘p ishlatamiz. Fizikada jismlarning qizish darajasini miqdoriy jihatdan ifodalash uchun temperatura tushunchasi kiritilgan. Ikki har xil temperaturali jism bir-biriga tekkizilsa, issiq jism soviydi, sovuq jism esa isiydi va ma’lum vaqtdan keyin ularning temperaturalari tenglashib, issiqlik muvozanati qaror topadi.',
    },
    {
      type: 'definition',
      text: 'Temperatura — jismlar issiqlik muvozanati holatini xarakterlovchi fizik kattalik bo‘lib, u molekulalarning ilgarilanma harakat o‘rtacha kinetik energiyasining o‘lchovidir: Eₖ = (3/2) k T.',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-6-termometr.svg',
      caption: '6-rasm. Selsiy (°C) va mutlaq Kelvin (K) temperatura shkalalari',
      span: 2,
      size: 'normal',
    },
    {
      type: 'sectionTitle',
      text: 'Mutlaq temperatura va Bolsman doimiysi',
    },
    {
      type: 'paragraph',
      text: 'Turmushda Selsiy shkalasi (t, °C) keng qo‘llaniladi: normal atmosfera bosimida muzning erish temperaturasi 0 °C, suvning qaynash temperaturasi 100 °C ga teng. Ilmiy hisoblashlarda esa Uilyam Tomson (Kelvin) kiritgan mutlaq temperatura shkalasi (T, K) ishlatiladi. Mutlaq nol (0 K = −273,15 °C) da molekulalarning ilgarilanma issiqlik harakati to‘xtaydigan nazariy chegara hisoblanadi.',
    },
    {
      type: 'definition',
      text: 'Selsiy va Kelvin shkalalari orasidagi bog‘lanish: T = t + 273 (aniqrog‘i t + 273,15). Gaz bosimi va mutlaq temperatura orasidagi bog‘lanish: p = n · k · T, bu yerda k = 1,38 · 10⁻²³ J/K — Bolsman doimiysi.',
    },
    {
      type: 'keyTerms',
      terms: ['issiqlik muvozanati', 'temperatura', 'Selsiy shkalasi', 'Kelvin shkalasi', 'mutlaq nol', 'Bolsman doimiysi (k)'],
    },
    {
      type: 'questions',
      items: [
        'Temperaturaning molekulyar-kinetik ta’rifi qanday?',
        '27 °C va −73 °C temperaturalarni Kelvin shkalasida ifodalang.',
        'Bir xil temperaturadagi kislorod va vodorod molekulalarining o‘rtacha kinetik energiyalarini taqqoslang.',
      ],
    },
  ],

  'g9-mavzu-7': [
    {
      type: 'sectionTitle',
      text: 'Gaz molekulalarining harakat tezligi va Maksvell taqsimoti',
    },
    {
      type: 'paragraph',
      text: 'Gazdagi milliardlab molekulalar har lahzada bir-biri bilan to‘qnashib, tezliklarining qiymati va yo‘nalishini tinimsiz o‘zgartirib turadi. Shu sababli bir idishdagi molekulalarning ba’zilari juda sekin, ba’zilari juda tez, asosiy qismi esa o‘rtacha tezlikka yaqin tezlikda harakatlanadi. Molekulalar tezliklarining bu qonuniy taqsimotini 1859-yilda Jeyms Maksvell nazariy aniqlagan, 1920-yilda esa Otto Shtern tajribada tasdiqlagan.',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-7-tezlik-taqsimot.svg',
      caption: '7-rasm. Turli temperaturalarda gaz molekulalarining tezliklar bo‘yicha taqsimot egrilari',
      span: 2,
      size: 'wide',
    },
    {
      type: 'sectionTitle',
      text: 'O‘rtacha kvadratik tezlik formulasi',
    },
    {
      type: 'paragraph',
      text: 'Eₖ = m₀ v̄² / 2 = (3/2) k T tenglikdan molekulalarning o‘rtacha kvadratik tezligi v̄ ni topish mumkin. Bunda m₀ · Nₐ = M va k · Nₐ = R (universal gaz doimiysi, R ≈ 8,31 J/(mol·K)) munosabatlardan foydalanamiz:',
    },
    {
      type: 'definition',
      text: 'Gaz molekulalarining o‘rtacha kvadratik tezligi: v̄ = √(3 k T / m₀) = √(3 R T / M). Demak, temperatura oshganda tezlik ortadi, molyar massasi katta (og‘ir) gaz molekulalari esa sekinroq harakatlanadi.',
    },
    {
      type: 'example',
      title: 'Namuna masala — Azot molekulalarining tezligi',
      given: ['T = 300 K (27 °C)', 'M = 0,028 kg/mol', 'R = 8,31 J/(mol·K)'],
      find: ['v̄ — ?'],
      formula: ['v̄ = √(3 R T / M)'],
      solution: [
        'v̄ = √(3 · 8,31 · 300 / 0,028)',
        'v̄ = √(7479 / 0,028) ≈ √267107 ≈ 517 m/s',
      ],
      answer: 'v̄ ≈ 517 m/s',
    },
    {
      type: 'keyTerms',
      terms: ['o‘rtacha kvadratik tezlik', 'Maksvell taqsimoti', 'Shtern tajribasi', 'universal gaz doimiysi'],
    },
    {
      type: 'questions',
      items: [
        'Nima uchun gazdagi barcha molekulalarning tezligi bir xil bo‘lmaydi?',
        'Vodorod va kislorod bir xil temperaturada bo‘lsa, qaysi gaz molekulalari tezroq harakatlanadi va necha marta?',
        'Gazning mutlaq temperaturasi 4 marta oshirilsa, molekulalarning o‘rtacha kvadratik tezligi necha marta ortadi?',
      ],
    },
  ],

  'g9-mavzu-8': [
    {
      type: 'sectionTitle',
      text: 'MKN asosiy tenglamasi va temperatura bo‘yicha masalalar yechish',
    },
    {
      type: 'paragraph',
      text: 'Bu mavzuda p = n k T, Eₖ = (3/2) k T va v̄ = √(3 R T / M) tenglamalarini birgalikda qo‘llashni mashq qilamiz. Ayniqsa temperaturani Selsiydan Kelvinga (T = t + 273) o‘tkazishni unutmaslik kerak.',
    },
    {
      type: 'example',
      title: '1-masala. Xona havosidagi bosim va konsentratsiya',
      given: ['p = 100 kPa = 10⁵ Pa', 't = 27 °C ⇒ T = 300 K', 'k = 1,38 · 10⁻²³ J/K'],
      find: ['n — ?'],
      formula: ['p = n k T  ⇒  n = p / (k T)'],
      solution: ['n = 10⁵ / (1,38 · 10⁻²³ · 300) ≈ 2,4 · 10²⁵ m⁻³'],
      answer: 'n ≈ 2,4 · 10²⁵ m⁻³',
    },
    {
      type: 'example',
      title: '2-masala. Molekulaning o‘rtacha kinetik energiyasi',
      given: ['t = 127 °C ⇒ T = 400 K', 'k = 1,38 · 10⁻²³ J/K'],
      find: ['Eₖ — ?'],
      formula: ['Eₖ = (3/2) k T'],
      solution: ['Eₖ = 1,5 · 1,38 · 10⁻²³ · 400 = 8,28 · 10⁻²¹ J'],
      answer: 'Eₖ = 8,28 · 10⁻²¹ J',
    },
    {
      type: 'questions',
      title: 'Mustaqil yechish uchun masalalar',
      items: [
        'T = 200 K temperaturada gaz molekulalarining o‘rtacha kinetik energiyasini hisoblang.',
        'Konsentratsiyasi 2 · 10²⁵ m⁻³ va temperaturasi 300 K bo‘lgan ideal gaz bosimini toping.',
        'Geliy (M = 4 g/mol) atomlarining 27 °C temperaturadagi o‘rtacha kvadratik tezligi qanday?',
      ],
    },
  ],

  'g9-mavzu-9': [
    {
      type: 'sectionTitle',
      text: 'Makroskopik parametrlar va Mendeleyev–Klapeyron tenglamasi',
    },
    {
      type: 'paragraph',
      text: 'Berilgan massali ideal gazning holatini uchta asosiy makroskopik parametr to‘liq belgilaydi: bosim (p), hajm (V) va mutlaq temperatura (T). Bu uch kattalikni o‘zaro bog‘lovchi tenglama ideal gaz holat tenglamasi deyiladi. Uni 1834-yilda fransuz fizigi B. Klapeyron keltirib chiqargan, keyinchalik rus olimi D. I. Mendeleyev Avogadro qonuni bilan birlashtirib umumiy ko‘rinishga keltirgan.',
    },
    {
      type: 'definition',
      text: 'Mendeleyev–Klapeyron tenglamasi: p V = ν R T = (m / M) R T. Bu yerda R = Nₐ · k ≈ 8,31 J/(mol·K) — universal gaz doimiysi.',
    },
    {
      type: 'sectionTitle',
      text: 'Klapeyron tenglamasi (o‘zgarmas massa uchun)',
    },
    {
      type: 'paragraph',
      text: 'Agar gazning massasi m va turi (M) o‘zgarmasa, ν R = const bo‘ladi. Bundan gaz bir holatdan (p₁, V₁, T₁) boshqa holatga (p₂, V₂, T₂) o‘tganda bajariladigan Klapeyron tenglamasi kelib chiqadi:',
    },
    {
      type: 'definition',
      text: '(p₁ V₁) / T₁ = (p₂ V₂) / T₂ = const — Klapeyronning birlashgan gaz qonuni.',
    },
    {
      type: 'keyTerms',
      terms: [
        'makroskopik parametrlar',
        'holat tenglamasi',
        'Mendeleyev–Klapeyron tenglamasi',
        'Klapeyron tenglamasi',
        'universal gaz doimiysi (R)',
      ],
    },
    {
      type: 'questions',
      items: [
        'Ideal gaz holatini tavsiflovchi uchta asosiy makroskopik parametr qaysilar?',
        'Mendeleyev–Klapeyron tenglamasi yordamida gaz zichligini qanday ifodalash mumkin (ρ = p M / (R T))?',
        'Normal sharoitda (p₀ = 101,3 kPa, T₀ = 273 K) 1 mol har qanday gaz egallaydigan hajm (22,4 litr) ni hisoblab tekshiring.',
      ],
    },
  ],

  'g9-mavzu-10': [
    {
      type: 'sectionTitle',
      text: 'Izotermik jarayon va Boyl–Mariott qonuni',
    },
    {
      type: 'paragraph',
      text: 'Ko‘pchilik real jarayonlarda gazning uchta parametridan bittasi o‘zgarmas bo‘lib, qolgan ikkitasi o‘zgaradi. Bunday jarayonlar izojarayonlar deyiladi. Agar jarayon o‘zgarmas temperaturada (T = const) kechsa, unga izotermik jarayon deyiladi (yunoncha «izos» — teng, «terme» — issiqlik).',
    },
    {
      type: 'definition',
      text: 'Boyl–Mariott qonuni (1662 / 1676): O‘zgarmas massali ideal gazning o‘zgarmas temperaturadagi bosimi va hajmi ko‘paytmasi o‘zgarmas kattalikdir: p₁ V₁ = p₂ V₂ = const (T = const).',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-8-izoterma.svg',
      caption: '8-rasm. Izotermik jarayon grafigi — izotermalar (giperbolalar)',
      span: 2,
      size: 'wide',
    },
    {
      type: 'paragraph',
      text: 'Koordinatalari (p, V) bo‘lgan diagrammada izotermik jarayon grafigi giperbola ko‘rinishida bo‘ladi va izoterma deb ataladi. Temperatura qancha yuqori bo‘lsa, izoterma koordinata boshidan shuncha yuqorida joylashadi.',
    },
    {
      type: 'keyTerms',
      terms: ['izojarayon', 'izotermik jarayon', 'Boyl–Mariott qonuni', 'izoterma'],
    },
    {
      type: 'questions',
      items: [
        'Izotermik jarayonda gazni sekin siqish kerakmi yoki tez? Nima uchun?',
        'Hajmi 6 litr bo‘lgan gaz izotermik ravishda 2 litrgacha siqilsa, bosimi necha marta ortadi?',
        'p–T va V–T koordinatalarida izoterma chizig‘i qanday ko‘rinishda bo‘ladi?',
      ],
    },
  ],

  'g9-mavzu-11': [
    {
      type: 'sectionTitle',
      text: 'Izobarik jarayon va Gey–Lyussak qonuni',
    },
    {
      type: 'paragraph',
      text: 'O‘zgarmas bosimda (p = const) kechadigan termodinamik jarayon izobarik jarayon deyiladi («baros» — og‘irlik, bosim). Masalan, ustiga erkin harakatlanuvchi porshen qo‘yilgan silindrdagi gaz qizdirilganda tashqi atmosfera bosimi o‘zgarmagan holda gaz kengayadi.',
    },
    {
      type: 'definition',
      text: 'Gey–Lyussak qonuni (1802): O‘zgarmas bosimda berilgan massali gaz hajmi uning mutlaq temperaturasiga to‘g‘ri proporsionaldir: V₁ / T₁ = V₂ / T₂ = const (p = const).',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-9-izobara.svg',
      caption: '9-rasm. V(T) diagrammasida izobaralar (turli bosimlar uchun)',
      span: 2,
      size: 'wide',
    },
    {
      type: 'paragraph',
      text: 'Selsiy shkalasida bu qonun V = V₀ (1 + α t) ko‘rinishda yoziladi, bunda α = 1/273 K⁻¹ — barcha ideal gazlar uchun bir xil bo‘lgan hajmiy kengayishning termik koeffitsiyenti.',
    },
    {
      type: 'keyTerms',
      terms: ['izobarik jarayon', 'Gey–Lyussak qonuni', 'izobara'],
    },
    {
      type: 'questions',
      items: [
        'Qanday tajriba yordamida izobarik jarayonni kuzatish mumkin?',
        'V(T) grafikda ikki izobaradan qaysi biri kattaroq bosimga mos keladi?',
        '300 K temperaturada 4 litr hajm egallagan gaz izobarik ravishda 600 K gacha qizdirilsa, hajmi qancha bo‘ladi?',
      ],
    },
  ],

  'g9-mavzu-12': [
    {
      type: 'sectionTitle',
      text: 'Izoxorik jarayon va Sharl qonuni',
    },
    {
      type: 'paragraph',
      text: 'O‘zgarmas hajmda (V = const) kechadigan jarayon izoxorik jarayon deyiladi («xora» — hajm, sig‘im). Masalan, germetik yopilgan po‘lat ballon yoki avtomobil shinalaridagi gaz qiziganda hajmi deyarli o‘zgarmay, bosimi ortadi.',
    },
    {
      type: 'definition',
      text: 'Sharl qonuni (1787): O‘zgarmas hajmda berilgan massali gaz bosimi uning mutlaq temperaturasiga to‘g‘ri proporsionaldir: p₁ / T₁ = p₂ / T₂ = const (V = const).',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-10-izoxora.svg',
      caption: '10-rasm. p(T) diagrammasida izoxoralar',
      span: 2,
      size: 'wide',
    },
    {
      type: 'paragraph',
      text: 'p(T) koordinatalarida izoxora koordinata boshidan chiquvchi to‘g‘ri chiziqdan iborat. Hajm qancha kichik bo‘lsa, izoxora shuncha tik ko‘tariladi.',
    },
    {
      type: 'keyTerms',
      terms: ['izoxorik jarayon', 'Sharl qonuni', 'izoxora'],
    },
    {
      type: 'questions',
      items: [
        'Yozda quyoshda qolgan yopiq plastik idish yoki shinalar nima uchun shishib ketadi?',
        'Nima uchun aerozol ballonlarini olovga tashlash xavfli?',
        'Yopiq ballondagi gaz bosimi 300 K da 200 kPa bo‘lsa, 450 K da qancha bo‘ladi?',
      ],
    },
  ],

  'g9-mavzu-13': [
    {
      type: 'sectionTitle',
      text: 'Amaliy mashg‘ulot. Molekulalarning o‘lchamini baholash',
    },
    {
      type: 'paragraph',
      text: 'Molekula o‘lchamini oddiy laboratoriya sharoitida Reyley usuli — suv sirtiga tomizilgan juda kichik moy (yoki oleyna kislotasi) tomchisining yoyilishini o‘lchash orqali baholash mumkin. Suvda erimaydigan moy suv sirtida maksimal yoyilib, qalinligi bir dona molekula uzunligiga yaqin monomolekulyar parda hosil qiladi.',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-11-moy-parda.svg',
      caption: '11-rasm. Suv yuzasidagi yupqa moy pardasi qalinligi orqali molekula o‘lchamini aniqlash',
      span: 2,
      size: 'wide',
    },
    {
      type: 'numberedList',
      intro: 'Amaliy ishni bajarish tartibi:',
      items: [
        'Kichik pipetka yordamida ma’lum hajmli (masalan, V = 1 mm³ = 10⁻⁹ m³) tomchi hajmini aniqlang.',
        'Keng idishdagi toza suv yuzasiga likopodiya kukuni sepib, markazga bir tomchi moy tomizing.',
        'Hosil bo‘lgan doirasimon dog‘ning diametri D va yuzasi S = π D² / 4 ni chizg‘ich bilan o‘lchang.',
        'Parda qalinligi d = V / S formuladan molekula o‘lchamini baholang (odatda d ≈ 10⁻⁹ m chiqadi).',
      ],
    },
    {
      type: 'definition',
      text: 'Hisoblash formulasi: d = V / S = 4 V / (π D²). Moy pardasining qalinligi molekulaning chiziqli o‘lchamidan kichik bo‘la olmaydi.',
    },
    {
      type: 'questions',
      items: [
        'Nima uchun bu tajribada suvda erimaydigan moy va juda kichik tomchi tanlanadi?',
        'Agar V = 0,8 mm³ moy tomchisi S = 0,5 m² yuzaga yoyilsa, molekula o‘lchami taxminan qancha chiqadi?',
      ],
    },
  ],

  'g9-mavzu-14': [
    {
      type: 'sectionTitle',
      text: 'Izojarayonlar va holat tenglamasiga doir masalalar yechish',
    },
    {
      type: 'example',
      title: '1-masala. Izotermik siqilish (Boyl–Mariott qonuni)',
      given: ['V₁ = 12 l', 'p₁ = 100 kPa', 'V₂ = 3 l', 'T = const'],
      find: ['p₂ — ?'],
      formula: ['p₁ V₁ = p₂ V₂  ⇒  p₂ = p₁ V₁ / V₂'],
      solution: ['p₂ = (100 · 12) / 3 = 400 kPa'],
      answer: 'p₂ = 400 kPa',
    },
    {
      type: 'example',
      title: '2-masala. Mendeleyev–Klapeyron tenglamasi',
      given: [
        'V = 8,31 l = 8,31 · 10⁻³ m³',
        'p = 200 kPa = 2 · 10⁵ Pa',
        'T = 400 K',
        'M(O₂) = 0,032 kg/mol',
      ],
      find: ['m — ?'],
      formula: ['p V = (m / M) R T  ⇒  m = (p V M) / (R T)'],
      solution: [
        'm = (2 · 10⁵ · 8,31 · 10⁻³ · 0,032) / (8,31 · 400)',
        'm = (1662 · 0,032) / 3324 = 0,016 kg = 16 g',
      ],
      answer: 'm = 16 g',
    },
    {
      type: 'questions',
      title: 'Nazorat masalalari',
      items: [
        'Izobarik ravishda 27 °C dan 327 °C gacha qizdirilgan gazning hajmi necha marta ortadi?',
        '20 l sig‘imli ballondagi gaz bosimi 27 °C da 1,5 MPa. Harorat −23 °C ga tushsa, bosim qancha bo‘ladi?',
      ],
    },
  ],

  'g9-bob1-test': [
    {
      type: 'sectionTitle',
      text: 'I bob yuzasidan test mashqlari va takrorlash',
    },
    {
      type: 'paragraph',
      text: 'I bobda siz modda tuzilishining MKN asoslari, molekula massasi va modda miqdori, ideal gaz bosimi tenglamasi, mutlaq temperatura shkalasi hamda uchta asosiy izojarayon (izotermik, izobarik, izoxorik) bilan tanishdingiz. Bilimingizni tekshirish uchun quyidagi nazorat savollarini bajaring va yuqoridagi «Testlar» bo‘limida I bob onlayn testini ishlang.',
    },
    {
      type: 'questions',
      title: 'Namuna test savollari',
      items: [
        'Modda miqdori 2 mol bo‘lgan gazda nechta molekula bor? (A) 3,01·10²³  (B) 6,02·10²³  (C) 1,204·10²⁴  (D) 2,4·10²⁴',
        'Mutlaq nol temperatura Selsiy shkalasida qanchaga teng? (A) 0 °C  (B) −100 °C  (C) −273 °C  (D) +273 °C',
        'O‘zgarmas bosimda gazning mutlaq temperaturasi 2 marta ortsa, hajmi qanday o‘zgaradi? (A) 2 marta kamayadi  (B) 2 marta ortadi  (C) o‘zgarmaydi  (D) 4 marta ortadi',
        'Ideal gaz molekulalarining o‘rtacha kinetik energiyasi qaysi parametrga to‘g‘ri proporsional? (A) faqat hajmga  (B) faqat massaga  (C) mutlaq temperaturaga  (D) idish shakliga',
      ],
    },
  ],

  'g9-bob1-xulosa': [
    {
      type: 'sectionTitle',
      text: 'I bob yuzasidan eng muhim xulosalar va formulalar',
    },
    {
      type: 'numberedList',
      intro: 'Modda tuzilishining molekulyar-kinetik nazariyasi bo‘yicha asosiy qonuniyatlar:',
      items: [
        'Barcha moddalar atom va molekulalardan tuzilgan; ular tartibsiz issiqlik harakatida bo‘ladi va o‘zaro tortishish/itarilish kuchlari bilan ta’sirlashadi.',
        'Modda miqdori: ν = N / Nₐ = m / M, bunda Avogadro soni Nₐ = 6,02 · 10²³ mol⁻¹.',
        'MKN asosiy tenglamasi: p = (1/3) n m₀ v̄² = (2/3) n Eₖ = n k T.',
        'Temperatura — molekulalar ilgarilanma harakat o‘rtacha kinetik energiyasining o‘lchovi: Eₖ = (3/2) k T; T = t + 273.',
        'Mendeleyev–Klapeyron tenglamasi: p V = (m / M) R T, R = 8,31 J/(mol·K).',
        'Izojarayonlar: Boyl–Mariott (p₁V₁ = p₂V₂), Gey–Lyussak (V₁/T₁ = V₂/T₂), Sharl (p₁/T₁ = p₂/T₂).',
      ],
    },
    {
      type: 'keyTerms',
      terms: ['MKN', 'Nₐ = 6,02·10²³ mol⁻¹', 'k = 1,38·10⁻²³ J/K', 'R = 8,31 J/(mol·K)', 'pV = νRT'],
    },
  ],

  // ==================== II BOB ====================
  'g9-mavzu-15': [
    {
      type: 'sectionTitle',
      text: 'Jismning ichki energiyasi',
    },
    {
      type: 'paragraph',
      text: 'Har qanday jism tashqi mexanik harakatdan qat’i nazar, o‘z ichida tinimsiz harakatlanayotgan va o‘zaro ta’sirlashayotgan zarralar tizimidan iborat. Shu zarralarning kinetik va potensial energiyalari yig‘indisi jismning ichki energiyasini tashkil etadi.',
    },
    {
      type: 'definition',
      text: 'Ichki energiya (U) — jismni tashkil etuvchi barcha molekulalarning tartibsiz issiqlik harakati kinetik energiyasi hamda ularning o‘zaro ta’sir potensial energiyasi yig‘indisiga teng fizik kattalikdir.',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-12-ichki-energiya.svg',
      caption: '12-rasm. Ichki energiyani o‘zgartirishning ikki usuli: ish va issiqlik almashinuvi',
      span: 2,
      size: 'wide',
    },
    {
      type: 'paragraph',
      text: 'Ideal gaz molekulalari orasidagi o‘zaro ta’sir kuchlari hisobga olinmagani sababli ideal gazning ichki energiyasi faqat molekulalarning kinetik energiyasidan iborat bo‘ladi. Bir atomli ideal gaz (geliy, neon, argon) uchun N = ν Nₐ va Eₖ = (3/2) k T ekanidan foydalansak:',
    },
    {
      type: 'definition',
      text: 'Bir atomli ideal gazning ichki energiyasi: U = (3/2) ν R T = (3/2) (m / M) R T. Demak, berilgan massali ideal gazning ichki energiyasi faqat uning mutlaq temperaturasiga bog‘liq.',
    },
    {
      type: 'keyTerms',
      terms: ['ichki energiya (U)', 'mexanik ish', 'issiqlik almashinuvi', 'konveksiya', 'nurlanish'],
    },
    {
      type: 'questions',
      items: [
        'Mexanik energiya va ichki energiya bir-biridan qanday farq qiladi?',
        'Jismning ichki energiyasini qanday ikki usul bilan o‘zgartirish mumkin?',
        'Massasi o‘zgarmas ideal gaz izotermik ravishda siqilsa, uning ichki energiyasi o‘zgaradimi?',
      ],
    },
  ],

  'g9-mavzu-16': [
    {
      type: 'sectionTitle',
      text: 'Gaz kengayishida va siqilishida bajarilgan termodinamik ish',
    },
    {
      type: 'paragraph',
      text: 'Silindrda porshen ostida turgan gaz qizdirilganda u porshenga F = p S kuch bilan ta’sir qilib, uni Δh masofaga suradi. Bu jarayonda gaz mexanik ish bajaradi: A = F Δh = p S Δh = p ΔV, bunda ΔV = V₂ − V₁ — gaz hajmining o‘zgarishi.',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-13-gaz-ishi.svg',
      caption: '13-rasm. Gaz kengayishida bajarilgan ishning p–V diagrammadagi geometrik ma’nosi',
      span: 2,
      size: 'wide',
    },
    {
      type: 'definition',
      text: 'O‘zgarmas bosimda (izobarik jarayon) gazning bajargan ishi: A = p (V₂ − V₁) = p ΔV. Agar gaz kengaysa (V₂ > V₁), gaz musbat ish bajaradi (A > 0). Gaz siqilsa (V₂ < V₁), gaz manfiy ish bajaradi (A < 0), tashqi kuchlar esa musbat ish bajaradi.',
    },
    {
      type: 'paragraph',
      text: 'Izoxorik jarayonda (V = const, ΔV = 0) gaz hajmi o‘zgarmagani uchun bajarilgan ish nolga teng: A = 0. p–V diagrammada har qanday jarayon uchun ish grafik chizig‘i ostidagi shaklning yuzasiga son jihatdan teng.',
    },
    {
      type: 'keyTerms',
      terms: ['termodinamik ish', 'izobarik ish', 'kengayish', 'siqilish', 'p–V diagramma'],
    },
    {
      type: 'questions',
      items: [
        'Gaz qanday holatlarda musbat va qanday holatlarda manfiy ish bajaradi?',
        'Nima uchun izoxorik jarayonda gaz ish bajarmaydi?',
        '200 kPa o‘zgarmas bosimda gaz hajmi 0,02 m³ dan 0,05 m³ gacha kengaysa, qancha ish bajariladi?',
      ],
    },
  ],

  'g9-mavzu-17': [
    {
      type: 'sectionTitle',
      text: 'Issiqlik miqdori va solishtirma issiqlik sig‘imi',
    },
    {
      type: 'paragraph',
      text: 'Jismlar mexanik ish bajarmasdan turib ham issiqlik almashinuvi yo‘li bilan ichki energiyasini o‘zgartirishi mumkin. Issiqlik almashinuvi jarayonida jism olgan yoki yo‘qotgan energiya miqdori issiqlik miqdori deb ataladi va Q harfi bilan belgilanadi (birligi Joul, J).',
    },
    {
      type: 'definition',
      text: 'Jismni t₁ temperaturadan t₂ temperaturagacha isitish uchun zarur bo‘lgan issiqlik miqdori: Q = c m (t₂ − t₁) = c m Δt. Bu yerda c — moddaning solishtirma issiqlik sig‘imi (birligi J/(kg·K) yoki J/(kg·°C)).',
    },
    {
      type: 'paragraph',
      text: 'Solishtirma issiqlik sig‘imi c — 1 kg massali moddaning temperaturasini 1 K (yoki 1 °C) ga ko‘tarish uchun zarur bo‘lgan issiqlik miqdoriga son jihatdan teng. Suvning solishtirma issiqlik sig‘imi juda katta: c = 4200 J/(kg·°C). Shuning uchun suv sekin qiziydi va sekin soviydi.',
    },
    {
      type: 'keyTerms',
      terms: ['issiqlik miqdori (Q)', 'solishtirma issiqlik sig‘imi (c)', 'Joul (J)'],
    },
    {
      type: 'questions',
      items: [
        'Solishtirma issiqlik sig‘imining fizik ma’nosini tushuntiring.',
        'Nima uchun dengiz va okean qirg‘oqlarida iqlim cho‘llarga qaraganda yumshoqroq bo‘ladi?',
        '2 kg suvni 20 °C dan 70 °C gacha isitish uchun qancha issiqlik miqdori kerak?',
      ],
    },
  ],

  'g9-mavzu-18': [
    {
      type: 'sectionTitle',
      text: 'Termodinamik ish va issiqlik miqdorini hisoblash',
    },
    {
      type: 'example',
      title: '1-masala. Suv va alyuminiy idishni isitish',
      given: [
        'm₁(alyuminiy) = 0,5 kg, c₁ = 920 J/(kg·°C)',
        'm₂(suv) = 1,5 kg, c₂ = 4200 J/(kg·°C)',
        't₁ = 20 °C, t₂ = 100 °C',
      ],
      find: ['Q_umumiy — ?'],
      formula: ['Q = (c₁ m₁ + c₂ m₂) · (t₂ − t₁)'],
      solution: [
        'c₁ m₁ = 920 · 0,5 = 460 J/°C',
        'c₂ m₂ = 4200 · 1,5 = 6300 J/°C',
        'Q = (460 + 6300) · (100 − 20) = 6760 · 80 = 540 800 J',
      ],
      answer: 'Q ≈ 540,8 kJ',
    },
    {
      type: 'example',
      title: '2-masala. Izobarik kengayish ishi va ichki energiya',
      given: ['p = 150 kPa = 1,5 · 10⁵ Pa', 'ΔV = 0,04 m³'],
      find: ['A — ?'],
      formula: ['A = p · ΔV'],
      solution: ['A = 1,5 · 10⁵ · 0,04 = 6000 J = 6 kJ'],
      answer: 'A = 6 kJ',
    },
    {
      type: 'questions',
      title: 'Mustaqil yechish uchun masalalar',
      items: [
        'Massasi 4 kg bo‘lgan mis detal 120 °C dan 20 °C gacha soviganda qancha issiqlik ajratadi? (c_mis = 400 J/(kg·°C))',
        '2 mol bir atomli ideal gazning temperaturasi 50 K ga ko‘tarilganda uning ichki energiyasi qanchaga ortadi?',
      ],
    },
  ],

  'g9-mavzu-19': [
    {
      type: 'sectionTitle',
      text: 'Amaliy mashg‘ulot. Jismlarda issiqlik muvozanatini o‘rganish',
    },
    {
      type: 'paragraph',
      text: 'Tashqi muhitdan issiqlik jihatidan izolyatsiyalangan (yopiq) sistemada bir nechta har xil temperaturali jismlar aralashtirilsa, issiq jism bergan issiqlik miqdori sovuq jism olgan issiqlik miqdoriga teng bo‘ladi. Bu qoida issiqlik muvozanati tenglamasi deyiladi.',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-14-kalorimetr.svg',
      caption: '14-rasm. Kalorimetr tuzilishi va issiqlik muvozanati tenglamasi',
      span: 2,
      size: 'wide',
    },
    {
      type: 'definition',
      text: 'Issiqlik muvozanati tenglamasi: Q₁ + Q₂ + ... + Qₙ = 0 yoki Q_berilgan = Q_olingan: c₁ m₁ (t₁ − t) = c₂ m₂ (t − t₂).',
    },
    {
      type: 'numberedList',
      intro: 'Mashg‘ulotni bajarish bosqichlari:',
      items: [
        'Kalorimetr ichki idishiga sovuq suv quyib, uning massasi m₂ va boshlang‘ich temperaturasi t₂ ni o‘lchang.',
        'Boshqa idishdagi issiq suv massasi m₁ va temperaturasi t₁ ni o‘lchab, kalorimetrga quying.',
        'Aralashmani aralashtirib, barqarorlashgan umumiy temperatura t ni termometr bilan o‘lchang.',
        'Q_ber = c m₁ (t₁ − t) va Q_ol = c m₂ (t − t₂) qiymatlarni hisoblab taqqoslang.',
      ],
    },
  ],

  'g9-mavzu-20': [
    {
      type: 'sectionTitle',
      text: 'Laboratoriya ishi. Qattiq jismlarning solishtirma issiqlik sig‘imini aniqlash',
    },
    {
      type: 'paragraph',
      text: 'Ushbu laboratoriya ishida noma’lum metall silindrning solishtirma issiqlik sig‘imi cₓ kalorimetr usuli bilan aniqlanadi. Qaynoq suvda qizdirilgan metall silindr kalorimetrdagi sovuq suvga tushirilganda issiqlik muvozanati o‘rnatiladi.',
    },
    {
      type: 'numberedList',
      intro: 'Ishning jihozlari va bajarish tartibi:',
      items: [
        'Jihozlar: kalorimetr, termometr, tarozi va toshlar, o‘lchov silindri (menzurka), metall silindr, qaynoq suvli idish.',
        'Kalorimetrga massasi mₛ = 100–150 g bo‘lgan sovuq suv quying va boshlang‘ich temperaturasi tₛ ni o‘lchang.',
        'Metall silindrning massasi mₓ ni tarozida tortib, uni qaynayotgan suvda tₓ ≈ 100 °C gacha qizdiring.',
        'Issiq silindrni tezda kalorimetrdagi suvga tushirib, aralashtiring va muvozanat temperaturasi t ni qayd eting.',
      ],
    },
    {
      type: 'definition',
      text: 'Ishchi formula: cₓ · mₓ · (tₓ − t) = c_suv · mₛ · (t − tₛ)  ⇒  cₓ = [c_suv · mₛ · (t − tₛ)] / [mₓ · (tₓ − t)]. Olingan qiymatni jadvaldan mos metall bilan solishtiring.',
    },
  ],

  'g9-mavzu-21': [
    {
      type: 'sectionTitle',
      text: 'Yoqilg‘ining solishtirma yonish issiqligi',
    },
    {
      type: 'paragraph',
      text: 'Ko‘mir, neft, tabiiy gaz, benzin va o‘tin kabi yoqilg‘ilar yonganda ularning tarkibidagi uglerod va vodorod atomlari kislorod bilan birikib, katta miqdorda ichki energiya ajralib chiqadi. Turli yoqilg‘ilarning energiya berish qobiliyati solishtirma yonish issiqligi orqali baholanadi.',
    },
    {
      type: 'definition',
      text: 'Yoqilg‘ining solishtirma yonish issiqligi (q) deb, massasi 1 kg bo‘lgan yoqilg‘i to‘liq yonganda ajralib chiqadigan issiqlik miqdoriga aytiladi. Formulalar: Q = q · m, birligi J/kg.',
    },
    {
      type: 'example',
      title: 'Namuna masala — Tabiiy gaz yonishida ajraladigan issiqlik',
      given: ['m = 2 kg', 'q(tabiiy gaz) = 4,4 · 10⁷ J/kg'],
      find: ['Q — ?'],
      formula: ['Q = q · m'],
      solution: ['Q = 4,4 · 10⁷ · 2 = 8,8 · 10⁷ J = 88 MJ'],
      answer: 'Q = 88 MJ',
    },
    {
      type: 'keyTerms',
      terms: ['yoqilg‘i', 'solishtirma yonish issiqligi (q)', 'to‘liq yonish'],
    },
    {
      type: 'questions',
      items: [
        'Benzin (q = 4,6 · 10⁷ J/kg) va quruq o‘tin (q = 1,0 · 10⁷ J/kg) dan bir xil massa yoqilganda qaysi biri ko‘proq issiqlik beradi?',
        '500 g spirt (q = 2,7 · 10⁷ J/kg) to‘liq yonganda ajralgan issiqlik hisobiga qancha suvni 20 °C dan 100 °C gacha qaynatish mumkin?',
      ],
    },
  ],

  'g9-mavzu-22': [
    {
      type: 'sectionTitle',
      text: 'Termodinamikaning birinchi qonuni',
    },
    {
      type: 'paragraph',
      text: 'Energiyaning saqlanish va aylanish qonuni barcha fizik hodisalar uchun umumiydir. Issiqlik jarayonlariga tatbiq etilgan energiyaning saqlanish qonuni termodinamikaning birinchi qonuni deb ataladi. Tizimga tashqaridan Q issiqlik miqdori berilsa, bu energiya ikki maqsadga sarflanadi: tizimning ichki energiyasini ΔU ga oshirishga va tizimning tashqi kuchlarga qarshi A ish bajarishiga.',
    },
    {
      type: 'figure',
      src: '/books/grade9/rasm-15-termodinamika-1.svg',
      caption: '15-rasm. Termodinamikaning birinchi qonuni sxemasi (Q = ΔU + A)',
      span: 2,
      size: 'wide',
    },
    {
      type: 'definition',
      text: 'Termodinamikaning birinchi qonuni: Q = ΔU + A. Tizimga berilgan issiqlik miqdori uning ichki energiyasi o‘zgarishi va tashqi kuchlarga qarshi bajargan ishi yig‘indisiga teng.',
    },
    {
      type: 'numberedList',
      intro: 'Birinchi qonunning turli izojarayonlarga tatbiqi:',
      items: [
        'Izoxorik jarayon (V = const, A = 0): Q = ΔU — barcha issiqlik ichki energiyani o‘zgartirishga ketadi.',
        'Izotermik jarayon (T = const, ΔU = 0): Q = A — berilgan issiqlik to‘liq ish bajarishga sarflanadi.',
        'Adiabatik jarayon (tashqi muhit bilan issiqlik almashinuvi yo‘q, Q = 0): A = −ΔU — gaz o‘z ichki energiyasi hisobiga ish bajarib soviydi.',
      ],
    },
    {
      type: 'keyTerms',
      terms: ['termodinamikaning birinchi qonuni', 'adiabatik jarayon', 'energiyaning saqlanishi'],
    },
    {
      type: 'questions',
      items: [
        'Termodinamikaning birinchi qonuni qanday ta’riflanadi?',
        'Tez siqilganda (dizel silindrida) gaz nima uchun qizib ketadi? Bu qaysi jarayonga misol?',
        'Birinchi tur abadiy dvigatel yaratish mumkin emasligini birinchi qonun asosida tushuntiring.',
      ],
    },
  ],

  'g9-mavzu-23': [
    {
      type: 'sectionTitle',
      text: 'Termodinamikaning birinchi qonuni bo‘yicha masalalar yechish',
    },
    {
      type: 'example',
      title: '1-masala. Ichki energiya va ishni topish',
      given: ['Q = 600 J (gazga berilgan)', 'A = 250 J (gaz bajargan ish)'],
      find: ['ΔU — ?'],
      formula: ['Q = ΔU + A  ⇒  ΔU = Q − A'],
      solution: ['ΔU = 600 − 250 = 350 J'],
      answer: 'ΔU = 350 J (ortdi)',
    },
    {
      type: 'example',
      title: '2-masala. Izobarik qizdirish',
      given: ['ν = 2 mol bir atomli gaz', 'p = const', 'ΔT = 100 K', 'R = 8,31 J/(mol·K)'],
      find: ['ΔU — ?', 'A — ?', 'Q — ?'],
      formula: ['ΔU = (3/2) ν R ΔT', 'A = p ΔV = ν R ΔT', 'Q = ΔU + A = (5/2) ν R ΔT'],
      solution: [
        'ΔU = 1,5 · 2 · 8,31 · 100 = 2493 J',
        'A = 2 · 8,31 · 100 = 1662 J',
        'Q = 2493 + 1662 = 4155 J',
      ],
      answer: 'ΔU = 2493 J, A = 1662 J, Q = 4155 J',
    },
    {
      type: 'questions',
      title: 'Mustaqil yechish uchun masalalar',
      items: [
        'Adiabatik kengayishda gaz 400 J ish bajardi. Uning ichki energiyasi qanchaga o‘zgardi?',
        'Gazga 500 J issiqlik berilganda uning ichki energiyasi 200 J ga kamaydi. Gaz qancha ish bajargan?',
      ],
    },
  ],

  'g9-mavzu-24': [
    {
      type: 'sectionTitle',
      text: 'Issiqlik jarayonlarining qaytmasligi',
    },
    {
      type: 'paragraph',
      text: 'Tabiatdagi barcha makroskopik issiqlik hodisalari ma’lum bir yo‘nalishda o‘z-o‘zidan boradi va teskari tomonga o‘z-o‘zidan kechmaydi. Masalan, issiq choy xonada o‘z-o‘zidan soviydi, ammo xona havosidan issiqlik olib o‘z-o‘zidan qaynab ketmaydi. Yerga urilib to‘xtagan tosh isish energiyasini yig‘ib o‘z-o‘zidan yuqoriga sakramaydi.',
    },
    {
      type: 'sectionTitle',
      text: 'Termodinamikaning ikkinchi qonuni',
    },
    {
      type: 'definition',
      text: 'Termodinamikaning ikkinchi qonuni (Klauzius ta’rifi): Issiqlik o‘z-o‘zidan sovuqroq jismdan issiqroq jismga o‘tishi mumkin emas.',
    },
    {
      type: 'definition',
      text: 'Kelvin–Plank ta’rifi: Faqat bitta isitgichdan issiqlik olib, uni to‘liq mexanik ishga aylantiruvchi davriy ishlovchi mashina (ikkinchi tur abadiy dvigatel) yaratish mumkin emas.',
    },
    {
      type: 'keyTerms',
      terms: ['qaytmas jarayonlar', 'termodinamikaning ikkinchi qonuni', 'ikkinchi tur abadiy dvigatel'],
    },
    {
      type: 'questions',
      items: [
        'Nima uchun mexanik energiya to‘liq ichki energiyaga aylana oladi, lekin ichki energiya o‘z-o‘zidan to‘liq mexanik ishga aylanmaydi?',
        'Termodinamikaning birinchi va ikkinchi qonunlari orasidagi farq nimada?',
      ],
    },
  ],

  'g9-mavzu-25': [
    {
      type: 'sectionTitle',
      text: 'Laboratoriya ishi. Turli temperaturali suv aralashtirilganda issiqlik miqdorlarini taqqoslash',
    },
    {
      type: 'paragraph',
      text: 'Ushbu laboratoriya ishida tajriba yo‘li bilan issiq suv bergan issiqlik miqdori Q₁ va sovuq suv olgan issiqlik miqdori Q₂ ning o‘zaro tengligini (kalorimetrdagi kichik yo‘qotishlar doirasida) tekshirib ko‘rasiz.',
    },
    {
      type: 'numberedList',
      intro: 'Bajarish bosqichlari:',
      items: [
        'Menzurka yordamida 100 ml (m₁ = 0,1 kg) issiq suv (t₁ ≈ 70–80 °C) va 100 ml (m₂ = 0,1 kg) sovuq suv (t₂ ≈ 20 °C) tayyorlang.',
        'Sovuq suvni kalorimetrga quyib, t₂ ni aniq o‘lchang.',
        'Issiq suvning t₁ temperaturasini o‘lchab, uni ehtiyotkorlik bilan kalorimetrga quying.',
        'Aralashma temperaturasi t barqarorlashgach, uni qayd eting hamda Q₁ = c m₁ (t₁ − t) va Q₂ = c m₂ (t − t₂) larni hisoblab solishtiring.',
      ],
    },
    {
      type: 'definition',
      text: 'Xulosa: Kalorimetr devorlari va havoga ketgan kichik issiqlikni hisobga olmaganda Q₁ ≈ Q₂ bajariladi, bu energiya saqlanish qonunini tasdiqlaydi.',
    },
  ],

  'g9-bob2-test': [
    {
      type: 'sectionTitle',
      text: 'II bob yuzasidan test mashqlari va takrorlash',
    },
    {
      type: 'paragraph',
      text: 'II bobda ichki energiya, gazning bajargan ishi, issiqlik miqdori, solishtirma issiqlik sig‘imi, yoqilg‘ining yonish issiqligi va termodinamikaning I hamda II qonunlarini o‘rgandingiz. «Testlar» bo‘limida II bobning barcha mavzulari bo‘yicha to‘liq test sinovini topshirishingiz mumkin.',
    },
    {
      type: 'questions',
      title: 'Namuna test savollari',
      items: [
        'Izoxorik jarayonda termodinamikaning birinchi qonuni qanday yoziladi? (A) Q = A  (B) Q = ΔU  (C) ΔU = A  (D) Q = 0',
        'Suvning solishtirma issiqlik sig‘imi nechaga teng? (A) 420 J/(kg·K)  (B) 920 J/(kg·K)  (C) 4200 J/(kg·K)  (D) 2100 J/(kg·K)',
        'Gaz izobarik 10⁵ Pa bosimda 0,03 m³ ga kengaysa, bajargan ishi qancha? (A) 300 J  (B) 3000 J  (C) 30 J  (D) 30 000 J',
      ],
    },
  ],

  'g9-bob2-xulosa': [
    {
      type: 'sectionTitle',
      text: 'II bob yuzasidan eng muhim xulosalar',
    },
    {
      type: 'numberedList',
      intro: 'Termodinamika asoslari bo‘yicha asosiy formulalar:',
      items: [
        'Bir atomli ideal gazning ichki energiyasi: U = (3/2) ν R T.',
        'Izobarik kengayishda gaz bajargan ish: A = p ΔV.',
        'Isitish/sovish issiqlik miqdori: Q = c m (t₂ − t₁); yoqilg‘i yonish issiqligi: Q = q m.',
        'Issiqlik muvozanati tenglamasi: Q_berilgan = Q_olingan.',
        'Termodinamikaning I qonuni: Q = ΔU + A.',
        'Termodinamikaning II qonuni tabiatdagi issiqlik jarayonlarining qaytmasligini ifodalaydi.',
      ],
    },
    {
      type: 'keyTerms',
      terms: ['U = (3/2)νRT', 'A = pΔV', 'Q = cmΔt', 'Q = ΔU + A', 'qaytmaslik'],
    },
  ],
};
