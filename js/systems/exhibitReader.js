/**
 * exhibitReader.js — Interactive UB-LRC Pop-Up Exhibit Reader
 * Makes the Ground Floor Lobby pop-up booths (17 SDGs, 36th LIS Month ASEAN Link,
 * Gender and Development Corner, and UB 80th Founding Anniversary) genuinely
 * interactive and readable using native HTML <dialog> with light-dismiss support.
 */

import { playPageTurn, playScannerBeep } from './libraryAudio.js';
import { showFeedback } from '../ui.js';

const STORAGE_KEY = 'ublive_exhibits_v1';

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const SDG_GOALS = [
  {
    num: 1, color: '#e5243b', title: 'No Poverty',
    summary: 'End poverty in all its forms everywhere by expanding social protection, education, and economic opportunity.',
    ubRole: 'UB scholarship grants, student assistance programs, and open access to free LRC textbooks reduce financial barriers to higher education.',
    action: 'Use free UB-LRC textbooks, e-journals, and open educational resources instead of buying every reference.',
  },
  {
    num: 2, color: '#dda63a', title: 'Zero Hunger',
    summary: 'End hunger, achieve food security, improve nutrition, and promote sustainable agriculture.',
    ubRole: 'Research collections in agriculture, nutrition, and community extension help Batangueño communities strengthen local food systems.',
    action: 'Explore nutrition & sustainable food research in the General Circulation and Periodicals sections.',
  },
  {
    num: 3, color: '#4c9f38', title: 'Good Health & Well-Being',
    summary: 'Ensure healthy lives and promote mental and physical well-being for all at all ages.',
    ubRole: 'UB Nursing, Allied Health, and LRC medical databases support evidence-based health literacy across campus.',
    action: 'Take mindful reading breaks, maintain healthy study posture, and consult verified medical journals via OPAC.',
  },
  {
    num: 4, color: '#c5192d', title: 'Quality Education',
    summary: 'Ensure inclusive and equitable quality education and promote lifelong learning opportunities for all.',
    ubRole: 'The UB Learning Resource Center serves as the heart of academic inquiry—providing physical stacks, OPAC search, EBSCO e-books, and UBLiVE VR orientation.',
    action: 'Master OPAC catalog search and Dewey Decimal navigation to unlock every resource across 1F and 2F.',
  },
  {
    num: 5, color: '#ff3a21', title: 'Gender Equality',
    summary: 'Achieve gender equality and empower all women and girls in education, leadership, and society.',
    ubRole: 'Paired right beside the Gender and Development (GAD) Corner, UB promotes equal opportunities across STEM, business, and campus leadership.',
    action: 'Visit the adjacent Gender & Development Corner to read about RA 9710 and inclusive campus leadership.',
  },
  {
    num: 6, color: '#26bde2', title: 'Clean Water & Sanitation',
    summary: 'Ensure availability and sustainable management of water and sanitation for all.',
    ubRole: 'Engineering and environmental studies theses archived at UB-LRC document Batangas watershed protection and clean-water engineering.',
    action: 'Bring a reusable water tumbler on campus (remember: keep drinks outside the LRC stacks!).',
  },
  {
    num: 7, color: '#fcc30b', title: 'Affordable & Clean Energy',
    summary: 'Ensure access to affordable, reliable, sustainable, and modern energy for all.',
    ubRole: 'UB engineering collections highlight renewable solar, geothermal, and energy-efficient building technologies suited to Batangas.',
    action: 'Turn off idle lab monitors and lights when leaving study rooms or Discussion Rooms.',
  },
  {
    num: 8, color: '#a21942', title: 'Decent Work & Economic Growth',
    summary: 'Promote sustained, inclusive, and sustainable economic growth, full employment, and decent work for all.',
    ubRole: 'CBA, CICT, and career-readiness resources in UB-LRC prepare Ubians with ethical professional skills and entrepreneurship research.',
    action: 'Browse the New Acquisitions CBA & CICT stacks on the 2nd Floor for modern career and tech guides.',
  },
  {
    num: 9, color: '#fd6925', title: 'Industry, Innovation & Infrastructure',
    summary: 'Build resilient infrastructure, promote inclusive industrialization, and foster technological innovation.',
    ubRole: 'UBLiVE itself—built by UB BSCS researchers—demonstrates how WebXR and digital twin infrastructure modernize university libraries.',
    action: 'Explore the Digital Commons / Internet Lab and Theses Collection to see student-built innovations.',
  },
  {
    num: 10, color: '#dd1367', title: 'Reduced Inequalities',
    summary: 'Reduce inequality within and among countries through inclusive policies and equal access to knowledge.',
    ubRole: 'Accessible online library portals and welcoming study zones ensure every student—regardless of background—has equal access to information.',
    action: 'Share verified study tools and welcome new or transfer students learning how to navigate the LRC.',
  },
  {
    num: 11, color: '#fd9d24', title: 'Sustainable Cities & Communities',
    summary: 'Make cities and human settlements inclusive, safe, resilient, and sustainable.',
    ubRole: 'Local Batangas heritage archives and urban-planning references preserve cultural identity while supporting disaster-resilient communities.',
    action: 'Check out the Filipiniana & Local History holdings to learn how Batangas City preserves heritage and resilience.',
  },
  {
    num: 12, color: '#bf8b2e', title: 'Responsible Consumption & Production',
    summary: 'Ensure sustainable consumption and production patterns by cutting waste and reusing shared resources.',
    ubRole: 'Libraries are the original circular economy: borrowing and returning books lets hundreds of Ubians share knowledge with zero waste.',
    action: 'Borrow books through the Circulation Counter and return them on time so classmates can use them too.',
  },
  {
    num: 13, color: '#3f7e44', title: 'Climate Action',
    summary: 'Take urgent action to combat climate change and strengthen resilience to climate-related hazards.',
    ubRole: 'Environmental science journals and DRRM research at UB-LRC equip students to respond to typhoons, volcanic hazards, and climate adaptation.',
    action: 'Read peer-reviewed climate reports via EBSCO & LRC databases to counter climate misinformation.',
  },
  {
    num: 14, color: '#0a97d9', title: 'Life Below Water',
    summary: 'Conserve and sustainably use the oceans, seas, and marine resources for sustainable development.',
    ubRole: 'Located near the Verde Island Passage—the global center of marine shorefish biodiversity—UB champions marine conservation awareness.',
    action: 'Explore marine biodiversity and coastal protection literature in the Science stacks (500–599).',
  },
  {
    num: 15, color: '#56c02b', title: 'Life on Land',
    summary: 'Protect, restore, and promote sustainable use of terrestrial ecosystems and halt biodiversity loss.',
    ubRole: 'Digital cataloging, e-books, and paperless OPAC searches drastically reduce unnecessary paper printing across the library.',
    action: 'Use digital citations and online notes during library research whenever possible.',
  },
  {
    num: 16, color: '#00689d', title: 'Peace, Justice & Strong Institutions',
    summary: 'Promote peaceful and inclusive societies, provide access to justice for all, and build accountable institutions.',
    ubRole: 'The UB Law & Reference collections provide verified legal statutes, civic literacy resources, and transparent academic integrity standards.',
    action: 'Always cite sources properly and verify facts using credible library references.',
  },
  {
    num: 17, color: '#19486a', title: 'Partnerships for the Goals',
    summary: 'Strengthen global, regional, and local partnerships to mobilize knowledge, technology, and resources for sustainable development.',
    ubRole: 'UB-LRC collaborates with Philippine library networks, ASEAN partners, and digital publishers to expand Ubian research horizons.',
    action: 'Step right next door to the ASEAN Link booth to discover regional academic collaborations!',
  },
];

