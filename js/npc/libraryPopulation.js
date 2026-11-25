/**
 * libraryPopulation.js — Populates the UB Learning Resource Center (1F & 2F)
 * with interactive area NPCs (short conversations + slight XP missions)
 * and ambient seated students/patrons quietly reading books or studying at PCs.
 *
 * Uses cached BABYLON.AssetContainer instances of the 3 rigged GLB models
 * with lightweight per-palette wardrobe materials for high FPS and visual variety.
 */

import { NPCController } from './librarian.js?v=12.59';

const STORAGE_KEY = 'ublive_npc_missions_v1';

// ─── Rich Campus Outfit Palettes (Model-Aware: Top, Accent, Pants, Shoes, Trim)
const PALETTES = {
  ub_polo_maroon:   { top: [0.95, 0.95, 0.96], accent: [0.54, 0.08, 0.14], pants: [0.14, 0.17, 0.26], shoes: [0.09, 0.09, 0.11], trim: [0.92, 0.74, 0.18] },
  cs_navy:          { top: [0.13, 0.22, 0.42], accent: [0.80, 0.88, 0.96], pants: [0.64, 0.56, 0.42], shoes: [0.92, 0.92, 0.93], trim: [0.90, 0.76, 0.24] },
  nursing_white:    { top: [0.95, 0.97, 0.99], accent: [0.15, 0.46, 0.62], pants: [0.17, 0.24, 0.34], shoes: [0.94, 0.94, 0.95], trim: [0.18, 0.56, 0.68] },
  sage_cardigan:    { top: [0.28, 0.48, 0.36], accent: [0.96, 0.93, 0.86], pants: [0.28, 0.22, 0.18], shoes: [0.36, 0.22, 0.14], trim: [0.88, 0.78, 0.52] },
  ochre_sweater:    { top: [0.82, 0.56, 0.15], accent: [0.97, 0.95, 0.90], pants: [0.20, 0.27, 0.40], shoes: [0.52, 0.34, 0.18], trim: [0.95, 0.85, 0.45] },
  varsity_maroon:   { top: [0.52, 0.08, 0.15], accent: [0.95, 0.78, 0.22], pants: [0.18, 0.25, 0.38], shoes: [0.93, 0.92, 0.90], trim: [0.95, 0.78, 0.22] },
  faculty_slate:    { top: [0.22, 0.31, 0.45], accent: [0.96, 0.96, 0.97], pants: [0.15, 0.16, 0.20], shoes: [0.10, 0.09, 0.09], trim: [0.86, 0.70, 0.26] },
  law_charcoal:     { top: [0.19, 0.20, 0.24], accent: [0.95, 0.95, 0.97], pants: [0.13, 0.14, 0.17], shoes: [0.08, 0.08, 0.09], trim: [0.76, 0.64, 0.30] },
  arch_teal:        { top: [0.12, 0.44, 0.48], accent: [0.96, 0.94, 0.88], pants: [0.68, 0.61, 0.48], shoes: [0.40, 0.26, 0.16], trim: [0.90, 0.74, 0.28] },
  heritage_brown:   { top: [0.46, 0.28, 0.17], accent: [0.96, 0.92, 0.84], pants: [0.24, 0.22, 0.20], shoes: [0.26, 0.16, 0.10], trim: [0.90, 0.72, 0.30] },
  lavender_hoodie:  { top: [0.52, 0.42, 0.68], accent: [0.96, 0.95, 0.98], pants: [0.18, 0.20, 0.25], shoes: [0.94, 0.94, 0.95], trim: [0.85, 0.78, 0.95] },
  coral_blouse:     { top: [0.78, 0.34, 0.28], accent: [0.98, 0.95, 0.91], pants: [0.16, 0.20, 0.30], shoes: [0.54, 0.36, 0.24], trim: [0.94, 0.76, 0.42] },
  forest_polo:      { top: [0.14, 0.34, 0.22], accent: [0.94, 0.92, 0.85], pants: [0.66, 0.58, 0.44], shoes: [0.34, 0.21, 0.13], trim: [0.88, 0.74, 0.28] },
  sky_oxford:       { top: [0.42, 0.64, 0.84], accent: [0.97, 0.98, 0.99], pants: [0.58, 0.50, 0.38], shoes: [0.44, 0.28, 0.16], trim: [0.90, 0.82, 0.42] },
  denim_jacket:     { top: [0.22, 0.34, 0.54], accent: [0.96, 0.96, 0.96], pants: [0.14, 0.15, 0.18], shoes: [0.93, 0.93, 0.94], trim: [0.84, 0.64, 0.24] },
  cream_knit:       { top: [0.88, 0.83, 0.73], accent: [0.62, 0.24, 0.16], pants: [0.26, 0.32, 0.22], shoes: [0.38, 0.24, 0.14], trim: [0.72, 0.36, 0.22] },
  plum_blazer:      { top: [0.38, 0.18, 0.36], accent: [0.96, 0.91, 0.94], pants: [0.16, 0.15, 0.19], shoes: [0.11, 0.10, 0.12], trim: [0.92, 0.76, 0.30] },
  olive_utility:    { top: [0.34, 0.38, 0.22], accent: [0.95, 0.94, 0.90], pants: [0.19, 0.24, 0.34], shoes: [0.46, 0.30, 0.17], trim: [0.84, 0.72, 0.36] },
  sunset_amber:     { top: [0.76, 0.38, 0.16], accent: [0.97, 0.94, 0.88], pants: [0.20, 0.22, 0.26], shoes: [0.92, 0.91, 0.88], trim: [0.95, 0.80, 0.32] },
  rose_cardigan:    { top: [0.74, 0.44, 0.50], accent: [0.98, 0.96, 0.96], pants: [0.22, 0.30, 0.46], shoes: [0.94, 0.92, 0.90], trim: [0.92, 0.78, 0.54] },
  security_guard:    { top: [0.82, 0.90, 0.97], accent: [0.09, 0.16, 0.32], pants: [0.09, 0.13, 0.24], shoes: [0.06, 0.06, 0.08], trim: [0.94, 0.78, 0.22] },
  ub_male_student:   { top: [0.97, 0.97, 0.98], accent: [0.52, 0.08, 0.16], pants: [0.14, 0.17, 0.27], shoes: [0.07, 0.07, 0.09], trim: [0.93, 0.74, 0.22] },
  ub_female_student: { top: [0.14, 0.17, 0.26], accent: [0.97, 0.97, 0.98], pants: [0.14, 0.17, 0.26], shoes: [0.06, 0.06, 0.08], trim: [0.93, 0.74, 0.22] },
};

const PALETTE_KEYS = Object.keys(PALETTES);
const STUDENT_PALETTE_KEYS = PALETTE_KEYS.filter(k => !['security_guard', 'ub_male_student', 'ub_female_student'].includes(k));

// ─── Natural & Stylish Campus Hair Colors & Skin Tones ────────────────────────
const HAIR_COLORS = {
  jet_black:     [0.06, 0.06, 0.07],
  espresso:      [0.16, 0.10, 0.07],
  chestnut:      [0.36, 0.20, 0.11],
  caramel:       [0.56, 0.37, 0.19],
  honey_blonde:  [0.74, 0.58, 0.30],
  auburn:        [0.48, 0.17, 0.11],
  burgundy_dye:  [0.40, 0.10, 0.18],
  ash_brown:     [0.34, 0.29, 0.25],
  silver_gray:   [0.66, 0.67, 0.71],
  midnight_blue: [0.10, 0.15, 0.28],
};
const HAIR_KEYS = Object.keys(HAIR_COLORS);

const SKIN_TONES = {
  fair_peach:    [0.95, 0.82, 0.74],
  warm_ivory:    [0.92, 0.78, 0.68],
  light_tan:     [0.88, 0.72, 0.60],
  kayumanggi:    [0.80, 0.61, 0.48],
  golden_bronze: [0.73, 0.54, 0.40],
  deep_warm:     [0.60, 0.42, 0.31],
};
const SKIN_KEYS = Object.keys(SKIN_TONES);

const ACCESSORY_COLORS = {
  ub_maroon:  [0.52, 0.08, 0.14],
  ub_gold:    [0.92, 0.74, 0.20],
  navy:       [0.13, 0.22, 0.40],
  forest:     [0.16, 0.36, 0.24],
  mustard:    [0.84, 0.60, 0.16],
  cream:      [0.94, 0.90, 0.82],
  charcoal:   [0.16, 0.17, 0.20],
  lavender:   [0.56, 0.46, 0.74],
  coral:      [0.80, 0.36, 0.30],
  teal:       [0.14, 0.48, 0.52],
  tan:        [0.66, 0.50, 0.32],
  rose:       [0.78, 0.46, 0.54],
  silver:     [0.76, 0.78, 0.82],
};
const ACC_COLOR_KEYS = Object.keys(ACCESSORY_COLORS);

const GLASSES_COLORS = {
  black:    [0.10, 0.10, 0.12],
  gold:     [0.88, 0.70, 0.20],
  tortoise: [0.42, 0.22, 0.10],
  crimson:  [0.56, 0.10, 0.16],
};

