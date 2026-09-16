import { ARTIST_REGISTRY, Artist } from './artistsData';
import { CHEAT_SHEET_ARTISTS } from './cheatSheetData';

// Cheat-sheet artists carry extra runtime fields not present on the base Artist type.
type ExtendedArtist = Artist & {
  born?: string;
  death?: string;
  checkpoint?: string;
  nPrompt?: string;
};

// Map Cheat Sheet artists to the standard Artist structure,
// then merge with the primary ARTIST_REGISTRY (dedup by name).
// This is the single source of truth for artist lookup across
// the main window and the dedicated Wildcards popup — both must
// resolve the same artist IDs, otherwise cross-window "add to prompt"
// silently fails for cheat-sheet artists.
const mappedCheatSheet: ExtendedArtist[] = CHEAT_SHEET_ARTISTS.map((a: any) => {
  const cats = (a.Category || 'illustration')
    .split(',')
    .map((c: string) => c.trim().toLowerCase());

  const finalCategories: string[] = [];
  cats.forEach((c: string) => {
    if (c.includes('anime')) finalCategories.push('anime');
    else if (c.includes('manga')) finalCategories.push('manga');
    else if (c.includes('photography') || c.includes('photo')) finalCategories.push('photography');
    else if (c.includes('scifi') || c.includes('sci-fi')) finalCategories.push('scifi');
    else if (c.includes('realistic') || c.includes('realism')) finalCategories.push('realistic');
    else if (c.includes('surreal')) finalCategories.push('surreal');
    else if (c.includes('fantasy')) finalCategories.push('fantasy');
    else if (c.includes('landscape')) finalCategories.push('landscape');
    else if (c.includes('impressionist') || c.includes('impressionism')) finalCategories.push('impressionist');
    else if (c.includes('abstract')) finalCategories.push('abstract');
    else if (c.includes('comic')) finalCategories.push('comic');
    else if (c.includes('cinematic')) finalCategories.push('cinematic');
    else if (c.includes('dark') || c.includes('horror') || c.includes('gothic')) finalCategories.push('dark');
    else if (c.includes('technical') || c.includes('blueprint') || c.includes('drawing')) finalCategories.push('technical');
    else if (c.includes('concept')) finalCategories.push('conceptart');
    else if (c.includes('illustration') || c.includes('drawing')) finalCategories.push('illustration');
  });

  if (finalCategories.length === 0) {
    finalCategories.push('illustration');
  }

  const id = a.Name.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  return {
    id,
    name: a.Name,
    categories: finalCategories,
    promptPrefix: `style of ${a.Name}`,
    description: a.Extrainfo || `Aesthetic category: ${a.Category}. Tested on ${a.Checkpoint || 'SD model'}.`,
    knownFor: a.Category || 'Visual arts',
    imageSlot: `/img/${a.Image}`,
    born: a.Born || '',
    death: a.Death || '',
    checkpoint: a.Checkpoint || '',
    nPrompt: a.NPrompt || '',
  } as ExtendedArtist;
});

function normalizeName(str: string): string {
  const clean = String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ł/g, 'l')
    .replace(/Ł/g, 'l')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .trim();
  return clean.split(/\s+/).filter(Boolean).sort().join('');
}