const ASEAN_NATIONS = [
  {
    code: 'PH', flag: '🇵🇭', name: 'Philippines', capital: 'Manila', joined: 1967,
    spotlight: 'Founding ASEAN member celebrating November as Library & Information Services Month under Proclamation No. 837.',
    libraryHighlight: 'National Library of the Philippines & university LRCs like UB-LRC champion digital literacy, Filipiniana preservation, and open scholarship.',
  },
  {
    code: 'BN', flag: '🇧🇳', name: 'Brunei Darussalam', capital: 'Bandar Seri Begawan', joined: 1984,
    spotlight: 'Known as the Abode of Peace, blending Malay Islamic heritage with modern coastal conservation.',
    libraryHighlight: 'Dewan Bahasa dan Pustaka Library leads regional Malay literature and community mobile-library outreach.',
  },
  {
    code: 'KH', flag: '🇰🇭', name: 'Cambodia', capital: 'Phnom Penh', joined: 1999,
    spotlight: 'Home to Angkor Wat and centuries of Khmer epigraphy, architecture, and classical arts.',
    libraryHighlight: 'National Library of Cambodia actively digitizes historic palm-leaf manuscripts (Sastra Sleuk Rith) for global researchers.',
  },
  {
    code: 'ID', flag: '🇮🇩', name: 'Indonesia', capital: 'Jakarta', joined: 1967,
    spotlight: 'Founding ASEAN member and the world’s largest archipelago, celebrating unity in diversity (Bhinneka Tunggal Ika).',
    libraryHighlight: 'Perpustakaan Nasional (Perpusnas) operates the tallest national library building in the world with vast digital archives.',
  },
  {
    code: 'LA', flag: '🇱🇦', name: 'Laos', capital: 'Vientiane', joined: 1997,
    spotlight: 'Land-linked Mekong nation rich in woven textiles, oral epics, and tranquil Buddhist scholarship.',
    libraryHighlight: 'National Library of Laos partners across ASEAN on digital preservation of traditional Lao manuscripts.',
  },
  {
    code: 'MY', flag: '🇲🇾', name: 'Malaysia', capital: 'Kuala Lumpur', joined: 1967,
    spotlight: 'Founding ASEAN member uniting multicultural heritage with rapid innovation in education and technology.',
    libraryHighlight: 'Perpustakaan Negara Malaysia powers nationwide e-reading hubs and ASEAN library consortium exchanges.',
  },
  {
    code: 'MM', flag: '🇲🇲', name: 'Myanmar', capital: 'Naypyidaw', joined: 1997,
    spotlight: 'Renowned for Bagan’s ancient temples, classical literature, and centuries-old monastic manuscript traditions.',
    libraryHighlight: 'Academic libraries work with regional partners to catalog historical chronicles and multilingual collections.',
  },
  {
    code: 'SG', flag: '🇸🇬', name: 'Singapore', capital: 'Singapore', joined: 1967,
    spotlight: 'Founding ASEAN member recognized globally for smart-city design, research universities, and lifelong learning.',
    libraryHighlight: 'National Library Board (NLB) pioneers AI-assisted discovery, smart lending lockers, and open regional heritage portals.',
  },
  {
    code: 'TH', flag: '🇹🇭', name: 'Thailand', capital: 'Bangkok', joined: 1967,
    spotlight: 'Founding ASEAN member where the 1967 Bangkok Declaration formally established ASEAN.',
    libraryHighlight: 'Thailand Knowledge Park (TK Park) and university learning commons inspire modern interactive youth libraries.',
  },
  {
    code: 'VN', flag: '🇻🇳', name: 'Vietnam', capital: 'Hanoi', joined: 1995,
    spotlight: 'Celebrates over a millennium of scholarship rooted in the Temple of Literature (Văn Miếu).',
    libraryHighlight: 'National Library of Vietnam expands ASEAN digital thesis repositories and STEM research collaborations.',
  },
];

const GAD_PILLARS = [
  {
    id: 'equality', icon: '⚖️', title: 'Gender Equality', badge: 'Core Pillar 1',
    summary: 'Ensuring equal rights, responsibilities, and opportunities for women, men, and all learners across classrooms, labs, and campus governance.',
    highlights: [
      'Equal representation in student councils, honors, research grants, and STEM / CICT programs.',
      'Challenging stereotypes in career choices—encouraging women in engineering & computing and men in allied health & education.',
      'Fair access to library technology, study spaces, and academic mentorship.',
    ],
  },
  {
    id: 'inclusion', icon: '🤝', title: 'Campus Inclusion', badge: 'Core Pillar 2',
    summary: 'Cultivating an academic environment where every student is treated with dignity, empathy, and respect regardless of gender or background.',
    highlights: [
      'Use gender-fair, non-discriminatory language in thesis writing, presentations, and peer collaboration.',
      'Create welcoming group study norms in UB-LRC Discussion Rooms where every voice is heard.',
      'Respect personal boundaries both inside physical campus spaces and in online learning communities.',
    ],
  },
  {
    id: 'empowerment', icon: '🌟', title: 'Empowerment & Leadership', badge: 'Core Pillar 3',
    summary: 'Equipping Ubians with knowledge, confidence, and resources to lead positive change in Batangas and beyond.',
    highlights: [
      'Discover biographies, leadership books, and Philippine gender research showcased right on this display table.',
      'Participate in UB GAD seminars, advocacy workshops, and community outreach initiatives.',
      'Apply gender-responsive research frameworks when designing software, surveys, and thesis projects.',
    ],
  },
  {
    id: 'ra9710', icon: '📜', title: 'RA 9710 — Magna Carta of Women', badge: 'Philippine Law',
    summary: 'Comprehensive Philippine human-rights law eliminating discrimination against women and institutionalizing Gender and Development (GAD) programs in schools.',
    highlights: [
      'Mandates gender-sensitive curricula, learning materials, and equal academic opportunities in higher education.',
      'Establishes GAD Focal Point Systems in universities and public institutions to monitor inclusive programs.',
      'Protects women students and faculty from discrimination in admissions, scholarships, and employment.',
    ],
  },
  {
    id: 'ra11313', icon: '🛡️', title: 'RA 11313 — Safe Spaces Act', badge: 'Bawal Bastos Law',
    summary: 'Protects every person from gender-based sexual harassment in streets, public spaces, workplaces, educational institutions, and online platforms.',
    highlights: [
      'Explicitly covers campus classrooms, hallways, libraries, and digital spaces (group chats, social media, emails).',
      'Requires schools to maintain clear reporting mechanisms, confidentiality, and swift supportive action.',
      'Empowers bystanders and peers to uphold a respectful, harassment-free UB community.',
    ],
  },
];

const ANNIVERSARY_MILESTONES = [
  {
    year: '1946', title: 'Founding as Western Philippine Colleges',
    summary: 'Established in Batangas City shortly after World War II to bring accessible, values-driven higher education to Batangueños.',
    detail: 'Rooted in the institutional motto “Deus et Patria” (For God and Country), the founding educators built a resilient academic home for generations of learners.',
  },
  {
    year: '1969', title: 'Elevation to University of Batangas',
    summary: 'Recognized with full University status—expanding colleges across Engineering, Business, Nursing, Arts & Sciences, Law, and Education.',
    detail: 'Alongside expanding academic programs, the Learning Resource Center grew into a multi-floor hub supporting undergraduate and graduate research.',
  },
  {
    year: '2000s–2010s', title: 'Hilltop LRC & Digital Transformation',
    summary: 'Modernized campus facilities, launched OPAC digital cataloging, EBSCO e-book subscriptions, and specialized Reference & Theses wings.',
    detail: 'The UB-LRC bridged classic physical stacks with online scholarly databases so Ubians could research faster and deeper.',
  },
  {
    year: '2026 (80th)', title: '80 Years of Academic Excellence & UBLiVE',
    summary: 'Celebrating 80 years of shaping globally competitive Ubians—embracing WebXR, gamification, and digital twin innovation.',
    detail: 'Guided by “Semper Ad Altiora” (Always Aiming Higher), UB honors eight decades of heritage while pioneering future-ready learning environments.',
  },
];