// ─── Interactive Area NPCs (1F & 2F — Entrance Guard, Librarians & Area Guides) ─
export const AREA_NPCS = [
  {
    id: 'area_entrance_guard',
    name: 'Guard Ramon D. Castillo',
    role: 'Campus Security Guard',
    area: 'Main Entrance & Depository',
    sectionIds: ['lobby'],
    badgeIcon: '🛡️',
    welcomeOnly: true,
    taskType: 'guard_lost_found',
    file: 'librarian_male_v2.glb',
    palette: 'security_guard',
    appearance: {
      hairColor: 'jet_black',
      skinTone: 'kayumanggi',
      headgear: 'guard_cap',
      accColor: 'navy',
      glasses: 'none',
      neck: 'guard_gear',
      backpack: false,
      scaleY: 1.03,
      scaleXZ: 1.04,
    },
    floor: 0,
    x: -15.55,
    z: 18.50,
    lookAt: [-14.20, 17.20],
    greeting: [
      'Good day, and a very warm welcome to the <strong>University of Batangas Learning Resource Center</strong>!',
      'Make yourself right at home! If you happen to spot any forgotten student belongings around the Ground Floor tables, could you bring them back here to my Depository Desk? Even bringing back just 1 item helps a classmate out!',
    ],
  },
  {
    id: 'area_lobby_ambassador',
    name: 'Trisha Mendoza',
    role: 'Student Library Ambassador',
    area: 'Lobby & Pop-Up Exhibits',
    sectionIds: ['lobby', 'periodicals'],
    badgeIcon: '🏛️',
    file: 'librarian_female2_v2.glb',
    palette: 'ub_female_student',
    appearance: { hairColor: 'chestnut', skinTone: 'warm_ivory', headgear: 'ponytail', accColor: 'ub_maroon', glasses: 'none', neck: 'ub_female_uniform', lanyardColor: 'ub_maroon', backpack: false, scaleY: 0.98, scaleXZ: 0.97 },
    floor: 0,
    x: -7.80,
    z: 21.35,
    lookAt: [-7.80, 19.0],
    greeting: [
      'Hey there! Welcome to the <strong>UB-LRC Lobby</strong>. I help visitors discover our four pop-up exhibit booths and the Periodicals lounge.',
      'You can walk right up to the <strong>80th Anniversary, 17 SDGs, ASEAN Link, and GAD Corner</strong> booths and open them like interactive book brochures!',
    ],
    afterMission: 'Awesome job! Have fun flipping through the lobby pop-up brochures — you can drag with right-click to turn the pages like a real book!',
    mission: {
      id: 'npc_mission_lobby',
      title: 'Lobby Orientation Check',
      xp: 30,
      prompt: 'Quick warm-up mission: Which four thematic pop-up booths are featured right here in the UB-LRC Lobby?',
      choices: [
        '80th Anniversary, 17 SDGs, ASEAN Link, and GAD Corner',
        'Robotics Lab, Cafeteria Menu, Sports Awards, and Alumni Wall',
        'Chemistry Specimens, Music Hall, Gym Schedule, and Art Auction',
      ],
      answerIndex: 0,
      hint: 'Take a peek at the colorful pleated tables right along the north and west lobby walls!',
      successReply: 'Spot on! You already know your way around the Lobby exhibits!',
    },
  },
  {
    id: 'area_discussion_1',
    name: 'Carlo Villanueva',
    role: 'BSCS 3rd Year • Group Leader',
    area: 'Discussion Room 1',
    sectionIds: ['discussion_room_1'],
    badgeIcon: '💬',
    file: 'librarian_male_v2.glb',
    palette: 'ub_male_student',
    appearance: { hairColor: 'jet_black', skinTone: 'light_tan', headgear: 'spiky_quiff', headphones: 'charcoal', glasses: 'black', neck: 'ub_male_uniform', lanyardColor: 'navy', scaleY: 1.02, scaleXZ: 1.01 },
    floor: 0,
    x: -16.55,
    z: 13.68,
    lookAt: [-14.85, 13.68],
    greeting: [
      'Oh, hi! Come on in! We are rehearsing our software engineering capstone presentation here in <strong>Discussion Room 1</strong>.',
      'Feel free to check out our smart presentation screen and whiteboard — this glass-enclosed room lets UB study groups brainstorm together without disturbing quiet readers outside.',
    ],
    afterMission: 'Thanks for dropping by! Good luck on your library tour — feel free to reserve Discussion Room 1 anytime with your classmates.',
    mission: {
      id: 'npc_mission_dr1',
      title: 'Discussion Room Etiquette',
      xp: 30,
      prompt: 'Quick favor before we rehearse: What is the best practice when using a UB-LRC Discussion Room?',
      choices: [
        'Keep voices moderate, collaborate respectfully, and leave the table clean',
        'Bring snacks and full meals inside to share on the conference table',
        'Lock the door and play loud music on external speakers',
      ],
      answerIndex: 0,
      hint: 'Remember UB-LRC keeps all study rooms food-free and respectful for neighboring readers!',
      successReply: 'Exactly right! Clean tables and considerate voices keep Discussion Room 1 great for everyone.',
    },
  },
  {
    id: 'area_internet_room',
    name: 'Marco Bautista',
    role: 'IT Student Assistant',
    area: 'Internet Room & E-Library',
    sectionIds: ['internet_room'],
    badgeIcon: '💻',
    file: 'librarian_male_v2.glb',
    palette: 'ub_male_student',
    appearance: { hairColor: 'espresso', skinTone: 'kayumanggi', headgear: 'backwards_cap', accColor: 'navy', glasses: 'black', neck: 'ub_male_uniform', lanyardColor: 'teal', backpack: false, scaleY: 1.01, scaleXZ: 0.98 },
    floor: 0,
    x: -4.00,
    z: 9.75,
    lookAt: [-7.60, 9.75],
    greeting: [
      'Welcome to the <strong>Internet Room</strong>! Students use these workstations for Gale eBooks, open-access research databases, and the Online Public Access Catalog.',
      'Just step up to any active workstation monitor and press <strong>[E]</strong> to launch OPAC search.',
    ],
    afterMission: 'Glad to help! If you ever get stuck locating a call number, OPAC will even project a guide beacon straight to the shelf.',
    mission: {
      id: 'npc_mission_internet',
      title: 'OPAC Search Check',
      xp: 35,
      prompt: 'Quick E-Library check: Besides a book title, how else can you look up materials on the UB OPAC terminal?',
      choices: [
        'By Author, Call Number, Subject, or ISBN/ISSN',
        'Only by typing the exact color of the book cover',
        'You cannot search — you have to check every shelf manually',
      ],
      answerIndex: 0,
      hint: 'Think of the standard catalog metadata librarians index for every book and journal.',
      successReply: 'Nailed it! Searching by subject or call number saves tons of research time.',
    },
  },
  {
    id: 'area_reading_hall',
    name: 'Alyssa De Guzman',
    role: 'BS Education • Honor Scholar',
    area: 'Main Reading Area',
    sectionIds: ['reading_area'],
    badgeIcon: '📖',
    file: 'librarian_female2_v2.glb',
    palette: 'ub_female_student',
    appearance: { hairColor: 'caramel', skinTone: 'fair_peach', headgear: 'top_bun', accColor: 'cream', glasses: 'gold', neck: 'ub_female_uniform', lanyardColor: 'navy', backpack: false, scaleY: 0.96, scaleXZ: 0.96 },
    floor: 0,
    x: 0.22,
    z: 23.15,
    lookAt: [0.22, 21.40],
    greeting: [
      'Hi! Taking a quick break from reviewing at the <strong>Main Reading Area</strong> tables.',
      'It is super peaceful here — great lighting, wide wooden tables, and right next to the Circulation Counter if you want to check out a book overnight.',
    ],
    afterMission: 'Happy studying! Remember to return overnight books before 9:00 AM the next school day to avoid fines.',
    mission: {
      id: 'npc_mission_reading',
      title: 'Overnight Borrowing Check',
      xp: 30,
      prompt: 'Quick study-buddy quiz: How many books can a UB student borrow per day for overnight use?',
      choices: [
        'Maximum of 2 books per person per day',
        'Up to 15 books per day for one month',
        'Books can never be borrowed overnight',
      ],
      answerIndex: 0,
      hint: 'Mr. Aguido B. Ebreo posts this rule on the Library Guidelines — it is a small, fair number per student.',
      successReply: 'Correct! Maximum of 2 books per person per day, returned by 9:00 AM the next school day.',
    },
  },
  {
    id: 'area_law_reference',
    name: 'Rafael Soriano',
    role: 'Juris Doctor Researcher',
    area: 'Law Library & Gen. References',
    sectionIds: ['gen_references'],
    badgeIcon: '⚖️',
    file: 'librarian_male_v2.glb',
    palette: 'ub_male_student',
    appearance: { hairColor: 'chestnut', skinTone: 'golden_bronze', headgear: 'spiky_quiff', glasses: 'tortoise', neck: 'ub_male_uniform', lanyardColor: 'ub_maroon', backpack: true, backpackColor: 'tan', scaleY: 1.05, scaleXZ: 1.03 },
    floor: 0,
    x: 3.25,
    z: 14.35,
    lookAt: [3.25, 16.50],
    greeting: [
      'Good day! You are right inside the <strong>Law Library &amp; General References</strong> wing.',
      'We have Philippine Jurisprudence volumes, encyclopedias, dictionaries, and reference atlases neatly organized along these stacks.',
    ],
    afterMission: 'Keep up the strong research work! Feel free to browse the General References bays right next door.',
    mission: {
      id: 'npc_mission_reference',
      title: 'Reference Circulation Rule',
      xp: 35,
      prompt: 'Quick legal check: Can General Reference encyclopedias and Law volumes be taken home for overnight checkout?',
      choices: [
        'No — they are strictly for inside library use only',
        'Yes — anyone can take them home for 30 days',
        'Only during weekend holidays without an ID',
      ],
      answerIndex: 0,
      hint: 'Because whole classes rely on reference sets daily, they must stay accessible inside the LRC.',
      successReply: 'Exact! General References, Theses, and Dissertations are strictly for library use only.',
    },
  },
  {
    id: 'area_theses_study',
    name: 'Bianca Ramos',
    role: 'BS Nursing 4th Year • Thesis Writer',
    area: 'Study Area & Undergrad Theses',
    sectionIds: ['study_area', 'undergrad_theses'],
    badgeIcon: '🎓',
    file: 'librarian_female2_v2.glb',
    palette: 'ub_female_student',
    appearance: { hairColor: 'auburn', skinTone: 'warm_ivory', headgear: 'headband', accColor: 'mustard', glasses: 'none', neck: 'ub_female_uniform', lanyardColor: 'teal', backpack: true, backpackColor: 'cream', scaleY: 0.95, scaleXZ: 0.95 },
    floor: 0,
    x: 10.65,
    z: 15.85,
    lookAt: [9.56, 14.32],
    greeting: [
      'Hello! I am gathering related literature here in the <strong>Study Area &amp; Undergraduate Theses</strong> section.',
      'Bound UB student theses are super helpful for checking research methodology, survey formats, and local Batangas case studies!',
    ],
    afterMission: 'Best of luck with your research! Proper citations always make every thesis stronger.',
    mission: {
      id: 'npc_mission_theses',
      title: 'Thesis Citation Favor',
      xp: 35,
      prompt: 'Help me double-check: When referencing a bound UB undergraduate thesis for your paper, what should you always do?',
      choices: [
        'Read it inside the library and properly cite the authors and year',
        'Tear out the bibliography page to photocopy later',
        'Copy the entire chapter word-for-word without citing',
      ],
      answerIndex: 0,
      hint: 'Academic integrity and caring for archival volumes go hand in hand!',
      successReply: 'Thank you! Respecting bound archives and giving proper credit is what scholarly research is all about.',
    },
  },
  {
    id: 'area_graduate_east',
    name: 'Prof. Enrique Mercado',
    role: 'Graduate School Researcher',
    area: 'Graduate Collection & East Stacks',
    sectionIds: ['graduate_collection'],
    badgeIcon: '📜',
    file: 'librarian_male_v2.glb',
    palette: 'faculty_slate',
    appearance: { hairColor: 'silver_gray', skinTone: 'light_tan', headgear: 'none', glasses: 'gold', neck: 'bowtie', accColor: 'ub_maroon', backpack: false, scaleY: 1.04, scaleXZ: 1.05 },
    floor: 0,
    x: 14.15,
    z: 13.45,
    lookAt: [14.15, 15.46],
    greeting: [
      'Good day, scholar! Welcome to the <strong>East Wing &amp; Graduate Collection</strong>.',
      'Just south of us are the deep research stacks covering Pure Sciences, Technology, and Graduate Dissertations.',
    ],
    afterMission: 'Splendid work! Do walk down the East Wing stacks behind me and press [E] to inspect the cataloged volumes.',
    mission: {
      id: 'npc_mission_graduate',
      title: 'Graduate Fine & Policy Check',
      xp: 40,
      prompt: 'Quick researcher check: What is the overdue fine rate for Law, Graduate, and Filipiniana materials?',
      choices: [
        '₱2.00 per hour',
        '₱500.00 per minute',
        'There are no return deadlines at all',
      ],
      answerIndex: 0,
      hint: 'Unlike General Circulation (₱5.00/day), specialized Law, Graduate, and Filipiniana items use an hourly rate.',
      successReply: 'Impressive recall! ₱2.00 per hour keeps high-demand graduate materials circulating fairly.',
    },
  },
  {
    id: 'area_av_heritage',
    name: 'Clara Magbanua',
    role: 'AV & Heritage Coordinator',
    area: 'Audio Visual & Heritage Wing',
    sectionIds: ['audio_visual', 'heritage_center'],
    badgeIcon: '🎬',
    file: 'librarian_v2.glb',
    palette: 'coral_blouse',
    appearance: { hairColor: 'espresso', skinTone: 'kayumanggi', headgear: 'beret', accColor: 'ub_maroon', neck: 'scarf', scarfColor: 'cream', backpack: false, scaleY: 0.97, scaleXZ: 0.97 },
    floor: 0,
    x: -0.72,
    z: 14.92,
    lookAt: [-1.85, 14.92],
    greeting: [
      'Welcome to the <strong>Audio-Visual Room &amp; Batangas Heritage</strong> area!',
      'Here we preserve documentary media, cultural archives, and historical materials celebrating Batangas heritage and University of Batangas milestones.',
    ],
    afterMission: 'Thank you for visiting! Preserving local Batangas culture keeps our university identity alive.',
    mission: {
      id: 'npc_mission_heritage',
      title: 'UB Heritage Trivia',
      xp: 35,
      prompt: 'Quick heritage trivia: In what year was the University of Batangas (originally Western Philippine Colleges) founded?',
      choices: [
        '1946 — celebrating 80 years of academic excellence',
        '1999 — right before the year 2000',
        '2018 — less than a decade ago',
      ],
      answerIndex: 0,
      hint: 'Think of the purple-and-gold "80th Founding Anniversary" banner displayed in the Lobby!',
      successReply: 'Bravo! Founded in 1946, UB carries 80 proud years of Batangueño scholarship.',
    },
  },
  {
    id: 'area_office_consult',
    name: 'Engr. Mateo Salazar',
    role: 'Faculty Liaison',
    area: "Chief Librarian's Office",
    sectionIds: ['staff_office'],
    badgeIcon: '📐',
    file: 'librarian_male_v2.glb',
    palette: 'ochre_sweater',
    appearance: { hairColor: 'ash_brown', skinTone: 'golden_bronze', headgear: 'baseball_cap', accColor: 'forest', glasses: 'none', neck: 'none', backpack: true, backpackColor: 'charcoal', scaleY: 1.06, scaleXZ: 1.04 },
    floor: 0,
    x: -3.42,
    z: 13.65,
    lookAt: [-4.50, 14.80],
    greeting: [
      'Hello! I just finished submitting new textbook recommendations here at the <strong>Consultation &amp; Office Room</strong>.',
      'Faculty and student leaders regularly drop by to coordinate library orientations and book acquisitions.',
    ],
    afterMission: 'Appreciate the chat! Feel free to visit Chief Librarian Mrs. Javier at the Circulation Counter too.',
    mission: {
      id: 'npc_mission_office',
      title: 'Library Hours Check',
      xp: 30,
      prompt: 'Before I head to my next class, can you confirm the official UB-LRC weekday (Mon–Fri) operating hours?',
      choices: [
        '7:00 AM – 7:00 PM',
        '11:00 AM – 2:00 PM',
        'Midnight – 4:00 AM',
      ],
      answerIndex: 0,
      hint: 'It opens bright and early for 7 AM classes and stays open into the early evening!',
      successReply: 'Right on time! Mon–Fri 7:00 AM to 7:00 PM (and Sat–Sun 8:00 AM to 5:00 PM).',
    },
  },
  {
    id: 'area_outdoor_commons',
    name: 'Jessa Alvarez',
    role: 'BS Psychology • Outdoor Study Regular',
    area: 'Outdoor Study Commons',
    sectionIds: ['outdoor_study_area'],
    badgeIcon: '🌳',
    file: 'librarian_female2_v2.glb',
    palette: 'ub_female_student',
    appearance: { hairColor: 'burgundy_dye', skinTone: 'kayumanggi', headgear: 'twin_buns', accColor: 'coral', glasses: 'gold', neck: 'ub_female_uniform', lanyardColor: 'lavender', backpack: true, backpackColor: 'lavender', scaleY: 0.94, scaleXZ: 0.95 },
    floor: 0,
    x: -14.45,
    z: 3.55,
    lookAt: [-15.80, 3.55],
    greeting: [
      'Hi! Isn’t the breeze great out here at the <strong>Outdoor Study Commons</strong>?',
      'Whenever we want fresh air between lectures, my classmates and I grab a shaded birch table right beside the south garden.',
    ],
    afterMission: 'Enjoy the fresh air! Remember you can also press [E] at any outdoor study table to log a study session.',
    mission: {
      id: 'npc_mission_outdoor',
      title: 'Campus Study Commons Check',
      xp: 30,
      prompt: 'Quick campus tip: If you are studying outside and suddenly need an OPAC terminal or e-book PC, which indoor room is right behind this wall?',
      choices: [
        'The Internet Room (accessible through the main library entrance)',
        'The Rooftop Observatory',
        'The Underground Parking Vault',
      ],
      answerIndex: 0,
      hint: 'Walk through the main library doors and head down the corridor past the yellow lounge sofa!',
      successReply: 'You know the layout like a pro! Head inside anytime for OPAC & e-resources.',
    },
  },
  {
    id: 'area_2f_circulation',
    name: 'Ms. Camille Navarro',
    role: '2F Stacks & Catalog Assistant',
    area: '2F General Circulation & New Acquisitions',
    sectionIds: ['gen_circulation', 'new_acquisition', 'filipiniana'],
    badgeIcon: '📚',
    file: 'librarian_v2.glb',
    palette: 'plum_blazer',
    appearance: { hairColor: 'honey_blonde', skinTone: 'fair_peach', headgear: 'top_bun', accColor: 'ub_gold', neck: 'lanyard', backpack: false, scaleY: 0.99, scaleXZ: 0.98 },
    floor: 1,
    x: 3.80,
    z: 23.60,
    lookAt: [1.50, 23.60],
    greeting: [
      'Welcome upstairs to the <strong>Second Floor Reading Hall &amp; General Circulation</strong>!',
      'Our numbered steel stacks (1–12) cover the full <strong>Dewey Decimal 000–999</strong> collection, alongside New Acquisitions, the Faculty Area, and Discussion Room 3.',
    ],
    afterMission: 'Wonderful! You can use the blue 2F OPAC desk down the hall or visit Ms. Marisol at the Circulation Desk to help return table books.',
    mission: {
      id: 'npc_mission_2f_dewey',
      title: '2F Dewey Navigator',
      xp: 40,
      prompt: 'Quick 2F catalog mission: Which Dewey Decimal class number covers Computer Science, Information & General Works?',
      choices: [
        '000–099 (Stack 1)',
        '700–799 (Arts & Recreation)',
        '900–999 (History & Geography)',
      ],
      answerIndex: 0,
      hint: 'Check the Dewey Decimal Classification chart posted near the 2F entrance — Computer Science starts at the very beginning!',
      successReply: 'Spot on! 000–099 is right on Stack 1 here on the Second Floor.',
    },
  },
  {
    id: 'area_2f_book_librarian',
    name: 'Ms. Marisol D. Villanueva',
    role: '2F Circulation Librarian',
    area: '2F Circulation Desk',
    sectionIds: ['storage', 'faculty_reading'],
    badgeIcon: '📖',
    file: 'librarian_v2.glb',
    palette: 'varsity_maroon',
    keepHeldProp: true,
    appearance: { hairColor: 'espresso', skinTone: 'warm_ivory', headgear: 'top_bun', accColor: 'ub_gold', neck: 'lanyard', backpack: false, scaleY: 1.00, scaleXZ: 1.00 },
    floor: 1,
    x: 8.25,
    z: 25.08,
    lookAt: [8.25, 23.00],
    taskType: 'book_return_2f',
    greeting: [
      'Good day! I am <strong>Ms. Marisol D. Villanueva</strong>, your <strong>2F Circulation Librarian</strong>.',
      'Students left library books scattered across all our Second Floor reading tables! Could you help roam the tables and bring them back here to the <strong>2F Circulation Desk</strong>?',
    ],
  },
  {
    id: 'area_2f_reading_wing',
    name: 'Gabriel Cruz',
    role: 'BS Accountancy • Board Reviewer',
    area: '2F West Reading Wing & Carrels',
    sectionIds: ['filipiniana'],
    badgeIcon: '✏️',
    file: 'librarian_male_v2.glb',
    palette: 'ub_male_student',
    appearance: { hairColor: 'midnight_blue', skinTone: 'deep_warm', headgear: 'knit_beanie', accColor: 'mustard', headphones: 'silver', glasses: 'none', neck: 'ub_male_uniform', lanyardColor: 'ub_gold', backpack: true, backpackColor: 'ub_maroon', scaleY: 1.03, scaleXZ: 1.01 },
    floor: 1,
    x: -7.60,
    z: 14.80,
    lookAt: [-9.60, 14.80],
    greeting: [
      'Hey! Welcome to the <strong>2F West Reading Wing</strong>.',
      'The individual mahogany study carrels on my east side and the golden-oak reading tables are the quietest spots on campus for finals and board exam prep.',
    ],
    afterMission: 'Good luck with your studies! Quiet focus up here makes review sessions fly by.',
    mission: {
      id: 'npc_mission_2f_wing',
      title: 'Silent Wing Study Check',
      xp: 35,
      prompt: 'Quick check before I dive back into accounting problems: After finding an available book on a 2F stack, where do you bring it to borrow it?',
      choices: [
        'To the Circulation Desk with your student ID',
        'Leave it on a window sill and walk out',
        'Take it home first and register it next month',
      ],
      answerIndex: 0,
      hint: 'Every borrowed book is checked out cleanly at the Circulation Counter!',
      successReply: 'Exactly right! Pick up the book, head to the Circulation Desk, and present your ID.',
    },
  },
  {
    id: 'area_2f_discussion_3',
    name: 'Bianca Soriano',
    role: 'BSIT 4th Year • Capstone Lead',
    area: '2F Discussion Room 3',
    sectionIds: ['discussion_room'],
    badgeIcon: '💬',
    file: 'librarian_female2_v2.glb',
    palette: 'ub_female_student',
    appearance: { hairColor: 'espresso', skinTone: 'fair_peach', headgear: 'ponytail', accColor: 'ub_gold', glasses: 'gold', neck: 'ub_female_uniform', lanyardColor: 'ub_gold', backpack: false, scaleY: 0.99, scaleXZ: 0.98 },
    floor: 1,
    x: -2.15,
    z: 27.15,
    lookAt: [-3.50, 26.80],
    greeting: [
      'Hey, welcome inside <strong>Discussion Room 3</strong>! Our capstone team just reserved this room to practice our final defense slides and map out our system architecture on the whiteboard.',
      'Any UB student group of 3 to 8 members can book Discussion Room 3 at the <strong>2F Circulation Desk</strong> for brainstorming, thesis reviews, or group study.',
    ],
    afterMission: 'Thanks for stopping by Discussion Room 3! Feel free to look around the smart display and whiteboard anytime you need study space with your group.',
    mission: {
      id: 'npc_mission_dr3',
      title: 'Discussion Room 3 Reservation',
      xp: 35,
      prompt: 'Quick question before our next rehearsal: Where do UB students reserve Discussion Room 3, and what should you do before leaving?',
      choices: [
        'Reserve at the 2F Circulation Desk, erase the whiteboard, and tidy the chairs',
        'Claim the room indefinitely by locking the door from inside',
        'Bring lunch trays inside and leave notes written across the board',
      ],
      answerIndex: 0,
      hint: 'Check the Discussion Room Guidelines right beside the doorway — reserve at the desk and leave the room neat for the next group!',
      successReply: 'Spot on! Booking at the 2F Circulation Desk and resetting the whiteboard keeps Discussion Room 3 ready for every UB study group.',
    },
  },
  {
    id: 'area_2f_museum_curator',
    name: 'Ms. Elena R. Dimaculangan',
    role: 'University Museum Curator',
    area: '2F University Museum',
    sectionIds: ['museum'],
    badgeIcon: '🏛️',
    file: 'librarian_v2.glb',
    palette: 'plum_blazer',
    appearance: { hairColor: 'ash_brown', skinTone: 'light_tan', headgear: 'beret', accColor: 'ub_gold', glasses: 'gold', neck: 'scarf', scarfColor: 'cream', backpack: false, scaleY: 0.99, scaleXZ: 0.98 },
    floor: 1,
    x: 6.45,
    z: 1.40,
    lookAt: [7.80, 3.60],
    greeting: [
      'Welcome to the <strong>University of Batangas Museum</strong>! You just walked right through our grand mahogany double doors from the Second Floor Reading Hall.',
      'Here we preserve eight decades of Batangueño heritage — from our <strong>1946 founding as Western Philippine Colleges</strong> to cultural pottery, founding charters, and Brahman championship trophies.',
    ],
    afterMission: 'Enjoy exploring both the East Archives Gallery and our Grand Museum Hall! Take your time viewing the centerpiece charter and Batangas artifacts.',
    mission: {
      id: 'npc_mission_museum',
      title: 'UB Museum Heritage Check',
      xp: 35,
      prompt: 'Before you tour our vitrines: Under what original name was the University of Batangas founded in 1946?',
      choices: [
        'Western Philippine Colleges',
        'Southern Luzon Polytechnic Academy',
        'Batangas Harbor Maritime Institute',
      ],
      answerIndex: 0,
      hint: 'Take a look at our illuminated University of Batangas Museum focal wall right opposite the mahogany entrance doors!',
      successReply: 'Bravo! Founded in 1946 as Western Philippine Colleges, our university has celebrated 80 proud years of Batangueño scholarship.',
    },
  },
];

