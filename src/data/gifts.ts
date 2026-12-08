/**
 * 🎁  LES 24 CADEAUX — c'est ici que tu personnalises tout.
 *
 * Pour chaque jour :
 *  - title    : le titre du coffret
 *  - message  : le mot doux principal (les retours à la ligne sont conservés)
 *  - coupon   : (optionnel) un « bon pour… » affiché comme un ticket
 *  - imageUrl : (optionnel) une photo — mets le fichier dans /public/photos/ et écris '/photos/nom.jpg'
 *  - link     : (optionnel) un lien (playlist, vidéo…) avec linkLabel pour le texte du bouton
 *  - music    : (optionnel) musique propre à ce jour, ex. '/music/autre.mp3'
 *               (sinon : DEFAULT_MUSIC dans src/config.ts, jouée pour tous les coffrets)
 *  - color    : couleur du coffret : 'green' | 'red' | 'kraft' | 'ivory'
 *  - game     : (optionnel) mini-jeu dans la carte : 'puzzle' (avec puzzleImage) | 'flappy'
 */

export type BoxColor = 'green' | 'red' | 'kraft' | 'ivory';

export interface Gift {
  day: number;
  title: string;
  message: string;
  coupon?: string;
  imageUrl?: string;
  link?: string;
  linkLabel?: string;
  music?: string;
  /** Sticker qui sort du coffret (PNG dans public/stickers/). Appui long pour l'enregistrer. */
  sticker?: string;
  /** true = le sticker n'apparaît que sur la version test. */
  stickerTestOnly?: boolean;
  musicTitle?: string;
  /** Mini-jeu affiché dans la carte. */
  game?: 'puzzle' | 'flappy';
  /** Photo à reconstituer quand game = 'puzzle' (carrée de préférence). */
  puzzleImage?: string;
  color: BoxColor;
}

export const BOX_PALETTE: Record<BoxColor, { body: string; ribbon: string; number: string; swatch: string }> = {
  green: { body: '#1F4A39', ribbon: '#C9A35E', number: '#F3EBDD', swatch: '#1F4A39' },
  red: { body: '#B0432E', ribbon: '#D4B072', number: '#F7EDE0', swatch: '#B0432E' },
  kraft: { body: '#D8C3A1', ribbon: '#F1E7D6', number: '#8B6B44', swatch: '#D8C3A1' },
  ivory: { body: '#F2ECE2', ribbon: '#C9A35E', number: '#9B7B4E', swatch: '#EFE8DC' },
};

