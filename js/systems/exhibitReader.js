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

export class ExhibitReader {
  constructor(scene, player, questSystem) {
    this.scene = scene;
    this.player = player;
    this.questSystem = questSystem;
    this.isOpen = false;
    this.lastCloseTime = 0;

    this._currentId = null;
    this._activeTab = 'explore';
    this._selectedSdg = 4;        // Default highlight: SDG 4 Quality Education
    this._selectedAsean = 'PH';   // Default highlight: Philippines
    this._selectedGad = 'equality';
    this._selectedMilestone = 0;
    this._selectedBookIdx = 0;

    this._state = this._loadState();
    this._dialogEl = null;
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

  _initDialog() {
    let dialog = document.getElementById('exhibit-dialog');
    if (!dialog) {
      dialog = document.createElement('dialog');
      dialog.id = 'exhibit-dialog';
      dialog.className = 'exhibit-dialog';
      // Native light-dismiss (backdrop click + Esc + mobile back gesture) per modern-web-guidance
      dialog.setAttribute('closedby', 'any');
      dialog.setAttribute('aria-labelledby', 'exhibit-dialog-title');
      dialog.innerHTML = `
        <div class="exhibit-shell">
          <header class="exhibit-header">
            <div class="exhibit-header-copy">
              <p class="exhibit-kicker" id="exhibit-dialog-kicker"></p>
              <h2 class="exhibit-title" id="exhibit-dialog-title"></h2>
              <p class="exhibit-subtitle" id="exhibit-dialog-subtitle"></p>
            </div>
            <form method="dialog" class="exhibit-close-form">
              <button type="submit" value="close" class="exhibit-close-btn" id="exhibit-close-btn" aria-label="Close exhibit reader" autofocus>✕</button>
            </form>
          </header>

          <div class="exhibit-tabs" role="tablist" aria-label="Exhibit reading sections" id="exhibit-tabs"></div>

          <div class="exhibit-body" id="exhibit-body" tabindex="0"></div>

          <footer class="exhibit-footer">
            <span class="exhibit-progress" id="exhibit-progress"></span>
            <form method="dialog">
              <button type="submit" value="done" class="exhibit-done-btn">Done Reading</button>
            </form>
          </footer>
        </div>
      `;
      document.body.appendChild(dialog);
    }
    this._dialogEl = dialog;

    // Native close event handles Esc, light-dismiss, close button, and dialog.close() uniformly
    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
      this.isOpen = false;
      this.lastCloseTime = performance.now();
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

  open(exhibitId) {
    const exhibit = EXHIBITS[exhibitId];
    if (!exhibit || !this._dialogEl) return;
    if (this._dialogEl.open) return;

    this._currentId = exhibitId;
    this._activeTab = 'explore';
    this._selectedBookIdx = 0;
    this.isOpen = true;

    // Release pointer lock & pause 3D camera controls while reading
    if (document.pointerLockElement && document.exitPointerLock) {
      try { document.exitPointerLock(); } catch (_) {}
    }
    const canvas = document.getElementById('renderCanvas');
    if (this.player && canvas) {
      try { this.player.detachControl(canvas); } catch (_) {}
    }

    try { playScannerBeep(); } catch (_) {}

    // Track first-time discovery of each lobby exhibit (+10 XP discovery bonus!)
    if (!this._state.visited.includes(exhibitId)) {
      this._state.visited.push(exhibitId);
      this._saveState();
      this.questSystem?.awardXP?.(10, `Explored ${exhibit.title}`);
    }

    this._render();
    this._dialogEl.showModal();
  }

  close() {
    if (this._dialogEl?.open) {
      this._dialogEl.close('programmatic');
    }
  }

  _render() {
    const exhibit = EXHIBITS[this._currentId];
    if (!exhibit || !this._dialogEl) return;

    this._dialogEl.style.setProperty('--exhibit-accent', exhibit.accent);
    this._dialogEl.style.setProperty('--exhibit-accent-soft', exhibit.accentSoft);
    this._dialogEl.style.setProperty('--exhibit-accent-border', exhibit.accentBorder);

    const kickerEl = this._dialogEl.querySelector('#exhibit-dialog-kicker');
    const titleEl = this._dialogEl.querySelector('#exhibit-dialog-title');
    const subEl = this._dialogEl.querySelector('#exhibit-dialog-subtitle');
    const tabsEl = this._dialogEl.querySelector('#exhibit-tabs');
    const bodyEl = this._dialogEl.querySelector('#exhibit-body');
    const progEl = this._dialogEl.querySelector('#exhibit-progress');

    if (kickerEl) kickerEl.textContent = exhibit.kicker;
    if (titleEl) titleEl.textContent = exhibit.title;
    if (subEl) subEl.textContent = exhibit.subtitle;

    const totalExhibits = Object.keys(EXHIBITS).length;
    const quizDone = this._state.quizzed.includes(exhibit.id);
    if (progEl) {
      progEl.textContent = `📚 Lobby Exhibits Explored: ${this._state.visited.length} / ${totalExhibits}${quizDone ? ' • ✓ Quick Check Completed' : ''}`;
    }

    const tabDefs = [
      { id: 'explore', label: `🧭 ${exhibit.exploreLabel}` },
      { id: 'books', label: `📖 Books on Display (${exhibit.books.length})` },
      { id: 'quiz', label: quizDone ? '✅ Quick Check (+20 XP)' : '✨ Quick Check (+20 XP)' },
    ];

    if (tabsEl) {
      tabsEl.innerHTML = tabDefs.map(t => `
        <button
          type="button"
          role="tab"
          class="exhibit-tab-btn ${this._activeTab === t.id ? 'active' : ''}"
          aria-selected="${this._activeTab === t.id ? 'true' : 'false'}"
          data-tab="${t.id}"
        >${escapeHtml(t.label)}</button>
      `).join('');

      tabsEl.querySelectorAll('.exhibit-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          this._activeTab = btn.getAttribute('data-tab') || 'explore';
          try { playPageTurn(); } catch (_) {}
          this._render();
        });
      });
    }