// ─── Ambient Seated Reading & Studying Patrons (Verified Real Chair Coords) ───
export const AMBIENT_READERS = [
  // Ground Floor — Central Reading Hall Wooden Study Tables (3 tables: -1.20, 1.65, 4.50 at Z = 21.40)
  { id: 'r_hall_1', floor: 0, x: -2.05, z: 22.22, lookAt: [-1.20, 22.22], file: 'librarian_female2_v2.glb', palette: 'ub_polo_maroon', pose: 'reading', bookColor: [0.55, 0.12, 0.16] },
  { id: 'r_hall_6', floor: 0, x: -2.05, z: 21.40, lookAt: [-1.20, 21.40], file: 'librarian_male_v2.glb',    palette: 'varsity_maroon', pose: 'laptop' },
  { id: 'r_hall_2', floor: 0, x: -0.35, z: 20.58, lookAt: [-1.20, 20.58], file: 'librarian_male_v2.glb',    palette: 'cs_navy',        pose: 'reading', bookColor: [0.12, 0.28, 0.48] },
  { id: 'r_hall_3', floor: 0, x:  0.80, z: 21.40, lookAt: [ 1.65, 21.40], file: 'librarian_female2_v2.glb', palette: 'ochre_sweater',  pose: 'reading', bookColor: [0.18, 0.42, 0.26] },
  { id: 'r_hall_4', floor: 0, x:  2.50, z: 22.22, lookAt: [ 1.65, 22.22], file: 'librarian_male_v2.glb',    palette: 'arch_teal',      pose: 'reading', bookColor: [0.44, 0.24, 0.14] },
  { id: 'r_hall_5', floor: 0, x:  3.65, z: 20.58, lookAt: [ 4.50, 20.58], file: 'librarian_female2_v2.glb', palette: 'nursing_white',  pose: 'reading', bookColor: [0.22, 0.20, 0.44] },
  { id: 'r_hall_7', floor: 0, x:  5.35, z: 21.40, lookAt: [ 4.50, 21.40], file: 'librarian_male_v2.glb',    palette: 'sage_cardigan',  pose: 'sleeping' },

  // Ground Floor — Internet Room PC Carrels (typing/studying at computers!)
  { id: 'r_inet_1', floor: 0, x: -9.12, z: 5.96,  lookAt: [-9.12, 5.42],  file: 'librarian_male_v2.glb',    palette: 'varsity_maroon', pose: 'computer' },
  { id: 'r_inet_2', floor: 0, x: -6.78, z: 5.96,  lookAt: [-6.78, 5.42],  file: 'librarian_female2_v2.glb', palette: 'sage_cardigan',  pose: 'computer' },
  { id: 'r_inet_3', floor: 0, x: -4.44, z: 5.96,  lookAt: [-4.44, 5.42],  file: 'librarian_male_v2.glb',    palette: 'ub_polo_maroon', pose: 'computer' },
  { id: 'r_inet_4', floor: 0, x: -10.42, z: 8.35, lookAt: [-10.94, 8.35], file: 'librarian_female2_v2.glb', palette: 'cs_navy',        pose: 'computer' },

  // Ground Floor — Discussion Room 1 Classmates (collaborating at modernized oak conference table!)
  { id: 'r_dr1_1',  floor: 0, x: -15.48, z: 10.45, lookAt: [-16.12, 10.45], file: 'librarian_female2_v2.glb', palette: 'ochre_sweater', pose: 'laptop' },
  { id: 'r_dr1_2',  floor: 0, x: -16.76, z: 11.20, lookAt: [-16.12, 11.20], file: 'librarian_male_v2.glb',    palette: 'sage_cardigan', pose: 'writing' },

  // Ground Floor — Law Library & General References Reading Tables
  { id: 'r_law_1',  floor: 0, x:  3.92, z: 12.16, lookAt: [ 3.92, 11.65], file: 'librarian_female2_v2.glb', palette: 'law_charcoal',   pose: 'reading', bookColor: [0.46, 0.08, 0.12] },
  { id: 'r_law_2',  floor: 0, x:  4.11, z:  7.94, lookAt: [ 4.11,  8.45], file: 'librarian_male_v2.glb',    palette: 'faculty_slate',  pose: 'reading', bookColor: [0.46, 0.08, 0.12] },
  { id: 'r_ref_1',  floor: 0, x:  7.15, z:  8.80, lookAt: [ 7.15,  8.28], file: 'librarian_female2_v2.glb', palette: 'arch_teal',      pose: 'reading', bookColor: [0.15, 0.30, 0.45] },

  // Ground Floor — Study Area / Undergraduate Theses & Audio-Visual Room
  { id: 'r_ths_1',  floor: 0, x:  9.03, z: 12.27, lookAt: [ 9.56, 12.27], file: 'librarian_female2_v2.glb', palette: 'nursing_white',  pose: 'reading', bookColor: [0.52, 0.10, 0.14] },
  { id: 'r_ths_2',  floor: 0, x: 10.09, z: 11.43, lookAt: [ 9.56, 11.43], file: 'librarian_male_v2.glb',    palette: 'ub_polo_maroon', pose: 'reading', bookColor: [0.22, 0.36, 0.24] },
  { id: 'r_av_1',   floor: 0, x: -0.58, z: 12.65, lookAt: [-1.18, 12.65], file: 'librarian_female2_v2.glb', palette: 'heritage_brown', pose: 'reading', bookColor: [0.38, 0.24, 0.14] },

  // Ground Floor — Outdoor Study Commons Birch Tables (MID_Z = 1.90)
  { id: 'r_out_1',  floor: 0, x: -14.71, z: 1.90, lookAt: [-15.53, 1.90], file: 'librarian_male_v2.glb',    palette: 'cs_navy',        pose: 'reading', bookColor: [0.18, 0.32, 0.54] },
  { id: 'r_out_2',  floor: 0, x: -14.15, z: 2.75, lookAt: [-13.33, 2.75], file: 'librarian_female2_v2.glb', palette: 'sage_cardigan',  pose: 'reading', bookColor: [0.58, 0.26, 0.14] },
  { id: 'r_out_3',  floor: 0, x: -10.31, z: 1.05, lookAt: [-11.13, 1.05], file: 'librarian_male_v2.glb',    palette: 'ochre_sweater',  pose: 'reading', bookColor: [0.16, 0.42, 0.34] },

  // Second Floor — Study Carrels, West Golden-Oak Wing & North Faculty Area
  { id: 'r_2f_c2',    floor: 1, x: -5.98, z: 10.75, lookAt: [-5.15, 10.75], file: 'librarian_female2_v2.glb', palette: 'ub_polo_maroon', pose: 'reading',  bookColor: [0.52, 0.10, 0.15] },
  { id: 'r_2f_c6',    floor: 1, x: -5.98, z: 14.35, lookAt: [-5.15, 14.35], file: 'librarian_male_v2.glb',    palette: 'cs_navy',        pose: 'reading',  bookColor: [0.14, 0.28, 0.48] },
  { id: 'r_2f_w1',    floor: 1, x: -8.78, z: 11.50, lookAt: [-9.60, 11.50], file: 'librarian_female2_v2.glb', palette: 'sage_cardigan',  pose: 'reading',  bookColor: [0.22, 0.40, 0.28] },
  { id: 'r_2f_w2',    floor: 1, x: -14.27, z: 14.58, lookAt: [-13.45, 14.58], file: 'librarian_male_v2.glb',  palette: 'ochre_sweater',  pose: 'reading',  bookColor: [0.46, 0.20, 0.14] },
  { id: 'r_2f_w3',    floor: 1, x: -8.78, z: 16.10, lookAt: [-9.60, 16.10], file: 'librarian_male_v2.glb',    palette: 'varsity_maroon', pose: 'sleeping' },
  { id: 'r_2f_w4',    floor: 1, x: -14.27, z: 9.20, lookAt: [-13.45, 9.20], file: 'librarian_female2_v2.glb', palette: 'nursing_white',  pose: 'writing' },
  { id: 'r_2f_fac',   floor: 1, x:  0.75, z: 20.23, lookAt: [ 0.75, 21.10], file: 'librarian_v2.glb',         palette: 'faculty_slate',  pose: 'reading',  bookColor: [0.20, 0.24, 0.42] },
  { id: 'r_2f_facw',  floor: 1, x: -2.35, z: 20.23, lookAt: [-2.35, 21.10], file: 'librarian_male_v2.glb',    palette: 'arch_teal',      pose: 'laptop' },

  // Second Floor — East White Faculty Column (right side of 2F East Wing!)
  { id: 'r_2f_fw1',   floor: 1, x:  7.02, z: 17.50, lookAt: [ 6.20, 17.50], file: 'librarian_female2_v2.glb', palette: 'cs_navy',        pose: 'laptop' },
  { id: 'r_2f_fw2',   floor: 1, x:  7.02, z: 14.88, lookAt: [ 6.20, 14.88], file: 'librarian_male_v2.glb',    palette: 'ochre_sweater',  pose: 'sleeping' },
  { id: 'r_2f_fw3',   floor: 1, x:  5.38, z: 14.88, lookAt: [ 6.20, 14.88], file: 'librarian_female2_v2.glb', palette: 'heritage_brown', pose: 'writing' },
  { id: 'r_2f_fw4',   floor: 1, x:  7.02, z: 12.26, lookAt: [ 6.20, 12.26], file: 'librarian_v2.glb',         palette: 'faculty_slate',  pose: 'reading',  bookColor: [0.16, 0.34, 0.46] },

  // Second Floor — East Golden-Oak Reading Wing (12 lively tables: X = 11.55 & 15.45 with wide 1.70m center walkway!)
  { id: 'r_2f_e_fg1', floor: 1, x: 11.55, z: 20.48, lookAt: [11.55, 19.70], file: 'librarian_male_v2.glb',    palette: 'cs_navy',        pose: 'sleeping' },
  { id: 'r_2f_e_fg2', floor: 1, x: 11.55, z: 18.92, lookAt: [11.55, 19.70], file: 'librarian_female2_v2.glb', palette: 'ub_polo_maroon', pose: 'laptop' },
  { id: 'r_2f_e_fg3', floor: 1, x: 15.45, z: 18.92, lookAt: [15.45, 19.70], file: 'librarian_male_v2.glb',    palette: 'sage_cardigan',  pose: 'writing' },
  { id: 'r_2f_e_r2a', floor: 1, x: 11.55, z: 16.42, lookAt: [11.55, 17.20], file: 'librarian_female2_v2.glb', palette: 'nursing_white',  pose: 'reading',  bookColor: [0.54, 0.14, 0.20] },
  { id: 'r_2f_e_r2b', floor: 1, x: 12.33, z: 17.98, lookAt: [12.33, 17.20], file: 'librarian_male_v2.glb',    palette: 'varsity_maroon', pose: 'phone' },
  { id: 'r_2f_e_r2c', floor: 1, x: 15.45, z: 17.98, lookAt: [15.45, 17.20], file: 'librarian_female2_v2.glb', palette: 'ochre_sweater',  pose: 'sleeping' },
  { id: 'r_2f_e1',    floor: 1, x: 11.55, z: 15.48, lookAt: [11.55, 14.70], file: 'librarian_female2_v2.glb', palette: 'arch_teal',      pose: 'reading',  bookColor: [0.54, 0.14, 0.20] },
  { id: 'r_2f_e_r3b', floor: 1, x: 15.45, z: 13.92, lookAt: [15.45, 14.70], file: 'librarian_male_v2.glb',    palette: 'law_charcoal',   pose: 'laptop' },
  { id: 'r_2f_e_r4a', floor: 1, x: 11.55, z: 12.98, lookAt: [11.55, 12.20], file: 'librarian_female2_v2.glb', palette: 'heritage_brown', pose: 'writing' },
  { id: 'r_2f_e_r4b', floor: 1, x: 15.45, z: 12.98, lookAt: [15.45, 12.20], file: 'librarian_male_v2.glb',    palette: 'ub_polo_maroon', pose: 'reading',  bookColor: [0.14, 0.30, 0.48] },
  { id: 'r_2f_e_r5a', floor: 1, x: 11.55, z:  8.92, lookAt: [11.55,  9.70], file: 'librarian_female2_v2.glb', palette: 'sage_cardigan',  pose: 'sleeping' },
  { id: 'r_2f_e_r6b', floor: 1, x: 15.45, z:  7.98, lookAt: [15.45,  7.20], file: 'librarian_male_v2.glb',    palette: 'arch_teal',      pose: 'laptop' },

  // Second Floor — Discussion Room 3 Capstone Teammates (collaborating with Camille!)
  { id: 'r_2f_dr3_1', floor: 1, x: -5.65, z: 26.64, lookAt: [-5.65, 27.42], file: 'librarian_male_v2.glb',    palette: 'ub_male_student',   pose: 'laptop' },
  { id: 'r_2f_dr3_2', floor: 1, x: -4.85, z: 28.20, lookAt: [-4.85, 27.42], file: 'librarian_female2_v2.glb', palette: 'ub_female_student', pose: 'writing' },

  // Second Floor — Standing Stack Browsers (quietly scanning books in the steel stacks!)
  { id: 'r_2f_stk1',  floor: 1, x:  3.75, z: 15.80, lookAt: [ 4.55, 15.80], file: 'librarian_female2_v2.glb', palette: 'ub_polo_maroon', pose: 'browsing_standing' },
  { id: 'r_2f_stk2',  floor: 1, x: -1.22, z: 16.40, lookAt: [-2.05, 16.40], file: 'librarian_male_v2.glb',    palette: 'cs_navy',        pose: 'browsing_standing' },
];

// ─── Persistent Side-Mission Tracking ─────────────────────────────────────────
function loadCompletedMissions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch (_) {
    return new Set();
  }
}

function saveCompletedMissions(set) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
  } catch (_) {}
}

export function isNpcMissionCompleted(missionId) {
  if (!missionId) return false;
  return loadCompletedMissions().has(missionId);
}

