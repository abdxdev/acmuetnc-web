export interface PastEvent {
  id: string;
  title: string;
  description: string;
  /** ISO date (YYYY-MM-DD) when known, otherwise omitted and `dateLabel` is used */
  date?: string;
  dateLabel: string;
  year: number;
  venue: string;
  category: string;
  image: string;
}

// Ported from the previous ACM UET-NC website (acmuetnc.vercel.app/events).
// The three former "coming soon" entries (Spring Fest, Gamathon 3.0, Codek 3.0)
// are now past; their exact dates were never published, so they carry a year label.
export const PAST_EVENTS: PastEvent[] = [
  {
    id: "spring-fest-2025",
    title: "Spring Fest 2025",
    description:
      "ACM's spring celebration of music, performances, and vibrant campus life.",
    dateLabel: "2025",
    year: 2025,
    venue: "UET NC",
    category: "Entertainment",
    image: "/events/spring-fest-coming-soon.jpg",
  },
  {
    id: "gamathon-3-2025",
    title: "Gamathon 3.0 2025",
    description:
      "The third edition of ACM's inter-university gaming tournaments.",
    dateLabel: "2025",
    year: 2025,
    venue: "CS Department, UET Lahore NC",
    category: "Competition",
    image: "/events/gamethon-coming-soon.png",
  },
  {
    id: "codek-3-2025",
    title: "Codek 3.0 2025",
    description:
      "Team coding competition for UET students to showcase problem-solving skills with certificates and rewards.",
    dateLabel: "2025",
    year: 2025,
    venue: "UET NC",
    category: "Competition",
    image: "/events/codek-coming-soon.jpg",
  },
  {
    id: "campus-to-career",
    title: "From Campus to Career – Your Bridge to the Tech Industry!",
    description:
      "ACM UET NC and Google Developers Club hosted an insightful session with Saad Fareed on must-have skills for entering the tech industry.",
    date: "2025-04-30",
    dateLabel: "30 Apr 2025",
    year: 2025,
    venue: "Seminar Hall, CS Department, UET NC",
    category: "Career",
    image: "/events/from-campus-to-career.webp",
  },
  {
    id: "art-of-game-development",
    title: "The Art of Game Development",
    description:
      "Game development fundamentals, a look at the Unity and Unreal engines, and career opportunities in the industry.",
    date: "2025-01-29",
    dateLabel: "29 Jan 2025",
    year: 2025,
    venue: "Seminar Hall, CS Department, UET NC",
    category: "Workshop",
    image: "/events/art-of-game-development.webp",
  },
  {
    id: "gamathon-2",
    title: "Gamathon 2.0 - The Ultimate Gaming Showdown",
    description:
      "Gaming tournaments including Tekken 8, FIFA 24, PUBG, Chess, Ludo and more.",
    date: "2025-01-29",
    dateLabel: "29 Jan 2025",
    year: 2025,
    venue: "CS Department, UET Lahore NC",
    category: "Competition",
    image: "/events/gamathon-2.webp",
  },
  {
    id: "codek-2",
    title: "CODEK 2.0 Coding Competition",
    description:
      "Team coding competition for UET students to showcase problem-solving skills with certificates and rewards.",
    date: "2024-11-13",
    dateLabel: "13 Nov 2024",
    year: 2024,
    venue: "G19 & G20 Labs, CS Department, UET NC",
    category: "Competition",
    image: "/events/codek-2.jpg",
  },
  {
    id: "frontend-mastery",
    title: "Frontend Mastery with React and Tailwind",
    description:
      "Hands-on workshop on building interactive and responsive websites using React and Tailwind CSS.",
    date: "2024-05-05",
    dateLabel: "5 May 2024",
    year: 2024,
    venue: "Online via Zoom",
    category: "Workshop",
    image: "/events/frontend-mastery.jpg",
  },
  {
    id: "technical-mock-interview",
    title: "Technical Mock Interview with Arbisoft",
    description:
      "Interview preparation with guidance from Tasawar Hussain of Arbisoft.",
    date: "2024-03-01",
    dateLabel: "1 Mar 2024",
    year: 2024,
    venue: "Seminar Hall, Library, UET NC",
    category: "Career",
    image: "/events/technical-mock-interview.webp",
  },
  {
    id: "10-golden-rules",
    title: "10 Golden Rules of Success",
    description:
      "Transformative session with Tabish Mazhar (GM at Avanade and Solutions Architect at Microsoft) on principles of success.",
    date: "2023-12-06",
    dateLabel: "6 Dec 2023",
    year: 2023,
    venue: "UET NC",
    category: "Motivational",
    image: "/events/10-golden-rules.jpg",
  },
  {
    id: "website-development-webinar",
    title: "Website Development Webinar",
    description:
      "Fundamentals of website development with hands-on experience and digital certificates.",
    date: "2023-11-22",
    dateLabel: "22 Nov 2023",
    year: 2023,
    venue: "Seminar Hall, CS Department",
    category: "Workshop",
    image: "/events/website-development.webp",
  },
  {
    id: "github-student-pack",
    title: "GitHub Student Developer Pack Workshop",
    description:
      "How to use GitHub's Student Developer Pack and become a GitHub Campus Expert.",
    date: "2023-10-05",
    dateLabel: "5 Oct 2023",
    year: 2023,
    venue: "Online via Google Meet",
    category: "Workshop",
    image: "/events/github-workshop.webp",
  },
  {
    id: "cybersecurity-ebryx",
    title: "Cybersecurity Seminar with Ebryx",
    description:
      "Session on the importance of cybersecurity, ethical hacking, and career opportunities.",
    date: "2023-09-27",
    dateLabel: "27 Sep 2023",
    year: 2023,
    venue: "Seminar Hall, CS Department",
    category: "Technical",
    image: "/events/cybersecurity-seminar.jpg",
  },
  {
    id: "scientia-spectrum",
    title: "Scientia Spectrum Magazine Launch",
    description:
      "Official launch of the inaugural edition of 'Scientia Spectrum' magazine in collaboration with UET.",
    date: "2023-09-20",
    dateLabel: "20 Sep 2023",
    year: 2023,
    venue: "Transportation Seminar Hall",
    category: "Academic",
    image: "/events/scientia-spectrum.jpg",
  },
  {
    id: "datacamp-session",
    title: "Dive into the World of Data with DataCamp",
    description:
      "How DataCamp can help students acquire data skills and open doors to career opportunities.",
    date: "2023-05-28",
    dateLabel: "28 May 2023",
    year: 2023,
    venue: "Online",
    category: "Workshop",
    image: "/events/datacamp-session.webp",
  },
  {
    id: "graphic-design-seminar",
    title: "Graphic Designing Seminar",
    description:
      "Fundamentals of graphic design and how to create visually compelling content.",
    date: "2023-03-08",
    dateLabel: "8 Mar 2023",
    year: 2023,
    venue: "CS Department",
    category: "Workshop",
    image: "/events/graphic-design-seminar.jpg",
  },
  {
    id: "career-guidance-seminar",
    title: "Career Guidance Seminar with Industry Professionals",
    description:
      "Emerging technologies and career roadmaps with software engineers from Netsol Technologies.",
    date: "2023-02-15",
    dateLabel: "15 Feb 2023",
    year: 2023,
    venue: "UET NC",
    category: "Career",
    image: "/events/career-guidance-seminar.jpg",
  },
  {
    id: "logic-building-seminar",
    title: "Logic Building for Programmers",
    description:
      "Problem-solving logic for programming, with guidance from senior student Zain Shoaib.",
    date: "2023-02-08",
    dateLabel: "8 Feb 2023",
    year: 2023,
    venue: "Seminar Hall, CS Department",
    category: "Technical",
    image: "/events/logic-building-seminar.jpg",
  },
  {
    id: "gaming-competition-2022",
    title: "Gaming Competition",
    description:
      "Gaming competition with multiple game categories and prizes for winners.",
    date: "2022-12-10",
    dateLabel: "10 Dec 2022",
    year: 2022,
    venue: "UET NC",
    category: "Competition",
    image: "/events/gaming-competition.jpg",
  },
  {
    id: "alumni-reunion",
    title: "ACM Alumni Reunion",
    description:
      "Gathering for ACM alumni to reconnect with classmates and faculty, featuring live performances.",
    date: "2022-03-16",
    dateLabel: "16 Mar 2022",
    year: 2022,
    venue: "CS Department, UET NC",
    category: "Social",
    image: "/events/alumni-reunion.jpg",
  },
  {
    id: "mlsa-program",
    title: "Getting Started with MLSA Program",
    description:
      "Guidance session on applying for the Microsoft Learn Student Ambassadors program with Fahad Ashiq.",
    date: "2022-02-26",
    dateLabel: "26 Feb 2022",
    year: 2022,
    venue: "Online via Zoom",
    category: "Career",
    image: "/events/microsoft-learn-student-ambassadors.webp",
  },
  {
    id: "cyber-security-talk",
    title: "Cyber Security Talk",
    description:
      "Session on cyber security domains, ethical hacking, and career paths in information security.",
    date: "2022-01-30",
    dateLabel: "30 Jan 2022",
    year: 2022,
    venue: "UET NC",
    category: "Technical",
    image: "/events/cyber-security-talk.jpg",
  },
  {
    id: "interview-preparation",
    title: "Interview Preparation Workshop",
    description:
      "How to build effective interview strategies and make interviews memorable, with industry guidance.",
    date: "2022-01-15",
    dateLabel: "15 Jan 2022",
    year: 2022,
    venue: "UET NC",
    category: "Career",
    image: "/events/interview-preparation.jpg",
  },
];
