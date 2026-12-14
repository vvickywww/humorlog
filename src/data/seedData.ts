import {
  DiaryEntry,
  GameplayRecord,
  LearnerProfile,
} from '../types/humor';

export const DEFAULT_USER_ID = 'learner_minji';

export const SEED_PROFILES: LearnerProfile[] = [
  {
    id: DEFAULT_USER_ID,
    name: 'Min-Ji Park',
    nativeLanguage: 'Korean',
    city: 'Seattle, WA',
    learningNote:
      'Practicing casual American small talk, deadpan delivery, and pop-culture references with roommates.',
    createdAt: '2026-11-20T18:00:00.000Z',
  },
];

// 12 realistic fictional gameplay encounters across 5 game sessions
export const SEED_GAMEPLAY_RECORDS: GameplayRecord[] = [
  {
    id: 'gp_01',
    userId: DEFAULT_USER_ID,
    date: '2026-11-22',
    sessionLabel: 'Session 1 · Kitchen Table Kickoff',
    humorType: 'Pun',
    comprehension: 'Yes',
    initialInterpretation:
      'Thought the card was literally about fixing a broken bicycle until I heard "two-tired" out loud.',
    hintsUsed: ['Vocabulary'],
    confidence: 3,
    reflection:
      'Saying puns aloud helps way more than reading them silently on the card.',
    createdAt: '2026-11-22T20:15:00.000Z',
    updatedAt: '2026-11-22T20:15:00.000Z',
  },
  {
    id: 'gp_02',
    userId: DEFAULT_USER_ID,
    date: '2026-11-22',
    sessionLabel: 'Session 1 · Kitchen Table Kickoff',
    humorType: 'Sarcasm',
    comprehension: 'No',
    initialInterpretation:
      'Took "Oh, fantastic, another Monday morning fire drill" at face value and thought they liked drills.',
    hintsUsed: ['Tone', 'Context'],
    confidence: 2,
    reflection:
      'Flat deadpan delivery sounds so sincere to me—need to watch the speaker’s eyebrows and context.',
    createdAt: '2026-11-22T20:32:00.000Z',
    updatedAt: '2026-11-22T20:32:00.000Z',
  },
  {
    id: 'gp_03',
    userId: DEFAULT_USER_ID,
    date: '2026-11-25',
    sessionLabel: 'Session 2 · Cozy Tuesday Deck',
    humorType: 'Cultural Reference',
    comprehension: 'No',
    initialInterpretation:
      'Missed why everyone laughed at "That’s what happens when you bring a salad to a Thanksgiving potluck."',
    hintsUsed: ['Cultural Reference', 'Context'],
    confidence: 2,
    reflection:
      'Learned how big Thanksgiving comfort-food expectations are in US potluck humor.',
    createdAt: '2026-11-25T19:45:00.000Z',
    updatedAt: '2026-11-25T19:45:00.000Z',
  },
  {
    id: 'gp_04',
    userId: DEFAULT_USER_ID,
    date: '2026-11-25',
    sessionLabel: 'Session 2 · Cozy Tuesday Deck',
    humorType: 'Self-deprecating Humor',
    comprehension: 'Yes',
    initialInterpretation:
      'Immediately recognized the speaker joking about burning microwave popcorn—universal embarrassment.',
    hintsUsed: ['None'],
    confidence: 4,
    reflection:
      'Self-deprecating jokes feel warm and easy to connect with across cultures.',
    createdAt: '2026-11-25T20:10:00.000Z',
    updatedAt: '2026-11-25T20:10:00.000Z',
  },
  {
    id: 'gp_05',
    userId: DEFAULT_USER_ID,
    date: '2026-11-29',
    sessionLabel: 'Session 3 · Sunday Brunch Rounds',
    humorType: 'Wordplay',
    comprehension: 'Partially',
    initialInterpretation:
      'Caught one meaning of "time flies like an arrow; fruit flies like a banana" right away, took a second for "fruit flies".',
    hintsUsed: ['Vocabulary'],
    confidence: 3,
    reflection:
      'Noun vs. verb switching in English is clever—once I paused, the double meaning clicked.',
    createdAt: '2026-11-29T13:20:00.000Z',
    updatedAt: '2026-11-29T13:20:00.000Z',
  },
  {
    id: 'gp_06',
    userId: DEFAULT_USER_ID,
    date: '2026-11-29',
    sessionLabel: 'Session 3 · Sunday Brunch Rounds',
    humorType: 'Teasing',
    comprehension: 'Partially',
    initialInterpretation:
      'Wasn’t sure if teasing a friend about arriving five minutes early was affectionate or genuinely annoyed.',
    hintsUsed: ['Tone'],
    confidence: 3,
    reflection:
      'Smiling while exaggerating ("Who are you and what did you do with Sam?") signals playful affection.',
    createdAt: '2026-11-29T13:45:00.000Z',
    updatedAt: '2026-11-29T13:45:00.000Z',
  },
  {
    id: 'gp_07',
    userId: DEFAULT_USER_ID,
    date: '2026-12-03',
    sessionLabel: 'Session 4 · Midweek Game Night',
    humorType: 'Irony',
    comprehension: 'Yes',
    initialInterpretation:
      'The weather app mascot holding an umbrella while saying "Zero percent chance of rain today" made sense immediately.',
    hintsUsed: ['None'],
    confidence: 4,
    reflection:
      'Situational irony is much clearer when the contrast between expectation and reality is visual.',
    createdAt: '2026-12-03T20:05:00.000Z',
    updatedAt: '2026-12-03T20:05:00.000Z',
  },
  {
    id: 'gp_08',
    userId: DEFAULT_USER_ID,
    date: '2026-12-03',
    sessionLabel: 'Session 4 · Midweek Game Night',
    humorType: 'Cultural Reference',
    comprehension: 'Partially',
    initialInterpretation:
      'Knew "I’m in my villain era" came from TikTok/pop culture, though I needed context on how playfully people use it.',
    hintsUsed: ['Cultural Reference'],
    confidence: 4,
    reflection:
      'People use "villain era" for tiny harmless things like saying no to extra shifts!',
    createdAt: '2026-12-03T20:28:00.000Z',
    updatedAt: '2026-12-03T20:28:00.000Z',
  },
  {
    id: 'gp_09',
    userId: DEFAULT_USER_ID,
    date: '2026-12-06',
    sessionLabel: 'Session 4 · Midweek Game Night',
    humorType: 'Sarcasm',
    comprehension: 'Yes',
    initialInterpretation:
      'Picked up the stretched vowel on "Suuure, I totally love assembling flat-pack furniture at midnight."',
    hintsUsed: ['Tone'],
    confidence: 4,
    reflection:
      'Listening for elongated words and overly enthusiastic adjectives helped me spot sarcasm fast.',
    createdAt: '2026-12-06T21:00:00.000Z',
    updatedAt: '2026-12-06T21:00:00.000Z',
  },
  {
    id: 'gp_10',
    userId: DEFAULT_USER_ID,
    date: '2026-12-09',
    sessionLabel: 'Session 5 · Roommate Lounge',
    humorType: 'Pun',
    comprehension: 'Yes',
    initialInterpretation:
      'Got the bakery card joke right away: "Donut worry, everything will pan out."',
    hintsUsed: ['None'],
    confidence: 5,
    reflection:
      'Even invented a quick follow-up bread pun at the table and everyone groaned—best feeling!',
    createdAt: '2026-12-09T19:40:00.000Z',
    updatedAt: '2026-12-09T19:40:00.000Z',
  },
  {
    id: 'gp_11',
    userId: DEFAULT_USER_ID,
    date: '2026-12-11',
    sessionLabel: 'Session 5 · Roommate Lounge',
    humorType: 'Self-deprecating Humor',
    comprehension: 'Yes',
    initialInterpretation:
      'Recognized the gentle humble-joke when a player called their parallel parking "a three-act tragedy."',
    hintsUsed: ['None'],
    confidence: 5,
    reflection:
      'Metaphors from theater or movies make self-deprecating comments sound dramatic in a funny way.',
    createdAt: '2026-12-11T20:15:00.000Z',
    updatedAt: '2026-12-11T20:15:00.000Z',
  },
  {
    id: 'gp_12',
    userId: DEFAULT_USER_ID,
    date: '2026-12-13',
    sessionLabel: 'Session 5 · Roommate Lounge',
    humorType: 'Other',
    comprehension: 'Yes',
    initialInterpretation:
      'Absurdist anti-joke card about a horse walking into a café and politely ordering an oat latte.',
    hintsUsed: ['Context'],
    confidence: 5,
    reflection:
      'Expecting a classic punchline and getting realistic polite behavior instead is surprisingly funny.',
    createdAt: '2026-12-13T18:50:00.000Z',
    updatedAt: '2026-12-13T18:50:00.000Z',
  },
];