export function markNpcMissionCompleted(missionId) {
  if (!missionId) return false;
  const set = loadCompletedMissions();
  if (set.has(missionId)) return false;
  set.add(missionId);
  saveCompletedMissions(set);
  return true;
}

export function getCompletedNpcMissionCount() {
  return loadCompletedMissions().size;
}

export function getTotalNpcMissionCount() {
  return AREA_NPCS.filter(n => Boolean(n.mission)).length;
}

// ─── Geometry & Pose Helpers ──────────────────────────────────────────────────
function computeFaceYaw(fromX, fromZ, lookAt) {
  if (!lookAt) return 0;
  const dx = lookAt[0] - fromX;
  const dz = lookAt[1] - fromZ;
  if (Math.hypot(dx, dz) < 0.001) return 0;
  return Math.atan2(dx, dz) + Math.PI;
}

function quatX(rad) {
  return new BABYLON.Quaternion(Math.sin(rad / 2), 0, 0, Math.cos(rad / 2));
}

function quatY(rad) {
  return new BABYLON.Quaternion(0, Math.sin(rad / 2), 0, Math.cos(rad / 2));
}

function quatZ(rad) {
  return new BABYLON.Quaternion(0, 0, Math.sin(rad / 2), Math.cos(rad / 2));
}

function mulQ(a, b) {
  if (a && typeof a.multiply === 'function') return a.multiply(b);
  return new BABYLON.Quaternion(
    a.w * b.x + a.x * b.w + a.y * b.z - a.z * b.y,
    a.w * b.y - a.x * b.z + a.y * b.w + a.z * b.x,
    a.w * b.z + a.x * b.y - a.y * b.x + a.z * b.w,
    a.w * b.w - a.x * b.x - a.y * b.y - a.z * b.z
  );
}

function collectBoneNodes(rootNode, skeletons) {
  const map = {};
  const register = (rawName, node) => {
    if (!rawName || !node) return;
    const clean = rawName.split('_').slice(-2).join('_');
    for (const key of ['Hips', 'Spine', 'Chest', 'Neck', 'Head', 'Thigh_L', 'Thigh_R', 'Shin_L', 'Shin_R', 'UpperArm_L', 'UpperArm_R', 'Forearm_L', 'Forearm_R']) {
      if (rawName === key || rawName.endsWith('_' + key) || rawName.endsWith(key) || clean === key) {
        map[key] = node;
      }
    }
  };

  if (Array.isArray(skeletons)) {
    for (const sk of skeletons) {
      for (const bone of (sk.bones || [])) {
        const tn = typeof bone.getTransformNode === 'function' ? bone.getTransformNode() : null;
        if (tn) register(bone.name, tn);
      }
    }
  }
  if (rootNode?.getDescendants) {
    for (const d of rootNode.getDescendants(false)) {
      register(d.name, d);
    }
  }
  return map;
}

/**
 * Applies a mathematically verified library-life skeletal pose
 * ('reading', 'computer', 'laptop', 'writing', 'phone', 'sleeping', or 'browsing_standing')
 * matching the exact glTF bone rest orientation of all 3 UB character rigs.
 */
export function applySeatedPose(boneNodes, pose = 'reading') {
  if (!boneNodes) return;

  if (pose === 'browsing_standing') {
    // Standing relaxed while scanning bookshelves
    if (boneNodes.Hips) {
      boneNodes.Hips.position.set(0, 0.98, 0);
      boneNodes.Hips.rotationQuaternion = new BABYLON.Quaternion(0, 0, 0, 1);
    }
    if (boneNodes.Spine) boneNodes.Spine.rotationQuaternion = quatX(0.03);
    if (boneNodes.Chest) boneNodes.Chest.rotationQuaternion = quatX(0.02);
    if (boneNodes.Neck)  boneNodes.Neck.rotationQuaternion  = quatX(-0.04);
    if (boneNodes.Head)  boneNodes.Head.rotationQuaternion  = quatX(-0.08);
    if (boneNodes.UpperArm_L) boneNodes.UpperArm_L.rotationQuaternion = mulQ(quatX(2.85), quatZ(-0.08));
    if (boneNodes.UpperArm_R) boneNodes.UpperArm_R.rotationQuaternion = mulQ(quatX(2.45), quatZ(0.14));
    if (boneNodes.Forearm_L)  boneNodes.Forearm_L.rotationQuaternion  = quatX(-0.18);
    if (boneNodes.Forearm_R)  boneNodes.Forearm_R.rotationQuaternion  = mulQ(quatX(-0.88), quatY(-0.22));
    return;
  }

  // All seated poses share hips on chair cushion & legs bent cleanly to floor
  if (boneNodes.Hips) {
    boneNodes.Hips.position.set(0, 0.50, pose === 'sleeping' ? -0.02 : -0.05);
    boneNodes.Hips.rotationQuaternion = new BABYLON.Quaternion(0, 0, 0, 1);
  }
  const thighQ = quatX(1.64);
  const shinQ  = quatX(1.50);
  if (boneNodes.Thigh_L) boneNodes.Thigh_L.rotationQuaternion = thighQ.clone ? thighQ.clone() : thighQ;
  if (boneNodes.Thigh_R) boneNodes.Thigh_R.rotationQuaternion = thighQ.clone ? thighQ.clone() : thighQ;
  if (boneNodes.Shin_L)  boneNodes.Shin_L.rotationQuaternion  = shinQ.clone  ? shinQ.clone()  : shinQ;
  if (boneNodes.Shin_R)  boneNodes.Shin_R.rotationQuaternion  = shinQ.clone  ? shinQ.clone()  : shinQ;

  if (pose === 'sleeping') {
    // Head-down nap resting on folded forearms on the tabletop!
    if (boneNodes.Spine) boneNodes.Spine.rotationQuaternion = quatX(0.46);
    if (boneNodes.Chest) boneNodes.Chest.rotationQuaternion = quatX(0.32);
    if (boneNodes.Neck)  boneNodes.Neck.rotationQuaternion  = quatX(0.22);
    if (boneNodes.Head)  boneNodes.Head.rotationQuaternion  = mulQ(quatY(0.48), mulQ(quatX(0.30), quatZ(0.26)));
    if (boneNodes.UpperArm_L) boneNodes.UpperArm_L.rotationQuaternion = mulQ(quatX(2.12), quatZ(-0.28));
    if (boneNodes.UpperArm_R) boneNodes.UpperArm_R.rotationQuaternion = mulQ(quatX(2.12), quatZ(0.28));
    if (boneNodes.Forearm_L)  boneNodes.Forearm_L.rotationQuaternion  = mulQ(quatX(-1.24), quatY(0.76));
    if (boneNodes.Forearm_R)  boneNodes.Forearm_R.rotationQuaternion  = mulQ(quatX(-1.24), quatY(-0.76));
    return;
  }

  if (pose === 'phone') {
    // Relaxed seated study break checking smartphone in hands
    if (boneNodes.Spine) boneNodes.Spine.rotationQuaternion = quatX(0.03);
    if (boneNodes.Chest) boneNodes.Chest.rotationQuaternion = quatX(0.02);
    if (boneNodes.Neck)  boneNodes.Neck.rotationQuaternion  = quatX(0.14);
    if (boneNodes.Head)  boneNodes.Head.rotationQuaternion  = quatX(0.30);
    if (boneNodes.UpperArm_L) boneNodes.UpperArm_L.rotationQuaternion = mulQ(quatX(2.44), quatZ(-0.20));
    if (boneNodes.UpperArm_R) boneNodes.UpperArm_R.rotationQuaternion = mulQ(quatX(2.44), quatZ(0.20));
    if (boneNodes.Forearm_L)  boneNodes.Forearm_L.rotationQuaternion  = mulQ(quatX(-1.22), quatY(0.34));
    if (boneNodes.Forearm_R)  boneNodes.Forearm_R.rotationQuaternion  = mulQ(quatX(-1.22), quatY(-0.34));
    return;
  }

  if (pose === 'writing') {
    // Left arm steadies open notebook; right hand writes notes with pen
    if (boneNodes.Spine) boneNodes.Spine.rotationQuaternion = quatX(0.14);
    if (boneNodes.Chest) boneNodes.Chest.rotationQuaternion = quatX(0.08);
    if (boneNodes.Neck)  boneNodes.Neck.rotationQuaternion  = quatX(0.12);
    if (boneNodes.Head)  boneNodes.Head.rotationQuaternion  = mulQ(quatY(-0.08), quatX(0.28));
    if (boneNodes.UpperArm_L) boneNodes.UpperArm_L.rotationQuaternion = mulQ(quatX(2.34), quatZ(-0.16));
    if (boneNodes.UpperArm_R) boneNodes.UpperArm_R.rotationQuaternion = mulQ(quatX(2.26), quatZ(0.18));
    if (boneNodes.Forearm_L)  boneNodes.Forearm_L.rotationQuaternion  = mulQ(quatX(-0.96), quatY(0.24));
    if (boneNodes.Forearm_R)  boneNodes.Forearm_R.rotationQuaternion  = mulQ(quatX(-1.08), quatY(-0.26));
    return;
  }

  // 'reading', 'computer', or 'laptop'
  const isScreen = pose === 'computer' || pose === 'laptop';
  if (boneNodes.Spine) boneNodes.Spine.rotationQuaternion = quatX(isScreen ? 0.10 : 0.08);
  if (boneNodes.Chest) boneNodes.Chest.rotationQuaternion = quatX(0.05);
  if (boneNodes.Neck)  boneNodes.Neck.rotationQuaternion  = quatX(isScreen ? 0.04 : 0.10);
  if (boneNodes.Head)  boneNodes.Head.rotationQuaternion  = quatX(pose === 'laptop' ? 0.14 : (pose === 'computer' ? 0.06 : 0.24));

  const armX  = isScreen ? 2.38 : 2.34;
  const foreX = isScreen ? -0.84 : -1.02;
  if (boneNodes.UpperArm_L) boneNodes.UpperArm_L.rotationQuaternion = mulQ(quatX(armX), quatZ(-0.14));
  if (boneNodes.UpperArm_R) boneNodes.UpperArm_R.rotationQuaternion = mulQ(quatX(armX), quatZ(0.14));
  if (boneNodes.Forearm_L)  boneNodes.Forearm_L.rotationQuaternion  = mulQ(quatX(foreX), quatY(0.18));
  if (boneNodes.Forearm_R)  boneNodes.Forearm_R.rotationQuaternion  = mulQ(quatX(foreX), quatY(-0.18));
}

// ─── Deterministic Unique Character Style Resolver ────────────────────────────
export function resolveCharacterStyle(cfg, idx = 0, isSeated = false) {
  const isMale   = /male/i.test(cfg.file || '') && !/female/i.test(cfg.file || '');
  const isLibV2  = cfg.file === 'librarian_v2.glb';
  const isSleep  = cfg.pose === 'sleeping';
  const isStand  = !isSeated || cfg.pose === 'browsing_standing';
  const custom   = cfg.appearance || null;

  // All ambient male students wear the official UB Male Student Uniform (white polo, maroon->navy UB seal tie, navy slacks)
  // and all ambient female students (librarian_female2_v2.glb) wear the official UB Female Student Uniform
  // (white short-sleeve blouse, dark navy sleeveless vest, maroon plaid tie, college lanyard, and maroon/charcoal tartan pleated skirt)!
  const isAmbientMaleStudent   = isMale && !custom;
  const isAmbientFemaleStudent = !isMale && !isLibV2 && !custom;
  const paletteKey = isAmbientMaleStudent
    ? 'ub_male_student'
    : isAmbientFemaleStudent
      ? 'ub_female_student'
      : (custom
        ? (PALETTES[cfg.palette] ? cfg.palette : STUDENT_PALETTE_KEYS[idx % STUDENT_PALETTE_KEYS.length])
        : STUDENT_PALETTE_KEYS[(idx * 7 + 11) % STUDENT_PALETTE_KEYS.length]);
  const hairKey = custom?.hairColor || HAIR_KEYS[(idx * 3 + (isMale ? 0 : 2)) % HAIR_KEYS.length];
  const skinKey = custom?.skinTone  || SKIN_KEYS[(idx * 5 + (isMale ? 1 : 4)) % SKIN_KEYS.length];
  const accColorKey = custom?.accColor || ACC_COLOR_KEYS[(idx * 5 + 3) % ACC_COLOR_KEYS.length];
  const collegeLanyardPool = ['navy', 'ub_maroon', 'ub_gold', 'forest', 'teal', 'lavender', 'coral'];
  const lanyardColorKey = custom?.lanyardColor || collegeLanyardPool[idx % collegeLanyardPool.length];

  let headgear = custom?.headgear;
  if (!headgear) {
    if (isMale) {
      const malePool = isSleep
        ? ['spiky_quiff', 'knit_beanie', 'backwards_cap', 'none', 'knit_beanie', 'spiky_quiff']
        : ['spiky_quiff', 'baseball_cap', 'knit_beanie', 'backwards_cap', 'none', 'beret', 'spiky_quiff', 'baseball_cap'];
      headgear = malePool[idx % malePool.length];
    } else if (isLibV2) {
      const v2Pool = isSleep
        ? ['top_bun', 'knit_beanie', 'headband', 'none']
        : ['top_bun', 'beret', 'headband', 'knit_beanie', 'hair_clip'];
      headgear = v2Pool[idx % v2Pool.length];
    } else {
      const femPool = isSleep
        ? ['ponytail', 'top_bun', 'knit_beanie', 'long_waves', 'headband', 'twin_buns']
        : ['ponytail', 'top_bun', 'twin_buns', 'long_waves', 'headband', 'beret', 'knit_beanie', 'baseball_cap', 'hair_clip'];
      headgear = femPool[idx % femPool.length];
    }
  }

  let headphones = custom?.headphones ?? null;
  if (custom === null && (idx % 4 === 1 || cfg.pose === 'laptop' || cfg.pose === 'computer') && headgear !== 'baseball_cap' && headgear !== 'beret') {
    const hpColors = ['charcoal', 'silver', 'ub_maroon', 'teal', 'navy', 'cream'];
    headphones = hpColors[idx % hpColors.length];
  }

  let glasses = custom?.glasses;
  if (glasses === undefined) {
    const gPool = ['none', 'black', 'none', 'gold', 'tortoise', 'none', 'crimson'];
    glasses = isLibV2 ? 'none' : gPool[(idx * 2 + 1) % gPool.length];
  }
  if (isLibV2) glasses = 'none'; // librarian_v2.glb already has built-in gold glasses

  let neck = custom?.neck;
  if (neck === undefined) {
    if (isAmbientMaleStudent) neck = 'ub_male_uniform';
    else if (isAmbientFemaleStudent) neck = 'ub_female_uniform';
    else if (isLibV2 && idx % 2 === 0) neck = 'bowtie';
    else if (idx % 5 === 0) neck = 'scarf';
    else if (idx % 5 === 2) neck = 'lanyard';
    else neck = 'none';
  }
  const scarfColorKey = custom?.scarfColor || ACC_COLOR_KEYS[(idx * 3 + 5) % ACC_COLOR_KEYS.length];

  // Backpacks ONLY on standing / stack-browsing characters so they never clip chair backs!
  const backpack = isStand ? Boolean(custom ? custom.backpack : (idx % 2 === 0 || cfg.pose === 'browsing_standing')) : false;
  const backpackColorKey = custom?.backpackColor || ACC_COLOR_KEYS[(idx * 4 + 2) % ACC_COLOR_KEYS.length];

  // Subtle natural height & build variation (feet stay planted at Y=0!)
  const scaleY  = custom?.scaleY  ?? (isStand ? +(0.94 + ((idx * 7) % 13) * 0.01).toFixed(2) : +(0.97 + ((idx * 5) % 7) * 0.01).toFixed(2));
  const scaleXZ = custom?.scaleXZ ?? +(0.94 + ((idx * 3) % 11) * 0.012).toFixed(3);

  return {
    paletteKey,
    pal: PALETTES[paletteKey] || PALETTES.ub_polo_maroon,
    hairKey,
    hairRGB: HAIR_COLORS[hairKey] || HAIR_COLORS.jet_black,
    skinKey,
    skinRGB: SKIN_TONES[skinKey] || SKIN_TONES.warm_ivory,
    headgear,
    accColorKey,
    accRGB: ACCESSORY_COLORS[accColorKey] || ACCESSORY_COLORS.ub_maroon,
    headphones,
    headphonesRGB: headphones ? (ACCESSORY_COLORS[headphones] || ACCESSORY_COLORS.charcoal) : null,
    glasses,
    neck,
    lanyardColorKey,
    lanyardRGB: ACCESSORY_COLORS[lanyardColorKey] || ACCESSORY_COLORS.navy,
    scarfColorKey,
    scarfRGB: ACCESSORY_COLORS[scarfColorKey] || ACCESSORY_COLORS.cream,
    backpack,
    backpackColorKey,
    backpackRGB: ACCESSORY_COLORS[backpackColorKey] || ACCESSORY_COLORS.navy,
    keepHeldProp: Boolean(cfg.keepHeldProp),
    isMale,
    isLibV2,
    isSeated: Boolean(isSeated),
    scaleY,
    scaleXZ,
  };
}

