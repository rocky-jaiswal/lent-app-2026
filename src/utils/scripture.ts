/**
 * Scripture reference parser and Bible text loader.
 * Parses references like "Psalm 51", "Joel 2:12–13", "1 John 1:5–9"
 * and fetches verse text from local /bible/*.json files.
 */

export interface ScriptureRef {
  book: string; // display name e.g. "Psalm 51" or "Joel 2:12–13"
  file: string; // filename e.g. "psalms.json"
  chapter: number;
  verseStart?: number;
  verseEnd?: number;
}

// Map display book names to JSON filenames
const bookFileMap: Record<string, string> = {
  genesis: "genesis.json",
  exodus: "exodus.json",
  leviticus: "leviticus.json",
  numbers: "numbers.json",
  deuteronomy: "deuteronomy.json",
  joshua: "joshua.json",
  judges: "judges.json",
  ruth: "ruth.json",
  "1 samuel": "1samuel.json",
  "2 samuel": "2samuel.json",
  "1 kings": "1kings.json",
  "2 kings": "2kings.json",
  "1 chronicles": "1chronicles.json",
  "2 chronicles": "2chronicles.json",
  ezra: "ezra.json",
  nehemiah: "nehemiah.json",
  esther: "esther.json",
  job: "job.json",
  psalm: "psalms.json",
  psalms: "psalms.json",
  proverbs: "proverbs.json",
  ecclesiastes: "ecclesiastes.json",
  "song of solomon": "songofsolomon.json",
  isaiah: "isaiah.json",
  jeremiah: "jeremiah.json",
  lamentations: "lamentations.json",
  ezekiel: "ezekiel.json",
  daniel: "daniel.json",
  hosea: "hosea.json",
  joel: "joel.json",
  amos: "amos.json",
  obadiah: "obadiah.json",
  jonah: "jonah.json",
  micah: "micah.json",
  nahum: "nahum.json",
  habakkuk: "habakkuk.json",
  zephaniah: "zephaniah.json",
  haggai: "haggai.json",
  zechariah: "zechariah.json",
  malachi: "malachi.json",
  matthew: "matthew.json",
  mark: "mark.json",
  luke: "luke.json",
  john: "john.json",
  acts: "acts.json",
  romans: "romans.json",
  "1 corinthians": "1corinthians.json",
  "2 corinthians": "2corinthians.json",
  galatians: "galatians.json",
  ephesians: "ephesians.json",
  philippians: "philippians.json",
  colossians: "colossians.json",
  "1 thessalonians": "1thessalonians.json",
  "2 thessalonians": "2thessalonians.json",
  "1 timothy": "1timothy.json",
  "2 timothy": "2timothy.json",
  titus: "titus.json",
  philemon: "philemon.json",
  hebrews: "hebrews.json",
  james: "james.json",
  "1 peter": "1peter.json",
  "2 peter": "2peter.json",
  "1 john": "1john.json",
  "2 john": "2john.json",
  "3 john": "3john.json",
  jude: "jude.json",
  revelation: "revelation.json",
};

/**
 * Parse a scripture reference string into structured data.
 * Handles: "Psalm 51", "Joel 2:12–13", "1 John 1:5–9", "Matthew 28:20b", "John 19"
 */
export function parseReference(ref: string): ScriptureRef | null {
  // Normalize dashes
  const normalized = ref.replace(/[–—]/g, "-");

  // Match: optional number prefix + book name + chapter + optional :verse(-verse)
  // Examples: "1 John 1:5-9", "Psalm 51", "Joel 2:12-13", "Matthew 28:20b"
  const match = normalized.match(
    /^(\d?\s?[A-Za-z]+(?:\s+of\s+[A-Za-z]+)?)\s+(\d+)(?::(\d+[a-z]?)(?:-(\d+[a-z]?))?)?$/
  );

  if (!match) return null;

  const bookName = match[1].trim();
  const chapter = parseInt(match[2], 10);
  const verseStartRaw = match[3];
  const verseEndRaw = match[4];

  const bookKey = bookName.toLowerCase();
  const file = bookFileMap[bookKey];
  if (!file) return null;

  const verseStart = verseStartRaw ? parseInt(verseStartRaw, 10) : undefined;
  const verseEnd = verseEndRaw ? parseInt(verseEndRaw, 10) : undefined;

  return { book: ref, file, chapter, verseStart, verseEnd };
}

type BibleBook = Record<string, Record<string, string>>;

// Cache loaded books
const bookCache = new Map<string, BibleBook>();

async function loadBook(file: string): Promise<BibleBook> {
  if (bookCache.has(file)) return bookCache.get(file)!;
  const resp = await fetch(`/bible/${file}`);
  const data: BibleBook = await resp.json();
  bookCache.set(file, data);
  return data;
}

export interface ScripturePassage {
  reference: string;
  verses: { number: number; text: string }[];
}

/**
 * Fetch the actual verse text for a scripture reference.
 */
/**
 * Resolve the book filename from a book name string.
 */
export function resolveBookFile(bookName: string): string | null {
  return bookFileMap[bookName.toLowerCase()] ?? null;
}

export { loadBook };

export async function fetchPassage(ref: ScriptureRef): Promise<ScripturePassage> {
  const book = await loadBook(ref.file);
  const chapter = book[String(ref.chapter)];
  if (!chapter) return { reference: ref.book, verses: [] };

  const verses: { number: number; text: string }[] = [];

  if (ref.verseStart != null) {
    const end = ref.verseEnd ?? ref.verseStart;
    for (let v = ref.verseStart; v <= end; v++) {
      const text = chapter[String(v)];
      if (text) verses.push({ number: v, text });
    }
  } else {
    // Full chapter — return all verses in order
    const verseNumbers = Object.keys(chapter)
      .map(Number)
      .sort((a, b) => a - b);
    for (const v of verseNumbers) {
      verses.push({ number: v, text: chapter[String(v)] });
    }
  }

  return { reference: ref.book, verses };
}
