/**
 * libraryPopulation.js — Populates the UB Learning Resource Center (1F & 2F)
 * with interactive area NPCs (short conversations + slight XP missions)
 * and ambient seated students/patrons quietly reading books or studying at PCs.
 *
 * Uses cached BABYLON.AssetContainer instances of the 3 rigged GLB models
 * with lightweight per-palette wardrobe materials for high FPS and visual variety.
 */

import { NPCController } from './librarian.js?v=12.24';

const STORAGE_KEY = 'ublive_npc_missions_v1';

// ─── Distinct Campus Wardrobe Palettes ────────────────────────────────────────
const PALETTES = {
  ub_polo_maroon: {
    top:   [0.95, 0.95, 0.96], // Crisp white UB polo
    trim:  [0.52, 0.07, 0.13], // UB maroon accent
    pants: [0.14, 0.16, 0.22], // Dark navy slacks
    hair:  [0.07, 0.06, 0.07],
    skin:  [0.91, 0.76, 0.67],
  },
  cs_navy: {
    top:   [0.12, 0.20, 0.38], // Navy CS hoodie / shirt
    trim:  [0.88, 0.90, 0.94],
    pants: [0.16, 0.17, 0.20],
    hair:  [0.06, 0.05, 0.06],
    skin:  [0.87, 0.71, 0.61],
  },
  nursing_white: {
    top:   [0.97, 0.98, 0.99], // Crisp nursing clinical white
    trim:  [0.16, 0.42, 0.56],
    pants: [0.18, 0.22, 0.28],
    hair:  [0.14, 0.09, 0.07],
    skin:  [0.93, 0.79, 0.70],
  },
  sage_cardigan: {
    top:   [0.24, 0.44, 0.34], // Sage-green knit cardigan
    trim:  [0.95, 0.93, 0.87],
    pants: [0.18, 0.19, 0.22],
    hair:  [0.24, 0.14, 0.09],
    skin:  [0.92, 0.77, 0.68],
  },
  ochre_sweater: {
    top:   [0.78, 0.55, 0.16], // Warm golden-ochre pullover
    trim:  [0.96, 0.95, 0.92],
    pants: [0.22, 0.20, 0.18],
    hair:  [0.08, 0.07, 0.07],
    skin:  [0.85, 0.69, 0.58],
  },
  varsity_maroon: {
    top:   [0.48, 0.08, 0.14], // UB burgundy varsity sweater
    trim:  [0.94, 0.76, 0.20],
    pants: [0.15, 0.17, 0.23],
    hair:  [0.08, 0.06, 0.06],
    skin:  [0.89, 0.74, 0.64],
  },
  faculty_slate: {
    top:   [0.22, 0.31, 0.44], // Faculty slate-blue blazer
    trim:  [0.95, 0.95, 0.96],
    pants: [0.14, 0.15, 0.18],
    hair:  [0.15, 0.13, 0.13],
    skin:  [0.88, 0.73, 0.63],
  },
  law_charcoal: {
    top:   [0.20, 0.21, 0.25], // Formal charcoal law coat
    trim:  [0.96, 0.96, 0.97],
    pants: [0.12, 0.13, 0.15],
    hair:  [0.06, 0.06, 0.07],
    skin:  [0.90, 0.75, 0.66],
  },
  arch_teal: {
    top:   [0.14, 0.42, 0.46], // Deep teal campus polo
    trim:  [0.95, 0.94, 0.89],
    pants: [0.17, 0.18, 0.21],
    hair:  [0.22, 0.13, 0.09],
    skin:  [0.91, 0.77, 0.68],
  },
  heritage_brown: {
    top:   [0.44, 0.28, 0.18], // Warm espresso cardigan
    trim:  [0.95, 0.92, 0.85],
    pants: [0.16, 0.15, 0.16],
    hair:  [0.12, 0.08, 0.06],
    skin:  [0.86, 0.70, 0.60],
  },
};