// ─── Procedural UB Maroon & Charcoal Tartan Plaid Skirt Texture (Shared) ──────
function getUbTartanPlaidMat(scene, matCache) {
  const key = 'acc_mat_ub_tartan_plaid';
  if (matCache.has(key)) return matCache.get(key);
  const existing = scene.getMaterialByName?.(key);
  if (existing) {
    matCache.set(key, existing);
    return existing;
  }

  const m = new BABYLON.StandardMaterial(key, scene);
  m.diffuseColor  = new BABYLON.Color3(0.64, 0.13, 0.19);
  m.specularColor = new BABYLON.Color3(0.08, 0.08, 0.08);
  m.specularPower = 18;
  if ('maxSimultaneousLights' in m) m.maxSimultaneousLights = 4;
  if ('ditheringEnabled' in m) m.ditheringEnabled = false;

  if (typeof BABYLON.DynamicTexture === 'function') {
    const dt = new BABYLON.DynamicTexture('dt_ub_tartan_plaid', { width: 256, height: 256 }, scene, false);
    const ctx = dt.getContext();
    // Base rich UB crimson-maroon cloth
    ctx.fillStyle = '#7e1826';
    ctx.fillRect(0, 0, 256, 256);

    // Subtle brighter crimson plaid blocks
    ctx.fillStyle = 'rgba(176, 36, 52, 0.42)';
    for (let i = 0; i < 256; i += 64) {
      ctx.fillRect(i + 8, 0, 24, 256);
      ctx.fillRect(0, i + 8, 256, 24);
    }

    // Bold intersecting dark charcoal-navy tartan bands (matches official UB female skirt!)
    ctx.fillStyle = 'rgba(26, 29, 38, 0.78)';
    for (let i = 36; i < 256; i += 64) {
      ctx.fillRect(i, 0, 22, 256);
      ctx.fillRect(0, i, 256, 22);
    }

    // Crisp thin dark & warm-gold tartan overchecks
    ctx.fillStyle = 'rgba(18, 18, 22, 0.55)';
    for (let i = 18; i < 256; i += 64) {
      ctx.fillRect(i, 0, 3, 256);
      ctx.fillRect(0, i, 256, 3);
    }
    ctx.fillStyle = 'rgba(232, 198, 138, 0.24)';
    for (let i = 46; i < 256; i += 64) {
      ctx.fillRect(i, 0, 2, 256);
      ctx.fillRect(0, i, 256, 2);
    }

    // Subtle vertical pleat shadow lines
    ctx.fillStyle = 'rgba(14, 10, 14, 0.24)';
    for (let x = 0; x < 256; x += 32) {
      ctx.fillRect(x, 0, 3, 256);
    }

    dt.update();
    m.diffuseTexture = dt;
    m.diffuseColor = new BABYLON.Color3(1, 1, 1);
  }

  matCache.set(key, m);
  return m;
}

// ─── Shared Flat/Low-Gloss Material Helper for 3D Accessories ─────────────────
function getAccessoryMat(scene, matCache, key, rgb, spec = 0.14) {
  const fullKey = `acc_mat_${key}`;
  if (matCache.has(fullKey)) return matCache.get(fullKey);
  const existing = scene.getMaterialByName?.(fullKey);
  if (existing) {
    matCache.set(fullKey, existing);
    return existing;
  }
  const m = new BABYLON.StandardMaterial(fullKey, scene);
  m.diffuseColor  = new BABYLON.Color3(rgb[0], rgb[1], rgb[2]);
  m.specularColor = new BABYLON.Color3(spec, spec, spec);
  m.specularPower = 24;
  if ('maxSimultaneousLights' in m) m.maxSimultaneousLights = 4;
  if ('ditheringEnabled' in m) m.ditheringEnabled = false;
  matCache.set(fullKey, m);
  return m;
}

// ─── Strip Specific-Bone Prop Triangles (Removes Welded Hand Books/Clipboard) ─
const _strippedGeometryCache = new WeakMap();

function stripBoneTriangles(mesh, skeleton, boneName, posPredicate = null) {
  if (!mesh || !skeleton || !Array.isArray(skeleton.bones)) return false;

  const origGeom = mesh.geometry || null;
  const cacheKey = `${boneName}:${posPredicate ? 'pred' : 'all'}`;
  if (origGeom) {
    const geomMap = _strippedGeometryCache.get(origGeom);
    if (geomMap && geomMap.has(cacheKey)) {
      const cached = geomMap.get(cacheKey);
      if (cached === 'empty') {
        mesh.isVisible = false;
        if (typeof mesh.setEnabled === 'function') mesh.setEnabled(false);
        return true;
      }
      if (cached === 'none') return false;
      if (cached && typeof cached.applyToMesh === 'function') {
        cached.applyToMesh(mesh);
        return true;
      }
    }
  }

  const rememberCached = (val) => {
    if (!origGeom) return;
    let geomMap = _strippedGeometryCache.get(origGeom);
    if (!geomMap) {
      geomMap = new Map();
      _strippedGeometryCache.set(origGeom, geomMap);
    }
    geomMap.set(cacheKey, val);
  };

  const targetBone = skeleton.bones.find(b => b?.name === boneName || b?.name?.endsWith(`_${boneName}`));
  if (!targetBone) return false;
  const rawIdx = typeof targetBone.getIndex === 'function' ? targetBone.getIndex() : -1;
  const boneIdx = (typeof rawIdx === 'number' && rawIdx >= 0) ? rawIdx : skeleton.bones.indexOf(targetBone);
  if (boneIdx < 0) return false;

  const indices = mesh.getIndices?.();
  const matIndices = mesh.getVerticesData?.(BABYLON.VertexBuffer?.MatricesIndicesKind || 'matricesIndices');
  if (!indices || !matIndices || indices.length < 3) return false;

  const matWeights = mesh.getVerticesData?.(BABYLON.VertexBuffer?.MatricesWeightsKind || 'matricesWeights');
  const positions = posPredicate
    ? mesh.getVerticesData?.(BABYLON.VertexBuffer?.PositionKind || 'position')
    : null;

  const vertMatches = (vi) => {
    const base = vi * 4;
    let bound = false;
    for (let k = 0; k < 4; k++) {
      const w = matWeights ? matWeights[base + k] : (k === 0 ? 1 : 0);
      if (w > 0.05 && Math.round(matIndices[base + k]) === boneIdx) {
        bound = true;
        break;
      }
    }
    if (!bound) return false;
    if (posPredicate && positions) {
      return posPredicate(positions[vi * 3], positions[vi * 3 + 1], positions[vi * 3 + 2]);
    }
    return true;
  };

  const kept = [];
  let removed = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i];
    const b = indices[i + 1];
    const c = indices[i + 2];
    if (vertMatches(a) || vertMatches(b) || vertMatches(c)) {
      removed++;
    } else {
      kept.push(a, b, c);
    }
  }

  if (removed === 0) {
    rememberCached('none');
    return false;
  }
  if (kept.length === 0) {
    rememberCached('empty');
    mesh.isVisible = false;
    if (typeof mesh.setEnabled === 'function') mesh.setEnabled(false);
    return true;
  }

  // Clone geometry once per unique GLB submesh and share the stripped Geometry across all NPCs
  if (typeof mesh.makeGeometryUnique === 'function') {
    mesh.makeGeometryUnique();
  }
  if (typeof mesh.setIndices === 'function') {
    mesh.setIndices(kept, null, false);
  }
  if (mesh.geometry) {
    rememberCached(mesh.geometry);
  }
  return true;
}

// ─── Model-Aware Material Tinting + Hide Cloned Librarian Hand Props ──────────
function applyUniqueAppearance(scene, root, meshes, style, matCache, skeletons = []) {
  const { pal, paletteKey, hairKey, hairRGB, skinKey, skinRGB, isMale, isLibV2, keepHeldProp } = style;
  const isFem2 = !isMale && !isLibV2;

  // Apply natural height & shoulder/build variation while preserving glTF Z-handedness sign!
  if (root?.scaling && typeof root.scaling.set === 'function') {
    const zSign = root.scaling.z < 0 ? -1 : 1;
    root.scaling.set(style.scaleXZ, style.scaleY, style.scaleXZ * zSign);
  }

  const setColor = (mat, rgb) => {
    const col = new BABYLON.Color3(rgb[0], rgb[1], rgb[2]);
    if ('albedoColor' in mat && mat.albedoColor !== undefined) {
      mat.albedoColor = col;
    } else if ('diffuseColor' in mat) {
      mat.diffuseColor = col;
    }
  };

  const shouldHidePropMat = (matName) => {
    if (keepHeldProp || !matName) return false;
    // On librarian_female2_v2.glb, Screen_Glow + Pants_Charcoal are 100% self-contained left-hand tablet meshes
    if (isFem2 && /Screen_Glow|Pants_Charcoal/i.test(matName)) return true;
    // On librarian_male_v2.glb, Book_Pages + Book_Navy are 100% self-contained left-hand held book stack meshes
    if (isMale && /Book_Pages|Book_Navy/i.test(matName)) return true;
    // On librarian_v2.glb, Clipboard_Wood is the self-contained left-hand clipboard board
    if (isLibV2 && /Clipboard_Wood/i.test(matName)) return true;
    return false;
  };

  const recolorMat = (origMat) => {
    if (!origMat || !origMat.name) return origMat;
    const n = origMat.name;
    let targetRGB = null;
    let colorTag = paletteKey;

    if (isMale) {
      // On librarian_male_v2.glb: Shirt_Pure is the ENTIRE torso+sleeves; UB_Maroon is tie/accent!
      if (/Shirt_Pure/i.test(n)) {
        targetRGB = pal.top;
      } else if (/UB_Maroon/i.test(n)) {
        targetRGB = pal.accent;
      } else if (/UB_Gold/i.test(n)) {
        targetRGB = pal.trim;
      } else if (/Pants_Charcoal/i.test(n)) {
        targetRGB = pal.pants;
      } else if (/Shoes_Leather/i.test(n)) {
        targetRGB = pal.shoes;
      } else if (/Book_Navy/i.test(n)) {
        targetRGB = style.accRGB;
        colorTag = `bk_${style.accColorKey}`;
      }
    } else {
      // On female GLBs: UB_Maroon is jacket/main outfit; Shirt_Pure is inner blouse!
      if (/UB_MaroonDark/i.test(n)) {
        targetRGB = pal.top.map(v => Math.max(0.04, v * 0.76));
      } else if (/UB_Maroon/i.test(n)) {
        targetRGB = pal.top;
      } else if (/Shirt_Pure/i.test(n)) {
        targetRGB = pal.accent;
      } else if (/UB_Gold/i.test(n)) {
        targetRGB = pal.trim;
      } else if (/Tights_Fem|Pants_Charcoal/i.test(n)) {
        targetRGB = pal.pants;
      } else if (/Shoes_Leather/i.test(n)) {
        targetRGB = pal.shoes;
      } else if (/Clipboard_Wood/i.test(n) && !keepHeldProp) {
        targetRGB = style.accRGB;
        colorTag = `cb_${style.accColorKey}`;
      }
    }

    if (!targetRGB) {
      if (/Hair_/i.test(n)) {
        targetRGB = hairRGB;
        colorTag = `hair_${hairKey}`;
      } else if (/Skin_Smooth/i.test(n)) {
        targetRGB = skinRGB;
        colorTag = `skin_${skinKey}`;
      } else if (/Skin_Shade/i.test(n)) {
        targetRGB = skinRGB.map(v => Math.max(0.10, v * 0.88));
        colorTag = `skin_${skinKey}`;
      } else if (/Lips_/i.test(n)) {
        // Subtle natural lip tint harmonized with skin tone
        targetRGB = [
          Math.min(0.92, skinRGB[0] * 0.86 + 0.08),
          Math.max(0.24, skinRGB[1] * 0.56),
          Math.max(0.24, skinRGB[2] * 0.58),
        ];
        colorTag = `lips_${skinKey}`;
      }
    }

    if (!targetRGB) return origMat;

    const modelTag = isMale ? 'm' : (isLibV2 ? 'v2' : 'f2');
    const cacheKey = `${modelTag}__${colorTag}__${n}`;
    if (matCache.has(cacheKey)) return matCache.get(cacheKey);

    if (typeof origMat.clone !== 'function') return origMat;
    const cloned = origMat.clone(`npc_mat_${cacheKey}`);
    if (cloned) {
      setColor(cloned, targetRGB);
      if ('ditheringEnabled' in cloned) cloned.ditheringEnabled = false;
      if ('maxSimultaneousLights' in cloned) cloned.maxSimultaneousLights = 4;
      matCache.set(cacheKey, cloned);
      return cloned;
    }
    return origMat;
  };

  const activeSkeleton = skeletons?.[0] || meshes.find(m => m?.skeleton)?.skeleton || null;

  for (const m of meshes) {
    if (!m.material) continue;
    const matName = m.material.name || '';
    if (!Array.isArray(m.material.subMaterials) && shouldHidePropMat(matName)) {
      m.isVisible = false;
      if (typeof m.setEnabled === 'function') m.setEnabled(false);
      continue;
    }
    // Strip Forearm_L-attached held books / clipboard clip & paper that share torso materials
    if (!keepHeldProp && !Array.isArray(m.material.subMaterials)) {
      const skel = m.skeleton || activeSkeleton;
      if (isMale && /UB_Maroon|UB_Gold/i.test(matName)) {
        stripBoneTriangles(m, skel, 'Forearm_L');
      } else if (isLibV2 && /UB_Gold/i.test(matName)) {
        stripBoneTriangles(m, skel, 'Forearm_L');
      } else if (isLibV2 && /Shirt_Pure/i.test(matName)) {
        stripBoneTriangles(m, skel, 'Forearm_L', (_x, _y, z) => Math.abs(z) > 0.08);
      }
    }
    if (Array.isArray(m.material.subMaterials)) {
      const modelTag = isMale ? 'm' : (isLibV2 ? 'v2' : 'f2');
      const multiKey = `${modelTag}__${paletteKey}_${hairKey}_${skinKey}__${m.material.name}`;
      if (matCache.has(multiKey)) {
        m.material = matCache.get(multiKey);
      } else if (typeof m.material.clone === 'function') {
        const clonedMulti = m.material.clone(`npc_mm_${multiKey}`);
        clonedMulti.subMaterials = m.material.subMaterials.map(sm => recolorMat(sm));
        matCache.set(multiKey, clonedMulti);
        m.material = clonedMulti;
      }
    } else {
      m.material = recolorMat(m.material);
    }
  }
}

