export interface PeriodicExam {
  id: number;
  name: string;
  listenType: 'tf' | 'fill';
  script: string;
  listenQs: { q: string; ans: string }[];
  langQs: { q: string; opts: string[]; ans: number }[];
  readText: string;
  readQs: { q: string; ans: string }[];
  rewriteQs: { q: string; ans: string[] }[];
  writingPrompt: string;
  wordTarget: string;
}

export const PERIODIC_EXAMS: PeriodicExam[] = [
  {
    id: 1,
    name: 'Đề 1: Giữa HK1 (Unit 1–3)',
    listenType: 'tf',
    script:
      "Hello, I'm Vy. Since January I have walked to school every day. I used to drink soda, but now I drink water. I still go to bed late, so I must change that. My grandfather says I should sleep before eleven.",
    listenQs: [
      { q: '1. Vy walks to school.', ans: 'T' },
      { q: '2. She drinks soda now.', ans: 'F' },
      { q: '3. She sleeps early.', ans: 'F' },
      { q: '4. Her grandfather gives advice.', ans: 'T' },
    ],
    langQs: [
      { q: '1. I ___ this film last night.', opts: ['see', 'saw', 'have seen'], ans: 1 },
      { q: '2. We ___ here since 2022.', opts: ['live', 'lived', 'have lived'], ans: 2 },
      { q: '3. You ___ touch that wire.', opts: ["mustn't", "don't have to", 'should'], ans: 0 },
      { q: '4. The city looks ___.', opts: ['cleanly', 'clean', 'cleaning'], ans: 1 },
      { q: '5. A rule about when to be home is a ___.', opts: ['curfew', 'conflict', 'value'], ans: 0 },
      { q: '6. Buses reduce traffic ___.', opts: ['sensors', 'jams', 'nutrients'], ans: 1 },
      { q: '7. She ___ about a new job right now.', opts: ['is thinking', 'thinks', 'thought of being'], ans: 0 },
      { q: "8. It's a holiday, so we ___ go to school.", opts: ["mustn't", "don't have to", 'must'], ans: 1 },
    ],
    readText:
      'Our town opened a new park last year. Before that, children played in the street. Now families walk there every evening, and older people practise tai chi in the morning. The only problem is litter at weekends.',
    readQs: [
      { q: '1. When did the park open?', ans: 'Last year.' },
      { q: '2. Where did children play before?', ans: 'In the street.' },
      { q: '3. Who practises tai chi?', ans: 'Older people.' },
      { q: '4. What is the problem?', ans: 'Litter at weekends.' },
    ],
    rewriteQs: [
      {
        q: '1. I started swimming in 2021. → I have ___',
        ans: ['I have swum since 2021', 'I have been swimming since 2021', 'swum since 2021', 'been swimming since 2021'],
      },
      {
        q: '2. It is necessary for him to wear a helmet. → He ___',
        ans: ['He has to wear a helmet', 'He must wear a helmet', 'has to wear a helmet', 'must wear a helmet'],
      },
      {
        q: '3. It is a good idea for you to rest. → You ___',
        ans: ['You should rest', 'should rest'],
      },
      {
        q: '4. The food has a delicious smell. → The food smells ___',
        ans: ['The food smells delicious', 'delicious'],
      },
    ],
    writingPrompt: 'Write a paragraph (100–120 words) about three habits for a healthy life.',
    wordTarget: '100–120 từ',
  },
  {
    id: 2,
    name: 'Đề 2: Cuối HK1 (Unit 1–5)',
    listenType: 'fill',
    script:
      'Our club meets on Friday. This month we are collecting bottles to reduce waste. In March, we will join an exchange with students from Thailand. Members need to speak a little English.',
    listenQs: [
      { q: '1. The club meets on ________.', ans: 'friday' },
      { q: '2. They collect ________.', ans: 'bottles' },
      { q: '3. The exchange is in ________.', ans: 'march' },
      { q: '4. The visitors are from ________.', ans: 'thailand' },
    ],
    langQs: [
      { q: '1. ___ English helps you make friends.', opts: ['Speak', 'Speaking', 'Spoken'], ans: 1 },
      { q: '2. ___ by the flood, the road was closed.', opts: ['Damaging', 'Damaged', 'Damage'], ans: 1 },
      { q: '3. He enjoys ___ new food.', opts: ['trying', 'try', 'tried'], ans: 0 },
      { q: '4. Coal is a fossil ___.', opts: ['gas', 'fuel', 'heat'], ans: 1 },
      { q: '5. Viet Nam joined ASEAN in ___.', opts: ['1967', '1995', '2005'], ans: 1 },
      { q: '6. The girls ___ there are volunteers.', opts: ['standing', 'stood', 'stand'], ans: 0 },
      { q: '7. Cutting down forests is called ___.', opts: ['emission', 'drought', 'deforestation'], ans: 2 },
      { q: '8. We are interested in ___ the camp.', opts: ['join', 'to join', 'joining'], ans: 2 },
    ],
    readText:
      "Linh's school started a Green Friday. Students bring reusable bottles and switch off lights at break. After two months, the canteen used far fewer plastic cups. Some students forgot at first, so class monitors made reminder cards.",
    readQs: [
      { q: '1. What do students bring?', ans: 'Reusable bottles.' },
      { q: '2. When do they switch off lights?', ans: 'At break.' },
      { q: '3. What did the canteen use fewer of?', ans: 'Plastic cups.' },
      { q: '4. Why were reminder cards made?', ans: 'Because some students forgot at first.' },
    ],
    rewriteQs: [
      {
        q: '1. To learn about other cultures is fun. → Learning ___',
        ans: ['Learning about other cultures is fun', 'about other cultures is fun'],
      },
      {
        q: '2. Because she felt tired, she went home. → Feeling ___',
        ans: ['Feeling tired, she went home', 'tired, she went home'],
      },
      {
        q: '3. The house was built in 1900. It needs repair. → Built ___',
        ans: ['Built in 1900, the house needs repair', 'in 1900, the house needs repair'],
      },
      {
        q: "4. 'Let's plant trees,' he said. → He suggested ___",
        ans: [
          'He suggested planting trees',
          'planting trees',
          'He suggested that we plant trees',
          'that we plant trees',
        ],
      },
    ],
    writingPrompt: 'Write a paragraph (120–150 words) about ways your school can reduce its carbon footprint.',
    wordTarget: '120–150 từ',
  },
  {
    id: 3,
    name: 'Đề 3: Giữa HK2 (Unit 6–8)',
    listenType: 'tf',
    script:
      'My name is Bao. After finishing school, I want to study cooking. I have visited a vocational college twice. My mother wanted me to go to university, but now she supports my plan. The course lasts two years.',
    listenQs: [
      { q: '1. Bao wants to study cooking.', ans: 'T' },
      { q: '2. He has never visited the college.', ans: 'F' },
      { q: '3. His mother supports him now.', ans: 'T' },
      { q: '4. The course lasts three years.', ans: 'F' },
    ],
    langQs: [
      { q: '1. She was the first ___ the gate.', opts: ['open', 'to open', 'opening'], ans: 1 },
      { q: '2. ___ the form, he posted it.', opts: ['Having signed', 'Sign', 'Signed by'], ans: 0 },
      { q: '3. It was Mai ___ helped me.', opts: ['which', 'who', 'where'], ans: 1 },
      { q: '4. Money given for study is a ___.', opts: ['budget', 'fee', 'scholarship'], ans: 2 },
      { q: '5. We must ___ old temples.', opts: ['preserve', 'damage', 'release'], ans: 0 },
      { q: '6. He admitted ___ late.', opts: ['to be', 'having been', 'been'], ans: 1 },
      { q: '7. Washing dishes is a household ___.', opts: ['chore', 'career', 'craft'], ans: 0 },
      { q: '8. They went to Hue ___ the citadel.', opts: ['for see', 'to see', 'seeing'], ans: 1 },
    ],
    readText:
      'Tam wanted to be more independent. She made a weekly plan, saved part of her pocket money and learned to repair her bicycle. It was the plan that helped her most, because she stopped forgetting homework.',
    readQs: [
      { q: '1. What did Tam want?', ans: 'To be more independent.' },
      { q: '2. What did she learn to repair?', ans: 'Her bicycle.' },
      { q: '3. What helped her most?', ans: 'The weekly plan.' },
      { q: '4. Why did it help?', ans: 'Because she stopped forgetting homework.' },
    ],
    rewriteQs: [
      {
        q: '1. He was the only person who knew. → He was the only person ___',
        ans: ['He was the only person to know', 'to know'],
      },
      {
        q: '2. After she had eaten, she left. → Having ___',
        ans: ['Having eaten, she left', 'eaten, she left'],
      },
      {
        q: '3. My dad cooks dinner. (Câu chẻ) → It is ___',
        ans: ['It is my dad who cooks dinner', 'It is my dad that cooks dinner', 'my dad who cooks dinner', 'my dad that cooks dinner'],
      },
      {
        q: '4. He said he had not locked the door, and he regretted it. → He regretted not ___',
        ans: ['He regretted not having locked the door', 'having locked the door'],
      },
    ],
    writingPrompt: 'Write a paragraph (120–150 words) about your plan after high school.',
    wordTarget: '120–150 từ',
  },
  {
    id: 4,
    name: 'Đề 4: Cuối HK2 (Unit 6–10)',
    listenType: 'fill',
    script:
      'Welcome to our nature centre. It opens at eight. Visitors can see over one hundred kinds of birds. Please do not feed the monkeys. Our volunteers clean the beach every Sunday.',
    listenQs: [
      { q: '1. The centre opens at ________.', ans: 'eight' },
      { q: '2. There are many kinds of ________.', ans: 'birds' },
      { q: '3. Do not feed the ________.', ans: 'monkeys' },
      { q: '4. Volunteers clean the ________.', ans: 'beach' },
    ],
    langQs: [
      { q: '1. ___ it rained, we enjoyed the trip.', opts: ['Despite', 'Although', 'Because of'], ans: 1 },
      { q: '2. You like animals, ___?', opts: ["don't you", 'do you', "aren't you"], ans: 0 },
      { q: '3. A natural home of an animal is its ___.', opts: ['habitat', 'chain', 'campaign'], ans: 0 },
      { q: '4. She was absent ___ illness.', opts: ['because', 'because of', 'so'], ans: 1 },
      { q: '5. Hurting someone online is ___.', opts: ['poverty', 'cyberbullying', 'awareness'], ans: 1 },
      { q: "6. It isn't cold, ___?", opts: ["isn't it", 'is it', 'does it'], ans: 1 },
      { q: '7. The plan is cheap; ___, it works well.', opts: ['moreover', 'although', 'despite'], ans: 0 },
      { q: '8. Which is a compound noun?', opts: ['wildlife', 'quickly', 'protect'], ans: 0 },
    ],
    readText:
      "A youth group noticed that fewer frogs lived near the village pond. They found plastic rubbish and dirty water. With adults' help, they cleaned the area and put up bins. A year later, the frogs began to return.",
    readQs: [
      { q: '1. What did the group notice?', ans: 'Fewer frogs lived near the village pond.' },
      { q: '2. What two problems did they find?', ans: 'Plastic rubbish and dirty water.' },
      { q: '3. Who helped them?', ans: 'Adults.' },
      { q: '4. What happened a year later?', ans: 'The frogs began to return.' },
    ],
    rewriteQs: [
      {
        q: '1. Although he was busy, he helped. → Despite ___',
        ans: ['Despite being busy, he helped', 'being busy, he helped'],
      },
      {
        q: '2. The rain was heavy, so the match stopped. → Because of ___',
        ans: ['Because of the heavy rain, the match stopped', 'the heavy rain, the match stopped'],
      },
      {
        q: '3. People need to protect wildlife. → Wildlife ___',
        ans: ['Wildlife needs to be protected', 'needs to be protected'],
      },
      {
        q: "4. It is Lan's idea. (Câu hỏi đuôi) → It is Lan's idea, ___?",
        ans: ["It is Lan's idea, isn't it", "isn't it"],
      },
    ],
    writingPrompt: 'Write a paragraph (120–150 words) about how teenagers can help protect a local ecosystem.',
    wordTarget: '120–150 từ',
  },
];
