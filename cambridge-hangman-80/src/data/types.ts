export type CEFRLevel = 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type PartOfSpeech = 'Noun' | 'Verb' | 'Adjective' | 'Adverb';

export type RawWordTuple = readonly [
  word: string,
  pos: PartOfSpeech,
  definition: string,
  example: string,
  topic: string,
];

export interface VocabWord {
  word: string;
  pos: PartOfSpeech;
  cefr: CEFRLevel;
  definition: string;
  example: string;
  topic: string;
}

export interface GameLevel {
  id: number;
  cefr: CEFRLevel;
  title: string;
  words: VocabWord[];
}