// ─── Bone-Parented 3D Hairstyles, Headgear, Glasses, Scarves, Lanyards & Packs ─
function attachUniqueAccessories(scene, boneNodes, id, style, matCache, pickMeta = null) {
  if (!boneNodes) return [];
  const created = [];

  const addBox = (suffix, parent, w, h, d, x, y, z, mat, rx = 0, ry = 0, rz = 0) => {
    if (!parent) return null;
    const mesh = BABYLON.MeshBuilder.CreateBox(`npc_acc_${id}_${suffix}`, { width: w, height: h, depth: d }, scene);
    mesh.parent = parent;
    mesh.position = new BABYLON.Vector3(x, y, z);
    if (rx || ry || rz) {
      mesh.rotation = new BABYLON.Vector3(rx, ry, rz);
    }
    mesh.material = mat;
    mesh.checkCollisions = false;
    mesh.isPickable = Boolean(pickMeta);
    if (pickMeta) mesh.metadata = pickMeta;
    created.push(mesh);
    return mesh;
  };

  const head  = boneNodes.Head;
  const neck  = boneNodes.Neck;
  const chest = boneNodes.Chest;

  const hairMat = getAccessoryMat(scene, matCache, `hair_${style.hairKey}`, style.hairRGB, 0.12);
  const accMat  = getAccessoryMat(scene, matCache, `acc_${style.accColorKey}`, style.accRGB, 0.14);
  const whiteMat = getAccessoryMat(scene, matCache, 'white_id', [0.97, 0.97, 0.98], 0.10);
  const goldMat  = getAccessoryMat(scene, matCache, 'gold_accent', [0.92, 0.74, 0.20], 0.35);

  // 1. Hairstyles & Headgear (parented to Head bone — moves naturally when nodding/sleeping/turning!)
  if (head) {
    switch (style.headgear) {
      case 'ponytail':
        addBox('pt_tie',  head, 0.068, 0.046, 0.052,  0, 0.205, -0.132, accMat);
        addBox('pt_up',   head, 0.072, 0.150, 0.062,  0, 0.125, -0.168, hairMat, 0.28, 0, 0);
        addBox('pt_low',  head, 0.054, 0.115, 0.048,  0, 0.012, -0.190, hairMat, 0.10, 0, 0);
        break;
      case 'top_bun':
        addBox('bun_tie', head, 0.104, 0.030, 0.104,  0, 0.262, -0.020, accMat);
        addBox('bun_top', head, 0.092, 0.076, 0.092,  0, 0.305, -0.020, hairMat);
        break;
      case 'twin_buns':
        addBox('tb_tl',   head, 0.064, 0.026, 0.064, -0.112, 0.246, -0.015, accMat);
        addBox('tb_tr',   head, 0.064, 0.026, 0.064,  0.112, 0.246, -0.015, accMat);
        addBox('tb_l',    head, 0.078, 0.074, 0.078, -0.118, 0.282, -0.015, hairMat);
        addBox('tb_r',    head, 0.078, 0.074, 0.078,  0.118, 0.282, -0.015, hairMat);
        break;
      case 'long_waves':
        addBox('lw_l',    head, 0.040, 0.235, 0.095, -0.116, 0.065, -0.015, hairMat);
        addBox('lw_r',    head, 0.040, 0.235, 0.095,  0.116, 0.065, -0.015, hairMat);
        addBox('lw_b',    head, 0.220, 0.245, 0.048,  0.000, 0.055, -0.132, hairMat);
        break;
      case 'spiky_quiff':
        addBox('qf_base', head, 0.185, 0.058, 0.185,  0.000, 0.274,  0.020, hairMat, -0.16, 0, 0);
        addBox('qf_peak', head, 0.135, 0.044, 0.088,  0.018, 0.294,  0.078, hairMat, -0.24, 0, -0.08);
        break;
      case 'baseball_cap':
        addBox('cap_cr',  head, 0.248, 0.092, 0.258,  0, 0.242,  0.000, accMat);
        addBox('cap_btn', head, 0.032, 0.018, 0.032,  0, 0.292,  0.000, whiteMat);
        addBox('cap_brm', head, 0.226, 0.018, 0.116,  0, 0.204,  0.165, accMat, 0.08, 0, 0);
        addBox('cap_emb', head, 0.066, 0.032, 0.012,  0, 0.242,  0.131, goldMat);
        break;
      case 'backwards_cap':
        addBox('bcp_cr',  head, 0.248, 0.092, 0.258,  0, 0.242,  0.000, accMat);
        addBox('bcp_btn', head, 0.032, 0.018, 0.032,  0, 0.292,  0.000, whiteMat);
        addBox('bcp_brm', head, 0.226, 0.018, 0.114,  0, 0.204, -0.165, accMat, -0.08, 0, 0);
        break;
      case 'knit_beanie': {
        const cuffRGB = style.accRGB.map(v => Math.max(0.05, v * 0.78));
        const cuffMat = getAccessoryMat(scene, matCache, `bncuff_${style.accColorKey}`, cuffRGB, 0.08);
        addBox('bn_cuff', head, 0.254, 0.056, 0.264,  0, 0.214,  0.000, cuffMat);
        addBox('bn_dome', head, 0.236, 0.090, 0.246,  0, 0.268, -0.004, accMat);
        addBox('bn_pom',  head, 0.066, 0.062, 0.066,  0, 0.328, -0.008, whiteMat);
        break;
      }
      case 'beret':
        addBox('br_top',  head, 0.268, 0.056, 0.268,  0.022, 0.266, -0.006, accMat, -0.06, 0, -0.22);
        addBox('br_stem', head, 0.022, 0.026, 0.022,  0.034, 0.300, -0.006, accMat, 0, 0, -0.22);
        break;
      case 'headband':
        addBox('hb_top',  head, 0.242, 0.024, 0.034,  0.000, 0.260,  0.022, accMat);
        addBox('hb_l',    head, 0.022, 0.120, 0.030, -0.120, 0.200,  0.022, accMat);
        addBox('hb_r',    head, 0.022, 0.120, 0.030,  0.120, 0.200,  0.022, accMat);
        addBox('hb_bow',  head, 0.052, 0.034, 0.028,  0.088, 0.270,  0.030, accMat, 0, 0, -0.25);
        break;
      case 'hair_clip':
        addBox('hc_pin',  head, 0.048, 0.020, 0.018,  0.072, 0.218,  0.118, accMat, 0, 0, -0.15);
        break;
      case 'guard_cap': {
        const navyMat  = getAccessoryMat(scene, matCache, 'guard_navy',  [0.09, 0.14, 0.28], 0.18);
        const visorMat = getAccessoryMat(scene, matCache, 'guard_visor', [0.05, 0.05, 0.07], 0.55);
        addBox('gcap_band',  head, 0.256, 0.048, 0.264, 0, 0.222, 0.000, navyMat);
        addBox('gcap_crown', head, 0.278, 0.064, 0.284, 0, 0.274, -0.008, navyMat, -0.06, 0, 0);
        addBox('gcap_gold',  head, 0.260, 0.016, 0.268, 0, 0.206, 0.002, goldMat);
        addBox('gcap_visor', head, 0.224, 0.016, 0.116, 0, 0.198, 0.168, visorMat, 0.14, 0, 0);
        addBox('gcap_crest', head, 0.052, 0.052, 0.014, 0, 0.256, 0.138, goldMat);
        break;
      }
      default:
        break;
    }

    // 2. Over-ear study headphones (compatible with hair, quiff, ponytail, beanie!)
    if (style.headphones && style.headphonesRGB) {
      const hpMat  = getAccessoryMat(scene, matCache, `hp_${style.headphones}`, style.headphonesRGB, 0.28);
      const padMat = getAccessoryMat(scene, matCache, 'hp_pad', [0.10, 0.10, 0.12], 0.08);
      addBox('hp_band', head, 0.272, 0.020, 0.034,  0.000, 0.270,  0.006, hpMat);
      addBox('hp_sl',   head, 0.018, 0.155, 0.026, -0.134, 0.192,  0.006, hpMat);
      addBox('hp_sr',   head, 0.018, 0.155, 0.026,  0.134, 0.192,  0.006, hpMat);
      addBox('hp_cl',   head, 0.034, 0.092, 0.082, -0.136, 0.114,  0.006, hpMat);
      addBox('hp_cr',   head, 0.034, 0.092, 0.082,  0.136, 0.114,  0.006, hpMat);
      addBox('hp_pl',   head, 0.016, 0.080, 0.072, -0.116, 0.114,  0.006, padMat);
      addBox('hp_pr',   head, 0.016, 0.080, 0.072,  0.116, 0.114,  0.006, padMat);
    }

    // 3. Eyewear / Spectacles (skipped on librarian_v2.glb which already has built-in glasses)
    if (style.glasses && style.glasses !== 'none' && !style.isLibV2) {
      const fRGB = GLASSES_COLORS[style.glasses] || GLASSES_COLORS.black;
      const frameMat = getAccessoryMat(scene, matCache, `gl_${style.glasses}`, fRGB, 0.35);
      const zEye = style.isMale ? 0.120 : 0.110;
      const lensW = 0.064, lensH = 0.042, bar = 0.008;
      // Left & right open rectangular frames (top, bottom, inner, outer bars so eyes remain clearly visible!)
      for (const side of [-1, 1]) {
        const cx = side * 0.046;
        const sTag = side < 0 ? 'l' : 'r';
        addBox(`gl_t_${sTag}`, head, lensW, bar, 0.010, cx, 0.118 + lensH / 2, zEye, frameMat);
        addBox(`gl_b_${sTag}`, head, lensW, bar, 0.010, cx, 0.118 - lensH / 2, zEye, frameMat);
        addBox(`gl_i_${sTag}`, head, bar, lensH, 0.010, cx - side * (lensW / 2), 0.118, zEye, frameMat);
        addBox(`gl_o_${sTag}`, head, bar, lensH, 0.010, cx + side * (lensW / 2), 0.118, zEye, frameMat);
        addBox(`gl_arm_${sTag}`, head, 0.008, 0.008, 0.115, side * 0.095, 0.124, zEye - 0.056, frameMat);
      }
      addBox('gl_brg', head, 0.026, 0.008, 0.010, 0, 0.124, zEye, frameMat);
    }
  }

  // 4. Cozy Library Scarf (parented to Neck bone)
  if (style.neck === 'scarf' && neck) {
    const scarfMat = getAccessoryMat(scene, matCache, `scf_${style.scarfColorKey}`, style.scarfRGB, 0.06);
    addBox('scf_col',  neck, 0.256, 0.066, 0.228,  0.000,  0.018, 0.005, scarfMat);
    addBox('scf_tail', neck, 0.072, 0.180, 0.024,  0.044, -0.088, 0.116, scarfMat, 0, 0, -0.08);
  }

  // 5. UB Student ID Lanyard or Academic Bow Tie (parented to Chest bone)
  if (chest) {
    if (style.neck === 'lanyard') {
      const lanMat = getAccessoryMat(scene, matCache, 'ub_lanyard', [0.54, 0.07, 0.14], 0.12);
      const zFront = style.isMale ? 0.126 : 0.106;
      addBox('lan_sl',   chest, 0.014, 0.175, 0.008, -0.036,  0.095, zFront, lanMat, 0, 0,  0.22);
      addBox('lan_sr',   chest, 0.014, 0.175, 0.008,  0.036,  0.095, zFront, lanMat, 0, 0, -0.22);
      addBox('lan_card', chest, 0.062, 0.086, 0.008,  0.000, -0.012, zFront + 0.005, whiteMat);
      addBox('lan_hdr',  chest, 0.062, 0.020, 0.010,  0.000,  0.022, zFront + 0.006, lanMat);
    } else if (style.neck === 'bowtie') {
      const zFront = style.isMale ? 0.128 : 0.108;
      addBox('bow_l', chest, 0.040, 0.028, 0.016, -0.024, 0.158, zFront, accMat, 0, 0,  0.14);
      addBox('bow_r', chest, 0.040, 0.028, 0.016,  0.024, 0.158, zFront, accMat, 0, 0, -0.14);
      addBox('bow_c', chest, 0.018, 0.022, 0.020,  0.000, 0.158, zFront + 0.003, accMat);
    } else if (style.neck === 'ub_male_uniform') {
      // Authentic University of Batangas Male Student Uniform:
      // White pointed polo collar + Maroon-to-Navy two-tone UB necktie with Golden UB Seal emblem
      // + Black belt silver buckle + UB College Lanyard & Hanging Student ID Card!
      const ubMaroonMat = getAccessoryMat(scene, matCache, 'ubm_tie_maroon', [0.52, 0.08, 0.16], 0.18);
      const ubNavyMat   = getAccessoryMat(scene, matCache, 'ubm_tie_navy',   [0.14, 0.19, 0.34], 0.18);
      const silverMat   = getAccessoryMat(scene, matCache, 'ubm_buckle',     [0.78, 0.80, 0.84], 0.55);
      const lanMat      = getAccessoryMat(scene, matCache, `ubm_lan_${style.lanyardColorKey}`, style.lanyardRGB, 0.16);
      const zFront = 0.129;

      // Crisp pointed white collar flaps on chest top
      addBox('ubm_col_l', chest, 0.072, 0.030, 0.016, -0.056, 0.186, zFront - 0.004, whiteMat, 0, 0, -0.26);
      addBox('ubm_col_r', chest, 0.072, 0.030, 0.016,  0.056, 0.186, zFront - 0.004, whiteMat, 0, 0,  0.26);

      // Official UB Two-Tone Necktie (UB Maroon upper blade -> diagonal gold divider -> Navy tip -> Gold UB Seal!)
      addBox('ubm_tie_knt',  chest, 0.036, 0.032, 0.016,  0.000,  0.166, zFront + 0.002, ubMaroonMat);
      addBox('ubm_tie_up',   chest, 0.044, 0.150, 0.012,  0.000,  0.078, zFront + 0.001, ubMaroonMat);
      addBox('ubm_tie_div',  chest, 0.050, 0.010, 0.014,  0.000, -0.002, zFront + 0.002, goldMat, 0, 0, -0.24);
      addBox('ubm_tie_low',  chest, 0.052, 0.122, 0.012,  0.000, -0.068, zFront + 0.001, ubNavyMat);
      addBox('ubm_tie_seal', chest, 0.034, 0.034, 0.008,  0.000, -0.092, zFront + 0.007, goldMat);

      // UB College Lanyard draping beside the tie + Clear-Cased Student ID Badge
      addBox('ubm_lan_l',    chest, 0.018, 0.210, 0.009, -0.054,  0.075, zFront + 0.003, lanMat, 0, 0,  0.14);
      addBox('ubm_lan_r',    chest, 0.018, 0.175, 0.009,  0.022,  0.105, zFront + 0.002, lanMat, 0, 0, -0.34);
      addBox('ubm_lan_clsp', chest, 0.024, 0.024, 0.012, -0.042, -0.032, zFront + 0.005, silverMat);
      addBox('ubm_id_card',  chest, 0.058, 0.082, 0.008, -0.042, -0.088, zFront + 0.006, whiteMat);
      addBox('ubm_id_hdr',   chest, 0.058, 0.018, 0.010, -0.042, -0.056, zFront + 0.007, lanMat);

      // Silver waist belt buckle
      addBox('ubm_belt_bkl', chest, 0.042, 0.030, 0.014,  0.000, -0.178, zFront - 0.006, silverMat);
    } else if (style.neck === 'ub_female_uniform') {
      // Authentic University of Batangas Female Student Uniform:
      // White short-sleeve blouse + pointed white collar + Dark Navy sleeveless V-neck vest
      // + UB Maroon plaid necktie + UB College Lanyard & Student ID Card
      // + Iconic UB Maroon & Charcoal Tartan Plaid Pleated Skirt (standing A-line OR seated lap-draped!)
      const ubMaroonMat = getAccessoryMat(scene, matCache, 'ubf_tie_maroon', [0.54, 0.09, 0.16], 0.16);
      const ubNavyMat   = getAccessoryMat(scene, matCache, 'ubf_vest_navy',  [0.14, 0.17, 0.26], 0.14);
      const silverMat   = getAccessoryMat(scene, matCache, 'ubf_buckle',     [0.78, 0.80, 0.84], 0.50);
      const lanMat      = getAccessoryMat(scene, matCache, `ubf_lan_${style.lanyardColorKey}`, style.lanyardRGB, 0.16);
      const plaidMat    = getUbTartanPlaidMat(scene, matCache);
      const zFront = 0.106;

      // Crisp white short-sleeve blouse sleeves on upper arms (bends naturally with all poses!)
      if (boneNodes.UpperArm_L) {
        addBox('ubf_slv_l', boneNodes.UpperArm_L, 0.120, 0.172, 0.120, 0, 0.088, 0, whiteMat);
      }
      if (boneNodes.UpperArm_R) {
        addBox('ubf_slv_r', boneNodes.UpperArm_R, 0.120, 0.172, 0.120, 0, 0.088, 0, whiteMat);
      }

      // Pointed white blouse collar & V-neck inner blouse triangle
      addBox('ubf_col_l',  chest, 0.068, 0.028, 0.014, -0.052, 0.182, zFront, whiteMat, 0, 0, -0.26);
      addBox('ubf_col_r',  chest, 0.068, 0.028, 0.014,  0.052, 0.182, zFront, whiteMat, 0, 0,  0.26);
      addBox('ubf_vneck',  chest, 0.090, 0.092, 0.008,  0.000, 0.140, zFront - 0.002, whiteMat);

      // Maroon plaid necktie tucked neatly inside the dark navy vest V-neck
      addBox('ubf_tie_kn', chest, 0.034, 0.028, 0.014,  0.000, 0.166, zFront + 0.003, ubMaroonMat);
      addBox('ubf_tie_bl', chest, 0.042, 0.125, 0.010,  0.000, 0.095, zFront + 0.002, plaidMat);

      // Tailored Dark Navy vest front panels & center buttons
      addBox('ubf_vst_l',  chest, 0.064, 0.255, 0.010, -0.068, 0.010, zFront, ubNavyMat);
      addBox('ubf_vst_r',  chest, 0.064, 0.255, 0.010,  0.068, 0.010, zFront, ubNavyMat);
      addBox('ubf_vst_c',  chest, 0.092, 0.175, 0.010,  0.000, -0.032, zFront, ubNavyMat);
      addBox('ubf_btn_1',  chest, 0.014, 0.014, 0.012,  0.000,  0.025, zFront + 0.004, silverMat);
      addBox('ubf_btn_2',  chest, 0.014, 0.014, 0.012,  0.000, -0.035, zFront + 0.004, silverMat);
      addBox('ubf_btn_3',  chest, 0.014, 0.014, 0.012,  0.000, -0.095, zFront + 0.004, silverMat);

      // UB College Lanyard + Hanging Student ID Card (centered over vest just like the reference photo!)
      addBox('ubf_lan_l',  chest, 0.018, 0.195, 0.009, -0.036,  0.075, zFront + 0.006, lanMat, 0, 0,  0.18);
      addBox('ubf_lan_r',  chest, 0.018, 0.195, 0.009,  0.036,  0.075, zFront + 0.006, lanMat, 0, 0, -0.18);
      addBox('ubf_lan_cl', chest, 0.024, 0.024, 0.012,  0.000, -0.028, zFront + 0.008, silverMat);
      addBox('ubf_id_crd', chest, 0.058, 0.084, 0.008,  0.000, -0.086, zFront + 0.009, whiteMat);
      addBox('ubf_id_hdr', chest, 0.058, 0.018, 0.010,  0.000, -0.054, zFront + 0.010, lanMat);

      // Iconic UB Maroon & Charcoal Tartan Plaid Pleated Skirt!
      if (boneNodes.Hips) {
        if (!style.isSeated) {
          // Standing knee-length pleated A-line tartan skirt
          addBox('ubf_skt_main', boneNodes.Hips, 0.345, 0.430, 0.245, 0.000, -0.205, 0.000, plaidMat);
          addBox('ubf_skt_fl',   boneNodes.Hips, 0.055, 0.420, 0.242, -0.168, -0.210, 0.000, plaidMat, 0, 0, -0.08);
          addBox('ubf_skt_fr',   boneNodes.Hips, 0.055, 0.420, 0.242,  0.168, -0.210, 0.000, plaidMat, 0, 0,  0.08);
        } else {
          // Seated waist band + tartan lap panels parented to Thighs so the skirt drapes cleanly over her knees!
          addBox('ubf_skt_wst',  boneNodes.Hips, 0.330, 0.155, 0.225, 0.000, -0.025, 0.015, plaidMat);
          if (boneNodes.Thigh_L) {
            addBox('ubf_skt_tl', boneNodes.Thigh_L, 0.175, 0.345, 0.168, 0.012, 0.180, 0.012, plaidMat);
          }
          if (boneNodes.Thigh_R) {
            addBox('ubf_skt_tr', boneNodes.Thigh_R, 0.175, 0.345, 0.168, -0.012, 0.180, 0.012, plaidMat);
          }
        }
      }
    } else if (style.neck === 'guard_gear') {
      const navyMat  = getAccessoryMat(scene, matCache, 'guard_navy',  [0.09, 0.14, 0.28], 0.18);
      const radioMat = getAccessoryMat(scene, matCache, 'guard_radio', [0.09, 0.10, 0.12], 0.28);
      const zFront = style.isMale ? 0.128 : 0.108;
      // Shoulder epaulettes with gold stripes
      addBox('gg_epl', chest, 0.095, 0.018, 0.056, -0.190, 0.198, 0.000, navyMat);
      addBox('gg_epr', chest, 0.095, 0.018, 0.056,  0.190, 0.198, 0.000, navyMat);
      addBox('gg_gpl', chest, 0.024, 0.020, 0.058, -0.215, 0.199, 0.000, goldMat);
      addBox('gg_gpr', chest, 0.024, 0.020, 0.058,  0.215, 0.199, 0.000, goldMat);
      // Shiny gold security shield badge on left chest + navy nameplate on right
      addBox('gg_bdg', chest, 0.048, 0.058, 0.012, -0.088, 0.085, zFront, goldMat);
      addBox('gg_nam', chest, 0.068, 0.022, 0.010,  0.088, 0.085, zFront, navyMat);
      // Clipped shoulder/chest walkie-talkie radio with antenna
      addBox('gg_rad', chest, 0.036, 0.068, 0.024,  0.118, 0.135, zFront + 0.006, radioMat);
      addBox('gg_ant', chest, 0.008, 0.072, 0.008,  0.128, 0.198, zFront + 0.006, radioMat);
    }

    // 6. Campus Backpack (standing / stack-browsing characters only so it never clips chair backs!)
    if (style.backpack && style.backpackRGB) {
      const bpMat   = getAccessoryMat(scene, matCache, `bp_${style.backpackColorKey}`, style.backpackRGB, 0.10);
      const pockRGB = style.backpackRGB.map(v => Math.max(0.05, v * 0.78));
      const pockMat = getAccessoryMat(scene, matCache, `bpp_${style.backpackColorKey}`, pockRGB, 0.10);
      const zBack = style.isMale ? -0.168 : -0.152;
      const zStrF = style.isMale ?  0.118 :  0.100;
      addBox('bp_main', chest, 0.270, 0.345, 0.128,  0.000, -0.020, zBack, bpMat);
      addBox('bp_pock', chest, 0.215, 0.145, 0.042,  0.000, -0.095, zBack - 0.072, pockMat);
      addBox('bp_zip',  chest, 0.185, 0.012, 0.010,  0.000, -0.032, zBack - 0.092, goldMat);
      addBox('bp_hdl',  chest, 0.088, 0.026, 0.024,  0.000,  0.165, zBack + 0.010, pockMat);
      addBox('bp_sl',   chest, 0.036, 0.255, 0.020, -0.115,  0.025, zStrF, pockMat);
      addBox('bp_sr',   chest, 0.036, 0.255, 0.020,  0.115,  0.025, zStrF, pockMat);
    }
  }

  return created;
}