export const SEED_DIARY_ENTRIES: DiaryEntry[] = [
  {
    id: 'diary_01',
    userId: DEFAULT_USER_ID,
    entryType: 'everyday',
    date: '2026-12-12',
    locationOrContext: 'Neighborhood Coffee Shop · Capitol Hill',
    originalQuote:
      'I apologized for ordering slowly and the barista smiled and said, "Take your time—decaf decisions shouldn’t be rushed, or you’ll have a latte regrets."',
    imageUrl: '/src/assets/images/diary_coffee_pun_1797275460225.jpg',
    humorType: 'Pun',
    initialInterpretation:
      'At first I just heard "a lot of regrets", then realized she swapped "lot of" with "latte"!',
    understood: 'Yes',
    whatMadeItFunny:
      'Turning an everyday encouraging phrase ("a lot of regrets") into a coffee pun right while pouring my cup.',
    howResponded:
      'I laughed and said, "That’s espresso-ly good advice," and she grinned.',
    personalReflection:
      'Trying a small pun back felt intimidating a month ago, so replying naturally made my whole morning.',
    createdAt: '2026-12-12T10:20:00.000Z',
    updatedAt: '2026-12-12T10:20:00.000Z',
  },
  {
    id: 'diary_02',
    userId: DEFAULT_USER_ID,
    entryType: 'gameplay_reflection',
    date: '2026-12-11',
    gameSession: 'Session 5 · Roommate Lounge',
    funniestMoment:
      'When Leo acted out the "three-act tragedy" parallel parking card using salt shakers as parked cars.',
    mostChallengingType: 'Cultural Reference',
    somethingNewLearned:
      'How American speakers borrow dramatic literary terms ("tragedy", "plot twist", "character arc") for mundane daily mishaps.',
    howResponded:
      'Shared my own story about taking three tries to scan a grocery loyalty barcode.',
    tryDifferentlyNextTime:
      'Ask friends right away when a pop-culture phrase pops up instead of quietly pretending I know the show.',
    createdAt: '2026-12-11T21:10:00.000Z',
    updatedAt: '2026-12-11T21:10:00.000Z',
  },
  {
    id: 'diary_03',
    userId: DEFAULT_USER_ID,
    entryType: 'everyday',
    date: '2026-12-07',
    locationOrContext: 'Rainy Walk Outside the Corner Café',
    originalQuote:
      'A cyclist splashed past a puddle right as my friend opened her broken umbrella and she deadpanned, "Well, at least my shoes needed a bath."',
    imageUrl: '/src/assets/images/diary_rainy_sarcasm_1797275461358.jpg',
    humorType: 'Sarcasm',
    initialInterpretation:
      'Because of the gameplay cards on deadpan tone, I didn’t take it literally at all—I knew she was turning frustration into dry humor.',
    understood: 'Yes',
    whatMadeItFunny:
      'Treating wet sneakers like a pampered spa bath in a completely calm voice.',
    howResponded:
      'I played along and said, "Premium street-puddle detailing, no appointment needed."',
    personalReflection:
      'Dry understatement is actually a really kind way to keep a frustrating moment light.',
    createdAt: '2026-12-07T18:30:00.000Z',
    updatedAt: '2026-12-07T18:30:00.000Z',
  },
  {
    id: 'diary_04',
    userId: DEFAULT_USER_ID,
    entryType: 'everyday',
    date: '2026-12-02',
    locationOrContext: 'Campus Study Group',
    originalQuote:
      'Someone asked if we finished the reading and Maya sighed, "I skimmed the title page—basically a PhD now."',
    humorType: 'Self-deprecating Humor',
    initialInterpretation:
      'Understood immediately that she was exaggerating how little she had prepared.',
    understood: 'Yes',
    whatMadeItFunny:
      'Jumping from zero preparation ("skimmed the title page") straight to an absurdly high credential ("PhD").',
    howResponded:
      'Chuckled and admitted I had only made it to page two before getting tea.',
    personalReflection:
      'Over-exaggeration helps break tension in study groups when everyone is tired.',
    createdAt: '2026-12-02T16:15:00.000Z',
    updatedAt: '2026-12-02T16:15:00.000Z',
  },
  {
    id: 'diary_05',
    userId: DEFAULT_USER_ID,
    entryType: 'gameplay_reflection',
    date: '2026-11-25',
    gameSession: 'Session 2 · Cozy Tuesday Deck',
    funniestMoment:
      'Everyone debating whether bringing coleslaw to Thanksgiving counts as a betrayal.',
    mostChallengingType: 'Cultural Reference',
    somethingNewLearned:
      'Holiday food traditions carry huge comedic weight in casual US banter—people have strong, playful opinions about side dishes.',
    howResponded:
      'Asked what the funniest Korean holiday dish equivalent would be and shared a quick comparison.',
    tryDifferentlyNextTime:
      'Write down unfamiliar holiday or sitcom references in my phone notes right after the round.',
    createdAt: '2026-11-25T21:00:00.000Z',
    updatedAt: '2026-11-25T21:00:00.000Z',
  },
];