// ─── Interactive Area NPCs (12 Areas Across 1F & 2F — Conversation + XP Mission) ─
export const AREA_NPCS = [
  {
    id: 'area_lobby_ambassador',
    name: 'Trisha Mendoza',
    role: 'Student Library Ambassador',
    area: 'Lobby & Pop-Up Exhibits',
    sectionIds: ['lobby', 'periodicals'],
    badgeIcon: '🏛️',
    file: 'librarian_female2_v2.glb',
    palette: 'ub_polo_maroon',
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
    palette: 'cs_navy',
    floor: 0,
    x: -15.955,
    z: 13.05,
    lookAt: [-15.955, 11.45],
    isSeated: true,
    pose: 'reading',
    bookColor: [0.14, 0.28, 0.52],
    greeting: [
      'Oh, hi! We are rehearsing our software engineering capstone presentation here in <strong>Discussion Room 1</strong>.',
      'This glass-enclosed room lets UB study groups brainstorm together without disturbing quiet readers outside.',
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
    palette: 'arch_teal',
    floor: 0,
    x: -7.25,
    z: 9.35,
    lookAt: [-8.30, 10.65],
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
    palette: 'sage_cardigan',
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
    palette: 'law_charcoal',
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
    palette: 'nursing_white',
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
    palette: 'heritage_brown',
    floor: 0,
    x: -1.65,
    z: 14.60,
    lookAt: [-1.85, 16.00],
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
    floor: 0,
    x: -4.55,
    z: 14.45,
    lookAt: [-4.65, 16.00],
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
    palette: 'varsity_maroon',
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
    palette: 'ub_polo_maroon',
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
    sectionIds: ['gen_circulation', 'faculty_reading', 'museum'],
    badgeIcon: '📖',
    file: 'librarian_v2.glb',
    palette: 'varsity_maroon',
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
    sectionIds: ['discussion_room', 'storage', 'faculty_reading'],
    badgeIcon: '✏️',
    file: 'librarian_male_v2.glb',
    palette: 'varsity_maroon',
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

  // Ground Floor — Discussion Room 1 Classmates (discussing & reading with Carlo!)
  { id: 'r_dr1_1',  floor: 0, x: -15.30, z: 10.55, lookAt: [-15.955, 10.55], file: 'librarian_female2_v2.glb', palette: 'ochre_sweater', pose: 'reading', bookColor: [0.58, 0.16, 0.20] },
  { id: 'r_dr1_2',  floor: 0, x: -16.61, z: 11.45, lookAt: [-15.955, 11.45], file: 'librarian_male_v2.glb',    palette: 'sage_cardigan', pose: 'reading', bookColor: [0.16, 0.36, 0.46] },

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

  // Second Floor — East Golden-Oak Reading Wing (12 lively tables: sleeping, laptops, writing, phone, reading!)
  { id: 'r_2f_e_fg1', floor: 1, x: 12.60, z: 20.48, lookAt: [12.60, 19.70], file: 'librarian_male_v2.glb',    palette: 'cs_navy',        pose: 'sleeping' },
  { id: 'r_2f_e_fg2', floor: 1, x: 12.60, z: 18.92, lookAt: [12.60, 19.70], file: 'librarian_female2_v2.glb', palette: 'ub_polo_maroon', pose: 'laptop' },
  { id: 'r_2f_e_fg3', floor: 1, x: 15.65, z: 18.92, lookAt: [15.65, 19.70], file: 'librarian_male_v2.glb',    palette: 'sage_cardigan',  pose: 'writing' },
  { id: 'r_2f_e_r2a', floor: 1, x: 12.60, z: 16.42, lookAt: [12.60, 17.20], file: 'librarian_female2_v2.glb', palette: 'nursing_white',  pose: 'reading',  bookColor: [0.54, 0.14, 0.20] },
  { id: 'r_2f_e_r2b', floor: 1, x: 13.38, z: 17.98, lookAt: [13.38, 17.20], file: 'librarian_male_v2.glb',    palette: 'varsity_maroon', pose: 'phone' },
  { id: 'r_2f_e_r2c', floor: 1, x: 15.65, z: 17.98, lookAt: [15.65, 17.20], file: 'librarian_female2_v2.glb', palette: 'ochre_sweater',  pose: 'sleeping' },
  { id: 'r_2f_e1',    floor: 1, x: 12.60, z: 15.48, lookAt: [12.60, 14.70], file: 'librarian_female2_v2.glb', palette: 'arch_teal',      pose: 'reading',  bookColor: [0.54, 0.14, 0.20] },
  { id: 'r_2f_e_r3b', floor: 1, x: 15.65, z: 13.92, lookAt: [15.65, 14.70], file: 'librarian_male_v2.glb',    palette: 'law_charcoal',   pose: 'laptop' },
  { id: 'r_2f_e_r4a', floor: 1, x: 12.60, z: 12.98, lookAt: [12.60, 12.20], file: 'librarian_female2_v2.glb', palette: 'heritage_brown', pose: 'writing' },
  { id: 'r_2f_e_r4b', floor: 1, x: 15.65, z: 12.98, lookAt: [15.65, 12.20], file: 'librarian_male_v2.glb',    palette: 'ub_polo_maroon', pose: 'reading',  bookColor: [0.14, 0.30, 0.48] },
  { id: 'r_2f_e_r5a', floor: 1, x: 12.60, z:  8.92, lookAt: [12.60,  9.70], file: 'librarian_female2_v2.glb', palette: 'sage_cardigan',  pose: 'sleeping' },
  { id: 'r_2f_e_r6b', floor: 1, x: 15.65, z:  7.98, lookAt: [15.65,  7.20], file: 'librarian_male_v2.glb',    palette: 'arch_teal',      pose: 'laptop' },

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

// ─── Material Tinting Cache (Fast Shared Palette Materials) ───────────────────
function applyPaletteToMeshes(scene, meshes, paletteKey, matCache) {
  const pal = PALETTES[paletteKey];
  if (!pal) return;

  const setColor = (mat, rgb) => {
    const col = new BABYLON.Color3(rgb[0], rgb[1], rgb[2]);
    if ('albedoColor' in mat && mat.albedoColor !== undefined) {
      mat.albedoColor = col;
    } else if ('diffuseColor' in mat) {
      mat.diffuseColor = col;
    }
  };

  const recolorMat = (origMat) => {
    if (!origMat || !origMat.name) return origMat;
    const n = origMat.name;
    let targetRGB = null;

    if (/UB_MaroonDark/i.test(n)) {
      targetRGB = pal.top.map(v => Math.max(0.04, v * 0.75));
    } else if (/UB_Maroon/i.test(n)) {
      targetRGB = pal.top;
    } else if (/Shirt_Pure/i.test(n)) {
      targetRGB = pal.trim;
    } else if (/Pants_Charcoal|Tights_Fem/i.test(n)) {
      targetRGB = pal.pants;
    } else if (/Hair_/i.test(n)) {
      targetRGB = pal.hair;
    } else if (/Skin_Smooth/i.test(n)) {
      targetRGB = pal.skin;
    } else if (/Skin_Shade/i.test(n)) {
      targetRGB = pal.skin.map(v => Math.max(0.1, v * 0.90));
    }

    if (!targetRGB) return origMat;

    const cacheKey = `${paletteKey}__${n}`;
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

  for (const m of meshes) {
    if (!m.material) continue;
    if (Array.isArray(m.material.subMaterials)) {
      const multiKey = `${paletteKey}__multi__${m.material.name}`;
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
export async function initLibraryPopulation(scene, groundFloor, secondFloorInterior) {
  const containerCache = new Map();
  const matCache = new Map();
  const interactiveControllers = [];
  const animatedReaders = [];
  const animatedMarkers = [];

  try {
    // Pre-fetch the 3 unique GLB asset containers in parallel (only 3 HTTP requests total!)
    const uniqueFiles = [...new Set([
      ...AREA_NPCS.map(n => n.file),
      ...AMBIENT_READERS.map(r => r.file),
    ])];
    if (typeof BABYLON.SceneLoader?.LoadAssetContainerAsync === 'function') {
      await Promise.all(uniqueFiles.map(async file => {
        const c = await BABYLON.SceneLoader.LoadAssetContainerAsync('./assets/models/', file, scene);
        containerCache.set(file, c);
      }));
    }

    // 1. Spawn all 12 Interactive Area NPCs (Conversation + Slight XP Mission)
    for (const cfg of AREA_NPCS) {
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
      collider.checkCollisions = !cfg.isSeated; // Seated NPCs sit on chairs without blocking aisles
      collider.ellipsoid = new BABYLON.Vector3(0.30, 0.84, 0.30);
      collider.metadata = { type: 'npc', npcId: cfg.id };
      collider.isPickable = true;

      const { root, meshes, skeletons, animationGroups } = await instantiateCharacter(scene, cfg.file, cfg.id, containerCache);
      root.parent = collider;
      root.position = new BABYLON.Vector3(0, cfg.isSeated ? -0.70 : -0.90, 0);
      root.rotationQuaternion = null;
      root.rotation = new BABYLON.Vector3(0, 0, 0);

      applyPaletteToMeshes(scene, meshes, cfg.palette, matCache);
      meshes.forEach(m => {
        m.metadata = { type: 'npc', npcId: cfg.id };
        m.isPickable = true;
        m.checkCollisions = false;
      });

      let boneNodes = null;
      let onAttentionPose = null;
      if (cfg.isSeated) {
        animationGroups.forEach(ag => ag.stop());
        boneNodes = collectBoneNodes(root, skeletons);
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

      const missionDone = isNpcMissionCompleted(cfg.mission?.id);
      const marker = createMissionMarker(scene, collider, cfg.id, cfg.isSeated, missionDone);
      animatedMarkers.push({ marker, collider, phase: animatedMarkers.length * 0.9 });

      const controller = new NPCController(collider, root, cfg.name, {
        floor: cfg.floor,
        waypoints: [],
        isSeated: Boolean(cfg.isSeated),
        homeYaw,
        npcData: cfg,
        onAttentionPose,
        onMissionCompleteVisual: (done) => marker.setCompleted(done),
      }, animationGroups, scene);

      interactiveControllers.push(controller);
    }

    // 2. Spawn all Ambient Seated Readers & Computer Users (Zero [E] prompt clutter!)
    for (let idx = 0; idx < AMBIENT_READERS.length; idx++) {
      const rCfg = AMBIENT_READERS[idx];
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
      applyPaletteToMeshes(scene, meshes, rCfg.palette, matCache);
      meshes.forEach(m => {
        m.isPickable = false;
        m.checkCollisions = false;
      });

      const boneNodes = collectBoneNodes(root, skeletons);
      const pose = rCfg.pose || 'reading';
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

    // 3. Single shared lightweight animation observer for gentle library-life motion & floating markers
    let elapsed = 0;
    scene.onBeforeRenderObservable.add(() => {
      const engine = scene.getEngine();
      const rawDt = engine ? engine.getDeltaTime() / 1000 : 0.016;
      elapsed += Math.min(rawDt > 0 ? rawDt : 0.016, 0.05);

      for (const item of animatedMarkers) {
        if (item.collider.isEnabled && !item.collider.isEnabled(true)) continue;
        item.marker.mesh.position.y = item.marker.baseY + Math.sin(elapsed * 2.6 + item.phase) * 0.04;
      }

      for (const rd of animatedReaders) {
        if (rd.seatNode.isEnabled && !rd.seatNode.isEnabled(true)) continue;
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