// ─── 3D Open Book Prop on Desk in Front of Seated Readers ─────────────────────
function createOpenReadingBook(scene, parentNode, id, x, z, lookAt, coverRGB = [0.50, 0.12, 0.16]) {
  const dx = lookAt[0] - x;
  const dz = lookAt[1] - z;
  const len = Math.hypot(dx, dz) || 1;
  const ux = dx / len;
  const uz = dz / len;

  // Place open book 0.44m in front of the reader on the tabletop (y = 0.755m)
  const bx = x + ux * 0.44;
  const bz = z + uz * 0.44;
  const yaw = Math.atan2(dx, dz);

  const bookNode = new BABYLON.TransformNode(`npc_book_${id}`, scene);
  bookNode.parent = parentNode;
  bookNode.position = new BABYLON.Vector3(bx, 0.755, bz);
  bookNode.rotation.y = yaw;

  const coverKey = `npc_bk_cov_${coverRGB.map(c => Math.round(c * 100)).join('_')}`;
  let coverMat = scene.getMaterialByName?.(coverKey);
  if (!coverMat) {
    coverMat = new BABYLON.StandardMaterial(coverKey, scene);
    coverMat.diffuseColor = new BABYLON.Color3(coverRGB[0], coverRGB[1], coverRGB[2]);
    coverMat.specularColor = new BABYLON.Color3(0.15, 0.15, 0.15);
  }

  let pageMat = scene.getMaterialByName?.('npc_bk_pages_cream');
  if (!pageMat) {
    pageMat = new BABYLON.StandardMaterial('npc_bk_pages_cream', scene);
    pageMat.diffuseColor = new BABYLON.Color3(0.96, 0.94, 0.87);
    pageMat.specularColor = new BABYLON.Color3(0.08, 0.08, 0.08);
  }

  const spine = BABYLON.MeshBuilder.CreateBox(`npc_book_sp_${id}`, { width: 0.34, height: 0.012, depth: 0.23 }, scene);
  spine.parent = bookNode;
  spine.material = coverMat;
  spine.checkCollisions = false;
  spine.isPickable = false;

  const leftPg = BABYLON.MeshBuilder.CreateBox(`npc_book_pl_${id}`, { width: 0.155, height: 0.016, depth: 0.21 }, scene);
  leftPg.parent = bookNode;
  leftPg.position = new BABYLON.Vector3(-0.08, 0.014, 0);
  leftPg.rotation.z = -0.10;
  leftPg.material = pageMat;
  leftPg.checkCollisions = false;
  leftPg.isPickable = false;

  const rightPg = BABYLON.MeshBuilder.CreateBox(`npc_book_pr_${id}`, { width: 0.155, height: 0.016, depth: 0.21 }, scene);
  rightPg.parent = bookNode;
  rightPg.position = new BABYLON.Vector3(0.08, 0.014, 0);
  rightPg.rotation.z = 0.10;
  rightPg.material = pageMat;
  rightPg.checkCollisions = false;
  rightPg.isPickable = false;

  return bookNode;
}

// ─── 3D Open Laptop Prop on Desk in Front of Laptop Students ─────────────────
function createLaptopProp(scene, parentNode, id, x, z, lookAt) {
  const dx = lookAt[0] - x;
  const dz = lookAt[1] - z;
  const len = Math.hypot(dx, dz) || 1;
  const bx = x + (dx / len) * 0.45;
  const bz = z + (dz / len) * 0.45;
  const yaw = Math.atan2(dx, dz);

  const lapNode = new BABYLON.TransformNode(`npc_laptop_${id}`, scene);
  lapNode.parent = parentNode;
  lapNode.position = new BABYLON.Vector3(bx, 0.755, bz);
  lapNode.rotation.y = yaw;

  let chassisMat = scene.getMaterialByName?.('npc_lap_chassis');
  if (!chassisMat) {
    chassisMat = new BABYLON.StandardMaterial('npc_lap_chassis', scene);
    chassisMat.diffuseColor = new BABYLON.Color3(0.22, 0.24, 0.28);
    chassisMat.specularColor = new BABYLON.Color3(0.35, 0.35, 0.38);
  }
  let screenMat = scene.getMaterialByName?.('npc_lap_screen');
  if (!screenMat) {
    screenMat = new BABYLON.StandardMaterial('npc_lap_screen', scene);
    screenMat.diffuseColor = new BABYLON.Color3(0.76, 0.86, 0.96);
    screenMat.emissiveColor = new BABYLON.Color3(0.28, 0.38, 0.52);
  }

  const base = BABYLON.MeshBuilder.CreateBox(`npc_lap_b_${id}`, { width: 0.32, height: 0.014, depth: 0.22 }, scene);
  base.parent = lapNode;
  base.material = chassisMat;
  base.checkCollisions = false;
  base.isPickable = false;

  const lid = BABYLON.MeshBuilder.CreateBox(`npc_lap_l_${id}`, { width: 0.32, height: 0.21, depth: 0.012 }, scene);
  lid.parent = lapNode;
  lid.position = new BABYLON.Vector3(0, 0.105, 0.105);
  lid.rotation.x = -0.22;
  lid.material = chassisMat;
  lid.checkCollisions = false;
  lid.isPickable = false;

  const scr = BABYLON.MeshBuilder.CreatePlane(`npc_lap_s_${id}`, { width: 0.29, height: 0.18 }, scene);
  scr.parent = lid;
  scr.position = new BABYLON.Vector3(0, 0, -0.008);
  scr.rotation.y = Math.PI;
  scr.material = screenMat;
  scr.checkCollisions = false;
  scr.isPickable = false;

  return lapNode;
}

// ─── 3D Open Notebook + Pen Prop on Desk for Writing Students ────────────────
function createNotebookProp(scene, parentNode, id, x, z, lookAt) {
  const dx = lookAt[0] - x;
  const dz = lookAt[1] - z;
  const len = Math.hypot(dx, dz) || 1;
  const bx = x + (dx / len) * 0.43;
  const bz = z + (dz / len) * 0.43;
  const yaw = Math.atan2(dx, dz);

  const nbNode = new BABYLON.TransformNode(`npc_nb_${id}`, scene);
  nbNode.parent = parentNode;
  nbNode.position = new BABYLON.Vector3(bx, 0.755, bz);
  nbNode.rotation.y = yaw + 0.12;

  let pageMat = scene.getMaterialByName?.('npc_bk_pages_cream');
  if (!pageMat) {
    pageMat = new BABYLON.StandardMaterial('npc_bk_pages_cream', scene);
    pageMat.diffuseColor = new BABYLON.Color3(0.96, 0.94, 0.87);
  }
  let penMat = scene.getMaterialByName?.('npc_pen_dark');
  if (!penMat) {
    penMat = new BABYLON.StandardMaterial('npc_pen_dark', scene);
    penMat.diffuseColor = new BABYLON.Color3(0.10, 0.18, 0.38);
  }

  const pad = BABYLON.MeshBuilder.CreateBox(`npc_nb_pad_${id}`, { width: 0.28, height: 0.012, depth: 0.21 }, scene);
  pad.parent = nbNode;
  pad.material = pageMat;
  pad.checkCollisions = false;
  pad.isPickable = false;

  const pen = BABYLON.MeshBuilder.CreateBox(`npc_nb_pen_${id}`, { width: 0.012, height: 0.012, depth: 0.14 }, scene);
  pen.parent = nbNode;
  pen.position = new BABYLON.Vector3(0.08, 0.014, -0.02);
  pen.rotation.y = -0.45;
  pen.material = penMat;
  pen.checkCollisions = false;
  pen.isPickable = false;

  return nbNode;
}

// ─── 3D Smartphone Prop Held by Students Taking a Study Break ────────────────
function createPhoneProp(scene, seatNode, id) {
  let phMat = scene.getMaterialByName?.('npc_phone_body');
  if (!phMat) {
    phMat = new BABYLON.StandardMaterial('npc_phone_body', scene);
    phMat.diffuseColor = new BABYLON.Color3(0.12, 0.14, 0.18);
    phMat.emissiveColor = new BABYLON.Color3(0.12, 0.22, 0.34);
  }
  const phone = BABYLON.MeshBuilder.CreateBox(`npc_phone_${id}`, { width: 0.075, height: 0.135, depth: 0.012 }, scene);
  phone.parent = seatNode;
  // Local -Z is forward in seatNode space (matching character facing!)
  phone.position = new BABYLON.Vector3(0, 0.84, -0.34);
  phone.rotation.x = 0.55;
  phone.material = phMat;
  phone.checkCollisions = false;
  phone.isPickable = false;
  return phone;
}

// ─── Subtle Floating "z Z z" Bubble Above Sleeping Students ──────────────────
function createSleepZzzBadge(scene, seatNode, id) {
  const badge = BABYLON.MeshBuilder.CreatePlane(`npc_zzz_${id}`, { width: 0.24, height: 0.16 }, scene);
  badge.parent = seatNode;
  badge.position = new BABYLON.Vector3(0.06, 1.18, -0.22);
  badge.billboardMode = BABYLON.Mesh?.BILLBOARDMODE_ALL ?? 7;
  badge.isPickable = false;
  badge.checkCollisions = false;

  if (typeof BABYLON.DynamicTexture === 'function') {
    const dt = new BABYLON.DynamicTexture(`dt_npc_zzz_${id}`, { width: 128, height: 96 }, scene, false);
    const ctx = dt.getContext();
    ctx.clearRect(0, 0, 128, 96);
    ctx.font = 'italic bold 32px Georgia, serif';
    ctx.fillStyle = 'rgba(255, 248, 224, 0.92)';
    ctx.strokeStyle = 'rgba(72, 24, 34, 0.85)';
    ctx.lineWidth = 5;
    ctx.strokeText('z', 22, 74); ctx.fillText('z', 22, 74);
    ctx.font = 'italic bold 40px Georgia, serif';
    ctx.strokeText('Z', 50, 56); ctx.fillText('Z', 50, 56);
    ctx.font = 'italic bold 28px Georgia, serif';
    ctx.strokeText('z', 86, 36); ctx.fillText('z', 86, 36);
    dt.hasAlpha = true;
    dt.update();

    const mat = new BABYLON.StandardMaterial(`mat_npc_zzz_${id}`, scene);
    mat.diffuseTexture = dt;
    mat.emissiveTexture = dt;
    mat.useAlphaFromDiffuseTexture = true;
    mat.emissiveColor = new BABYLON.Color3(1, 1, 1);
    mat.disableLighting = true;
    mat.backFaceCulling = false;
    badge.material = mat;
  }

  return { mesh: badge, baseY: badge.position.y };
}