export const gifts: Gift[] = [
  {
    day: 1,
    color: 'kraft',
    title: 'Premier petit mot',
    message:
      '2 ans ensemble, les deux plus belles années de ma vie.\nJe t’aime.',
  },
  {
    day: 2,
    color: 'green',
    title: 'Notre chat',
    message: 'T’es chaud qu’on appelle notre chat Mouillette ?',
    sticker: '/stickers/jour2-chat.png',
    music: '/music/try-try-try.mp3',
    musicTitle: 'Try Try Try · Disiz feat. Kid Cudi',
  },
  {
    day: 3,
    color: 'kraft',
    title: 'Le puzzle',
    message: 'Réussis le puzzle du love bébé',
    game: 'puzzle',
    puzzleImage: '/photos/jour3-puzzle.jpg',
    music: '/music/my-baby.mp3',
    musicTitle: 'My Baby',
  },
  {
    day: 4,
    color: 'red',
    title: 'Le sac',
    message: 'Mec, guette le sac que j’ai dans les mains',
    music: '/music/gta-san-andreas.mp3',
    musicTitle: 'GTA San Andreas · Theme Song',
  },
  {
    day: 5,
    color: 'ivory',
    title: 'Partie de cartes',
    message: 'On jouerait pas aux cartes ?',
    music: '/music/josman-xs.mp3',
    musicTitle: 'XS · Josman',
  },
  {
    day: 6,
    color: 'green',
    title: 'Flappy LEGO',
    message: 'Chaud on fait les LEGO mon p’tit chou',
    game: 'flappy',
  },
  {
    day: 7,
    color: 'red',
    title: 'Les livres',
    message: 'Faut qu’on lise ces livres',
    imageUrl: '/photos/jour7-livres.jpg',
  },
  {
    day: 8,
    color: 'ivory',
    title: 'Le sac',
    message: 'Guette dans mon sac',
    imageUrl: '/photos/jour8-apero.jpg',
    music: '/music/englishman-in-new-york.mp3',
    musicTitle: 'Englishman In New York · Sting',
  },
  {
    day: 9,
    color: 'green',
    title: 'Ce que j’aime chez toi',
    message: 'J’aime ta douceur avec les gens, même quand ils ne la méritent pas.',
  },
  {
    day: 10,
    color: 'kraft',
    title: 'Une photo de nous',
    message: 'Mon moment préféré de cette année.',
  },
  {
    day: 11,
    color: 'green',
    title: 'Pause douceur',
    message: 'Ce soir : chocolat chaud, film de Noël, et tu n’as le droit de rien faire.',
  },
  {
    day: 12,
    color: 'red',
    title: 'Mi-parcours',
    message: 'Déjà la moitié ! Merci d’illuminer chacun de mes jours, pas seulement ceux de décembre.',
  },
  {
    day: 13,
    color: 'kraft',
    title: 'Un bon pour…',
    message: 'À utiliser sans modération.',
    coupon: 'Bon pour un câlin de 10 minutes, sans téléphone',
  },
  {
    day: 14,
    color: 'ivory',
    title: 'Petite confidence',
    message: 'Parfois, je te regarde quand tu ne le sais pas, et je me dis que j’ai beaucoup de chance.',
  },
  {
    day: 15,
    color: 'red',
    title: 'Une sortie',
    message: 'Ce week-end, je t’emmène quelque part. Habille-toi chaudement, c’est tout ce que je dirai.',
  },
  {
    day: 16,
    color: 'green',
    title: 'Ce que j’aime chez toi',
    message: 'J’aime la façon dont tu dis mon prénom.',
  },
  {
    day: 17,
    color: 'ivory',
    title: 'Un mot pour demain',
    message: 'Quoi qu’il arrive demain, je serai là.',
  },
  {
    day: 18,
    color: 'kraft',
    title: 'Un bon pour…',
    message: 'Parce que tu le mérites.',
    coupon: 'Bon pour un dîner où tu choisis le restaurant',
  },
  {
    day: 19,
    color: 'green',
    title: 'Notre chanson',
    message: 'Mets tes écouteurs, ferme les yeux et pense à nous.',
    link: 'https://open.spotify.com/',
    linkLabel: 'Écouter',
  },
  {
    day: 20,
    color: 'red',
    title: 'Plus que quatre',
    message: 'Le compte à rebours continue, et mon cœur s’impatiente autant que toi.',
  },
  {
    day: 21,
    color: 'kraft',
    title: 'Le plus long soir',
    message: 'C’est la nuit la plus longue de l’année. Parfait : plus de temps pour être ensemble.',
  },
  {
    day: 22,
    color: 'green',
    title: 'Un bon pour…',
    message: 'Une soirée entièrement à ton image.',
    coupon: 'Bon pour une soirée « tu décides de tout »',
  },
  {
    day: 23,
    color: 'ivory',
    title: 'La veille de la veille',
    message: 'Demain c’est le dernier coffret… mais pas la dernière surprise.',
  },
  {
    day: 24,
    color: 'red',
    title: 'Joyeux Noël, mon amour',
    message:
      'Merci pour ces 24 jours, et pour tous les autres.\nTon vrai cadeau t’attend sous le sapin. Je t’aime.',
  },
];

export const getGift = (day: number): Gift | undefined => gifts.find((g) => g.day === day);

/** Sticker à afficher pour ce jour (en tenant compte de stickerTestOnly). */
export const stickerFor = (day: number): string | undefined => {
  const g = getGift(day);
  if (!g?.sticker) return undefined;
  return g.stickerTestOnly && !__TEST_BUILD__ ? undefined : g.sticker;
};