const EXHIBITS = {
  sdg: {
    id: 'sdg',
    kicker: 'UB-LRC LOBBY POP-UP EXHIBIT • BLUE BOOTH',
    title: 'Sustainable Development Goals (17 SDGs)',
    subtitle: 'Tap any of the 17 UN Goals below to read its mission, how UB & the LRC support it, and browse the featured books on this display table.',
    accent: '#0284c7',
    accentSoft: 'rgba(2, 132, 199, 0.18)',
    accentBorder: 'rgba(56, 189, 248, 0.45)',
    exploreLabel: '17 SDGs Explorer',
    books: [
      {
        title: 'The Age of Sustainable Development',
        author: 'Jeffrey D. Sachs',
        callNumber: 'HC 79 .E5 S23',
        location: '2F General Circulation • Stack 2 (300–399)',
        excerpt: 'Explains how economic prosperity, social inclusion, and environmental stewardship interact—and why universities and libraries are vital engines for achieving the 2030 Agenda.',
      },
      {
        title: 'Green Libraries & Sustainable Learning Commons',
        author: 'IFLA Environment & Libraries Working Group',
        callNumber: 'Z 679.85 .G74',
        location: '1F Reference & LIS Collection',
        excerpt: 'Highlights practical ways academic libraries reduce carbon footprints through shared book circulation, daylight design, digital archives, and community climate literacy.',
      },
      {
        title: 'Philippine Development Plan & Localizing the SDGs',
        author: 'NEDA Philippines',
        callNumber: 'HC 455 .P52',
        location: '1F Filipiniana & Reference Section',
        excerpt: 'Connects the 17 UN Sustainable Development Goals to Philippine national priorities—including quality education, resilient Batangas coastal ecosystems, and inclusive innovation.',
      },
      {
        title: 'Doughnut Economics: Seven Ways to Think Like a 21st-Century Economist',
        author: 'Kate Raworth',
        callNumber: 'HB 171 .R39',
        location: '2F New Acquisitions • CBA / Business',
        excerpt: 'Proposes a visual compass balancing human social foundations (education, health, equity) within Earth’s ecological ceiling—directly inspiring SDG-aligned projects.',
      },
    ],
    quiz: {
      question: 'Which Sustainable Development Goal focuses directly on "Inclusive and Equitable Quality Education & Lifelong Learning", at the core of UB-LRC’s mission?',
      options: [
        'SDG 4 — Quality Education',
        'SDG 7 — Affordable & Clean Energy',
        'SDG 14 — Life Below Water',
      ],
      correctIndex: 0,
      explanation: 'Correct! SDG 4 (Quality Education) champions universal literacy, equitable access to learning resources, and lifelong education—supported daily by UB-LRC.',
    },
  },

  asean: {
    id: 'asean',
    kicker: '36th LIBRARY & INFORMATION SERVICES MONTH • MAGENTA BOOTH',
    title: 'ASEAN Link: Boundless Possibilities for Culture, Learning & Collaboration',
    subtitle: 'Celebrate National LIS Month (Proclamation No. 837) and explore how libraries bridge Southeast Asian culture, research, and student collaboration.',
    accent: '#db2777',
    accentSoft: 'rgba(219, 39, 119, 0.18)',
    accentBorder: 'rgba(244, 114, 182, 0.45)',
    exploreLabel: 'ASEAN Link & 10 Nations',
    books: [
      {
        title: 'ASEAN Socio-Cultural Community Blueprint & Heritage Guide',
        author: 'ASEAN Secretariat',
        callNumber: 'DS 520 .A84',
        location: '2F General Circulation • Stack 6 (900–999)',
        excerpt: 'Showcases how the ten ASEAN member nations collaborate on education mobility, cultural preservation, youth exchange, and shared digital libraries across Southeast Asia.',
      },
      {
        title: 'Libraries as Bridges: Information Services in Southeast Asia',
        author: 'Congress of Southeast Asian Librarians (CONSAL)',
        callNumber: 'Z 845 .S68 L53',
        location: '1F Reference & LIS Holdings',
        excerpt: 'Documents how CONSAL and Philippine university libraries connect researchers across borders through inter-library cooperation, open repositories, and media literacy.',
      },
      {
        title: 'Southeast Asian Literature & Shared Oral Traditions',
        author: 'Regional Cultural Anthology',
        callNumber: 'PL 3508 .S68',
        location: '2F General Circulation • Stack 5 (800–899)',
        excerpt: 'Compares timeless folktales, epics, and modern short fiction from the Philippines, Indonesia, Thailand, Vietnam, and Malaysia—highlighting shared regional values.',
      },
      {
        title: 'Philippine Library & Information Services Month Reader',
        author: 'National Library of the Philippines / NCLIS',
        callNumber: 'Z 846 .P5 P45',
        location: '1F Periodicals & Lobby Feature Display',
        excerpt: 'Traces the history of Proclamation No. 837 (1991), declaring November as LIS Month to recognize librarians and inspire Filipinos to make libraries part of daily learning.',
      },
    ],
    quiz: {
      question: 'Under Philippine Proclamation No. 837, which month is celebrated nationwide as Library and Information Services (LIS) Month?',
      options: [
        'August',
        'November',
        'March',
      ],
      correctIndex: 1,
      explanation: 'Correct! Every November, Philippine libraries celebrate LIS Month—this year highlighting "ASEAN Link: Boundless Possibilities for Culture, Learning & Collaboration."',
    },
  },

  gad: {
    id: 'gad',
    kicker: 'UB-LRC ADVOCACY DISPLAY • GREEN BOOTH',
    title: 'Gender and Development (GAD) Corner',
    subtitle: 'Equality • Inclusion • Empowerment — Read about Philippine GAD laws, safe campus standards, and curated gender-responsive books on display.',
    accent: '#16a34a',
    accentSoft: 'rgba(22, 163, 74, 0.18)',
    accentBorder: 'rgba(74, 222, 128, 0.45)',
    exploreLabel: 'GAD Pillars & Laws',
    books: [
      {
        title: 'Gender and Society: Philippine Perspectives in Higher Education',
        author: 'Philippine Commission on Women (PCW) Reference Series',
        callNumber: 'HQ 1075.5 .P6 G46',
        location: '2F General Circulation • Stack 2 (300–399)',
        excerpt: 'Introduces core concepts of gender fairness, intersectionality, and gender-responsive research methods for Filipino college students across all disciplines.',
      },
      {
        title: 'Understanding RA 9710 & RA 11313: A Student Rights Handbook',
        author: 'UB GAD Resource Compilation',
        callNumber: 'KPM 517.5 .U53',
        location: '1F Law & Reference Section',
        excerpt: 'Plain-language guide explaining the Magna Carta of Women (RA 9710) and the Safe Spaces Act / Bawal Bastos Law (RA 11313) in classrooms, libraries, and online spaces.',
      },
      {
        title: 'Trailblazing Filipinas in Science, Computing & Leadership',
        author: 'DOST & Academic Biographies Collection',
        callNumber: 'Q 130 .T73',
        location: '2F New Acquisitions • CICT / Science',
        excerpt: 'Celebrates Filipino women scientists, engineers, educators, and technology pioneers whose breakthroughs inspire inclusive STEM leadership across the country.',
      },
      {
        title: 'Gender-Fair Language & Inclusive Academic Writing',
        author: 'CHED Gender-Responsive Education Guide',
        callNumber: 'P 120 .S48 G46',
        location: '1F Reference & Theses Advisory',
        excerpt: 'Practical writing tips for theses and research papers—replacing biased terms with clear, respectful, inclusive phrasing without losing scholarly precision.',
      },
    ],
    quiz: {
      question: 'Which Philippine law is known as the "Safe Spaces Act" (Bawal Bastos Law) protecting students from gender-based harassment both on campus and online?',
      options: [
        'Republic Act No. 11313',
        'Republic Act No. 1425',
        'Republic Act No. 8293',
      ],
      correctIndex: 0,
      explanation: 'Correct! RA 11313 (Safe Spaces Act) safeguards students and community members against gender-based harassment in physical spaces, schools, and digital platforms.',
    },
  },

  anniversary: {
    id: 'anniversary',
    kicker: 'HERITAGE DISPLAY • MAROON & GOLD BOOTH',
    title: 'University of Batangas — 80th Founding Anniversary',
    subtitle: 'Celebrating 80 Years of Academic Excellence (1946–2026) • Deus et Patria • Semper Ad Altiora.',
    accent: '#d97706',
    accentSoft: 'rgba(217, 119, 6, 0.20)',
    accentBorder: 'rgba(251, 191, 36, 0.50)',
    exploreLabel: '80-Year Timeline',
    books: [
      {
        title: '80 Years of Excellence: The University of Batangas Chronicle',
        author: 'UB Institutional Archives',
        callNumber: 'LG 221 .B38 U55',
        location: '1F Filipiniana & UB Archives Display',
        excerpt: 'Documents UB’s journey from its 1946 founding as Western Philippine Colleges to a premier Batangas university committed to knowledge, values, and service.',
      },
      {
        title: 'Ubian Voices: Research, Innovation & Community Impact',
        author: 'UB Office of Research & Publications',
        callNumber: 'AS 540 .U25',
        location: '1F Theses & Institutional Publications',
        excerpt: 'Highlights landmark faculty and student theses, regional extension projects, and modern technology milestones—including virtual library initiatives.',
      },
    ],
    quiz: {
      question: 'In what year was the University of Batangas originally founded (as Western Philippine Colleges)?',
      options: [
        '1946',
        '1969',
        '1985',
      ],
      correctIndex: 0,
      explanation: 'Correct! Founded in 1946 as Western Philippine Colleges, UB celebrates 80 years of shaping excellence in 2026!',
    },
  },
};

const SPREAD_TABS = ['explore', 'books', 'quiz'];

const EXHIBIT_ORDER = [
  { id: 'sdg', shortTitle: '17 SDGs', booth: 'Blue Booth', stamp: 'SDG 2030' },
  { id: 'asean', shortTitle: 'ASEAN Link', booth: 'Magenta Booth', stamp: '36th LIS' },
  { id: 'gad', shortTitle: 'GAD Corner', booth: 'Green Booth', stamp: 'GAD UB' },
  { id: 'anniversary', shortTitle: '80th Year', booth: 'Maroon & Gold', stamp: '1946–2026' },
];

export class ExhibitReader {
  constructor(scene, player, questSystem) {
    this.scene = scene;
    this.player = player;
    this.questSystem = questSystem;
    this.isOpen = false;
    this.lastCloseTime = 0;

    this._currentId = null;
    this._activeTab = 'explore'; // 'explore' (pp. 1-2) | 'books' (pp. 3-4) | 'quiz' (pp. 5-6)
    this._turnDirection = '';    // 'next' | 'prev' | ''
    this._selectedSdg = 4;       // Default highlight: SDG 4 Quality Education
    this._selectedAsean = 'PH';  // Default highlight: Philippines
    this._selectedGad = 'equality';
    this._selectedMilestone = 0;
    this._selectedBookIdx = 0;

    this._state = this._loadState();
    this._dialogEl = null;
    this._drag = null;
    this._flipTimer = null;
    this._onKeyDown = (e) => this._handleBrochureKey(e);
    this._initDialog();
  }

