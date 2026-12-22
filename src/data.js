/**
 * Single editable source of truth for Ishlok Shukla's portfolio.
 * Contains ONLY real, verified details provided by Ishlok Shukla.
 */

export const PORTFOLIO_ASSETS = {
  heroCharacter: '/src/assets/images/hero_developer_character_1797875536838.jpg',
  heroRobot: '/src/assets/images/hero_robot_companion_1797875540449.jpg',
  heroCity: '/src/assets/images/hero_city_backdrop_1797875541363.jpg',
  aboutLaptop: '/src/assets/images/about_laptop_3d_1797875540363.jpg',
  projectInkloom: '/src/assets/images/project_inkloom_visual_1797875540451.jpg',
};

export const PROFILE = {
  brandMonogram: 'IS',
  name: 'Ishlok Shukla',
  firstName: 'Ishlok',
  lastName: 'Shukla',
  headlinePrefix: "Hi, I'm",
  headlineRoleTop: 'Aspiring',
  headlineRoleBottom: 'Full-Stack Developer',
  titleLine: 'Java | Python | Web Development | DSA Learner',
  phone: '+91 8765873998',
  phoneHref: 'tel:+918765873998',
  email: 'ishlokshukla951@gmail.com',
  emailHref: 'mailto:ishlokshukla951@gmail.com',
  location: 'Shahjahanpur, Uttar Pradesh, India',
  linkedIn: 'https://linkedin.com/in/ishlok-shukla-803803411',
  gitHub: 'https://github.com/ishlokshukla951-source',
  resumePath: '/assets/aistudio/ISHLOK_RESUME_951_CONFIRM__1__02a1941b.pdf',
  resumeFileName: 'Ishlok_Shukla_Resume.pdf',
  summaryShort:
    'First-year B.Tech Computer Science and Engineering student at Invertis University with a strong interest in Full-Stack Development and Software Engineering. Building foundations in Java, Python, DSA, and Web Development.',
  summaryFull:
    'First-year B.Tech Computer Science and Engineering student at Invertis University with a strong interest in Full-Stack Development and Software Engineering. Building foundational knowledge in Java, Python, Data Structures and Algorithms, and Web Development. Completed a 31-day Python Development Virtual Internship at QSkill and earned certifications from IBM and Google in Python, Data Science, Prompt Engineering, and AI Fundamentals. Experienced in developing project concepts, working on AI-powered web applications, and participating in team-based innovation initiatives.',
  careerObjective:
    'To build a successful career in Software Development and Full-Stack Engineering by continuously improving my programming skills, working on innovative projects, gaining practical industry experience, and contributing to impactful technology solutions.',
  declaration:
    'I hereby declare that the information provided above is true and accurate to the best of my knowledge.',
  copyrightYear: 2026,
};

export const NAV_LINKS = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'skills', label: 'Skills', href: '#skills' },
  { id: 'projects', label: 'Projects', href: '#projects' },
  { id: 'experience', label: 'Experience', href: '#experience' },
  { id: 'contact', label: 'Contact', href: '#contact' },
];

export const STATS_BAR = [
  {
    id: 'projects',
    numericTarget: 2,
    suffix: '',
    headline: '2 Projects',
    detail: 'Web Applications',
  },
  {
    id: 'certifications',
    numericTarget: 5,
    suffix: '',
    headline: '5 Certifications',
    detail: 'IBM • Google • Microsoft',
  },
  {
    id: 'education',
    numericTarget: null,
    suffix: '',
    headline: 'B.Tech CSE',
    detail: 'First Year, Invertis University',
  },
  {
    id: 'internship',
    numericTarget: 31,
    suffix: '-Day',
    headline: '31-Day Python Internship',
    detail: 'QSkill',
  },
];