// ─── Classy Floating Gold Mission Indicator Above Interactive Area NPCs ───────
function createMissionMarker(scene, parentCollider, id, isSeated, isCompleted) {
  const marker = BABYLON.MeshBuilder.CreatePlane(`npc_marker_${id}`, { width: 0.24, height: 0.24 }, scene);
  marker.parent = parentCollider;
  marker.position = new BABYLON.Vector3(0, isSeated ? 0.88 : 1.18, 0);
  marker.billboardMode = BABYLON.Mesh?.BILLBOARDMODE_ALL ?? 7;
  marker.isPickable = false;
  marker.checkCollisions = false;

  const drawBadge = (done) => {
    if (typeof BABYLON.DynamicTexture !== 'function') return;
    const dt = new BABYLON.DynamicTexture(`dt_npc_marker_${id}_${done ? 'ok' : 'q'}`, { width: 128, height: 128 }, scene, false);
    const ctx = dt.getContext();
    ctx.clearRect(0, 0, 128, 128);

    // Circular UB crest badge
    ctx.beginPath();
    ctx.arc(64, 64, 52, 0, Math.PI * 2);
    ctx.fillStyle = done ? 'rgba(16, 85, 52, 0.90)' : 'rgba(92, 11, 28, 0.94)';
    ctx.fill();
    ctx.lineWidth = 8;
    ctx.strokeStyle = done ? '#34d399' : '#ffd700';
    ctx.stroke();

    ctx.fillStyle = done ? '#a7f3d0' : '#ffd700';
    ctx.font = '900 72px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(done ? '✓' : '!', 64, 67);
    dt.hasAlpha = true;
    dt.update();

    const mat = new BABYLON.StandardMaterial(`mat_npc_marker_${id}_${done ? 'ok' : 'q'}`, scene);
    mat.diffuseTexture = dt;
    mat.emissiveTexture = dt;
    mat.useAlphaFromDiffuseTexture = true;
    mat.emissiveColor = new BABYLON.Color3(1, 1, 1);
    mat.disableLighting = true;
    mat.backFaceCulling = false;
    marker.material = mat;
  };

  drawBadge(isCompleted);
  return {
    mesh: marker,
    baseY: marker.position.y,
    setCompleted(done) {
      drawBadge(done);
    },
  };
}

// ─── Model Container Cache & Instantiation ────────────────────────────────────
async function instantiateCharacter(scene, file, id, containerCache) {
  if (typeof BABYLON.SceneLoader?.LoadAssetContainerAsync === 'function') {
    let container = containerCache.get(file);
    if (!container) {
      container = await BABYLON.SceneLoader.LoadAssetContainerAsync('./assets/models/', file, scene);
      containerCache.set(file, container);
    }
    const inst = container.instantiateModelsToScene(name => `${id}_${name}`, false, { doNotInstantiate: true });
    const root = inst.rootNodes[0];
    const meshes = root.getChildMeshes ? root.getChildMeshes(false) : [];
    return {
      root,
      meshes,
      skeletons: inst.skeletons || [],
      animationGroups: inst.animationGroups || [],
    };
  }

  // Fallback for older/mock SceneLoader implementations
  const result = await BABYLON.SceneLoader.ImportMeshAsync('', './assets/models/', file, scene, null, '.glb');
  return {
    root: result.meshes[0],
    meshes: result.meshes,
    skeletons: result.skeletons || [],
    animationGroups: result.animationGroups || [],
  };
}

// ─── Main Initializer ─────────────────────────────────────────────────────────
const _populationContainerCache = new WeakMap();

export async function initLibraryPopulation(scene, groundFloor, secondFloorInterior, { mobileLite = false, targetFloor = null } = {}) {
  let containerCache = _populationContainerCache.get(scene);
  if (!containerCache) {
    containerCache = new Map();
    _populationContainerCache.set(scene, containerCache);
  }
  const matCache = new Map();
  const interactiveControllers = [];
  const animatedReaders = [];
  const animatedMarkers = [];

  // Keep ALL 16 interactive mission NPCs on mobile, while capping decorative ambient readers
  // (50 -> 12) so mobile browsers avoid OOM tab reloads from dozens of extra skeletal GLB rigs.
  const activeReaders = mobileLite
    ? AMBIENT_READERS.filter((_, idx) => idx % 4 === 0).slice(0, 12)
    : AMBIENT_READERS;

  const matchesFloor = (f) => (targetFloor === 0 || targetFloor === 1) ? ((f ?? 0) === targetFloor) : true;

  try {
    // Pre-fetch the 3 unique GLB asset containers in parallel (cached per scene!)
    const uniqueFiles = [...new Set([
      ...AREA_NPCS.filter(n => matchesFloor(n.floor)).map(n => n.file),
      ...activeReaders.filter(r => matchesFloor(r.floor)).map(r => r.file),
    ])];
    if (typeof BABYLON.SceneLoader?.LoadAssetContainerAsync === 'function') {
      await Promise.all(uniqueFiles.map(async file => {
        if (containerCache.has(file)) return;
        const c = await BABYLON.SceneLoader.LoadAssetContainerAsync('./assets/models/', file, scene);
        containerCache.set(file, c);
      }));
    }

    // 1. Spawn Interactive Area NPCs (each with a hand-crafted unique campus look!)
    for (let aIdx = 0; aIdx < AREA_NPCS.length; aIdx++) {
      const cfg = AREA_NPCS[aIdx];
      if (!matchesFloor(cfg.floor)) continue;
      const parentNode = cfg.floor === 1 ? secondFloorInterior : groundFloor;
      if (!parentNode) continue;

      const homeYaw = computeFaceYaw(cfg.x, cfg.z, cfg.lookAt);
      const collider = BABYLON.MeshBuilder.CreateCapsule(`npc_area_col_${cfg.id}`, {
        radius: cfg.isSeated ? 0.28 : 0.30,
        height: cfg.isSeated ? 1.35 : 1.76,
        subdivisions: 4,
        capSubdivisions: 4,
      }, scene);
      collider.parent = parentNode;
      collider.position = new BABYLON.Vector3(cfg.x, cfg.isSeated ? 0.70 : 0.90, cfg.z);
      collider.rotation.y = homeYaw;
      collider.isVisible = false;
      collider.checkCollisions = false; // Never physically block doorways or room exploration
      collider.ellipsoid = new BABYLON.Vector3(0.30, 0.84, 0.30);
      collider.metadata = { type: 'npc', npcId: cfg.id };
      collider.isPickable = true;

      const { root, meshes, skeletons, animationGroups } = await instantiateCharacter(scene, cfg.file, cfg.id, containerCache);
      root.parent = collider;
      root.position = new BABYLON.Vector3(0, cfg.isSeated ? -0.70 : -0.90, 0);
      root.rotationQuaternion = null;
      root.rotation = new BABYLON.Vector3(0, 0, 0);

      const style = resolveCharacterStyle(cfg, aIdx, Boolean(cfg.isSeated));
      applyUniqueAppearance(scene, root, meshes, style, matCache, skeletons);
      const pickMeta = { type: 'npc', npcId: cfg.id };
      meshes.forEach(m => {
        m.metadata = pickMeta;
        m.isPickable = true;
        m.checkCollisions = false;
      });

      const boneNodes = collectBoneNodes(root, skeletons);
      attachUniqueAccessories(scene, boneNodes, cfg.id, style, matCache, pickMeta);

      let onAttentionPose = null;
      if (cfg.isSeated) {
        animationGroups.forEach(ag => ag.stop());
        applySeatedPose(boneNodes, cfg.pose || 'reading');
        if (cfg.pose === 'reading') {
          createOpenReadingBook(scene, parentNode, cfg.id, cfg.x, cfg.z, cfg.lookAt, cfg.bookColor);
        }
        // Seated interactive NPC lifts head & glances toward visitor during conversation!
        let curLookPitch = 0.24;
        let curLookYaw = 0;
        onAttentionPose = (desiredYaw, restYaw, dt) => {
          const step = dt === null ? 1 : Math.min(1, dt * 8.0);
          let targetPitch = 0.24;
          let targetRelYaw = 0;
          if (desiredYaw !== null) {
            targetPitch = -0.02; // Lift eyes up from book to look at player
            let diff = ((desiredYaw - restYaw + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
            targetRelYaw = Math.max(-0.85, Math.min(0.85, -diff));
          }
          curLookPitch += (targetPitch - curLookPitch) * step;
          curLookYaw += (targetRelYaw - curLookYaw) * step;
          if (boneNodes.Head) {
            boneNodes.Head.rotationQuaternion = mulQ(quatY(curLookYaw), quatX(curLookPitch));
          }
        };
      }

      let marker = null;
      if (!cfg.welcomeOnly || cfg.taskType === 'guard_lost_found') {
        const missionDone = cfg.taskType === 'guard_lost_found'
          ? false
          : isNpcMissionCompleted(cfg.mission?.id);
        marker = createMissionMarker(scene, collider, cfg.id, cfg.isSeated, missionDone);
        animatedMarkers.push({ marker, collider, phase: animatedMarkers.length * 0.9 });
      }

      const controller = new NPCController(collider, root, cfg.name, {
        floor: cfg.floor,
        waypoints: [],
        isSeated: Boolean(cfg.isSeated),
        homeYaw,
        npcData: cfg,
        onAttentionPose,
        onMissionCompleteVisual: marker ? (done) => marker.setCompleted(done) : null,
      }, animationGroups, scene);

      interactiveControllers.push(controller);
    }

    // 2. Spawn Ambient Seated Readers & Computer Users (Zero [E] prompt clutter!)
    for (let idx = 0; idx < activeReaders.length; idx++) {
      const rCfg = activeReaders[idx];
      if (!matchesFloor(rCfg.floor)) continue;
      const parentNode = rCfg.floor === 1 ? secondFloorInterior : groundFloor;
      if (!parentNode) continue;

      const yaw = computeFaceYaw(rCfg.x, rCfg.z, rCfg.lookAt);
      const seatNode = new BABYLON.TransformNode(`npc_reader_node_${rCfg.id}`, scene);
      seatNode.parent = parentNode;
      seatNode.position = new BABYLON.Vector3(rCfg.x, 0, rCfg.z);
      seatNode.rotation.y = yaw;

      const { root, meshes, skeletons, animationGroups } = await instantiateCharacter(scene, rCfg.file, rCfg.id, containerCache);
      root.parent = seatNode;
      root.position = new BABYLON.Vector3(0, 0, 0);
      root.rotationQuaternion = null;
      root.rotation = new BABYLON.Vector3(0, 0, 0);

      animationGroups.forEach(ag => ag.stop());
      const pose = rCfg.pose || 'reading';
      const isSeatedPatron = pose !== 'browsing_standing';
      const style = resolveCharacterStyle(rCfg, idx + AREA_NPCS.length, isSeatedPatron);
      applyUniqueAppearance(scene, root, meshes, style, matCache, skeletons);
      meshes.forEach(m => {
        m.isPickable = false;
        m.checkCollisions = false;
      });

      const boneNodes = collectBoneNodes(root, skeletons);
      attachUniqueAccessories(scene, boneNodes, rCfg.id, style, matCache, null);
      applySeatedPose(boneNodes, pose);

      let sleepBadge = null;
      if (pose === 'reading') {
        createOpenReadingBook(scene, parentNode, rCfg.id, rCfg.x, rCfg.z, rCfg.lookAt, rCfg.bookColor);
      } else if (pose === 'laptop') {
        createLaptopProp(scene, parentNode, rCfg.id, rCfg.x, rCfg.z, rCfg.lookAt);
      } else if (pose === 'writing') {
        createNotebookProp(scene, parentNode, rCfg.id, rCfg.x, rCfg.z, rCfg.lookAt);
      } else if (pose === 'phone') {
        createPhoneProp(scene, seatNode, rCfg.id);
      } else if (pose === 'sleeping') {
        sleepBadge = createSleepZzzBadge(scene, seatNode, rCfg.id);
      }

      animatedReaders.push({
        seatNode,
        boneNodes,
        pose,
        sleepBadge,
        phase: idx * 1.17,
      });
    }

    // 3. Single shared lightweight animation observer (20 Hz throttled + 15m distance-culled for high FPS!)
    let elapsed = 0;
    let readerAccum = 0;
    const READER_ANIM_RANGE_SQ = 15 * 15;
    scene.onBeforeRenderObservable.add(() => {
      const engine = scene.getEngine();
      const rawDt = engine ? engine.getDeltaTime() / 1000 : 0.016;
      const dt = Math.min(rawDt > 0 ? rawDt : 0.016, 0.05);
      elapsed += dt;
      readerAccum += dt;

      for (const item of animatedMarkers) {
        if (item.collider.isEnabled && !item.collider.isEnabled(true)) continue;
        item.marker.mesh.position.y = item.marker.baseY + Math.sin(elapsed * 2.6 + item.phase) * 0.04;
      }

      // Subtle breathing/typing/reading idle motion runs smoothly at 20 Hz and skips distant patrons (> 15m)
      if (readerAccum < 0.05) return;
      readerAccum = 0;

      const camPos = scene.activeCamera?.position || null;

      for (const rd of animatedReaders) {
        if (rd.seatNode.isEnabled && !rd.seatNode.isEnabled(true)) continue;
        if (camPos && rd.seatNode.position) {
          const dx = rd.seatNode.position.x - camPos.x;
          const dz = rd.seatNode.position.z - camPos.z;
          if (dx * dx + dz * dz > READER_ANIM_RANGE_SQ) continue;
        }
        const t = elapsed + rd.phase;

        if (rd.pose === 'sleeping') {
          if (rd.boneNodes.Chest) {
            rd.boneNodes.Chest.rotationQuaternion = quatX(0.32 + Math.sin(t * 0.9) * 0.032);
          }
          if (rd.sleepBadge) {
            rd.sleepBadge.mesh.position.y = rd.sleepBadge.baseY + Math.sin(t * 1.3) * 0.055;
          }
          continue;
        }

        if (rd.pose === 'browsing_standing') {
          if (rd.boneNodes.Chest) {
            rd.boneNodes.Chest.rotationQuaternion = quatX(0.02 + Math.sin(t * 1.4) * 0.015);
          }
          if (rd.boneNodes.Head) {
            rd.boneNodes.Head.rotationQuaternion = mulQ(quatY(Math.sin(t * 0.65) * 0.24), quatX(-0.08 + Math.sin(t * 0.45) * 0.14));
          }
          continue;
        }

        if (rd.boneNodes.Chest) {
          rd.boneNodes.Chest.rotationQuaternion = quatX(0.05 + Math.sin(t * 1.6) * 0.018);
        }

        if (rd.pose === 'writing') {
          if (rd.boneNodes.Forearm_R) {
            rd.boneNodes.Forearm_R.rotationQuaternion = mulQ(quatX(-1.08 + Math.sin(t * 4.4) * 0.04), quatY(-0.26 + Math.cos(t * 3.1) * 0.05));
          }
          if (rd.boneNodes.Head) {
            rd.boneNodes.Head.rotationQuaternion = mulQ(quatY(-0.08 + Math.sin(t * 0.8) * 0.06), quatX(0.28 + Math.sin(t * 1.1) * 0.025));
          }
        } else if (rd.pose === 'laptop' || rd.pose === 'computer') {
          if (rd.boneNodes.Forearm_L) {
            rd.boneNodes.Forearm_L.rotationQuaternion = mulQ(quatX(-0.84 + Math.sin(t * 5.2) * 0.025), quatY(0.18));
          }
          if (rd.boneNodes.Forearm_R) {
            rd.boneNodes.Forearm_R.rotationQuaternion = mulQ(quatX(-0.84 + Math.cos(t * 5.6) * 0.025), quatY(-0.18));
          }
          if (rd.boneNodes.Head) {
            const basePitch = rd.pose === 'laptop' ? 0.14 : 0.06;
            rd.boneNodes.Head.rotationQuaternion = mulQ(quatY(Math.sin(t * 0.5) * 0.06), quatX(basePitch + Math.sin(t * 0.9) * 0.02));
          }
        } else if (rd.pose === 'phone') {
          if (rd.boneNodes.Head) {
            rd.boneNodes.Head.rotationQuaternion = mulQ(quatY(Math.sin(t * 0.45) * 0.05), quatX(0.30 + Math.sin(t * 0.8) * 0.02));
          }
        } else if (rd.boneNodes.Head) {
          const headYaw = Math.sin(t * 0.55) * 0.11;
          const headPitch = 0.24 + Math.sin(t * 0.9) * 0.03;
          rd.boneNodes.Head.rotationQuaternion = mulQ(quatY(headYaw), quatX(headPitch));
        }
      }
    });

    console.log(`[LibraryPopulation] Loaded ${interactiveControllers.length} interactive area NPCs & ${animatedReaders.length} ambient seated readers across 1F & 2F.`);
    return interactiveControllers;
  } catch (err) {
    console.warn('[LibraryPopulation] Failed to populate library NPCs:', err);
    return interactiveControllers;
  }
}
