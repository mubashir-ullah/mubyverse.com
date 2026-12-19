const base = import.meta.env.BASE_URL

export type Project = {
  id: string
  name: string
  blurb: string
  year: string
  stack: string
  url?: string
}

export const SITE = {
  name: 'Mubashir',
  fullName: 'Mubashir Ullah',
  jobTitle: 'Freelance Remote Software Developer',
  domain: 'mubyverse.com',
  title: 'The Still Developer',
  /** Soft greeting shown over the cloud loader. */
  loaderGreeting: 'Hello',
  loaderGreetingSub: 'From the hills',
  tagline: 'Developer & Entrepreneur from Chitral, Pakistan',
  /** In-app / brand description (desk experience). */
  description:
    'Portfolio of Mubashir, The Still Developer. A quiet hillside desk with a retro computer, cassette player, Rubik\'s cube, and resume.',
  /** Search / social meta for hire intent. */
  seoTitle: 'Mubashir | Portfolio Website',
  seoDescription:
    'Hire Mubashir, a freelance remote software developer for React, Next.js, Node.js, Python, and product builds. Based in Chitral, Pakistan. Email 1.mubashirullah@gmail.com to start.',
  /** Visible H1 for crawlable hire copy. */
  seoHeading: 'Hire a freelance remote software developer',
  intro:
    'Software developer and entrepreneur based in Chitral, Pakistan. I design and build reliable digital products for startups and teams who need a remote freelance developer.',
  hirePitch:
    'I take on freelance and remote software projects end to end: web apps, AI-assisted tools, learning platforms, and custom product work. You get clear communication, solid engineering, and a partner who ships.',
  /** Production site origin used for Open Graph / absolute asset URLs. */
  url: 'https://mubyverse.com',
  ogImage: `${base}og.jpg`,
  ogImageAbsolute: 'https://mubyverse.com/og.jpg',
  resumeUrl: `${base}Mubashir_Ullah_Resume.pdf`,
  contact: {
    email: '1.mubashirullah@gmail.com',
    github: 'https://github.com/mubashir-ullah',
    linkedin: 'https://www.linkedin.com/in/mubashir-ullah/',
    x: 'https://x.com/mubyverse',
    website: 'https://mubyverse.com',
  },
  skills: [
    'TypeScript',
    'React',
    'Next.js',
    'Node.js',
    'Python',
    'C++',
    'Java',
    'Data Engineering',
    'Three.js',
    'Product design',
    'Systems thinking',
  ],
  service: {
    name: 'Freelance remote software development',
    description:
      'Remote freelance software development for web applications, AI tools, and digital products.',
    areaServed: 'Worldwide',
  },
  projects: [
    {
      id: 'mubyverse',
      name: 'mubyverse.com',
      blurb: 'This interactive portfolio — a hillside desk scene with a working CRT desktop.',
      year: '2026',
      stack: 'React · Three.js · Vite',
      url: 'https://mubyverse.com',
    },
    {
      id: 'burger-hunger',
      name: 'Burger Hunger',
      blurb:
        'Designed and built an ordering site for Burger Hunger, with menu browsing, deals, a cart, delivery, and pickup.',
      year: '2026',
      stack: 'Next.js · React',
      url: 'https://burgerhunger.pk',
    },
    {
      id: 'certify',
      name: 'Certify.App',
      blurb: 'A platform for organizations to create, customize, issue, and manage certificates.',
      year: '2026',
      stack: 'Web App · Certificate Management',
      url: 'https://usecertify.app',
    },
    {
      id: 'chitral-skills-academy',
      name: 'Chitral Skills Academy',
      blurb: 'An Edtech academy platform for delivering digital skills, courses, and learning opportunities.',
      year: '2026',
      stack: 'Startup Founder · Website · Education',
      url: 'https://chitralskillsacademy.com',
    },
    {
      id: 'csa-lms',
      name: 'CSA Learning Management System',
      blurb: 'A learning management system for courses, students, instructors, and academic resources.',
      year: '2026',
      stack: 'LMS · Web App Development',
      url: 'https://lms.chitralskillsacademy.com',
    },
    {
      id: 'mashal',
      name: 'Mashal',
      blurb: 'A youth-led platform connecting people with programs, opportunities, and community initiatives.',
      year: '2026',
      stack: 'Community Platform · Youth Opportunities',
      url: 'https://joinmashal.org',
    },
    {
      id: 'promptly',
      name: 'Promptly',
      blurb: 'A searchable platform for discovering and exploring reusable AI prompts.',
      year: '2026',
      stack: 'Prompt Library · Web App',
      url: 'https://explorepromptly.com',
    },
    {
      id: 'workout-timers',
      name: 'WorkoutTimers.Net',
      blurb: 'A simple workout and training timer for managing exercise intervals and rest periods.',
      year: '2026',
      stack: 'Web App · Fitness Tools',
      url: 'https://workouttimers.net',
    },
    {
      id: 'american-market-booni',
      name: 'americanmarketbooni.com',
      blurb: 'A local marketplace website for the American Market in Booni and surrounding communities.',
      year: '2026',
      stack: 'Website · Community Marketplace',
      url: 'https://americanmarketbooni.com',
    },
    {
      id: 'zirak-hr',
      name: 'Zirak HR',
      blurb: 'A talent and jobs matching platform that connects hiring managers with candidates.',
      year: '2025',
      stack: 'Next.js · React',
    },
    {
      id: 'hotel-booking-chatbot',
      name: 'Hotel Booking Chatbot Widget SaaS',
      blurb: 'A comprehensive SaaS platform for hotels to create and manage intelligent chatbots.',
      year: '2025',
      stack: 'Next.js · React · OpenAI API',
    },
    {
      id: 'uml-diagram-studio',
      name: 'UML Diagram Studio',
      blurb: 'An AI-powered workspace for creating, editing, previewing, and exporting UML diagrams.',
      year: '2025',
      stack: 'Next.js · React · TypeScript · Groq · PlantUML',
      url: 'https://umldiagram.app',
    },
    {
      id: 'text-to-bpmn',
      name: 'Text to BPMN Process and Decision Engine',
      blurb:
        'Final year project: a generative engine that converts natural-language processes and decisions into BPMN workflows.',
      year: '2025',
      stack: 'Python · AI · BPMN · Decision Modeling',
    },
    {
      id: 'hand-gesture-wheelchair',
      name: 'Hand Gestured Wheelchair Driving using AI',
      blurb: 'A real-time assistive system that translates hand gestures into wheelchair motion commands.',
      year: '2025',
      stack: 'Python · MediaPipe · TensorFlow · OpenCV · Raspberry Pi',
    },
    {
      id: 'fake-profile-detector',
      name: 'AI Driven Fake Profile Detector',
      blurb: 'An AI system that analyzes profiles and signals to detect potentially fake or suspicious accounts.',
      year: '2025',
      stack: 'Python · Artificial Intelligence · Machine Learning',
    },
  ] satisfies Project[],
} as const