const ARTIST_IMAGE_ALIASES: Record<string, string> = {
  'mc-escher': '/img/artists/mc-escher.webp',
  'jean-giraud-blueberry': '/img/artists/jean-giraud-blueberry.webp',
  'syd-mead-industrial': '/img/artists/syd-mead-industrial.webp',
  'geoff-darrow': '/img/artists/geoff-darrow.webp',
  'ralph-mcquarrie': '/img/artists/ralph-mcquarrie.webp',
  'rembrandt': '/img/artists/rembrandt.webp',
  'hr-giger': '/img/HR-Giger.webp',
  'android-jones': '/img/Andrew-Android-Jones.webp',
  'jmw-turner': '/img/William-Turner.webp',
  'hirohiko-araki': '/img/Nobuyoshi-Araki.webp',
  'greg-rutkowski': '/img/Greg-Rutkowski.webp',
  'ross-tran': '/img/Ross-Tran.webp',
  'vincent-van-gogh': '/img/Vincent-van-Gogh.webp',
  'david-macaulay': '/img/artists/david-macaulay.webp',
  'doug-chiang': '/img/artists/doug-chiang.webp',
  'scott-robertson': '/img/artists/scott-robertson.webp',
  'mamoru-oshii': '/img/artists/mamoru-oshii.webp',
  'naoki-urasawa': '/img/artists/naoki-urasawa.webp',
  'eiichiro-oda': '/img/artists/eiichiro-oda.webp',
  'masashi-kishimoto': '/img/artists/masashi-kishimoto.webp',
  'caravaggio': '/img/artists/caravaggio.webp',
  'chuck-close': '/img/artists/chuck-close.webp',
  'diego-fazio': '/img/artists/diego-fazio.webp',
  'alyssa-monks': '/img/artists/alyssa-monks.webp',
  'rene-magritte': '/img/artists/rene-magritte.webp',
  'frida-kahlo': '/img/artists/frida-kahlo.webp',
  'yves-tanguy': '/img/artists/yves-tanguy.webp',
  'francis-bacon': '/img/artists/francis-bacon.webp',
  'piet-mondrian': '/img/artists/piet-mondrian.webp',
  'luis-royo': '/img/artists/luis-royo.webp',
  'kinuko-y-craft': '/img/artists/kinuko-y-craft.webp',
  'james-gurney': '/img/artists/james-gurney.webp',
  'ivan-shishkin': '/img/artists/ivan-shishkin.webp',
  'bob-ross': '/img/artists/bob-ross.webp',
  'david-hockney': '/img/artists/david-hockney.webp',
  'roger-deakins': '/img/artists/roger-deakins.webp',
  'denis-villeneuve': '/img/artists/denis-villeneuve.webp',
  'miles-johnston': '/img/artists/miles-johnston.webp',
  'john-romita-jr': '/img/artists/john-romita-jr.webp',
  'fiona-staples': '/img/artists/fiona-staples.webp',
  'banksy': '/img/artists/banksy.webp',
  'paul-chadeisson': '/img/artists/paul-chadeisson.webp',
  'feng-zhu': '/img/artists/feng-zhu.webp',
  'david-mazzucchelli': '/img/artists/david-mazzucchelli.webp'
};

let cached: Artist[] | null = null;

export function getAllArtists(): Artist[] {
  if (cached) return cached;

  const mergedArtists: Artist[] = [...ARTIST_REGISTRY];
  mappedCheatSheet.forEach((cheatArtist) => {
    const idx = mergedArtists.findIndex(
      (a) => normalizeName(a.name) === normalizeName(cheatArtist.name) || a.id === cheatArtist.id
    );
    if (idx === -1) {
      mergedArtists.push(cheatArtist);
    } else {
      if (!mergedArtists[idx].imageSlot && cheatArtist.imageSlot) {
        mergedArtists[idx].imageSlot = cheatArtist.imageSlot;
      }
      if (!(mergedArtists[idx] as any).born) (mergedArtists[idx] as any).born = cheatArtist.born;
      if (!(mergedArtists[idx] as any).death) (mergedArtists[idx] as any).death = cheatArtist.death;
      if (!(mergedArtists[idx] as any).checkpoint) (mergedArtists[idx] as any).checkpoint = cheatArtist.checkpoint;
      if (!(mergedArtists[idx] as any).nPrompt) (mergedArtists[idx] as any).nPrompt = cheatArtist.nPrompt;
    }
  });

  // Assign image slots from alias map or default path
  mergedArtists.forEach((a) => {
    if (ARTIST_IMAGE_ALIASES[a.id]) {
      a.imageSlot = ARTIST_IMAGE_ALIASES[a.id];
    } else if (!a.imageSlot) {
      const cleanId = a.id.replace(/[^a-zA-Z0-9-]/g, '-').replace(/-+/g, '-');
      a.imageSlot = `/img/artists/${cleanId}.webp`;
    }
  });

  cached = mergedArtists;
  return cached;
}

export function findArtistById(id: string): Artist | undefined {
  return getAllArtists().find((a) => a.id === id);
}
