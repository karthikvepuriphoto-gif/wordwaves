// WordWaves curriculum: the same 12 units for every language.
// A language file (data/lang/xx.js) gives a translation for each id below.
// To add a language: copy a file in data/lang, translate every id, add it to data/languages.js.

const w = (id, en, emoji, opts = {}) => ({ id, en, emoji, pic: opts.pic ?? true, alt: opts.alt || [] });
const s = (id, en) => ({ id, en });

export const UNITS = [
  {
    id: 'u1', title: 'Say hello', emoji: '👋', color: '#16b3c7',
    words: [
      w('hello', 'hello', '👋', { pic: false, alt: ['hi'] }),
      w('goodbye', 'goodbye', '🚶', { pic: false, alt: ['bye', 'good bye'] }),
      w('thanks', 'thank you', '🙏', { pic: false, alt: ['thanks', 'thankyou'] }),
      w('please', 'please', '🤲', { pic: false }),
      w('yes', 'yes', '✅', { pic: false }),
      w('no', 'no', '❌', { pic: false }),
      w('sorry', 'sorry', '😔', { pic: false, alt: ['excuse me', 'i am sorry'] }),
      w('friend', 'friend', '🧑‍🤝‍🧑', { pic: false }),
      w('good_morning', 'good morning', '🌅', { pic: false }),
      w('good_night', 'good night', '😴', { pic: false, alt: ['goodnight'] }),
    ],
    sentences: [
      s('how_are_you', 'How are you?'),
      s('i_am_fine', 'I am fine.'),
      s('whats_your_name', 'What is your name?'),
      s('my_name', 'My name is Leo.'),
    ],
  },
  {
    id: 'u2', title: 'My family', emoji: '👪', color: '#ff7a59',
    words: [
      w('mother', 'mother', '👩', { alt: ['mom', 'mum', 'mommy', 'mummy'] }),
      w('father', 'father', '👨', { alt: ['dad', 'daddy'] }),
      w('brother', 'brother', '👦', { alt: ['big brother', 'older brother'] }),
      w('sister', 'sister', '👧', { alt: ['big sister', 'older sister'] }),
      w('grandmother', 'grandmother', '👵', { alt: ['grandma', 'granny'] }),
      w('grandfather', 'grandfather', '👴', { alt: ['grandpa'] }),
      w('baby', 'baby', '👶', { alt: ['child'] }),
      w('family', 'family', '👪'),
    ],
    sentences: [
      s('this_is_mother', 'This is my mother.'),
      s('love_family', 'I love my family.'),
      s('have_brother', 'I have a brother.'),
    ],
  },
  {
    id: 'u3', title: 'Numbers 1 to 10', emoji: '🔢', color: '#8b5cf6',
    words: [
      w('one', 'one', '1️⃣', { alt: ['1'] }), w('two', 'two', '2️⃣', { alt: ['2'] }),
      w('three', 'three', '3️⃣', { alt: ['3'] }), w('four', 'four', '4️⃣', { alt: ['4'] }),
      w('five', 'five', '5️⃣', { alt: ['5'] }), w('six', 'six', '6️⃣', { alt: ['6'] }),
      w('seven', 'seven', '7️⃣', { alt: ['7'] }), w('eight', 'eight', '8️⃣', { alt: ['8'] }),
      w('nine', 'nine', '9️⃣', { alt: ['9'] }), w('ten', 'ten', '🔟', { alt: ['10'] }),
    ],
    sentences: [
      s('age', 'I am nine years old.'),
      s('three_friends', 'I have three friends.'),
    ],
  },
  {
    id: 'u4', title: 'Colours', emoji: '🎨', color: '#ef4f7a',
    words: [
      w('red', 'red', '🔴'), w('blue', 'blue', '🔵'), w('green', 'green', '🟢'), w('yellow', 'yellow', '🟡'),
      w('black', 'black', '⚫'), w('white', 'white', '⚪'), w('orange', 'orange', '🟠'), w('pink', 'pink', '🌸', { pic: false }),
      w('purple', 'purple', '🟣', { alt: ['violet'] }), w('brown', 'brown', '🟤'),
    ],
    sentences: [
      s('sky_blue', 'The sky is blue.'),
      s('like_green', 'I like green.'),
      s('apple_red', 'The apple is red.'),
    ],
  },
  {
    id: 'u5', title: 'Animals', emoji: '🐬', color: '#2f9e5b',
    words: [
      w('dog', 'dog', '🐶'), w('cat', 'cat', '🐱'), w('dolphin', 'dolphin', '🐬'), w('fish', 'fish', '🐟'),
      w('bird', 'bird', '🐦'), w('elephant', 'elephant', '🐘'), w('lion', 'lion', '🦁'), w('monkey', 'monkey', '🐵'),
      w('cow', 'cow', '🐮'), w('turtle', 'turtle', '🐢', { alt: ['tortoise'] }),
    ],
    sentences: [
      s('like_dolphins', 'I like dolphins.'),
      s('cat_milk', 'The cat drinks milk.'),
      s('dog_runs', 'The dog runs.'),
    ],
  },
  {
    id: 'u6', title: 'Food and drinks', emoji: '🥭', color: '#f59e0b',
    words: [
      w('water', 'water', '💧'), w('milk', 'milk', '🥛'), w('rice', 'rice', '🍚'), w('bread', 'bread', '🍞'),
      w('apple', 'apple', '🍎'), w('banana', 'banana', '🍌'), w('mango', 'mango', '🥭'), w('egg', 'egg', '🥚'),
      w('juice', 'juice', '🧃'), w('ice_cream', 'ice cream', '🍦', { alt: ['icecream'] }),
    ],
    sentences: [
      s('eat_rice', 'I eat rice.'),
      s('drink_water', 'I drink water.'),
      s('hungry', 'I am hungry.'),
      s('want_icecream', 'I want ice cream.'),
    ],
  },
  {
    id: 'u7', title: 'My body', emoji: '🖐️', color: '#e8590c',
    words: [
      w('head', 'head', '🙆'), w('eye', 'eye', '👁️'), w('ear', 'ear', '👂'), w('nose', 'nose', '👃'),
      w('mouth', 'mouth', '👄'), w('hand', 'hand', '✋'), w('foot', 'foot', '🦶', { alt: ['leg'] }), w('hair', 'hair', '💇'),
      w('tooth', 'tooth', '🦷'), w('face', 'face', '🙂'),
    ],
    sentences: [
      s('two_eyes', 'I have two eyes.'),
      s('wash_hands', 'Wash your hands.'),
      s('hair_black', 'My hair is black.'),
    ],
  },
  {
    id: 'u8', title: 'Home and school', emoji: '🏫', color: '#3b82f6',
    words: [
      w('house', 'house', '🏠', { alt: ['home'] }), w('school', 'school', '🏫'), w('book', 'book', '📖'), w('pen', 'pen', '🖊️'),
      w('teacher', 'teacher', '🧑‍🏫'), w('chair', 'chair', '🪑'), w('door', 'door', '🚪'), w('ball', 'ball', '⚽'),
      w('bag', 'bag', '🎒', { alt: ['school bag', 'backpack'] }), w('computer', 'computer', '💻', { alt: ['laptop'] }),
    ],
    sentences: [
      s('go_school', 'I go to school.'),
      s('my_book', 'This is my book.'),
      s('where_bag', 'Where is my bag?'),
    ],
  },
  {
    id: 'u9', title: 'Things I do', emoji: '🏊', color: '#0ea5e9',
    words: [
      w('eat', 'to eat', '🍽️', { pic: false, alt: ['eat', 'eating'] }),
      w('drink', 'to drink', '🥤', { pic: false, alt: ['drink', 'drinking'] }),
      w('go', 'to go', '👉', { pic: false, alt: ['go', 'going'] }),
      w('come', 'to come', '👈', { pic: false, alt: ['come', 'coming'] }),
      w('play', 'to play', '🎮', { pic: false, alt: ['play', 'playing'] }),
      w('read', 'to read', '📚', { pic: false, alt: ['read', 'reading'] }),
      w('write', 'to write', '✍️', { pic: false, alt: ['write', 'writing'] }),
      w('sleep', 'to sleep', '🛌', { pic: false, alt: ['sleep', 'sleeping'] }),
      w('run', 'to run', '🏃', { pic: false, alt: ['run', 'running'] }),
      w('swim', 'to swim', '🏊', { pic: false, alt: ['swim', 'swimming'] }),
    ],
    sentences: [
      s('play_friend', 'I play with my friend.'),
      s('come_here', 'Come here!'),
      s('lets_go', "Let's go!"),
      s('like_swim', 'I like to swim.'),
    ],
  },
  {
    id: 'u10', title: 'Nature and weather', emoji: '🌦️', color: '#14a37f',
    words: [
      w('sun', 'sun', '☀️'), w('moon', 'moon', '🌙'), w('star', 'star', '⭐'), w('rain', 'rain', '🌧️'),
      w('tree', 'tree', '🌳'), w('flower', 'flower', '🌻'), w('sea', 'sea', '🌊', { alt: ['ocean'] }), w('mountain', 'mountain', '⛰️', { alt: ['hill'] }),
      w('cloud', 'cloud', '☁️'), w('snow', 'snow', '❄️'),
    ],
    sentences: [
      s('raining', 'It is raining.'),
      s('sun_hot', 'The sun is hot.'),
      s('see_moon', 'I see the moon.'),
    ],
  },
  {
    id: 'u11', title: 'Describing things', emoji: '⚡', color: '#d946ef',
    words: [
      w('big', 'big', '🔺', { pic: false, alt: ['large'] }), w('small', 'small', '🔹', { pic: false, alt: ['little'] }),
      w('happy', 'happy', '😊', { pic: false, alt: ['glad'] }), w('sad', 'sad', '😢', { pic: false }),
      w('hot', 'hot', '🔥', { pic: false }), w('cold', 'cold', '🥶', { pic: false }),
      w('good', 'good', '👍', { pic: false }), w('bad', 'bad', '👎', { pic: false }),
      w('fast', 'fast', '⚡', { pic: false, alt: ['quick', 'quickly'] }), w('slow', 'slow', '🐌', { pic: false, alt: ['slowly'] }),
    ],
    sentences: [
      s('happy_me', 'I am happy.'),
      s('dog_fast', 'My dog is fast.'),
      s('cold_today', 'It is cold today.'),
    ],
  },
  {
    id: 'u12', title: 'Days and time', emoji: '📅', color: '#64748b',
    words: [
      w('today', 'today', '📍', { pic: false }), w('tomorrow', 'tomorrow', '⏭️', { pic: false }),
      w('yesterday', 'yesterday', '⏮️', { pic: false }), w('morning', 'morning', '🌄', { pic: false }),
      w('night', 'night', '🌃', { pic: false }), w('day', 'day', '🌞', { pic: false, alt: ['daytime'] }),
      w('week', 'week', '🗓️', { pic: false }), w('sunday', 'Sunday', '7️⃣', { pic: false }),
      w('monday', 'Monday', '1️⃣', { pic: false }), w('saturday', 'Saturday', '6️⃣', { pic: false }),
    ],
    sentences: [
      s('today_monday', 'Today is Monday.'),
      s('see_tomorrow', 'See you tomorrow.'),
      s('sleep_night', 'I sleep at night.'),
    ],
  },
];

export const ALL_WORDS = Object.fromEntries(UNITS.flatMap(u => u.words.map(x => [x.id, { ...x, unit: u.id }])));
export const ALL_SENTENCES = Object.fromEntries(UNITS.flatMap(u => u.sentences.map(x => [x.id, { ...x, unit: u.id }])));
