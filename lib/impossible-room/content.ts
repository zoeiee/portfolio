/** User-supplied copy. Keep facts, numbers and the distinction between career
 * direction and independent academic interests here, rather than in the UI. */
export type RoomObjectId = "mirror" | "desk" | "bookshelf" | "frame" | "window" | "door";
export const ROOM_INVITATION = "Click on the most glowing object.";
export type StoryChapter = {
  id: RoomObjectId;
  object: string;
  theme: string;
  heading: string;
  paragraphs: string[];
  index?: { heading: string; items: string[] }[];
  record?: { institution: string; degree: string; dates: string; cgpa: string; semesters: string[] };
};

export const CHAPTERS: readonly StoryChapter[] = [
  {
    id: "mirror", object: "Mirror", theme: "Who I am", heading: "Hi, I'm Aditi.",
    paragraphs: [
      "I'm Aditi Jha, an engineering undergraduate in India, particularly fond of mathematics, programming and data.",
      "I enjoy working with numbers, finding patterns and understanding what the data is telling me. To me, analysis is a natural extension of how we think — observing, questioning, comparing and drawing conclusions.",
      "My professional interests lie in data and business analytics, particularly in financial technology. I'm interested in using quantitative reasoning and programming to understand business problems and make better-informed decisions.",
    ],
  },
  {
    id: "desk", object: "Desk", theme: "How I think", heading: "A little too fond of numbers.",
    paragraphs: [
      "I think analysis is something we all do naturally. We observe, compare, look for patterns and make decisions, often without even realising it.",
      "I just happen to really enjoy the mathematical side of it.",
      "I like taking something complicated, breaking it down, and seeing what the numbers have to say. Calculus, linear algebra, statistics and probability are subjects I've grown particularly interested in, especially when I get to use them in code.",
      "What interests me most is taking that kind of thinking beyond textbooks and using it to understand real problems, particularly the ones businesses face.",
    ],
  },
  {
    id: "bookshelf", object: "Bookshelf", theme: "Technical knowledge", heading: "Things I've picked up along the way.",
    paragraphs: [],
    index: [
      { heading: "Programming Languages", items: ["Python", "C", "C++", "SQL", "MATLAB"] },
      { heading: "Python Libraries", items: ["NumPy", "Pandas", "Matplotlib", "Seaborn", "Scikit-learn", "Tensor-flow"] },
      { heading: "Technical & Analytical Skills", items: ["Data Structures and Algorithms (DSA)", "Object-Oriented Programming (OOP)", "Data Preprocessing", "Exploratory Data Analysis (EDA)", "Data Visualisation", "Statistical Analysis", "Model Evaluation", "ML Algorithms", "Database Querying", "Data Analysis Workflows", "Business and Financial Analytics"] },
      { heading: "Design Tools", items: ["Figma"] },
    ],
  },
  {
    id: "frame", object: "Picture frame", theme: "Education", heading: "Meanwhile, at university.",
    paragraphs: [
      "I'm pursuing a Bachelor of Technology (B.Tech) at Manipal University Jaipur.",
      "Alongside my engineering coursework, my interests have increasingly focused on mathematics, computation and data.",
    ],
    record: {
      institution: "Manipal University Jaipur", degree: "Bachelor of Technology (B.Tech)", dates: "Class of 2029 | 2025–2029", cgpa: "9.61/10", semesters: ["Semester I — 9.37 SGPA", "Semester II — 9.84 SGPA"],
    },
  },
  {
    id: "window", object: "Window", theme: "Independent interests", heading: "Some things I keep coming back to.",
    paragraphs: [
      "Outside my main academic and career interests, there are two subjects I keep finding myself drawn toward: computational neuroscience and astrophysics.",
      "I find it fascinating that mathematics and computation can help us understand things as different as the human brain and the universe.",
      "I continue exploring both fields through independent study, scientific literature and research papers, and small computational experiments and projects.",
    ],
  },
  {
    id: "door", object: "Door", theme: "Professional direction", heading: "Where I'm headed.",
    paragraphs: [
      "I'm building my career in data and business analytics, with a focus on financial technology.",
      "I enjoy using mathematics, programming and data to understand business problems and what informs a good decision.",
      "My aim as a Data Analyst or Business Analyst is to help organisations interpret their data and make informed business decisions.",
    ],
  },
];

export const CHAPTER_ORDER = CHAPTERS.map(chapter => chapter.id);
export function chapterFor(id: RoomObjectId) { return CHAPTERS.find(chapter => chapter.id === id)!; }