    if (!bodyEl) return;

    if (this._activeTab === 'explore') {
      this._renderExploreTab(exhibit, bodyEl);
    } else if (this._activeTab === 'books') {
      this._renderBooksTab(exhibit, bodyEl);
    } else {
      this._renderQuizTab(exhibit, bodyEl);
    }
  }

  _renderExploreTab(exhibit, container) {
    if (exhibit.id === 'sdg') {
      const active = SDG_GOALS.find(g => g.num === this._selectedSdg) || SDG_GOALS[3];
      container.innerHTML = `
        <p class="exhibit-helper-note">Click any of the 17 United Nations Sustainable Development Goals to read how it connects to UB and the Learning Resource Center:</p>
        <div class="sdg-tile-grid" role="group" aria-label="17 Sustainable Development Goals">
          ${SDG_GOALS.map(g => `
            <button
              type="button"
              class="sdg-tile ${g.num === active.num ? 'active' : ''}"
              style="--sdg-color: ${g.color};"
              aria-pressed="${g.num === active.num ? 'true' : 'false'}"
              data-sdg="${g.num}"
            >
              <span class="sdg-tile-num">${g.num}</span>
              <span class="sdg-tile-name">${escapeHtml(g.title)}</span>
            </button>
          `).join('')}
        </div>

        <article class="exhibit-detail-card" style="--detail-color: ${active.color};">
          <div class="exhibit-detail-badge" style="background: ${active.color};">GOAL ${active.num}</div>
          <h3 class="exhibit-detail-heading">${escapeHtml(active.title)}</h3>
          <p class="exhibit-detail-lead">${escapeHtml(active.summary)}</p>
          <div class="exhibit-detail-columns">
            <div class="exhibit-info-box">
              <h4>🏛️ How UB &amp; LRC Support This Goal</h4>
              <p>${escapeHtml(active.ubRole)}</p>
            </div>
            <div class="exhibit-info-box">
              <h4>🌱 Student Action</h4>
              <p>${escapeHtml(active.action)}</p>
            </div>
          </div>
        </article>
      `;

      container.querySelectorAll('.sdg-tile').forEach(btn => {
        btn.addEventListener('click', () => {
          this._selectedSdg = Number(btn.getAttribute('data-sdg')) || 4;
          try { playPageTurn(); } catch (_) {}
          this._renderExploreTab(exhibit, container);
        });
      });
      return;
    }

    if (exhibit.id === 'asean') {
      const nation = ASEAN_NATIONS.find(n => n.code === this._selectedAsean) || ASEAN_NATIONS[0];
      container.innerHTML = `
        <div class="exhibit-intro-banner">
          <strong>36th Library and Information Services (LIS) Month</strong> — Celebrated every November under <em>Proclamation No. 837</em>. Under the ASEAN motto <em>“One Vision, One Identity, One Community,”</em> libraries connect learners across Southeast Asia through culture, open scholarship, and collaboration.
        </div>
        <p class="exhibit-helper-note">Select an ASEAN Member State to explore its heritage and library spotlight:</p>
        <div class="asean-chip-grid" role="group" aria-label="ASEAN Member States">
          ${ASEAN_NATIONS.map(n => `
            <button
              type="button"
              class="exhibit-pill-btn ${n.code === nation.code ? 'active' : ''}"
              aria-pressed="${n.code === nation.code ? 'true' : 'false'}"
              data-code="${n.code}"
            >
              <span>${n.flag}</span>
              <span>${escapeHtml(n.name)}</span>
            </button>
          `).join('')}
        </div>

        <article class="exhibit-detail-card">
          <div class="exhibit-detail-badge">${nation.flag} JOINED ASEAN ${nation.joined}</div>
          <h3 class="exhibit-detail-heading">${escapeHtml(nation.name)} <span class="exhibit-detail-meta">• Capital: ${escapeHtml(nation.capital)}</span></h3>
          <p class="exhibit-detail-lead">${escapeHtml(nation.spotlight)}</p>
          <div class="exhibit-info-box">
            <h4>📚 Library &amp; Learning Link</h4>
            <p>${escapeHtml(nation.libraryHighlight)}</p>
          </div>
        </article>
      `;

      container.querySelectorAll('[data-code]').forEach(btn => {
        btn.addEventListener('click', () => {
          this._selectedAsean = btn.getAttribute('data-code') || 'PH';
          try { playPageTurn(); } catch (_) {}
          this._renderExploreTab(exhibit, container);
        });
      });
      return;
    }

    if (exhibit.id === 'gad') {
      const pillar = GAD_PILLARS.find(p => p.id === this._selectedGad) || GAD_PILLARS[0];
      container.innerHTML = `
        <p class="exhibit-helper-note">Choose a pillar or Philippine GAD legal framework below to read key student rights and campus practices:</p>
        <div class="gad-pill-grid" role="group" aria-label="Gender and Development topics">
          ${GAD_PILLARS.map(p => `
            <button
              type="button"
              class="exhibit-pill-btn ${p.id === pillar.id ? 'active' : ''}"
              aria-pressed="${p.id === pillar.id ? 'true' : 'false'}"
              data-gad="${p.id}"
            >
              <span>${p.icon}</span>
              <span>${escapeHtml(p.title)}</span>
            </button>
          `).join('')}
        </div>

        <article class="exhibit-detail-card">
          <div class="exhibit-detail-badge">${pillar.icon} ${escapeHtml(pillar.badge)}</div>
          <h3 class="exhibit-detail-heading">${escapeHtml(pillar.title)}</h3>
          <p class="exhibit-detail-lead">${escapeHtml(pillar.summary)}</p>
          <div class="exhibit-info-box">
            <h4>Key Takeaways for Every Ubian</h4>
            <ul class="exhibit-bullet-list">
              ${pillar.highlights.map(item => `<li>${escapeHtml(item)}</li>`).join('')}
            </ul>
          </div>
        </article>
      `;

      container.querySelectorAll('[data-gad]').forEach(btn => {
        btn.addEventListener('click', () => {
          this._selectedGad = btn.getAttribute('data-gad') || 'equality';
          try { playPageTurn(); } catch (_) {}
          this._renderExploreTab(exhibit, container);
        });
      });
      return;
    }

    // UB 80th Founding Anniversary Timeline
    const ms = ANNIVERSARY_MILESTONES[this._selectedMilestone] || ANNIVERSARY_MILESTONES[0];
    container.innerHTML = `
      <p class="exhibit-helper-note">Select a milestone from the University of Batangas 80-year history:</p>
      <div class="gad-pill-grid" role="group" aria-label="UB 80th Anniversary milestones">
        ${ANNIVERSARY_MILESTONES.map((m, idx) => `
          <button
            type="button"
            class="exhibit-pill-btn ${idx === this._selectedMilestone ? 'active' : ''}"
            aria-pressed="${idx === this._selectedMilestone ? 'true' : 'false'}"
            data-ms="${idx}"
          >
            <strong>${escapeHtml(m.year)}</strong>
            <span>${escapeHtml(m.title)}</span>
          </button>
        `).join('')}
      </div>

      <article class="exhibit-detail-card">
        <div class="exhibit-detail-badge">🏛️ ${escapeHtml(ms.year)}</div>
        <h3 class="exhibit-detail-heading">${escapeHtml(ms.title)}</h3>
        <p class="exhibit-detail-lead">${escapeHtml(ms.summary)}</p>
        <div class="exhibit-info-box">
          <h4>Heritage Note</h4>
          <p>${escapeHtml(ms.detail)}</p>
        </div>
      </article>
    `;

    container.querySelectorAll('[data-ms]').forEach(btn => {
      btn.addEventListener('click', () => {
        this._selectedMilestone = Number(btn.getAttribute('data-ms')) || 0;
        try { playPageTurn(); } catch (_) {}
        this._renderExploreTab(exhibit, container);
      });
    });
  }

  _renderBooksTab(exhibit, container) {
    const books = exhibit.books || [];
    const activeIdx = Math.min(this._selectedBookIdx, Math.max(0, books.length - 1));
    const activeBook = books[activeIdx];

    container.innerHTML = `
      <p class="exhibit-helper-note">Click any featured book displayed on this pop-up table to read its summary &amp; where to find it in UB-LRC:</p>
      <div class="exhibit-books-layout">
        <div class="exhibit-book-list" role="group" aria-label="Featured display books">
          ${books.map((b, idx) => `
            <button
              type="button"
              class="exhibit-book-card ${idx === activeIdx ? 'active' : ''}"
              aria-pressed="${idx === activeIdx ? 'true' : 'false'}"
              data-book="${idx}"
            >
              <span class="exhibit-book-call">${escapeHtml(b.callNumber)}</span>
              <strong class="exhibit-book-title">${escapeHtml(b.title)}</strong>
              <span class="exhibit-book-author">${escapeHtml(b.author)}</span>
            </button>
          `).join('')}
        </div>

        ${activeBook ? `
          <article class="exhibit-detail-card exhibit-book-reader">
            <div class="exhibit-detail-badge">🔖 ${escapeHtml(activeBook.callNumber)}</div>
            <h3 class="exhibit-detail-heading">${escapeHtml(activeBook.title)}</h3>
            <p class="exhibit-book-byline">By ${escapeHtml(activeBook.author)}</p>
            <div class="exhibit-info-box">
              <h4>📖 Reading Summary &amp; Excerpt</h4>
              <p>${escapeHtml(activeBook.excerpt)}</p>
            </div>
            <div class="exhibit-location-pill">📍 Shelf Location: ${escapeHtml(activeBook.location)}</div>
          </article>
        ` : ''}
      </div>
    `;

    container.querySelectorAll('[data-book]').forEach(btn => {
      btn.addEventListener('click', () => {
        this._selectedBookIdx = Number(btn.getAttribute('data-book')) || 0;
        try { playPageTurn(); } catch (_) {}
        this._renderBooksTab(exhibit, container);
      });
    });
  }

  _renderQuizTab(exhibit, container) {
    const q = exhibit.quiz;
    const alreadyDone = this._state.quizzed.includes(exhibit.id);
    if (!q) return;

    container.innerHTML = `
      <article class="exhibit-detail-card">
        <div class="exhibit-detail-badge">${alreadyDone ? '✅ COMPLETED' : '✨ QUICK READING CHECK • +20 XP'}</div>
        <h3 class="exhibit-detail-heading">${escapeHtml(q.question)}</h3>
        <div class="exhibit-quiz-options">
          ${q.options.map((opt, idx) => `
            <button type="button" class="exhibit-quiz-opt" data-opt="${idx}">
              <span class="exhibit-quiz-letter">${String.fromCharCode(65 + idx)}</span>
              <span>${escapeHtml(opt)}</span>
            </button>
          `).join('')}
        </div>
        <div class="exhibit-quiz-feedback ${alreadyDone ? 'is-correct' : ''}" id="exhibit-quiz-feedback" role="status">
          ${alreadyDone ? escapeHtml(q.explanation) : ''}
        </div>
      </article>
    `;

    const fb = container.querySelector('#exhibit-quiz-feedback');
    container.querySelectorAll('.exhibit-quiz-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const chosen = Number(btn.getAttribute('data-opt'));
        container.querySelectorAll('.exhibit-quiz-opt').forEach(b => b.classList.remove('correct', 'wrong'));
        if (chosen === q.correctIndex) {
          btn.classList.add('correct');
          if (fb) {
            fb.className = 'exhibit-quiz-feedback is-correct';
            fb.textContent = q.explanation;
          }
          if (!this._state.quizzed.includes(exhibit.id)) {
            this._state.quizzed.push(exhibit.id);
            this._saveState();
            this.questSystem?.awardXP?.(20, `${exhibit.title} Quick Check`);
            showFeedback(`✨ +20 XP! Completed ${exhibit.title} reading check.`, 'success', 3500);
            const progEl = this._dialogEl?.querySelector('#exhibit-progress');
            if (progEl) {
              progEl.textContent = `📚 Lobby Exhibits Explored: ${this._state.visited.length} / ${Object.keys(EXHIBITS).length} • ✓ Quick Check Completed`;
            }
          }
        } else {
          btn.classList.add('wrong');
          if (fb) {
            fb.className = 'exhibit-quiz-feedback is-wrong';
            fb.textContent = 'Not quite—check the Explore tab for a hint and try another choice!';
          }
        }
      });
    });
  }
}