  _loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      return {
        visited: Array.isArray(parsed.visited) ? parsed.visited : [],
        quizzed: Array.isArray(parsed.quizzed) ? parsed.quizzed : [],
      };
    } catch (_) {
      return { visited: [], quizzed: [] };
    }
  }

  _saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._state));
    } catch (_) {}
  }

  _handleBrochureKey(e) {
    if (!this.isOpen || !this._dialogEl?.open) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      this._stepSpread(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      this._stepSpread(-1);
    }
  }

  _prefersReducedMotion() {
    try {
      return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
    } catch (_) {
      return false;
    }
  }

  _stripIds(html) {
    return String(html || '').replace(/\sid="[^"]*"/g, '');
  }

  _clearFlipLeaf() {
    if (this._flipTimer) {
      clearTimeout(this._flipTimer);
      this._flipTimer = null;
    }
    const spreadEl = this._dialogEl?.querySelector('#brochure-spread');
    const leafEl = this._dialogEl?.querySelector('#brochure-flip-leaf');
    const frontEl = this._dialogEl?.querySelector('#brochure-flip-front');
    const backEl = this._dialogEl?.querySelector('#brochure-flip-back');
    if (spreadEl) {
      spreadEl.classList.remove('is-dragging', 'is-auto-flipping');
      spreadEl.style?.setProperty?.('--flip-progress', '0');
      spreadEl.style?.setProperty?.('--flip-shadow', '0');
    }
    if (leafEl) {
      leafEl.className = 'brochure-flip-leaf';
      leafEl.style.transform = '';
      leafEl.style.transition = '';
    }
    if (frontEl) frontEl.innerHTML = '';
    if (backEl) backEl.innerHTML = '';
  }

  _playAutoFlipLeaf(dir, prevLeftHtml, prevRightHtml) {
    if (this._prefersReducedMotion() || typeof requestAnimationFrame !== 'function') return;
    const spreadEl = this._dialogEl?.querySelector('#brochure-spread');
    const leafEl = this._dialogEl?.querySelector('#brochure-flip-leaf');
    const frontEl = this._dialogEl?.querySelector('#brochure-flip-front');
    const backEl = this._dialogEl?.querySelector('#brochure-flip-back');
    const leftEl = this._dialogEl?.querySelector('#brochure-page-left');
    const rightEl = this._dialogEl?.querySelector('#brochure-page-right');
    if (!spreadEl || !leafEl || !frontEl || !backEl || !leftEl || !rightEl) return;

    this._clearFlipLeaf();
    if (dir === 'next') {
      frontEl.innerHTML = this._stripIds(prevRightHtml);
      backEl.innerHTML = this._stripIds(leftEl.innerHTML);
      leafEl.className = 'brochure-flip-leaf is-active is-next auto-flip-next';
    } else {
      frontEl.innerHTML = this._stripIds(prevLeftHtml);
      backEl.innerHTML = this._stripIds(rightEl.innerHTML);
      leafEl.className = 'brochure-flip-leaf is-active is-prev auto-flip-prev';
    }
    spreadEl.classList.add('is-auto-flipping');
    this._flipTimer = setTimeout(() => this._clearFlipLeaf(), 360);
  }

  _stepSpread(delta) {
    const idx = SPREAD_TABS.indexOf(this._activeTab);
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= SPREAD_TABS.length) return;
    const dir = delta > 0 ? 'next' : 'prev';
    const prevLeftHtml = this._dialogEl?.querySelector('#brochure-page-left')?.innerHTML || '';
    const prevRightHtml = this._dialogEl?.querySelector('#brochure-page-right')?.innerHTML || '';
    this._clearFlipLeaf();
    this._turnDirection = dir;
    this._activeTab = SPREAD_TABS[nextIdx];
    try { playPageTurn(); } catch (_) {}
    this._render();
    this._playAutoFlipLeaf(dir, prevLeftHtml, prevRightHtml);
  }

  _setupPageDragGestures(spreadEl) {
    if (!spreadEl) return;

    // Suppress native browser right-click context menu over the open book so holding right-click & dragging feels seamless
    spreadEl.addEventListener('contextmenu', (e) => {
      e.preventDefault();
    });

    const prepareDragFlip = (drag, dir) => {
      const exhibit = EXHIBITS[this._currentId];
      const leftEl = this._dialogEl?.querySelector('#brochure-page-left');
      const rightEl = this._dialogEl?.querySelector('#brochure-page-right');
      const leafEl = this._dialogEl?.querySelector('#brochure-flip-leaf');
      const frontEl = this._dialogEl?.querySelector('#brochure-flip-front');
      const backEl = this._dialogEl?.querySelector('#brochure-flip-back');
      if (!exhibit || !leftEl || !rightEl || !leafEl || !frontEl || !backEl) return;

      const curIdx = SPREAD_TABS.indexOf(this._activeTab);
      const targetIdx = curIdx + (dir === 'next' ? 1 : -1);
      drag.dir = dir;
      drag.targetIdx = targetIdx;
      drag.canFlip = targetIdx >= 0 && targetIdx < SPREAD_TABS.length;
      drag.prepared = true;

      if (!drag.canFlip) {
        // Gentle cover-edge resistance curl when already on first/last spread
        frontEl.innerHTML = this._stripIds(dir === 'next' ? rightEl.innerHTML : leftEl.innerHTML);
        backEl.innerHTML = '';
        leafEl.className = `brochure-flip-leaf is-active ${dir === 'next' ? 'is-next' : 'is-prev'}`;
        spreadEl.classList.add('is-dragging');
        return;
      }

      const targetTab = SPREAD_TABS[targetIdx];
      const tmpLeft = document.createElement('div');
      const tmpRight = document.createElement('div');
      this._renderSpreadContent(targetTab, exhibit, tmpLeft, tmpRight, false);

      drag.origLeftHtml = leftEl.innerHTML;
      drag.origRightHtml = rightEl.innerHTML;

      if (dir === 'next') {
        frontEl.innerHTML = this._stripIds(drag.origRightHtml);
        backEl.innerHTML = this._stripIds(tmpLeft.innerHTML);
        rightEl.innerHTML = this._stripIds(tmpRight.innerHTML);
        leafEl.className = 'brochure-flip-leaf is-active is-next';
      } else {
        frontEl.innerHTML = this._stripIds(drag.origLeftHtml);
        backEl.innerHTML = this._stripIds(tmpRight.innerHTML);
        leftEl.innerHTML = this._stripIds(tmpLeft.innerHTML);
        leafEl.className = 'brochure-flip-leaf is-active is-prev';
      }
      spreadEl.classList.add('is-dragging');
    };

    const applyDragProgress = (drag, progress) => {
      const leafEl = this._dialogEl?.querySelector('#brochure-flip-leaf');
      if (!leafEl) return;
      const clamped = Math.max(0, Math.min(1, progress));
      drag.progress = clamped;
      const effective = drag.canFlip ? clamped : clamped * 0.08;
      const deg = drag.dir === 'next' ? (-effective * 180) : (effective * 180);
      const shadow = Math.sin(effective * Math.PI);
      leafEl.style.transition = 'none';
      leafEl.style.transform = `rotateY(${deg.toFixed(2)}deg)`;
      spreadEl.style?.setProperty?.('--flip-progress', effective.toFixed(3));
      spreadEl.style?.setProperty?.('--flip-shadow', shadow.toFixed(3));
    };

    spreadEl.addEventListener('pointerdown', (e) => {
      if (!this.isOpen) return;
      const cornerNext = e.target?.id === 'brochure-corner-next' || e.target?.closest?.('#brochure-corner-next');
      const cornerPrev = e.target?.id === 'brochure-corner-prev' || e.target?.closest?.('#brochure-corner-prev');
      const isRightClick = e.button === 2;
      const isCornerDrag = e.button === 0 && (cornerNext || cornerPrev);
      const isTouch = e.pointerType === 'touch';

      if (!isRightClick && !isCornerDrag && !isTouch) return;
      if (isRightClick || isCornerDrag) e.preventDefault?.();

      this._clearFlipLeaf();
      this._drag = {
        pointerId: e.pointerId,
        startX: e.clientX ?? 0,
        startY: e.clientY ?? 0,
        lastX: e.clientX ?? 0,
        lastTime: performance.now(),
        vx: 0,
        isRightClick,
        isCornerDrag,
        forcedDir: cornerNext ? 'next' : (cornerPrev ? 'prev' : null),
        dir: null,
        targetIdx: -1,
        canFlip: false,
        prepared: false,
        progress: 0,
        moved: false,
      };
      try { spreadEl.setPointerCapture?.(e.pointerId); } catch (_) {}
    });

    spreadEl.addEventListener('pointermove', (e) => {
      const drag = this._drag;
      if (!drag || (drag.pointerId !== undefined && e.pointerId !== undefined && drag.pointerId !== e.pointerId)) return;

      const x = e.clientX ?? 0;
      const y = e.clientY ?? 0;
      const dx = x - drag.startX;
      const dy = y - drag.startY;
      const now = performance.now();
      const dt = Math.max(8, now - drag.lastTime);
      drag.vx = (x - drag.lastX) / dt;
      drag.lastX = x;
      drag.lastTime = now;

      // On touch screens, let vertical scrolls win if user is scrolling up/down
      if (!drag.prepared && !drag.isRightClick && !drag.isCornerDrag) {
        if (Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 12) {
          this._drag = null;
          return;
        }
      }

      if (Math.abs(dx) < 8 && !drag.prepared) return;
      drag.moved = true;

      const wantedDir = drag.forcedDir || (dx < 0 ? 'next' : 'prev');
      if (!drag.prepared) {
        prepareDragFlip(drag, wantedDir);
      } else if (!drag.forcedDir && ((drag.dir === 'next' && dx > 12) || (drag.dir === 'prev' && dx < -12))) {
        // User reversed drag direction past origin -> cleanly reset and flip the other way
        this._clearFlipLeaf();
        this._render();
        drag.prepared = false;
        prepareDragFlip(drag, dx < 0 ? 'next' : 'prev');
      }

      const rectW = spreadEl.getBoundingClientRect?.().width || 860;
      const flipSpan = Math.max(220, rectW * 0.46);
      const directedDx = drag.dir === 'next' ? Math.max(0, -dx) : Math.max(0, dx);
      applyDragProgress(drag, directedDx / flipSpan);
    });

    const finishDrag = (e, cancelled = false) => {
      const drag = this._drag;
      if (!drag) return;
      if (e && drag.pointerId !== undefined && e.pointerId !== undefined && drag.pointerId !== e.pointerId) return;
      this._drag = null;
      try { spreadEl.releasePointerCapture?.(drag.pointerId); } catch (_) {}

      // Simple click on corner dog-ear -> flip directly!
      if (!cancelled && drag.isCornerDrag && !drag.moved && drag.forcedDir) {
        this._stepSpread(drag.forcedDir === 'next' ? 1 : -1);
        return;
      }

      if (!drag.prepared) return;

      const fastFlick = drag.progress >= 0.14 && (drag.dir === 'next' ? (drag.vx < -0.55) : (drag.vx > 0.55));
      const shouldCommit = !cancelled && drag.canFlip && (drag.progress >= 0.28 || fastFlick);
      const leafEl = this._dialogEl?.querySelector('#brochure-flip-leaf');
      const instant = this._prefersReducedMotion() || typeof requestAnimationFrame !== 'function' || !leafEl;

      if (shouldCommit) {
        try { playPageTurn(); } catch (_) {}
        if (instant) {
          this._activeTab = SPREAD_TABS[drag.targetIdx];
          this._clearFlipLeaf();
          this._render();
        } else {
          const targetDeg = drag.dir === 'next' ? -180 : 180;
          leafEl.style.transition = 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
          leafEl.style.transform = `rotateY(${targetDeg}deg)`;
          spreadEl.style?.setProperty?.('--flip-shadow', '0');
          this._flipTimer = setTimeout(() => {
            this._activeTab = SPREAD_TABS[drag.targetIdx];
            this._clearFlipLeaf();
            this._render();
          }, 225);
        }
      } else {
        // Spring gently back down onto the current spread
        if (instant) {
          this._clearFlipLeaf();
          this._render();
        } else {
          leafEl.style.transition = 'transform 190ms cubic-bezier(0.22, 1, 0.36, 1)';
          leafEl.style.transform = 'rotateY(0deg)';
          spreadEl.style?.setProperty?.('--flip-shadow', '0');
          this._flipTimer = setTimeout(() => {
            this._clearFlipLeaf();
            this._render();
          }, 195);
        }
      }
    };

    spreadEl.addEventListener('pointerup', (e) => finishDrag(e, false));
    spreadEl.addEventListener('pointercancel', (e) => finishDrag(e, true));
  }

  _initDialog() {
    let dialog = document.getElementById('exhibit-dialog');
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.id = 'exhibit-dialog';
      dialog.className = 'exhibit-dialog brochure-dialog';
      // Native light-dismiss (backdrop click + Esc + mobile back gesture) per modern-web-guidance
      dialog.setAttribute('closedby', 'any');
      dialog.setAttribute('aria-labelledby', 'exhibit-dialog-title');
      dialog.innerHTML = `
        <div class="brochure-wrapper">
          <div class="brochure-top-bar">
            <div class="brochure-bookmarks" role="tablist" aria-label="Brochure pages" id="exhibit-tabs"></div>
            <form method="dialog" class="exhibit-close-form">
              <button type="submit" value="close" class="brochure-close-btn" id="exhibit-close-btn" aria-label="Close brochure" autofocus>✕ Close Brochure</button>
            </form>
          </div>

          <div class="brochure-book-cover">
            <div class="brochure-ribbon" aria-hidden="true"></div>
            <div class="brochure-spread" id="brochure-spread">
              <section class="brochure-page brochure-page-left" id="brochure-page-left" aria-label="Left brochure page"></section>
              <div class="brochure-spine" aria-hidden="true"></div>
              <section class="brochure-page brochure-page-right" id="brochure-page-right" aria-label="Right brochure page"></section>

              <div class="brochure-flip-shadow" id="brochure-flip-shadow" aria-hidden="true"></div>
              <div class="brochure-flip-leaf" id="brochure-flip-leaf" aria-hidden="true">
                <div class="brochure-flip-face brochure-flip-front" id="brochure-flip-front"></div>
                <div class="brochure-flip-face brochure-flip-back" id="brochure-flip-back"></div>
              </div>

              <button type="button" class="brochure-corner brochure-corner-prev" id="brochure-corner-prev" title="Hold Right-Click & drag right (or peel this corner) for previous pages" aria-label="Flip to previous pages"></button>
              <button type="button" class="brochure-corner brochure-corner-next" id="brochure-corner-next" title="Hold Right-Click & drag left (or peel this corner) for next pages" aria-label="Flip to next pages"></button>
            </div>
          </div>

          <footer class="brochure-nav-bar">
            <button type="button" class="brochure-turn-btn" id="brochure-prev-btn">← Prev Pages</button>
            <div class="brochure-nav-center">
              <span class="brochure-page-indicator" id="brochure-page-indicator">Pages 1–2 of 6</span>
              <span class="brochure-gesture-tip">Hold <strong>Right-Click + Drag</strong> (or peel corner) to flip pages</span>
              <span class="exhibit-progress" id="exhibit-progress"></span>
            </div>
            <button type="button" class="brochure-turn-btn brochure-turn-next" id="brochure-next-btn">Next Pages →</button>
          </footer>
        </div>
      `;
      document.body.appendChild(dialog);
    }
    this._dialogEl = dialog;

    this._setupPageDragGestures(dialog.querySelector('#brochure-spread'));

    dialog.querySelector('#brochure-prev-btn')?.addEventListener('click', () => {
      this._stepSpread(-1);
    });
    dialog.querySelector('#brochure-next-btn')?.addEventListener('click', () => {
      const idx = SPREAD_TABS.indexOf(this._activeTab);
      if (idx >= SPREAD_TABS.length - 1) {
        this.close();
      } else {
        this._stepSpread(1);
      }
    });

    // Native close event handles Esc, light-dismiss, close button, and dialog.close() uniformly
    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
      this.isOpen = false;
      this._drag = null;
      this._clearFlipLeaf();
      this.lastCloseTime = performance.now();
      window.removeEventListener('keydown', this._onKeyDown);
      const canvas = document.getElementById('renderCanvas');
      if (this.player && canvas) {
        try { this.player.attachControl(canvas, true); } catch (_) {}
      }
    });

    // Mandatory fallback for browsers without native <dialog closedby="any"> (e.g. Safari):
    // Require both pointerdown AND pointerup outside dialog rect so text-selection drags don't dismiss.
    if (typeof HTMLDialogElement !== 'undefined' && !('closedBy' in HTMLDialogElement.prototype)) {
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', (e) => {
        pressedOutside = isOutside(e);
      });
      dialog.addEventListener('pointerup', (e) => {
        if (pressedOutside && isOutside(e) && dialog.open) {
          dialog.close('backdrop');
        }
        pressedOutside = false;
      });
    }
  }

  open(exhibitId, opts = {}) {
    const exhibit = EXHIBITS[exhibitId];
    if (!exhibit || !this._dialogEl) return;
    if (this._dialogEl.open) return;

    this._currentId = exhibitId;
    this._activeTab = (opts && SPREAD_TABS.includes(opts.tab)) ? opts.tab : 'explore';
    this._selectedBookIdx = Number.isInteger(opts?.bookIdx) ? Math.max(0, opts.bookIdx) : 0;
    this._turnDirection = '';
    this.isOpen = true;

    // Release pointer lock & pause 3D camera controls while reading
    if (document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (_) {}
    }
    const canvas = document.getElementById('renderCanvas');
    if (this.player && canvas) {
      try { this.player.detachControl(canvas); } catch (_) {}
    }

    try { playPageTurn(); } catch (_) {}

    // Track first-time discovery of each lobby exhibit (+10 XP discovery bonus!)
    if (!this._state.visited.includes(exhibitId)) {
      this._state.visited.push(exhibitId);
      this._saveState();
      this.questSystem?.awardXP?.(10, `Explored ${exhibit.title}`);
    }

    window.addEventListener('keydown', this._onKeyDown);
    this._render();
    this._dialogEl.showModal();
  }

  close() {
    if (this._dialogEl?.open) {
      this._dialogEl.close('programmatic');
    }
  }

  _renderCoverEmblem(exhibit) {
    if (exhibit.id === 'sdg') {
      return `
        <div class="brochure-emblem-strip sdg-mosaic" aria-hidden="true">
          ${SDG_GOALS.map(g => `<span style="background:${g.color};" title="${escapeHtml(g.title)}">${g.num}</span>`).join('')}
        </div>
      `;
    }
    if (exhibit.id === 'asean') {
      return `
        <div class="brochure-emblem-banner asean-banner" aria-hidden="true">
          <div class="brochure-emblem-tag">36th LIS MONTH • PROCLAMATION NO. 837</div>
          <div class="brochure-emblem-motto">“One Vision, One Identity, One Community”</div>
          <div class="brochure-emblem-flags">${ASEAN_NATIONS.map(n => `<span>${n.flag}</span>`).join('')}</div>
        </div>
      `;
    }
    if (exhibit.id === 'gad') {
      return `
        <div class="brochure-emblem-banner gad-banner" aria-hidden="true">
          <div class="gad-rings">
            <span class="gad-ring gad-ring-pink"></span>
            <span class="gad-ring gad-ring-blue"></span>
          </div>
          <div class="brochure-emblem-motto">Equality • Inclusion • Empowerment</div>
        </div>
      `;
    }
    return `
      <div class="brochure-emblem-banner anniv-banner" aria-hidden="true">
        <div class="brochure-emblem-year">80th</div>
        <div class="brochure-emblem-motto">1946 – 2026 • Deus et Patria • Semper Ad Altiora</div>
      </div>
    `;
  }

  _render() {
    const exhibit = EXHIBITS[this._currentId];
    if (!exhibit || !this._dialogEl) return;

    this._dialogEl.style.setProperty('--exhibit-accent', exhibit.accent);
    this._dialogEl.style.setProperty('--exhibit-accent-soft', exhibit.accentSoft);
    this._dialogEl.style.setProperty('--exhibit-accent-border', exhibit.accentBorder);

    const tabsEl = this._dialogEl.querySelector('#exhibit-tabs');
    const leftEl = this._dialogEl.querySelector('#brochure-page-left');
    const rightEl = this._dialogEl.querySelector('#brochure-page-right');
    const spreadEl = this._dialogEl.querySelector('#brochure-spread');
    const progEl = this._dialogEl.querySelector('#exhibit-progress');
    const pageIndEl = this._dialogEl.querySelector('#brochure-page-indicator');
    const prevBtn = this._dialogEl.querySelector('#brochure-prev-btn');
    const nextBtn = this._dialogEl.querySelector('#brochure-next-btn');
    const cornerPrev = this._dialogEl.querySelector('#brochure-corner-prev');
    const cornerNext = this._dialogEl.querySelector('#brochure-corner-next');

    const totalExhibits = Object.keys(EXHIBITS).length;
    const quizDone = this._state.quizzed.includes(exhibit.id);
    const spreadIdx = Math.max(0, SPREAD_TABS.indexOf(this._activeTab));
    const leftPageNum = spreadIdx * 2 + 1;
    const rightPageNum = leftPageNum + 1;

    if (pageIndEl) {
      pageIndEl.textContent = `Pages ${leftPageNum}–${rightPageNum} of 6`;
    }
    if (progEl) {
      progEl.textContent = `Passport: ${this._state.visited.length}/${totalExhibits} Booths${quizDone ? ' • ✓ Stamped' : ''}`;
    }
    if (prevBtn) {
      prevBtn.disabled = spreadIdx === 0;
    }
    if (nextBtn) {
      nextBtn.textContent = spreadIdx >= SPREAD_TABS.length - 1 ? 'Done Reading ✓' : 'Next Pages →';
    }
    if (cornerPrev) {
      cornerPrev.hidden = spreadIdx === 0;
    }
    if (cornerNext) {
      cornerNext.hidden = spreadIdx >= SPREAD_TABS.length - 1;
    }

    // Trigger crisp paper page-turn animation on spread switch
    if (spreadEl && this._turnDirection) {
      spreadEl.classList.remove('turn-next', 'turn-prev');
      void spreadEl.offsetWidth;
      spreadEl.classList.add(this._turnDirection === 'next' ? 'turn-next' : 'turn-prev');
      this._turnDirection = '';
    }

    const tabDefs = [
      { id: 'explore', pages: 'pp. 1–2', label: exhibit.exploreLabel },
      { id: 'books', pages: 'pp. 3–4', label: `Books (${exhibit.books.length})` },
      { id: 'quiz', pages: 'pp. 5–6', label: quizDone ? '✓ Reading Check' : 'Reading Check (+20 XP)' },
    ];

    if (tabsEl) {
      tabsEl.innerHTML = tabDefs.map((t, idx) => `
        <button
          type="button"
          role="tab"
          class="exhibit-tab-btn brochure-bookmark ${this._activeTab === t.id ? 'active' : ''}"
          aria-selected="${this._activeTab === t.id ? 'true' : 'false'}"
          data-tab="${t.id}"
          data-spread="${idx}"
        >
          <span class="bookmark-pp">${t.pages}</span>
          <span class="bookmark-lbl">${escapeHtml(t.label)}</span>
        </button>
      `).join('');

      tabsEl.querySelectorAll('.exhibit-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const targetTab = btn.getAttribute('data-tab') || 'explore';
          if (targetTab === this._activeTab) return;
          const prevIdx = SPREAD_TABS.indexOf(this._activeTab);
          const nextIdx = SPREAD_TABS.indexOf(targetTab);
          const dir = nextIdx > prevIdx ? 'next' : 'prev';
          const prevLeftHtml = leftEl?.innerHTML || '';
          const prevRightHtml = rightEl?.innerHTML || '';
          this._clearFlipLeaf();
          this._turnDirection = dir;
          this._activeTab = targetTab;
          try { playPageTurn(); } catch (_) {}
          this._render();
          this._playAutoFlipLeaf(dir, prevLeftHtml, prevRightHtml);
        });
      });
    }

    if (!leftEl || !rightEl) return;
    this._renderSpreadContent(this._activeTab, exhibit, leftEl, rightEl, true);
  }

  _renderSpreadContent(tabId, exhibit, leftEl, rightEl, wireEvents = true) {
    if (tabId === 'explore') {
      this._renderGuideSpread(exhibit, leftEl, rightEl, wireEvents);
    } else if (tabId === 'books') {
      this._renderBooksSpread(exhibit, leftEl, rightEl, wireEvents);
    } else {
      this._renderQuizPassportSpread(exhibit, leftEl, rightEl, wireEvents);
    }
  }

  _pageHeaderHtml(exhibit, pageNum, runningLabel) {
    return `
      <div class="brochure-running-head">
        <span class="brochure-running-brand">UB LEARNING RESOURCE CENTER</span>
        <span class="brochure-running-section">${escapeHtml(runningLabel)}</span>
      </div>
    `;
  }

  _pageFooterHtml(pageNum, hintText) {
    return `
      <div class="brochure-folio">
        <span class="brochure-folio-hint">${escapeHtml(hintText)}</span>
        <span class="brochure-folio-num">${pageNum}</span>
      </div>
    `;
  }

  _renderGuideSpread(exhibit, leftEl, rightEl, wireEvents = true) {
    // ── LEFT PAGE (Page 1): Official Brochure Front Cover + Interactive Index ──
    let selectorHtml = '';
    if (exhibit.id === 'sdg') {
      const active = SDG_GOALS.find(g => g.num === this._selectedSdg) || SDG_GOALS[3];
      selectorHtml = `
        <p class="brochure-index-caption">Select any of the 17 UN Goals to read across on Page 2:</p>
        <div class="brochure-sdg-grid" role="group" aria-label="17 Sustainable Development Goals">
          ${SDG_GOALS.map(g => `
            <button
              type="button"
              class="sdg-tile brochure-sdg-swatch ${g.num === active.num ? 'active' : ''}"
              style="--sdg-color: ${g.color};"
              aria-pressed="${g.num === active.num ? 'true' : 'false'}"
              data-sdg="${g.num}"
            >
              <span class="sdg-tile-num">${g.num}</span>
              <span class="sdg-tile-name">${escapeHtml(g.title)}</span>
            </button>
          `).join('')}
        </div>
      `;
    } else if (exhibit.id === 'asean') {
      const nation = ASEAN_NATIONS.find(n => n.code === this._selectedAsean) || ASEAN_NATIONS[0];
      selectorHtml = `
        <p class="brochure-index-caption">Tap any ASEAN Member State stamp to read its spotlight on Page 2:</p>
        <div class="brochure-stamp-grid" role="group" aria-label="ASEAN Member States">
          ${ASEAN_NATIONS.map(n => `
            <button
              type="button"
              class="exhibit-pill-btn brochure-topic-btn ${n.code === nation.code ? 'active' : ''}"
              aria-pressed="${n.code === nation.code ? 'true' : 'false'}"
              data-code="${n.code}"
            >
              <span class="topic-flag">${n.flag}</span>
              <span>${escapeHtml(n.name)}</span>
            </button>
          `).join('')}
        </div>
      `;
    } else if (exhibit.id === 'gad') {
      const pillar = GAD_PILLARS.find(p => p.id === this._selectedGad) || GAD_PILLARS[0];
      selectorHtml = `
        <p class="brochure-index-caption">Choose a GAD pillar or Philippine law to read across on Page 2:</p>
        <div class="brochure-list-grid" role="group" aria-label="Gender and Development topics">
          ${GAD_PILLARS.map(p => `
            <button
              type="button"
              class="exhibit-pill-btn brochure-topic-btn ${p.id === pillar.id ? 'active' : ''}"
              aria-pressed="${p.id === pillar.id ? 'true' : 'false'}"
              data-gad="${p.id}"
            >
              <span>${p.icon}</span>
              <span>${escapeHtml(p.title)}</span>
            </button>
          `).join('')}
        </div>
      `;
    } else {
      selectorHtml = `
        <p class="brochure-index-caption">Select a milestone in UB’s 80-year chronicle to read on Page 2:</p>
        <div class="brochure-list-grid" role="group" aria-label="UB 80th Anniversary milestones">
          ${ANNIVERSARY_MILESTONES.map((m, idx) => `
            <button
              type="button"
              class="exhibit-pill-btn brochure-topic-btn ${idx === this._selectedMilestone ? 'active' : ''}"
              aria-pressed="${idx === this._selectedMilestone ? 'true' : 'false'}"
              data-ms="${idx}"
            >
              <strong>${escapeHtml(m.year)}</strong>
              <span>${escapeHtml(m.title)}</span>
            </button>
          `).join('')}
        </div>
      `;
    }

    leftEl.innerHTML = `
      ${this._pageHeaderHtml(exhibit, 1, 'EXHIBIT BROCHURE')}
      <div class="brochure-page-scroll">
        <div class="brochure-cover-frame">
          <div class="brochure-masthead">
            <img src="assets/images/ub_seal.png" alt="University of Batangas Seal" class="brochure-seal" />
            <div>
              <div class="brochure-kicker">${escapeHtml(exhibit.kicker)}</div>
              <h2 class="brochure-title" id="exhibit-dialog-title">${escapeHtml(exhibit.title)}</h2>
            </div>
          </div>
          ${this._renderCoverEmblem(exhibit)}
          <p class="brochure-subtitle">${escapeHtml(exhibit.subtitle)}</p>
        </div>

        <div class="brochure-selector-block">
          ${selectorHtml}
        </div>
      </div>
      ${this._pageFooterHtml(1, 'Hold Right-Click & drag (or ← / → keys) to flip pages')}
    `;

    // ── RIGHT PAGE (Page 2): Editorial Feature Article for Selected Topic ──
    this._renderGuideRightPage(exhibit, rightEl);
    if (!wireEvents) return;

    // Wire interactive selectors on Page 1 -> live update Page 2 with page rustle
    leftEl.querySelectorAll('[data-sdg]').forEach(btn => {
      btn.addEventListener('click', () => {
        this._selectedSdg = Number(btn.getAttribute('data-sdg')) || 4;
        try { playPageTurn(); } catch (_) {}
        this._renderGuideSpread(exhibit, leftEl, rightEl);
      });
    });
    leftEl.querySelectorAll('[data-code]').forEach(btn => {
      btn.addEventListener('click', () => {
        this._selectedAsean = btn.getAttribute('data-code') || 'PH';
        try { playPageTurn(); } catch (_) {}
        this._renderGuideSpread(exhibit, leftEl, rightEl);
      });
    });
    leftEl.querySelectorAll('[data-gad]').forEach(btn => {
      btn.addEventListener('click', () => {
        this._selectedGad = btn.getAttribute('data-gad') || 'equality';
        try { playPageTurn(); } catch (_) {}
        this._renderGuideSpread(exhibit, leftEl, rightEl);
      });
    });
    leftEl.querySelectorAll('[data-ms]').forEach(btn => {
      btn.addEventListener('click', () => {
        this._selectedMilestone = Number(btn.getAttribute('data-ms')) || 0;
        try { playPageTurn(); } catch (_) {}
        this._renderGuideSpread(exhibit, leftEl, rightEl);
      });
    });
  }

  _renderGuideRightPage(exhibit, rightEl) {
    let articleHtml = '';

    if (exhibit.id === 'sdg') {
      const active = SDG_GOALS.find(g => g.num === this._selectedSdg) || SDG_GOALS[3];
      articleHtml = `
        <article class="brochure-article" style="--article-accent: ${active.color};">
          <div class="brochure-article-badge" style="background: ${active.color};">UNITED NATIONS • GOAL ${active.num} OF 17</div>
          <h3 class="brochure-article-heading">${escapeHtml(active.title)}</h3>
          <hr class="brochure-rule" />
          <p class="brochure-dropcap">${escapeHtml(active.summary)}</p>

          <div class="brochure-callout">
            <h4>🏛️ How UB &amp; the LRC Support Goal ${active.num}</h4>
            <p>${escapeHtml(active.ubRole)}</p>
          </div>
          <div class="brochure-callout brochure-callout-alt">
            <h4>🌱 What You Can Do on Campus</h4>
            <p>${escapeHtml(active.action)}</p>
          </div>
        </article>
      `;
    } else if (exhibit.id === 'asean') {
      const nation = ASEAN_NATIONS.find(n => n.code === this._selectedAsean) || ASEAN_NATIONS[0];
      articleHtml = `
        <article class="brochure-article">
          <div class="brochure-article-badge">${nation.flag} ASEAN MEMBER SINCE ${nation.joined}</div>
          <h3 class="brochure-article-heading">${escapeHtml(nation.name)}</h3>
          <p class="brochure-article-sub">Capital: <strong>${escapeHtml(nation.capital)}</strong> • Southeast Asian Library Partner</p>
          <hr class="brochure-rule" />
          <p class="brochure-dropcap">${escapeHtml(nation.spotlight)}</p>

          <div class="brochure-callout">
            <h4>📚 Library &amp; Learning Link</h4>
            <p>${escapeHtml(nation.libraryHighlight)}</p>
          </div>
          <div class="brochure-callout brochure-callout-alt">
            <h4>✨ Why LIS Month Matters</h4>
            <p>Declared every November under Philippine Proclamation No. 837, Library and Information Services Month celebrates libraries as living bridges for ASEAN culture, scholarship, and collaboration.</p>
          </div>
        </article>
      `;
    } else if (exhibit.id === 'gad') {
      const pillar = GAD_PILLARS.find(p => p.id === this._selectedGad) || GAD_PILLARS[0];
      articleHtml = `
        <article class="brochure-article">
          <div class="brochure-article-badge">${pillar.icon} ${escapeHtml(pillar.badge)}</div>
          <h3 class="brochure-article-heading">${escapeHtml(pillar.title)}</h3>
          <hr class="brochure-rule" />
          <p class="brochure-dropcap">${escapeHtml(pillar.summary)}</p>

          <div class="brochure-callout">
            <h4>Key Takeaways for Every Ubian</h4>
            <ul class="brochure-bullet-list">
              ${pillar.highlights.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
            </ul>
          </div>
        </article>
      `;
    } else {
      const ms = ANNIVERSARY_MILESTONES[this._selectedMilestone] || ANNIVERSARY_MILESTONES[0];
      articleHtml = `
        <article class="brochure-article">
          <div class="brochure-article-badge">🏛️ MILESTONE • ${escapeHtml(ms.year)}</div>
          <h3 class="brochure-article-heading">${escapeHtml(ms.title)}</h3>
          <hr class="brochure-rule" />
          <p class="brochure-dropcap">${escapeHtml(ms.summary)}</p>

          <div class="brochure-callout">
            <h4>📜 UB Heritage Note</h4>
            <p>${escapeHtml(ms.detail)}</p>
          </div>
        </article>
      `;
    }

    rightEl.innerHTML = `
      ${this._pageHeaderHtml(exhibit, 2, 'FEATURED READING')}
      <div class="brochure-page-scroll">
        ${articleHtml}
      </div>
      ${this._pageFooterHtml(2, 'Turn to pp. 3–4 for Books on Display →')}
    `;
  }

  _renderBooksSpread(exhibit, leftEl, rightEl, wireEvents = true) {
    const books = exhibit.books || [];
    const activeIdx = Math.min(this._selectedBookIdx, Math.max(0, books.length - 1));
    const activeBook = books[activeIdx];

    leftEl.innerHTML = `
      ${this._pageHeaderHtml(exhibit, 3, 'BOOKS ON DISPLAY')}
      <div class="brochure-page-scroll">
        <div class="brochure-section-intro">
          <div class="brochure-kicker">${escapeHtml(exhibit.kicker)}</div>
          <h2 class="brochure-title" id="exhibit-dialog-title">Featured Table Collection</h2>
          <p class="brochure-subtitle">Select any featured title displayed on this booth to read its synopsis and UB-LRC call number on Page 4.</p>
        </div>

        <div class="brochure-catalog-list" role="group" aria-label="Featured display books">
          ${books.map((b, idx) => `
            <button
              type="button"
              class="exhibit-book-card brochure-catalog-item ${idx === activeIdx ? 'active' : ''}"
              aria-pressed="${idx === activeIdx ? 'true' : 'false'}"
              data-book="${idx}"
            >
              <span class="brochure-catalog-num">0${idx + 1}</span>
              <span class="brochure-catalog-copy">
                <span class="exhibit-book-call">${escapeHtml(b.callNumber)}</span>
                <strong class="exhibit-book-title">${escapeHtml(b.title)}</strong>
                <span class="exhibit-book-author">${escapeHtml(b.author)}</span>
              </span>
            </button>
          `).join('')}
        </div>
      </div>
      ${this._pageFooterHtml(3, 'Curated Lobby Pop-Up Bibliography')}
    `;

    rightEl.innerHTML = `
      ${this._pageHeaderHtml(exhibit, 4, 'BOOK EXCERPT & LOCATOR')}
      <div class="brochure-page-scroll">
        ${activeBook ? `
          <article class="brochure-article brochure-book-plate">
            <div class="brochure-article-badge">🔖 CALL NO. ${escapeHtml(activeBook.callNumber)}</div>
            <h3 class="brochure-article-heading">${escapeHtml(activeBook.title)}</h3>
            <p class="brochure-article-sub">By <strong>${escapeHtml(activeBook.author)}</strong></p>
            <hr class="brochure-rule" />
            <blockquote class="brochure-excerpt-quote">
              <div class="brochure-quote-label">📖 Reading Summary &amp; Excerpt</div>
              <p>${escapeHtml(activeBook.excerpt)}</p>
            </blockquote>
            <div class="brochure-shelf-stamp">
              <div class="shelf-stamp-kicker">UB-LRC STACK LOCATOR</div>
              <div class="shelf-stamp-val">📍 ${escapeHtml(activeBook.location)}</div>
            </div>
            <p class="brochure-shelf-tip">Tip: You can also search this call number at the Lobby OPAC terminals or ask Chief Librarian Mrs. Paulita A. Javier at the Circulation Desk.</p>
          </article>
        ` : ''}
      </div>
      ${this._pageFooterHtml(4, 'Right-Click + Drag left for Quick Check & Passport →')}
    `;
    if (!wireEvents) return;

    leftEl.querySelectorAll('[data-book]').forEach(btn => {
      btn.addEventListener('click', () => {
        this._selectedBookIdx = Number(btn.getAttribute('data-book')) || 0;
        try { playPageTurn(); } catch (_) {}
        this._renderBooksSpread(exhibit, leftEl, rightEl);
      });
    });
  }

  _renderQuizPassportSpread(exhibit, leftEl, rightEl, wireEvents = true) {
    const q = exhibit.quiz;
    const alreadyDone = this._state.quizzed.includes(exhibit.id);

    leftEl.innerHTML = `
      ${this._pageHeaderHtml(exhibit, 5, 'READER CHECKPOINT')}
      <div class="brochure-page-scroll">
        <div class="brochure-section-intro">
          <div class="brochure-kicker">${alreadyDone ? '✅ STAMP EARNED' : '✨ QUICK READING CHECK • +20 XP'}</div>
          <h2 class="brochure-title" id="exhibit-dialog-title">Test Your Brochure Reading</h2>
        </div>
        ${q ? `
          <article class="brochure-article">
            <p class="brochure-quiz-question">${escapeHtml(q.question)}</p>
            <div class="exhibit-quiz-options">
              ${q.options.map((opt, idx) => `
                <button type="button" class="exhibit-quiz-opt brochure-quiz-opt" data-opt="${idx}">
                  <span class="exhibit-quiz-letter">${String.fromCharCode(65 + idx)}</span>
                  <span>${escapeHtml(opt)}</span>
                </button>
              `).join('')}
            </div>
            <div class="exhibit-quiz-feedback ${alreadyDone ? 'is-correct' : ''}" id="exhibit-quiz-feedback" role="status">
              ${alreadyDone ? escapeHtml(q.explanation) : 'Choose an answer above to earn your brochure stamp & +20 XP.'}
            </div>
          </article>
        ` : ''}
      </div>
      ${this._pageFooterHtml(5, 'UBLiVE Gamified Library Orientation')}
    `;

    this._renderPassportBackCover(exhibit, rightEl);
    if (!wireEvents) return;

    if (q) {
      const fb = leftEl.querySelector('#exhibit-quiz-feedback');
      leftEl.querySelectorAll('.exhibit-quiz-opt').forEach(btn => {
        btn.addEventListener('click', () => {
          const chosen = Number(btn.getAttribute('data-opt'));
          leftEl.querySelectorAll('.exhibit-quiz-opt').forEach(b => b.classList.remove('correct', 'wrong'));
          if (chosen === q.correctIndex) {
            btn.classList.add('correct');
            try { playScannerBeep(); } catch (_) {}
            if (fb) {
              fb.className = 'exhibit-quiz-feedback is-correct';
              fb.textContent = q.explanation;
            }
            if (!this._state.quizzed.includes(exhibit.id)) {
              this._state.quizzed.push(exhibit.id);
              this._saveState();
              this.questSystem?.awardXP?.(20, `${exhibit.title} Quick Check`);
              showFeedback(`✨ +20 XP! Stamped your ${exhibit.title} brochure.`, 'success', 3500);
              const progEl = this._dialogEl?.querySelector('#exhibit-progress');
              if (progEl) {
                progEl.textContent = `Passport: ${this._state.visited.length}/${Object.keys(EXHIBITS).length} Booths • ✓ Stamped`;
              }
              this._renderPassportBackCover(exhibit, rightEl);
            }
          } else {
            btn.classList.add('wrong');
            if (fb) {
              fb.className = 'exhibit-quiz-feedback is-wrong';
              fb.textContent = 'Not quite—flip back to Pages 1–2 for a quick clue and try again!';
            }
          }
        });
      });
    }
  }

  _renderPassportBackCover(exhibit, rightEl) {
    const visitedCount = this._state.visited.length;
    const totalCount = EXHIBIT_ORDER.length;

    rightEl.innerHTML = `
      ${this._pageHeaderHtml(exhibit, 6, 'BACK COVER • VISITOR PASSPORT')}
      <div class="brochure-page-scroll">
        <div class="brochure-passport-box">
          <div class="brochure-passport-head">
            <img src="assets/images/ub_seal.png" alt="UB Seal" class="brochure-seal-sm" />
            <div>
              <h3 class="brochure-passport-title">Lobby Pop-Up Stamp Passport</h3>
              <p class="brochure-passport-sub">Explored ${visitedCount} of ${totalCount} Ground Floor Lobby exhibits</p>
            </div>
          </div>

          <div class="brochure-passport-grid">
            ${EXHIBIT_ORDER.map(item => {
              const visited = this._state.visited.includes(item.id);
              const quizzed = this._state.quizzed.includes(item.id);
              const isCurrent = item.id === exhibit.id;
              return `
                <div class="passport-stamp-card ${visited ? 'is-visited' : ''} ${quizzed ? 'is-quizzed' : ''} ${isCurrent ? 'is-current' : ''}">
                  <div class="passport-ink-ring">${quizzed ? '★' : (visited ? '✓' : '○')}</div>
                  <div class="passport-stamp-title">${escapeHtml(item.shortTitle)}</div>
                  <div class="passport-stamp-booth">${escapeHtml(item.booth)}</div>
                  <div class="passport-stamp-status">${quizzed ? 'QUIZ STAMPED' : (visited ? 'READ' : 'UNVISITED')}</div>
                </div>
              `;
            }).join('')}
          </div>

          <div class="brochure-colophon">
            <strong>University of Batangas — Learning Resource Center</strong><br />
            Hilltop Campus, Kumintang Ibaba, Batangas City<br />
            <em>UBLiVE Interactive Digital Twin Brochure Series</em>
          </div>
        </div>
      </div>
      ${this._pageFooterHtml(6, 'Press ESC or click outside to return to the lobby')}
    `;
  }
}
