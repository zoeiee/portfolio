/** User-supplied copy. Keep facts, numbers and the distinction between career
 * direction and independent academic interests here, rather than in the UI. */
export type RoomObjectId = "mirror" | "desk" | "bookshelf" | "frame" | "window" | "door";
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
      "I'm Aditi Jha, a biotechnology engineering undergraduate with a particular fondness for mathematics, programming and data.",
      "I've always enjoyed working with numbers. There's something incredibly satisfying about taking a complicated problem, breaking it down, finding patterns and understanding what they're telling you.",
      "My professional interests lie in data and business analytics, particularly within financial technology. I'm interested in how mathematical reasoning and computational tools can help businesses understand their performance, identify opportunities and make better decisions.",
      "I also have a strong interest in computational neuroscience and astrophysics — two fields I pursue independently alongside my primary focus on analytics.",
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
      { heading: "Programming languages", items: ["Python", "C", "C++"] },
      { heading: "Python libraries", items: ["NumPy", "pandas", "Matplotlib", "scikit-learn"] },
      { heading: "Mathematical foundations", items: ["Calculus", "Linear algebra", "Probability", "Statistics"] },
      { heading: "Data and introductory machine learning", items: ["Data preprocessing", "Exploratory data analysis", "Data visualisation", "Regression models", "Introductory classification", "Train/test splitting", "Feature scaling", "Model evaluation"] },
      { heading: "Currently developing", items: ["SQL and database querying", "Business and financial analytics", "More advanced data analysis workflows"] },
    ],
  },
  {
    id: "frame", object: "Picture frame", theme: "Education", heading: "Meanwhile, at university.",
    paragraphs: [
      "I'm pursuing a Bachelor of Technology in Biotechnology at Manipal University Jaipur.",
      "My coursework introduced me to engineering from a biological perspective, while my interests have increasingly focused on mathematics, computation and data.",
    ],
    record: {
      institution: "Manipal University Jaipur", degree: "B.Tech — Biotechnology", dates: "Class of 2029 | 2025–2029", cgpa: "9.61/10", semesters: ["Semester I: 9.37 SGPA", "Semester II: 9.84 SGPA"],
    },
  },
  {
    id: "window", object: "Window", theme: "Independent interests", heading: "Some things I keep coming back to.",
    paragraphs: [
      "Outside my main academic and career interests, there are two subjects I keep finding myself drawn toward: computational neuroscience and astrophysics.",
      "I find it fascinating that mathematics and computation can help us understand things as different as the human brain and the universe.",
      "I continue exploring both fields through independent study, scientific literature and computational experiments.",
    ],
  },
  {
    id: "door", object: "Door", theme: "Professional direction", heading: "Where I'm headed.",
    paragraphs: [
      "I'm building my career in data and business analytics, with a particular focus on financial technology.",
      "What interests me is the entire analytical process: understanding a problem, working with the data, identifying what matters and turning the findings into decisions that actually make a difference.",
      "I'm particularly drawn to financial technology, where quantitative thinking, business understanding and programming come together.",
      "My focus is on developing the technical depth and practical experience to contribute meaningfully in data analytics and business analytics roles.",
    ],
  },
];

export const CHAPTER_ORDER = CHAPTERS.map(chapter => chapter.id);
export function chapterFor(id: RoomObjectId) { return CHAPTERS.find(chapter => chapter.id === id)!; }
