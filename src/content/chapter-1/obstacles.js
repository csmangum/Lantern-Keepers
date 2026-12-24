/** Chapter 1 obstacle options, copied from the Emberwick prototype. */
export const BAKERY_OBSTACLE = {
  kind: {
    icon: 'loaf',
    short: 'Let her smell it',
    long: 'Hold the loaf under her nose so she can smell it',
    win: 'The baker breathes in. "Honey bread! I remember!" She laughs and hugs the loaf.',
    miss: 'The baker sneezes a cloud of flour. The loaf still looks like a gray shoe, but she is smiling now.',
  },
  strong: {
    icon: 'strong',
    short: 'Break the crust',
    long: 'Break the hard crust so the warm smell can escape',
    win: 'Crack! The crust splits and the bakery smells like morning again.',
    miss: 'The loaf bonks the counter and rolls away like a stubborn stone. The baker giggles.',
  },
  quick: {
    icon: 'quick',
    short: 'Fan the oven',
    long: 'Fan the oven fast so the bakery smells like morning again',
    win: 'Whoosh! Warm air whirls through the shop and the baker remembers her oven.',
    miss: 'The fan becomes a flour storm. Everyone looks like powdered donuts.',
  },
  clever: {
    icon: 'clever',
    short: 'Read the recipe',
    long: 'Read the faded recipe card on the wall',
    win: 'The faded words return: honey, flour, a pinch of song. The baker claps.',
    miss: 'The letters wriggle into doodles of cats. The baker decides cats can wait.',
  },
};

export const TOWER_OBSTACLE = {
  strong: {
    icon: 'strong',
    short: 'Push the wheel',
    long: 'Push the mill wheel with all your might',
    win: 'The wheel groans, then turns. Wind remembers how to dance.',
    miss: 'The wheel squeaks a rude little song and stays put. Everyone bows anyway.',
  },
  quick: {
    icon: 'quick',
    short: 'Catch the rope',
    long: 'Catch the flying bell rope before it tangles',
    win: 'You snatch the rope. The bell gives a shy, silvery ping.',
    miss: 'The rope loops around a boot. Hop, hop, hop — then everyone laughs.',
  },
  clever: {
    icon: 'clever',
    short: 'Count the chimes',
    long: 'Count the silent chimes carved on the tower stones',
    win: 'One, two, three — the stones glow, and the bell remembers its numbers.',
    miss: 'You count to potato by accident. The bell is not impressed, but it is curious.',
  },
  kind: {
    icon: 'kind',
    short: 'Sing to the bell',
    long: 'Sing a gentle song so the sleepy bell feels safe',
    win: 'The bell hums along, then rings a warm hello across the roofs.',
    miss: 'Your song becomes a kazoo noise. The bell peeks out, interested.',
  },
};

export const WORKSHOP_OBSTACLE = {
  strong: {
    icon: 'strong',
    short: 'Lift the crate',
    long: 'Lift the heavy crate onto the workbench',
    win: 'Up it goes! The glass pieces slide into a neat rainbow row.',
    miss: 'The crate thumps down and a marble of glass rolls under a stool. Hide and seek begins.',
  },
  quick: {
    icon: 'quick',
    short: 'Catch the marble',
    long: 'Catch the rolling glass marble before it escapes',
    win: 'Snap! The marble is safe, and it shines like a tiny moon.',
    miss: 'The marble zips into a boot. The boot is now a very fancy boot.',
  },
  clever: {
    icon: 'clever',
    short: 'Match the colors',
    long: 'Match each glass piece to the pattern on the wall',
    win: 'Red, gold, blue — the pattern returns, and the lanternmaker gasps with joy.',
    miss: 'You invent a new pattern called Soup. The lanternmaker writes it down for later.',
  },
  kind: {
    icon: 'kind',
    short: 'Cheer the maker',
    long: 'Cheer the worried lanternmaker until their hands stop shaking',
    win: 'Your cheer steadies the room. The lanternmaker smiles and finds the missing piece.',
    miss: 'The cheer becomes a hiccup chorus. It is not helpful, but it is excellent.',
  },
};

export const CHAPTER1_RUNES = {
  picture: {
    glyphs: ['sun', 'moon', 'star'],
    answer: 'sun-moon-star',
    hint: 'Tap the runes in the order they glow.',
    prompt: 'Copy the three glowing runes.',
  },
  word: {
    glyphs: ['sun', 'moon', 'star', 'leaf'],
    answer: 'sun-moon-star-leaf',
    hint: 'Read the four runes from left to right.',
    prompt: 'Enter the four-rune code, left to right.',
  },
  puzzle: {
    glyphs: ['sun', 'moon', 'star', 'leaf', 'wave'],
    answer: 'wave-leaf-star-moon-sun',
    hint: 'Puzzle masters read the five runes backwards.',
    prompt: 'Puzzle masters read the five runes backwards.',
  },
};
