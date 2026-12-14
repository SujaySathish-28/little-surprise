export type Memory = {
  id?: string
  alt: string
  eyebrow: string
  caption: string
  note?: string
}

export type Chapter = {
  id: string
  label: string
  shortLabel: string
}

export const site = {
  sister: 'Birthday Girl',
  signature: 'With all my love, always',
  hero: {
    eyebrow: 'A little world, made just for you',
    openingWord: 'Hey,',
    intro: 'Someone has a little surprise waiting for you...',
    button: 'Open Your Surprise',
    buttonOpening: 'Opening your surprise…',
    soundHint: 'Best enjoyed with the sound on',
    footer: 'Made with love, under the same sky',
  },
  cake: {
    chapter: 'Chapter One · The Wish',
    eyebrow: 'Close your eyes & make it count',
    title: 'Happy Birthday,',
    titleAccent: 'my dear sister.',
    intro:
      'The candles are lit , Take a moment for something wonderful..!',
    button: 'Blow Out the Candles',
    buttonBlowing: 'Making your wish…',
    afterTitle: 'Your wish is on its way.',
    afterText: 'The stars heard it. Something beautiful is already finding its way to you.',
    relight: 'Light them again',
    hintLit: 'take a moment, birthday girl',
    hintOut: 'your wish is in the stars',
    nextHint: 'taking you to our story…',
  },
  memories: {
    chapter: 'Chapter Two ·',
    eyebrow: 'A few pages from our little story',
    title: 'Some moments',
    titleAccent: 'stay forever.',
    intro: 'Every picture here holds a moment of you --',
    footer: 'And a few more moments still to come.',
    button: 'Read My Letter',
  },
  letter: {
    chapter: 'Chapter Three · A Letter',
    eyebrow: 'A few words, from my heart',
    title: 'For you,',
    titleAccent: 'always.',
    envelopeKicker: 'A letter for my sister',
    envelopeHint: 'Open when you need a little reminder of how loved you are',
    openButton: 'Open My Letter',
    salutation: 'To my dearest sister(AKKAYA💝),',
    paragraphs: [
      'Life is a little more beautiful because you are in it.The laughter, the silly fights, I just miss!',
      'I just love you...! I hope you can understand..',
      'No matter what, you’ll always have a special place in my heart.',
      'I wish you happiness, good health, and everything your heart dreams of.',
      'Keep smiling....',
      'I am just lucky(word lucky can’t all of it) to have you!.',
    ],
    closing: 'Happy Birthday!',
    ps: 'You are, for me , more than everything else...',
    next: 'Take Me to the Stars',
    opening: 'breaking the seal…',
  },
  finale: {
    chapter: 'One Last Thing',
    eyebrow: 'The sky is celebrating you',
    title: 'Here’s to another',
    titleAccent: 'beautiful year of you.',
    message: 'Stay happy. Stay blessed. Keep smiling. love you!',
    button: 'Replay the Magic',
    footnote: 'A little world made with love, just for you.',
  },
  chapters: [
    { id: 'surprise', label: 'The Surprise', shortLabel: 'Surprise' },
    { id: 'wish', label: 'The Wish', shortLabel: 'Wish' },
    { id: 'story', label: 'Our Story', shortLabel: 'Story' },
    { id: 'letter', label: 'A Letter', shortLabel: 'Letter' },
    { id: 'finale', label: 'The Sky', shortLabel: 'Sky' },
  ] satisfies Chapter[],
  memoryCards: [
    {
      alt: 'A golden sunset over a quiet green meadow',
      eyebrow: 'Golden hours',
      caption: ' ',
    },
    {
      alt: 'Friends bringing their coffee cups together',
      eyebrow: 'Our little rituals',
      caption: ' ',
    },
    {
      alt: 'Bright golden flowers blooming against a blue sky',
      eyebrow: 'You make it bloom',
      caption: ' ',
    },
    {
      alt: 'A star-filled night sky over snow capped mountains',
      eyebrow: 'Under the same sky',
      caption: ' ',
    },
    {
      alt: 'A chocolate birthday cake with frosting and candles',
      eyebrow: 'Make a wish',
      caption: ' ',
    },
    {
      alt: 'A vintage bicycle against a dark wall',
      eyebrow: 'Wherever we go',
      caption: ' ',
    },
  ] satisfies Memory[],
} as const