export const SKILL_CATEGORIES = [
  {
    id: 'languages',
    title: 'Programming Languages',
    items: [
      { id: 'java', name: 'Java', category: 'Programming Languages', accent: 'orange' },
      { id: 'python', name: 'Python', category: 'Programming Languages', accent: 'blue' },
    ],
  },
  {
    id: 'web',
    title: 'Web Development',
    items: [
      { id: 'html', name: 'HTML', category: 'Web Development', accent: 'orange' },
      { id: 'css', name: 'CSS', category: 'Web Development', accent: 'blue' },
      {
        id: 'javascript',
        name: 'JavaScript (Basic)',
        category: 'Web Development',
        accent: 'amber',
      },
    ],
  },
  {
    id: 'core-cs',
    title: 'Core Computer Science',
    items: [
      {
        id: 'dsa-java',
        name: 'Data Structures and Algorithms using Java',
        shortName: 'DSA using Java',
        category: 'Core Computer Science',
        accent: 'violet',
      },
    ],
  },
  {
    id: 'tools',
    title: 'Developer Tools',
    items: [
      { id: 'git', name: 'Git', category: 'Developer Tools', accent: 'orange' },
      { id: 'github', name: 'GitHub', category: 'Developer Tools', accent: 'blue' },
    ],
  },
  {
    id: 'ai',
    title: 'Artificial Intelligence',
    items: [
      {
        id: 'ai-fundamentals',
        name: 'AI Fundamentals',
        category: 'Artificial Intelligence',
        accent: 'blue',
      },
      {
        id: 'prompt-engineering',
        name: 'Prompt Engineering',
        category: 'Artificial Intelligence',
        accent: 'violet',
      },
    ],
  },
];

export const ALL_SKILLS = SKILL_CATEGORIES.flatMap((group) => group.items);

export const PROJECTS = [
  {
    id: 'inkloom-ai',
    name: 'Inkloom AI',
    subtitle: 'AI-Powered Brand Governance Platform',
    tagline: 'Consistent Content. Confident Publishing.',
    url: 'https://inkloom-ai-by-tech-tashan.vercel.app/',
    image: PORTFOLIO_ASSETS.projectInkloom,
    highlights: [
      'Worked on an AI-powered content governance platform designed to help organisations maintain consistent brand communication.',
      'Focuses on checking content against brand guidelines, approved terminology, messaging, and communication standards.',
      'Identifies content inconsistencies and provides explainable improvement suggestions.',
      'Emphasises human review and approval.',
      'Developed as a mobile-friendly web application concept.',
    ],
  },
  {
    id: 'campus-connect',
    name: 'Campus Connect',
    subtitle: '',
    tagline: '',
    url: 'https://campus-connect-1557.preview.emergentagent.com',
    image: null,
    highlights: [],
  },
];

export const EXPERIENCE = [
  {
    id: 'qskill-python-intern',
    role: 'Python Development Virtual Intern',
    organization: 'QSkill',
    duration: '31 days',
    period: '14 September 2026 – 14 October 2026',
    highlights: [
      'Completed a 31-day virtual internship focused on Python Development.',
      'Gained practical exposure to Python programming and development concepts.',
      'Strengthened foundational programming and problem-solving skills.',
      'Received an Internship Completion Certificate and Letter of Recommendation (LOR).',
    ],
  },
];

export const EDUCATION = [
  {
    id: 'btech',
    degree: 'B.Tech, Computer Science and Engineering',
    institution: 'Invertis University, Bareilly, Uttar Pradesh',
    status: 'Currently pursuing, first year',
  },
  {
    id: 'class-xii',
    degree: 'Senior Secondary (Class XII)',
    institution: 'UP Board (UPMSP), Sanjay Kumar Saraswati Vidya Mandir Inter College',
    status: 'Grade A, 2025',
  },
  {
    id: 'class-x',
    degree: 'High School (Class X)',
    institution: 'UP Board (UPMSP), Sanjay Kumar Saraswati Vidya Mandir Inter College',
    status: 'Grade A, 2023',
  },
];

export const CERTIFICATIONS = [
  {
    id: 'ibm-python-ds',
    title: 'Python for Data Science, AI & Development',
    issuer: 'IBM',
    date: 'August 2026',
    accent: 'blue',
  },
  {
    id: 'google-prompts',
    title: 'Start Writing Prompts like a Pro',
    issuer: 'Google',
    date: 'August 2026',
    accent: 'orange',
  },
  {
    id: 'google-raw-data',
    title: 'Explore Raw Data',
    issuer: 'Google',
    date: 'July 2026',
    accent: 'amber',
  },
  {
    id: 'ibm-ai-fundamentals',
    title: 'AI Fundamentals: Foundations for Understanding AI',
    issuer: 'IBM SkillsBuild',
    date: 'June 2026',
    accent: 'violet',
  },
  {
    id: 'microsoft-frontend',
    title: 'Foundations of Coding Front-End',
    issuer: 'Microsoft',
    date: 'December 2026',
    accent: 'blue',
  },
];

export const EASTER_EGG_PHRASE = 'sudo hire ishlok';
