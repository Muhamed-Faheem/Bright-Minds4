export interface GradeConfig {
  grade: string;
  label: string;
  classes: string[];
}

export interface AILessonSection {
  type: "intro" | "explanation" | "example" | "activity";
  title?: string;
  content: string;
}

export interface AILesson {
  id: string;
  subject: "Mathematics" | "Science" | "English" | "GK";
  title: string;
  subtitle: string;
  emoji: string;
  xp: number;
  difficulty: "easy" | "medium" | "hard";
  estimatedMinutes: number;
  content: AILessonSection[];
  funFact: string;
  practiceQuestion: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
  keywords: string[];
}

export const SEED_AI_LESSONS: AILesson[] = [
  {
    id: "al1", subject: "Mathematics", title: "Fractions Are Fun!", subtitle: "Discover halves, quarters, thirds & more",
    emoji: "🍕", xp: 75, difficulty: "medium", estimatedMinutes: 8, keywords: ["fractions", "numerator", "denominator", "half", "quarter"],
    content: [
      { type: "intro", content: "Have you ever shared a pizza with friends? Then you already know fractions! A fraction tells us how many equal parts of a whole we have." },
      { type: "explanation", title: "What Is a Fraction?", content: "A fraction has two numbers:\n\n• TOP number (numerator) = how many parts we HAVE\n• BOTTOM number (denominator) = total EQUAL parts\n\nSo 3/4 means: we have 3 parts out of 4 equal parts." },
      { type: "example", title: "Fractions in Real Life", content: "🍕 Pizza cut into 8 slices → 1 slice = 1/8\n🍫 Half a chocolate bar = 1/2\n⏰ 15 minutes = 1/4 of an hour\n📏 Half a metre = 1/2 m\n🎂 Birthday cake cut into 6 → 2 slices = 2/6 = 1/3" },
      { type: "activity", title: "Try It Out! ✏️", content: "Draw a rectangle. Divide it into 5 equal parts. Colour 3 parts. What fraction did you colour?\n\nAnswer: 3/5 — you coloured 3 out of 5 equal parts!" },
    ],
    funFact: "Ancient Egyptians used fractions over 4,000 years ago — but they only used fractions with 1 on top (like 1/2, 1/3, 1/4). They called them 'unit fractions'!",
    practiceQuestion: {
      question: "A pizza is cut into 8 equal slices. Ahmed eats 3 slices. What fraction of the pizza did he eat?",
      options: ["3/5", "3/8", "5/8", "8/3"], correctIndex: 1,
      explanation: "Ahmed ate 3 slices out of 8 total slices. The fraction is 3/8. The number eaten goes on top (numerator) and the total slices go on the bottom (denominator).",
    },
  },
  {
    id: "al2", subject: "Mathematics", title: "Multiplication Magic", subtitle: "Master the 6, 7 and 8 times tables",
    emoji: "✖️", xp: 100, difficulty: "hard", estimatedMinutes: 10, keywords: ["multiplication", "times tables", "product", "factor"],
    content: [
      { type: "intro", content: "Multiplication is a superpower! Instead of adding the same number over and over, we can multiply to get the answer in one step." },
      { type: "explanation", title: "Why Multiplication?", content: "6 + 6 + 6 + 6 = 24 → slow!\n6 × 4 = 24 → fast! ⚡\n\nMultiplication saves time when we have equal groups.\n• 6 × 7 = 42\n• 7 × 8 = 56\n• 8 × 9 = 72\n\nTip: The order doesn't matter! 6 × 7 = 7 × 6 = 42" },
      { type: "example", title: "Real Life Multiplication", content: "🥚 An egg box has 6 rows of 2 eggs = 6 × 2 = 12 eggs\n🚌 8 buses, each with 7 seats = 8 × 7 = 56 seats\n📦 6 boxes, each with 6 chocolates = 6 × 6 = 36 chocolates\n🌟 7 weeks × 7 days = 7 × 7 = 49 days" },
      { type: "activity", title: "Finger Trick for 9× ✋", content: "Hold out both hands. To multiply 9 × 4:\n1. Fold down your 4th finger\n2. Count fingers LEFT of it = 3\n3. Count fingers RIGHT of it = 6\n4. Put together = 36 ✓\n\nTry 9 × 7: fold finger 7, count 6 left and 3 right = 63!" },
    ],
    funFact: "The biggest multiplication fact most people have to memorise is 12×12=144. But did you know ancient Babylonians memorised multiplication tables all the way up to 60×60?",
    practiceQuestion: {
      question: "A bookshelf has 7 shelves and each shelf holds 8 books. How many books are on the bookshelf?",
      options: ["48", "54", "56", "64"], correctIndex: 2,
      explanation: "7 shelves × 8 books each = 7 × 8 = 56 books. We multiply because we have equal groups (each shelf holds the same number of books).",
    },
  },
  {
    id: "al3", subject: "Mathematics", title: "Area & Perimeter", subtitle: "Measure the world around you",
    emoji: "📐", xp: 75, difficulty: "medium", estimatedMinutes: 9, keywords: ["area", "perimeter", "length", "width", "rectangle", "square"],
    content: [
      { type: "intro", content: "Imagine you want to build a fence around your garden, or put carpet in your bedroom. You need to know about perimeter and area!" },
      { type: "explanation", title: "Perimeter vs Area", content: "📏 PERIMETER = the distance around a shape (like a fence)\n• Rectangle: P = length + width + length + width = 2(l + w)\n• Square: P = 4 × side\n\n📦 AREA = the space inside a shape (like flooring)\n• Rectangle: A = length × width\n• Square: A = side × side" },
      { type: "example", title: "Let's Calculate!", content: "A football pitch is 100m long and 60m wide:\n\n🏃 Perimeter = 2 × (100 + 60) = 2 × 160 = 320 m\n   (This is how far you run around it!)\n\n🌿 Area = 100 × 60 = 6,000 m²\n   (This is how much grass is needed!)" },
      { type: "activity", title: "Measure Your Room! 📏", content: "Ask an adult to help you measure your bedroom:\n• Length = ___ m\n• Width = ___ m\n\nNow calculate:\n• Perimeter = 2 × (length + width) = ___m\n• Area = length × width = ___m²\n\nHow much carpet would you need?" },
    ],
    funFact: "The Great Wall of China has a perimeter of about 21,196 km! If you walked 20 km every day, it would take you almost 3 years to walk its entire length!",
    practiceQuestion: {
      question: "A square garden has sides of 9 metres. What is the area of the garden?",
      options: ["36 m²", "72 m²", "81 m²", "18 m²"], correctIndex: 2,
      explanation: "Area of a square = side × side = 9 × 9 = 81 m². Remember: 9 × 9 is 9 squared, written as 9²!",
    },
  },
  {
    id: "al4", subject: "Mathematics", title: "Decimals Decoded", subtitle: "Numbers between whole numbers",
    emoji: "🔢", xp: 75, difficulty: "medium", estimatedMinutes: 8, keywords: ["decimals", "tenths", "hundredths", "decimal point"],
    content: [
      { type: "intro", content: "Sometimes we need numbers that are between whole numbers. That's where decimals come in! The decimal point separates the whole part from the fraction part." },
      { type: "explanation", title: "Reading Decimals", content: "3.7 is read as 'three point seven'\n• 3 = the whole number part\n• . = the decimal point\n• 7 = 7 tenths (7/10)\n\n2.45 means:\n• 2 = two whole units\n• 4 = 4 tenths\n• 5 = 5 hundredths" },
      { type: "example", title: "Decimals Everywhere!", content: "💰 £3.50 = 3 pounds and 50 pence\n📏 1.5 metres = 1 metre and 50 cm\n⚖️ 2.3 kg = 2 kilograms and 300 grams\n🌡️ 36.6°C = normal body temperature\n🏃 100m race record: 9.58 seconds!" },
      { type: "activity", title: "Order These! 🔢", content: "Put these decimals in order from smallest to largest:\n\n3.2 • 3.02 • 3.22 • 3.20\n\nAnswer: 3.02, 3.2, 3.20, 3.22\n\nTrick: 3.2 = 3.20 — they're the same!" },
    ],
    funFact: "The decimal system we use today was invented by Persian mathematician Muhammad al-Khwarizmi. The word 'algorithm' comes from his name — he was truly one of the greatest mathematicians ever!",
    practiceQuestion: {
      question: "Which decimal is the largest?",
      options: ["4.09", "4.9", "4.19", "4.90"], correctIndex: 1,
      explanation: "4.9 = 4.90 and is the largest. 4.9 means 4 and 9 tenths, while 4.09 means only 4 and 9 hundredths — much smaller! Remember: more tenths = bigger number.",
    },
  },
  {
    id: "al5", subject: "Mathematics", title: "Data & Graphs", subtitle: "Reading and making charts like a data scientist",
    emoji: "📊", xp: 50, difficulty: "easy", estimatedMinutes: 7, keywords: ["bar chart", "pictograph", "tally", "data", "survey"],
    content: [
      { type: "intro", content: "Data is everywhere! Scientists, doctors, and businesses all use data to make decisions. Learning to read graphs is one of the most useful skills you can develop." },
      { type: "explanation", title: "Types of Graphs", content: "📊 BAR CHART: Uses bars to show how much of something there is. Great for comparing!\n\n🖼️ PICTOGRAPH: Uses pictures/symbols to show data. Each symbol might equal 2 or 10 things.\n\n📋 TALLY CHART: Uses marks (like gates: ||||) to count things as you go." },
      { type: "example", title: "Reading a Bar Chart", content: "Imagine a chart showing favourite fruits in Class 4S:\n🍎 Apple: 8 students\n🍌 Banana: 5 students\n🍊 Orange: 12 students\n🍇 Grapes: 3 students\n\nQuestions you can answer:\n• Most popular? Orange (12)\n• Least popular? Grapes (3)\n• Difference between apple & banana? 8-5 = 3" },
      { type: "activity", title: "Be a Data Scientist! 🔬", content: "Survey 10 people in your house/class: What is your favourite season?\n☀️ Summer | 🍂 Autumn | ❄️ Winter | 🌸 Spring\n\nDraw a tally chart, then turn it into a bar chart!\n\nWhat does your data tell you?" },
    ],
    funFact: "Florence Nightingale — famous nurse — was also a brilliant statistician! She created a special circular graph (called a 'polar area diagram') to show how many soldiers were dying from preventable diseases, which changed medicine forever.",
    practiceQuestion: {
      question: "In a pictograph, each 🌟 = 4 students. If there are 5 stars next to 'Reading', how many students chose Reading?",
      options: ["4", "5", "20", "9"], correctIndex: 2,
      explanation: "5 stars × 4 students per star = 5 × 4 = 20 students. Always multiply the number of symbols by the value of each symbol!",
    },
  },
  {
    id: "al6", subject: "Science", title: "States of Matter", subtitle: "Solid, liquid, gas — and even plasma!",
    emoji: "🧊", xp: 75, difficulty: "medium", estimatedMinutes: 8, keywords: ["solid", "liquid", "gas", "matter", "particles", "evaporation"],
    content: [
      { type: "intro", content: "Everything around you — your chair, the water you drink, the air you breathe — is made of matter. Matter exists in different states, and it can change from one state to another!" },
      { type: "explanation", title: "The Three Main States", content: "🧊 SOLID: Particles are packed tightly together. Solids have a definite shape and volume.\nExamples: ice, rock, wood, metal\n\n💧 LIQUID: Particles move around but stay together. Liquids take the shape of their container.\nExamples: water, juice, oil, honey\n\n💨 GAS: Particles spread out to fill any space. Gases have no fixed shape or volume.\nExamples: air, steam, helium (balloons!)" },
      { type: "example", title: "Water Is Amazing!", content: "Water is the only common substance that exists naturally as all three states:\n\n❄️ Solid = Ice (below 0°C)\n💧 Liquid = Water (0°C to 100°C)\n♨️ Gas = Steam / Water Vapour (above 100°C)\n\nWhen liquid water becomes gas: EVAPORATION\nWhen gas becomes liquid: CONDENSATION (like water drops on a cold glass!)" },
      { type: "activity", title: "Investigate! 🔬", content: "Place an ice cube in a glass and watch it:\n1. Start: solid (ice)\n2. At room temperature: melts to liquid (water)\n3. On a hot day: some evaporates to gas\n\nTime how long it takes to melt completely. Does the room temperature affect the speed?" },
    ],
    funFact: "There are actually FOUR states of matter! The fourth is called PLASMA — it's super-hot ionised gas found in stars (including our Sun), lightning bolts, and neon signs!",
    practiceQuestion: {
      question: "When water is heated to 100°C, it changes from a liquid to a gas. What is this process called?",
      options: ["Condensation", "Freezing", "Evaporation", "Melting"], correctIndex: 2,
      explanation: "Evaporation (or boiling) is when a liquid changes into a gas. Condensation is the opposite — when gas changes to liquid. Melting is solid to liquid.",
    },
  },
  {
    id: "al7", subject: "Science", title: "Our Solar System", subtitle: "Explore the planets and beyond",
    emoji: "🪐", xp: 75, difficulty: "medium", estimatedMinutes: 9, keywords: ["planets", "solar system", "orbit", "sun", "gravity", "space"],
    content: [
      { type: "intro", content: "Our Solar System is our cosmic neighbourhood! It consists of the Sun at the centre, 8 planets, dwarf planets, moons, asteroids, and comets — all held together by gravity." },
      { type: "explanation", title: "The 8 Planets (In Order)", content: "My Very Educated Mother Just Served Us Nachos:\n\n☿ Mercury — closest to Sun, no atmosphere, extremely hot AND cold\n♀ Venus — hottest planet, covered in clouds\n🌍 Earth — our home! Has liquid water and life\n♂ Mars — the Red Planet, has the tallest mountain\n♃ Jupiter — largest planet, has the Great Red Spot (a storm!)\n♄ Saturn — beautiful rings made of ice and rock\n♅ Uranus — rotates on its side!\n♆ Neptune — windiest planet (2,000 km/h winds!)" },
      { type: "example", title: "Amazing Planet Facts", content: "🌍 Earth vs Jupiter: Jupiter is 1,300 times the size of Earth!\n⏰ A year on Mercury: only 88 Earth days\n🌡️ Venus is hotter than Mercury (460°C vs 430°C max) because of its thick atmosphere\n🌑 Earth's Moon: 384,000 km away\n💫 Light from Sun to Earth: 8 minutes" },
      { type: "activity", title: "Create a Scale Model! 📏", content: "Use these fruits to model planet sizes:\n☿ Mercury = poppy seed\n♀ Venus = peppercorn\n🌍 Earth = peppercorn (slightly bigger)\n♂ Mars = poppy seed\n♃ Jupiter = orange\n♄ Saturn = tangerine\n♅ Uranus = cherry\n♆ Neptune = cherry (slightly smaller)" },
    ],
    funFact: "If you drove a car at 100 km/h to the Sun, it would take 171 years to arrive! And to the nearest star beyond our Sun? Over 45 million years! Space is ENORMOUS.",
    practiceQuestion: {
      question: "Which planet is the largest in our Solar System?",
      options: ["Saturn", "Earth", "Jupiter", "Uranus"], correctIndex: 2,
      explanation: "Jupiter is the largest planet — it's so big that all other planets could fit inside it! It's 11 times wider than Earth and has at least 95 moons.",
    },
  },
  {
    id: "al8", subject: "Science", title: "Food Chains & Webs", subtitle: "Who eats who in nature?",
    emoji: "🦁", xp: 75, difficulty: "medium", estimatedMinutes: 8, keywords: ["food chain", "producer", "consumer", "predator", "prey", "ecosystem"],
    content: [
      { type: "intro", content: "Everything alive needs energy to survive. Animals get energy by eating other living things. A food chain shows us WHO EATS WHOM in an ecosystem!" },
      { type: "explanation", title: "Producers & Consumers", content: "🌿 PRODUCERS: Plants make their own food from sunlight (photosynthesis). They are ALWAYS at the start of a food chain.\n\n🐛 PRIMARY CONSUMERS: Animals that eat plants (herbivores)\nExamples: rabbits, caterpillars, cows, deer\n\n🦊 SECONDARY CONSUMERS: Animals that eat herbivores (carnivores)\nExamples: fox, snake, hawk\n\n🦁 TERTIARY CONSUMERS: Top predators — at the very top of the chain" },
      { type: "example", title: "A Real Food Chain", content: "Grass → Grasshopper → Frog → Snake → Eagle\n🌿        🦗             🐸       🐍        🦅\n\nProducer  Primary    Secondary  Tertiary  Quaternary\n          Consumer   Consumer   Consumer  Consumer\n\nArrows show the DIRECTION of energy flow: from eaten → to eater" },
      { type: "activity", title: "Build Your Own Food Chain! 🌿", content: "Choose one of these habitats and build a 4-link food chain:\n\n🌊 Ocean: Algae → ? → ? → Shark\n🌲 Forest: Oak tree → ? → ? → Owl\n🌾 Farmland: Wheat → ? → ? → Falcon\n\nHint: Think about what lives in each habitat!" },
    ],
    funFact: "If all the bees disappeared, most food chains would collapse! Bees pollinate over 80% of the world's flowering plants, including many of the fruits and vegetables we eat.",
    practiceQuestion: {
      question: "In this food chain: Grass → Rabbit → Fox — what is the Fox?",
      options: ["A producer", "A primary consumer", "A secondary consumer", "A decomposer"], correctIndex: 2,
      explanation: "The Fox is a secondary consumer because it eats the rabbit, which is a primary consumer (it eats grass). The grass is the producer at the start of the chain.",
    },
  },
  {
    id: "al9", subject: "Science", title: "The Human Body", subtitle: "Your amazing body systems",
    emoji: "🫀", xp: 100, difficulty: "hard", estimatedMinutes: 10, keywords: ["organs", "heart", "lungs", "brain", "skeleton", "digestion"],
    content: [
      { type: "intro", content: "Your body is the most incredible machine ever built! Right now, your heart is beating, your lungs are breathing, your brain is processing, and billions of cells are working — all without you having to think about it!" },
      { type: "explanation", title: "Key Body Systems", content: "🦴 SKELETAL: 206 bones support and protect your body\n💪 MUSCULAR: Over 600 muscles help you move\n🫀 CIRCULATORY: Heart pumps blood to carry oxygen everywhere\n🫁 RESPIRATORY: Lungs take in oxygen and release CO₂\n🧠 NERVOUS: Brain and nerves control everything\n🍽️ DIGESTIVE: Breaks down food for energy\n🛡️ IMMUNE: Fights germs and disease" },
      { type: "example", title: "Amazing Body Facts", content: "💓 Your heart beats ~100,000 times per day\n🏃 Blood travels 19,000 km through your body daily\n🧠 Your brain uses 20% of all your body's energy\n🫁 You breathe about 23,000 times a day\n🦷 Tooth enamel is the HARDEST substance in your body (harder than iron!)\n👁️ You blink ~15 times per minute\n👂 The smallest bone is in your ear (stirrup: 3mm)" },
      { type: "activity", title: "Check Your Pulse! 💓", content: "Find your pulse:\n1. Place 2 fingers on the inside of your wrist\n2. Count heartbeats for 15 seconds\n3. Multiply by 4 = your BPM (beats per minute)\n\nNormal resting heart rate:\n• Children: 70-100 BPM\n• Adults: 60-100 BPM\n\nNow jump for 30 seconds and check again — what happened?" },
    ],
    funFact: "Your small intestine is about 6-7 metres long — that's roughly the height of a 2-storey building! It's coiled up inside your body and is where most of your food digestion and nutrient absorption actually happens.",
    practiceQuestion: {
      question: "Which organ pumps blood around the body?",
      options: ["Liver", "Lungs", "Brain", "Heart"], correctIndex: 3,
      explanation: "The heart is a muscle that pumps blood through the circulatory system. It beats about 100,000 times per day and pumps roughly 7,000 litres of blood daily!",
    },
  },
  {
    id: "al10", subject: "Science", title: "Weather & Climate", subtitle: "Why does it rain and how do clouds form?",
    emoji: "⛅", xp: 50, difficulty: "easy", estimatedMinutes: 7, keywords: ["weather", "clouds", "rain", "temperature", "water cycle", "climate"],
    content: [
      { type: "intro", content: "Look outside — is it sunny, cloudy, or raining? Weather affects everything we do! Scientists who study weather are called meteorologists." },
      { type: "explanation", title: "The Water Cycle", content: "Water constantly moves between the ocean, air, and land:\n\n☀️ EVAPORATION: Sun heats water → becomes water vapour → rises\n\n⬆️ CONDENSATION: Water vapour cools high up → forms clouds\n\n🌧️ PRECIPITATION: Water falls as rain, snow, sleet, or hail\n\n🌊 COLLECTION: Water collects in rivers and oceans → cycle repeats!" },
      { type: "example", title: "Types of Clouds", content: "☁️ CUMULUS: Fluffy, white, flat-bottomed clouds. Usually means fair weather!\n\n🌧️ CUMULONIMBUS: Giant storm clouds — brings heavy rain and thunder\n\n🌫️ STRATUS: Low, grey, blanket-like clouds — drizzle or overcast skies\n\n❄️ CIRRUS: High, thin, wispy clouds made of ice crystals — fair but change coming" },
      { type: "activity", title: "Cloud Watching Journal ☁️", content: "Over the next 3 days, go outside and look up:\n• What type of clouds do you see?\n• What was the weather like that day?\n• Did your cloud observation predict the weather correctly?\n\nDraw and label the clouds you see!" },
    ],
    funFact: "A single thundercloud can contain enough water to fill 100 Olympic swimming pools! Lightning heats the air around it to 30,000°C — that's 5 times hotter than the surface of the Sun!",
    practiceQuestion: {
      question: "What happens to water vapour when it rises and cools high in the atmosphere?",
      options: ["It evaporates", "It condensates into clouds", "It freezes underground", "It becomes rain immediately"], correctIndex: 1,
      explanation: "Condensation happens when water vapour cools and turns back into tiny water droplets, forming clouds. This is the same process you see when a cold glass of water gets water on its outside!",
    },
  },
  {
    id: "al11", subject: "English", title: "Parts of Speech", subtitle: "The building blocks of every sentence",
    emoji: "📖", xp: 75, difficulty: "medium", estimatedMinutes: 9, keywords: ["noun", "verb", "adjective", "adverb", "pronoun", "preposition"],
    content: [
      { type: "intro", content: "Every word in English has a job to do! Learning parts of speech helps you understand how language works and how to write better sentences." },
      { type: "explanation", title: "The Main Parts of Speech", content: "📦 NOUN: A person, place, thing, or idea\n→ teacher, school, happiness, Ahmed\n\n⚡ VERB: An action or state of being\n→ run, think, IS, seems, jumped\n\n🎨 ADJECTIVE: Describes a noun\n→ beautiful, tall, three, colourful\n\n🏃 ADVERB: Describes a verb, adjective, or another adverb\n→ quickly, very, never, extremely\n\n👤 PRONOUN: Replaces a noun\n→ he, she, it, they, we, I, you" },
      { type: "example", title: "Spot the Parts of Speech", content: "\"The CLEVER student quickly read her THICK book.\"\n\n• The = article\n• CLEVER = adjective (describes student)\n• student = noun\n• quickly = adverb (describes 'read')\n• read = verb\n• her = pronoun\n• THICK = adjective (describes book)\n• book = noun" },
      { type: "activity", title: "Word Sorting Challenge! 📝", content: "Sort these words into the correct category:\n\n[purple • run • teacher • happily • she • slowly • garden • beautiful]\n\nNouns: ___\nVerbs: ___\nAdjectives: ___\nAdverbs: ___\nPronouns: ___\n\nAnswer: Nouns: teacher, garden | Verbs: run | Adjectives: purple, beautiful | Adverbs: happily, slowly | Pronouns: she" },
    ],
    funFact: "English has over 170,000 words currently in use, and around 1,000 new words are added to the dictionary every year! The longest word in the dictionary is 'pneumonoultramicroscopicsilicovolcanoconiosis' — a lung disease. Can you say it?",
    practiceQuestion: {
      question: "In the sentence: 'The bright star shines beautifully' — what part of speech is 'beautifully'?",
      options: ["Noun", "Adjective", "Verb", "Adverb"], correctIndex: 3,
      explanation: "Beautifully is an ADVERB because it describes HOW the star shines (the verb). Adverbs often end in -ly and describe verbs, adjectives, or other adverbs.",
    },
  },
  {
    id: "al12", subject: "English", title: "Story Writing Secrets", subtitle: "Craft stories that grab your reader",
    emoji: "✍️", xp: 75, difficulty: "medium", estimatedMinutes: 10, keywords: ["narrative", "plot", "character", "setting", "conflict", "resolution"],
    content: [
      { type: "intro", content: "Every great story started with one person's imagination. Whether you want to write adventure stories, mysteries, or fantasy — the same powerful structure will make your writing shine!" },
      { type: "explanation", title: "Story Structure: BOBLE", content: "📚 BEGINNING: Introduce characters, setting, and 'normal life'\n→ Who? Where? When?\n\n⚡ BUILD-UP: Something changes. The adventure begins!\n→ A problem, a discovery, a challenge\n\n😱 OBSTACLE: The main problem/conflict\n→ The hardest moment — things go wrong!\n\n💡 RESOLUTION: Problem gets solved (or not...)\n→ How does the hero overcome the challenge?\n\n🌅 ENDING: Return to normal — but something has changed\n→ What did the character learn?" },
      { type: "example", title: "Show, Don't Tell! ✨", content: "❌ WEAK: Ahmed was scared.\n✅ STRONG: Ahmed's hands trembled. His heart pounded like a drum, and the cold sweat on his forehead made him shiver.\n\n❌ WEAK: The dog was big.\n✅ STRONG: The dog was enormous — its head reached Ahmed's waist, and its paws were the size of dinner plates.\n\nGood writers SHOW feelings through actions and details!" },
      { type: "activity", title: "Write Your Opening! ✏️", content: "Write the opening 3 sentences of a story using this starter:\n\n\"The old door at the end of the corridor had never been opened — until today.\"\n\nRemember to:\n• Set the scene (where? when?)\n• Introduce a character\n• Create a feeling of mystery\n• Use SHOW, don't TELL!" },
    ],
    funFact: "J.K. Rowling wrote the first Harry Potter book on a broken typewriter! Roald Dahl wrote all his stories in a tiny garden shed. Many famous authors have unusual writing habits — Agatha Christie liked to eat apples while plotting her mysteries!",
    practiceQuestion: {
      question: "In story writing, 'SHOW, DON'T TELL' means...",
      options: [
        "Use pictures instead of words",
        "Describe actions and details that show feelings, not just state them",
        "Always use dialogue",
        "Make your story as short as possible",
      ], correctIndex: 1,
      explanation: "Show, Don't Tell means using specific details, actions, and sensory language to let readers FEEL emotions, rather than just stating 'he was sad' or 'she was excited'. This makes writing vivid and engaging!",
    },
  },
  {
    id: "al13", subject: "English", title: "Poetry in Motion", subtitle: "Rhyme, rhythm, and the music of language",
    emoji: "🎵", xp: 50, difficulty: "easy", estimatedMinutes: 7, keywords: ["poetry", "rhyme", "rhythm", "simile", "metaphor", "alliteration"],
    content: [
      { type: "intro", content: "Poetry is language at its most musical! Poems use rhythm, rhyme, and special word tricks to make language feel magical. You don't have to rhyme to write great poetry!" },
      { type: "explanation", title: "Poetry Techniques", content: "🔤 RHYME: Words that end with the same sound\n→ moon/soon, bright/night, dream/gleam\n\n🎶 RHYTHM: The beat of a poem (like music!)\n→ The RAIN in SPAIN stays MAINLY in the PLAIN\n\n✨ SIMILE: Comparing with 'like' or 'as'\n→ 'The stars are like diamonds scattered on velvet'\n\n🔥 METAPHOR: Saying something IS something else\n→ 'Life is a rollercoaster'\n\n🐍 ALLITERATION: Words starting with same sound\n→ 'Seven silly seals swimming swiftly'" },
      { type: "example", title: "A Mini Poem Analysis", content: "\"I wandered lonely as a cloud\"\n— William Wordsworth\n\n✅ Simile: comparing himself to a cloud (lonely, drifting)\n✅ Rhythm: has a gentle, flowing beat\n✅ Imagery: creates a picture in your mind\n\nJust 6 words create a whole feeling! That's the power of poetry." },
      { type: "activity", title: "Write an Acrostic! 🌟", content: "Write an acrostic poem using the word SCHOOL:\n\nS - ___\nC - ___\nH - ___\nO - ___\nO - ___\nL - ___\n\nEach line must start with that letter and describe something about school. Try to use similes or metaphors!" },
    ],
    funFact: "The oldest poem in the world is 'The Epic of Gilgamesh' written over 4,000 years ago in ancient Mesopotamia (modern Iraq)! It tells the story of a hero's adventure and questions about life and death — still relevant today.",
    practiceQuestion: {
      question: "Which of these is an example of alliteration?",
      options: [
        "The moon rose slowly over the hill",
        "She ran like the wind",
        "Peter Piper picked a peck of pickled peppers",
        "The sun is a golden ball",
      ], correctIndex: 2,
      explanation: "Alliteration is when words close together start with the same sound. 'Peter Piper picked a peck of pickled peppers' repeats the 'p' sound throughout — making it memorable and musical!",
    },
  },
  {
    id: "al14", subject: "English", title: "Power Vocabulary", subtitle: "Unlock the secret of word meanings",
    emoji: "🗝️", xp: 50, difficulty: "easy", estimatedMinutes: 6, keywords: ["vocabulary", "prefix", "suffix", "synonym", "antonym", "context"],
    content: [
      { type: "intro", content: "Words are your most powerful tool! The more words you know, the better you can express yourself and understand others. Today we'll unlock the secret formula for figuring out ANY unfamiliar word." },
      { type: "explanation", title: "Breaking Words Apart", content: "Many English words have three parts:\n\nPREFIX + ROOT + SUFFIX\n\n📌 PREFIX (start): changes meaning\n• un- = not (unhappy = not happy)\n• re- = again (rewrite = write again)\n• dis- = opposite (disagree)\n• mis- = wrongly (misunderstand)\n\n📌 SUFFIX (end): changes word type\n• -ful = full of (beautiful, careful)\n• -less = without (fearless, hopeless)\n• -tion = action/state (action, education)" },
      { type: "example", title: "Word Detective 🔍", content: "Let's decode 'UNFORTUNATE':\n• UN = not\n• FORTUNE = luck/wealth\n• ATE = adjective suffix\n→ Unfortunate = not lucky\n\n'UNBELIEVABLE':\n• UN = not\n• BELIEVE = to accept as true\n• ABLE = capable of\n→ Unbelievable = not able to be believed (amazing!)" },
      { type: "activity", title: "Build a Word Family! 🌳", content: "Start with the root word HELP:\n\n• Help + -ful = ?\n• Help + -less = ?\n• Help + -er = ?\n• un- + Help + -ful = ?\n• self- + Help = ?\n\nAnswers: helpful, helpless, helper, unhelpful, self-help\n\nNow try it with: CARE, HOPE, FEAR" },
    ],
    funFact: "The average adult knows about 20,000-35,000 words. But Shakespeare used over 17,000 different words in his plays — AND he invented about 1,700 of them, including 'bedroom', 'lonely', 'generous', and 'eyeball'!",
    practiceQuestion: {
      question: "What does the prefix 're-' mean in the word 'rewrite'?",
      options: ["Not", "Again", "Before", "Against"], correctIndex: 1,
      explanation: "The prefix 're-' means 'again'. So 'rewrite' means to write again! Other examples: redo (do again), replay (play again), revisit (visit again). Knowing prefixes helps you figure out the meaning of new words!",
    },
  },
  {
    id: "al15", subject: "English", title: "Punctuation Patrol", subtitle: "Full stops, commas, apostrophes and more",
    emoji: "❗", xp: 75, difficulty: "medium", estimatedMinutes: 8, keywords: ["punctuation", "comma", "apostrophe", "speech marks", "question mark", "exclamation mark"],
    content: [
      { type: "intro", content: "Punctuation marks are like traffic signs for reading — they tell you when to stop, pause, or show excitement! Getting punctuation right makes your writing clear and professional." },
      { type: "explanation", title: "Essential Punctuation", content: "🔴 FULL STOP (.): Ends a sentence.\n\n❓ QUESTION MARK (?): Ends a question?\n\n❗ EXCLAMATION MARK (!): Shows strong feeling!\n\n⏸️ COMMA (,): Short pause. Separates items: apples, oranges, and pears.\n\n💬 SPEECH MARKS (\"\"): Show someone is talking.\n→ Ahmed said, \"Let's go!\"\n\n🔗 APOSTROPHE ('): Shows possession or missing letters.\n→ Sara's bag (belongs to Sara)\n→ don't = do not" },
      { type: "example", title: "Commas Save Lives! 😄", content: "Commas make a HUGE difference:\n\n\"Let's eat, Grandma!\" 👵✅ (We're inviting Grandma to eat)\n\"Let's eat Grandma!\" 👵😱 (We're eating Grandma!)\n\nApostrophes matter too:\n\"The dog's food\" (food belonging to one dog) 🐕\n\"The dogs' food\" (food belonging to multiple dogs) 🐕🐕\n\"The dogs are hungry\" (no apostrophe needed!)" },
      { type: "activity", title: "Punctuation Fixer! 🔧", content: "Add correct punctuation to these sentences:\n\n1. ahmed sara and priya went to the park\n2. what time does school start\n3. dont forget your homework said ms johnson\n4. the cats bowl was full\n\nAnswers:\n1. Ahmed, Sara and Priya went to the park.\n2. What time does school start?\n3. \"Don't forget your homework,\" said Ms Johnson.\n4. The cat's bowl was full." },
    ],
    funFact: "The Oxford Comma is a famous debate! It's the comma before 'and' in a list: 'I love my parents, my cat, and my dog.' Without it: 'I love my parents, my cat and my dog' — which implies your cat and dog are your parents!",
    practiceQuestion: {
      question: "Which sentence is punctuated correctly?",
      options: [
        "Ahmed's book is on the table",
        "Ahmeds book is on the table.",
        "Ahmed's book is on the table.",
        "ahmed's book is on the Table.",
      ], correctIndex: 2,
      explanation: "The correct sentence is 'Ahmed's book is on the table.' — with an apostrophe showing possession (the book belongs to Ahmed), a capital letter at the start, and a full stop at the end!",
    },
  },
  {
    id: "al16", subject: "GK", title: "World Geography", subtitle: "Continents, oceans, and amazing places",
    emoji: "🌍", xp: 50, difficulty: "easy", estimatedMinutes: 7, keywords: ["continents", "oceans", "countries", "capital cities", "geography", "map"],
    content: [
      { type: "intro", content: "Our planet Earth is amazing! It's covered in vast oceans, towering mountains, scorching deserts, and lush rainforests. Let's explore our world!" },
      { type: "explanation", title: "7 Continents & 5 Oceans", content: "🌍 THE 7 CONTINENTS:\n• Asia — largest (where India, China, UAE are!)\n• Africa — second largest\n• North America — includes USA, Canada\n• South America — home to Amazon rainforest\n• Antarctica — coldest, covered in ice\n• Europe — smallest populated continent\n• Australia/Oceania — surrounded by ocean\n\n🌊 THE 5 OCEANS:\nPacific (largest) • Atlantic • Indian • Arctic • Southern" },
      { type: "example", title: "Amazing Geography Facts", content: "🏔️ Tallest mountain: Mount Everest (8,849 m) — Asia\n🌊 Deepest ocean point: Mariana Trench (11,000 m) — Pacific\n🏜️ Largest desert: Antarctic Desert (13.9 million km²)!\n🌲 Largest rainforest: Amazon — South America\n🏝️ Largest country: Russia (17 million km²)\n🤏 Smallest country: Vatican City (0.44 km²) — inside Rome!\n👥 Most populous country: India" },
      { type: "activity", title: "Capital City Quiz! 🗺️", content: "Can you name the capital cities?\n\nFrance → ?\nJapan → ?\nBrazil → ?\nAustralia → ?\nEgypt → ?\nUAE → ?\n\nAnswers:\nParis • Tokyo • Brasília • Canberra • Cairo • Abu Dhabi\n\nDid any surprise you? Brasília — not Rio de Janeiro — is Brazil's capital!" },
    ],
    funFact: "Australia is so unique that it's both a country AND a continent! It's also home to 3 of the world's 10 most venomous snakes. But more uniquely — it has more wild camels than any country in the world (including Arabia)!",
    practiceQuestion: {
      question: "Which is the largest ocean in the world?",
      options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"], correctIndex: 3,
      explanation: "The Pacific Ocean is the largest — it covers about 165 million square km, which is larger than all of Earth's land combined! It stretches from Asia and Australia to the Americas.",
    },
  },
  {
    id: "al17", subject: "GK", title: "Space Explorers", subtitle: "Humans in space — past, present, future",
    emoji: "🚀", xp: 75, difficulty: "medium", estimatedMinutes: 8, keywords: ["astronaut", "space", "moon landing", "ISS", "rocket", "gravity"],
    content: [
      { type: "intro", content: "Humans have dreamed of touching the stars since ancient times. In the 20th century, we actually did it! Space exploration has changed everything we know about the universe — and about ourselves." },
      { type: "explanation", title: "Key Space Milestones", content: "1957 🛸 Sputnik 1 (USSR) — first satellite in space\n1961 👨‍🚀 Yuri Gagarin — first human in space (108 min orbit)\n1969 🌙 Neil Armstrong — first person on the Moon\n1971 🏠 First space station (Salyut 1)\n1990 🔭 Hubble Space Telescope launched\n1998 🌍 International Space Station (ISS) construction begins\n2020 🚀 SpaceX Crew Dragon — private rocket to ISS\n2023+ 🌕 Artemis mission — humans back to Moon" },
      { type: "example", title: "Life on the ISS", content: "Astronauts on the ISS experience some extraordinary things:\n\n🌅 See 16 sunrises EVERY DAY (orbit Earth every 90 min!)\n💧 Water comes from recycled sweat and urine (filtered!)\n😴 Sleep in a sleeping bag attached to the wall\n🏋️ Exercise 2 hours daily or muscles waste away\n🥗 Eat specially packaged food (no crumbs — they float!)\n📡 ISS travels at 28,000 km/h — but you feel weightless!" },
      { type: "activity", title: "Design a Mars Habitat! 🔴", content: "If you were to design a habitat for humans on Mars:\n\nMars facts:\n• Temperature: -60°C average\n• No breathable oxygen\n• Dangerous radiation\n• Low gravity (38% of Earth)\n\nYour habitat needs:\n• Power source?\n• Oxygen supply?\n• Radiation protection?\n• Food & water?\n\nDraw and label your design!" },
    ],
    funFact: "Neil Armstrong's famous words — 'That's one small step for man, one giant leap for mankind' — were heard by 600 million people watching on TV. The footprints he left on the Moon are STILL THERE today, perfectly preserved with no wind to disturb them!",
    practiceQuestion: {
      question: "Who was the first human to travel to space?",
      options: ["Neil Armstrong", "Buzz Aldrin", "Yuri Gagarin", "Alan Shepard"], correctIndex: 2,
      explanation: "Yuri Gagarin, a Soviet cosmonaut, became the first human in space on April 12, 1961. He orbited Earth once in 108 minutes in his spacecraft Vostok 1.",
    },
  },
  {
    id: "al18", subject: "GK", title: "Save Our Planet", subtitle: "Environmental science and sustainability",
    emoji: "🌱", xp: 75, difficulty: "medium", estimatedMinutes: 8, keywords: ["environment", "climate change", "recycling", "renewable energy", "pollution", "biodiversity"],
    content: [
      { type: "intro", content: "Earth is the only planet we know with life — and it's in trouble. But here's the good news: WE can help! Even Grade 4 students can make a real difference to the health of our planet." },
      { type: "explanation", title: "Key Environmental Issues", content: "🌡️ CLIMATE CHANGE: Earth is warming because of greenhouse gases (mainly CO₂ from burning fossil fuels)\n→ Causes: floods, droughts, ice melting, sea level rise\n\n♻️ POLLUTION: Land, water, and air pollution harm wildlife\n→ 8 million tonnes of plastic enter oceans EVERY YEAR\n\n🌲 DEFORESTATION: Forests are cut down for farming\n→ 15 billion trees are cut down every year!\n\n🐘 BIODIVERSITY LOSS: Species going extinct faster than ever" },
      { type: "example", title: "Solutions That Work!", content: "💡 RENEWABLE ENERGY:\n☀️ Solar panels convert sunlight to electricity\n🌬️ Wind turbines use wind to generate power\n🌊 Hydropower uses flowing water\n\n♻️ THE 3 Rs:\n• Reduce (use less)\n• Reuse (use it again)\n• Recycle (turn old into new)\n\n🌱 Things YOU can do:\n• Turn off lights you're not using\n• Walk/cycle instead of driving\n• Plant trees\n• Say no to single-use plastic\n• Eat less meat (1 beef burger = 2.5 kg of CO₂!)" },
      { type: "activity", title: "Your Carbon Footprint! 👣", content: "A carbon footprint is the amount of CO₂ your lifestyle produces.\n\nEstimate your footprint:\n• Do you travel by car often? +high\n• Do you eat meat daily? +medium\n• Do you recycle? -low\n• Do you leave devices on standby? +medium\n\nChallenge: For one week, try ONE of these:\n• No single-use plastic\n• Walk instead of getting driven once\n• Turn off all lights when you leave a room" },
    ],
    funFact: "The Great Barrier Reef in Australia is the world's largest living structure — visible from space! But it's under threat from warming oceans. A global movement started by a 15-year-old girl named Greta Thunberg in 2018 sparked millions of people worldwide to demand climate action!",
    practiceQuestion: {
      question: "Which of these is a renewable energy source?",
      options: ["Coal", "Natural Gas", "Oil", "Solar Power"], correctIndex: 3,
      explanation: "Solar power is renewable because it comes from sunlight, which will never run out! Coal, oil, and natural gas are fossil fuels — they take millions of years to form and will eventually run out.",
    },
  },
  {
    id: "al19", subject: "GK", title: "Amazing Scientists", subtitle: "People who changed the world with curiosity",
    emoji: "🔬", xp: 75, difficulty: "medium", estimatedMinutes: 8, keywords: ["scientist", "discovery", "invention", "experiment", "curiosity", "Newton", "Einstein", "Curie"],
    content: [
      { type: "intro", content: "Science is powered by curiosity — asking 'WHY?' and 'HOW?' and never giving up until you find out. Let's meet some of the greatest scientific minds in history, including some you might not know!" },
      { type: "explanation", title: "Great Scientists & Their Discoveries", content: "🍎 Isaac Newton (1643-1727): Discovered GRAVITY when an apple fell from a tree. Also invented calculus!\n\n⚡ Nikola Tesla (1856-1943): Invented AC electricity (powers your home!), radio, and the Tesla coil\n\n☢️ Marie Curie (1867-1934): First woman to win a Nobel Prize! Discovered polonium and radium\n\n🧬 Rosalind Franklin (1920-1958): Her X-ray images revealed the structure of DNA\n\n💡 Ibn Al-Haytham (965-1040): Arab scientist who first explained how we SEE — 600 years before Europe!" },
      { type: "example", title: "The Scientific Method", content: "All scientists follow these steps:\n\n1. 🤔 OBSERVE: Notice something interesting\n2. ❓ QUESTION: Ask WHY or HOW\n3. 💡 HYPOTHESIS: Make a prediction\n4. 🧪 EXPERIMENT: Test your hypothesis\n5. 📊 DATA: Record results carefully\n6. ✅ CONCLUSION: Was your hypothesis correct?\n7. 🔄 REPEAT: Science is always being tested!\n\nFail → Learn → Try Again → SUCCESS!" },
      { type: "activity", title: "Be a Scientist! 🧪", content: "Try this simple experiment:\n\nQUESTION: Does the colour of an object affect how fast it gets warm in sunlight?\n\nHYPOTHESIS: I think ___ coloured objects warm up faster because ___\n\nEXPERIMENT: Put 2 ice cubes — one wrapped in black paper, one in white — in sunlight for 10 minutes.\n\nRecord: Which melted faster?\nConclusion: What does this tell us about colour and heat?" },
    ],
    funFact: "Albert Einstein failed his entrance exam to university the FIRST time he applied! He's now considered the greatest physicist of all time. His brain was even preserved after he died — scientists found it had an unusually large 'inferior parietal lobe', which is linked to mathematical ability!",
    practiceQuestion: {
      question: "Marie Curie was the first woman to win a Nobel Prize. What was she the first person to do?",
      options: [
        "Discover electricity",
        "Win Nobel Prizes in TWO different sciences",
        "Travel to space",
        "Invent the telephone",
      ], correctIndex: 1,
      explanation: "Marie Curie won the Nobel Prize in Physics in 1903 AND in Chemistry in 1911 — making her the first person (not just woman) to win Nobel Prizes in two different scientific fields. Incredible!",
    },
  },
  {
    id: "al20", subject: "GK", title: "World Cultures & Traditions", subtitle: "Celebrating the diversity of our global community",
    emoji: "🌏", xp: 50, difficulty: "easy", estimatedMinutes: 7, keywords: ["culture", "traditions", "festivals", "languages", "diversity", "customs"],
    content: [
      { type: "intro", content: "There are over 8 billion people on Earth, speaking 7,000+ languages, and celebrating thousands of different festivals and traditions. This diversity is one of humanity's greatest treasures!" },
      { type: "explanation", title: "Celebrating Differences", content: "🎊 FESTIVALS AROUND THE WORLD:\n🪔 Diwali (India/globally): Festival of Lights — celebrated by Hindus, Sikhs, Jains\n🌙 Eid al-Fitr (globally): Muslim celebration after Ramadan\n🧧 Chinese New Year: Lanterns, fireworks, dragon dances\n🎄 Christmas (globally): Christian celebration; now worldwide cultural celebration\n🌺 Holi (India): Festival of Colours — welcomes spring\n🕎 Hanukkah (Jewish): Eight nights of candles and celebration" },
      { type: "example", title: "Greetings Around the World", content: "Did you know there are many ways to say hello?\n\n🇬🇧 English: Hello!\n🇸🇦 Arabic: As-salamu alaykum! (Peace be upon you)\n🇫🇷 French: Bonjour!\n🇯🇵 Japanese: Konnichiwa! + bow\n🇮🇳 Hindi: Namaste! + hands together\n🇵🇹 Brazil: Olá!\n🇰🇷 Korean: Annyeonghaseyo!\n🌍 Swahili: Jambo!\n\nGreetings reflect cultural values — peace, respect, and warmth!" },
      { type: "activity", title: "Culture Explorer! 🗺️", content: "Research one tradition from YOUR family or culture:\n• What is it called?\n• When does it happen?\n• Why do people celebrate it?\n• What foods, clothes, or music are involved?\n\nThen research ONE tradition from a different culture to your own.\n\nShare with your class — learning about each other makes us all richer!" },
    ],
    funFact: "There are over 7,000 languages spoken in the world today! But 40% of them are endangered — fewer than 1,000 people speak them. Languages carry entire cultures, histories, and ways of seeing the world. When a language dies, unique knowledge dies with it.",
    practiceQuestion: {
      question: "Diwali is known as the Festival of...",
      options: ["Colours", "Lights", "Harvest", "Water"], correctIndex: 1,
      explanation: "Diwali is the Festival of Lights! It's celebrated by Hindus, Sikhs, and Jains around the world. People light oil lamps (diyas), set off fireworks, exchange sweets, and decorate their homes with rangoli patterns.",
    },
  },
];

export const GRADE_STRUCTURE = [
  { grade: "1", label: "Grade 1", classes: ["1A", "1B"] },
  { grade: "2", label: "Grade 2", classes: ["2A", "2B"] },
  { grade: "3", label: "Grade 3", classes: ["3A", "3B", "3C"] },
  { grade: "4", label: "Grade 4", classes: ["4S", "4A", "4B", "4C"] },
  { grade: "5", label: "Grade 5", classes: ["5A", "5B", "5C"] },
  { grade: "6", label: "Grade 6", classes: ["6A", "6B"] },
];
