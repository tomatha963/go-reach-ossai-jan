/* Le cours. Dari parlé de Kaboul, en lettres latines (tr) et en écriture dari (fa).
   {P} = prénom de la femme, {ME} = prénom de l'apprenant.
   pic = planche-case (ex. "u1-3") ; a = clé audio ; defi = quand le dire en vrai. */

export type Word = {
  id: string; fa: string; tr: string; fr: string
  pic?: string; num?: string; note?: string; defi?: string; lit?: string
  unit: number; lesson: number
}
export type Line = { who: string; k: string; fa: string; tr: string; fr: string }
export type Turn = { goal: string; ok: number; opts: { k: string; fa: string; tr: string; fr: string }[] }
export type Ask = { ask: string; ok: number; opts: string[] }
export type Step = Line | Turn | Ask
export type Conv = { id: string; title: string; sub: string; scene: string; cast: string[]; steps: Step[] }
export type Unit = {
  id: number; title: string; fa: string; sub: string; tip: string
  motif: string; ground: string; alt: string; line: string; felt: string
  words: Word[]; lessons: string[][]; sents: Sent[]; conv: Conv
}
export type Sent = { k: string; fa: string; tr: string; fr: string }

type W = Omit<Word, 'unit' | 'lesson'>
const w = (id: string, fa: string, tr: string, fr: string, pic = '', x: Partial<W> = {}): W => ({ id, fa, tr, fr, pic: pic || undefined, ...x })
const s = (k: string, fa: string, tr: string, fr: string): Sent => ({ k, fa, tr, fr })
const L = (who: string, k: string, fa: string, tr: string, fr: string): Line => ({ who, k, fa, tr, fr })
const T = (goal: string, ok: number, ...o: [string, string, string, string][]): Turn => ({ goal, ok, opts: o.map(([k, fa, tr, fr]) => ({ k, fa, tr, fr })) })
const Q = (ask: string, ok: number, ...opts: string[]): Ask => ({ ask, ok, opts })

type U = Omit<Unit, 'words' | 'lessons'> & { l: W[][] }

const RAW: U[] = [
  {
    id: 1, title: 'Salutations', fa: 'سلام', sub: 'Dire bonjour comme à Kaboul', felt: '#1d3a6e',
    motif: 'etoile', ground: 'i', alt: 'm', line: 'y',
    tip: 'En Afghanistan on salue longuement, même quand on revient dans une pièce. Ajoute « jaan » après un prénom : c\'est tendre et respectueux à la fois.',
    l: [
      [
        w('salaam', 'سلام', 'salaam', 'Salut, bonjour', 'u1-1', { note: 'La salutation de tous les jours.', defi: 'en la retrouvant ce soir' }),
        w('chetor', 'چطور استی؟', 'chetor asti?', 'Comment vas-tu ?', 'u1-4', { note: 'Avec un aîné, dis « chetor asten? ».', defi: 'dès qu\'elle rentre' }),
        w('khob_astom', 'خوب استم', 'khub astom', 'Je vais bien', 'u1-5', { defi: 'quand elle te demande comment tu vas' }),
        w('tashakor', 'تشکر', 'tashakor', 'Merci', 'u1-6', { note: 'Le merci afghan. En Iran on dit plutôt « mersi ».', defi: 'la prochaine fois qu\'elle t\'aide' }),
      ], [
        w('sob_bakhair', 'صبح بخیر', 'sob bakhair', 'Bonjour (le matin)', 'u1-8', { defi: 'demain au réveil' }),
        w('shab_bakhair', 'شب بخیر', 'shab bakhair', 'Bonne nuit', 'u1-9', { defi: 'ce soir avant de dormir' }),
        w('khoda_hafez', 'خدا حافظ', 'khodaa haafez', 'Au revoir', 'u1-7', { lit: 'que Dieu te garde', defi: 'en partant le matin' }),
        w('jan', 'جان', 'jaan', 'Chéri, chérie (après un prénom)', 'u1-12', { note: '« {P} jaan » : c\'est tout le titre de cette app.', defi: 'en l\'appelant : {P} jaan' }),
      ], [
        w('salaam_alaikum', 'السلام علیکم', 'as-salaam alaikum', 'Bonjour (respectueux)', 'u1-2', { lit: 'la paix soit sur vous', note: 'La main sur le cœur. Parfait avec les aînés.', defi: 'en saluant quelqu\'un de sa famille' }),
        w('wa_alaikum', 'وعلیکم السلام', 'wa alaikum as-salaam', 'Bonjour (la réponse)', 'u1-3', { note: 'On répond toujours ça à « as-salaam alaikum ».', defi: 'si quelqu\'un te dit « salaam alaikum »' }),
        w('manda_nabashi', 'مانده نباشی', 'maanda nabaashi', 'Bon courage, repose-toi', 'u1-10', { lit: 'ne sois pas fatigué', note: 'Se dit à quelqu\'un qui rentre du travail.', defi: 'quand elle rentre du travail' }),
        w('salamat_bashi', 'سلامت باشی', 'salaamat baashi', 'Merci (réponse affectueuse)', 'u1-11', { lit: 'reste en bonne santé', defi: 'quand elle prend soin de toi' }),
      ],
    ],
    sents: [
      s('s1a', 'سلام، چطور استی؟', 'salaam chetor asti?', 'Salut, comment vas-tu ?'),
      s('s1b', 'خوب استم، تشکر', 'khub astom tashakor', 'Je vais bien, merci'),
      s('s1c', 'شب بخیر، {P} جان', 'shab bakhair {P} jaan', 'Bonne nuit, {P} chérie'),
    ],
    conv: {
      id: 'rentre', title: 'Elle rentre à la maison', sub: 'Les premiers mots du soir', scene: 'soir', cast: ['elle', 'me'], steps: [
        L('elle', 'w_salaam', 'سلام!', 'salaam!', 'Salut !'),
        T('Salue-la et demande-lui comment elle va.', 1,
          ['w_khoda_hafez', 'خدا حافظ', 'khodaa haafez', 'Au revoir'],
          ['s1a', 'سلام، چطور استی؟', 'salaam, chetor asti?', 'Salut, comment vas-tu ?'],
          ['w_tashakor', 'تشکر', 'tashakor', 'Merci']),
        L('elle', 's1b', 'خوب استم، تشکر', 'khub astom, tashakor', 'Je vais bien, merci'),
        Q('Comment va-t-elle ?', 0, 'Bien', 'Elle est fatiguée', 'Elle a faim'),
        T('Elle a travaillé toute la journée. Dis-lui la formule afghane.', 2,
          ['w_sob_bakhair', 'صبح بخیر', 'sob bakhair', 'Bonjour (le matin)'],
          ['w_wa_alaikum', 'وعلیکم السلام', 'wa alaikum as-salaam', 'Bonjour (réponse)'],
          ['w_manda_nabashi', 'مانده نباشی', 'maanda nabaashi', 'Repose-toi, bon courage']),
        L('elle', 'w_salamat_bashi', 'سلامت باشی', 'salaamat baashi', 'Merci, reste en bonne santé'),
        T('Il est tard. Souhaite-lui bonne nuit.', 0,
          ['s1c', 'شب بخیر، {P} جان', 'shab bakhair, {P} jaan', 'Bonne nuit, {P} chérie'],
          ['w_chetor', 'چطور استی؟', 'chetor asti?', 'Comment vas-tu ?'],
          ['w_khob_astom', 'خوب استم', 'khub astom', 'Je vais bien']),
      ],
    },
  },
  {
    id: 2, title: 'Se présenter', fa: 'معرفی', sub: 'Ton nom, d\'où tu viens', felt: '#1c7384',
    motif: 'mont', ground: 'm', alt: 'i', line: 'w',
    tip: 'En dari le verbe va à la fin : « nom de moi {ME} est ». Le petit « -e » relie deux mots : naam-e man, le nom de moi.',
    l: [
      [
        w('man', 'من', 'man', 'Moi, je', 'u2-1', { note: 'À l\'oral, à Kaboul, on entend souvent « ma ».' }),
        w('tu', 'تو', 'tu', 'Toi, tu', 'u2-2', { note: 'Comme en français !' }),
        w('naam', 'نام', 'naam', 'Le nom', 'u2-3'),
        w('naam_e_man', 'نام من … است', 'naam-e man … ast', 'Je m\'appelle…', 'u2-4', { lit: 'nom de moi … est', defi: 'en te présentant : naam-e man {ME} ast' }),
      ], [
        w('naam_e_tu', 'نام تو چیست؟', 'naam-e tu chist?', 'Comment t\'appelles-tu ?', 'u2-5', { defi: 'à un enfant de la famille' }),
        w('az_kuja', 'از کجا استی؟', 'az kujaa asti?', 'D\'où viens-tu ?', 'u2-6', { defi: 'au prochain Afghan que tu croises' }),
        w('faraansa', 'فرانسه', 'faraansa', 'La France', 'u2-8'),
        w('man_az_faraansa', 'من از فرانسه استم', 'man az faraansa astom', 'Je viens de France', 'u2-9', { defi: 'à quelqu\'un de sa famille, au téléphone' }),
      ], [
        w('afghanistan', 'افغانستان', 'afghaanestaan', 'L\'Afghanistan', 'u2-7'),
        w('dari', 'دری', 'dari', 'Le dari', 'u2-11'),
        w('kami_dari', 'کمی دری می‌فهمم', 'kami dari mefahmom', 'Je comprends un peu le dari', 'u2-12', { defi: 'la prochaine fois qu\'elle parle dari au téléphone' }),
        w('khosh_shodom', 'از دیدنت خوش شدم', 'az didanet khosh shodom', 'Ravi de te voir', 'u2-10', { lit: 'de te voir, content je suis devenu', defi: 'quand un proche vient chez vous' }),
      ],
    ],
    sents: [
      s('s2a', 'نام من {ME} است', 'naam-e man {ME} ast', 'Je m\'appelle {ME}'),
      s('s2b', 'من از فرانسه استم', 'man az faraansa astom', 'Je viens de France'),
      s('s2c', 'نام تو چیست؟', 'naam-e tu chist?', 'Comment t\'appelles-tu ?'),
      s('s2d', 'کمی دری می‌فهمم', 'kami dari mefahmom', 'Je comprends un peu le dari'),
    ],
    conv: {
      id: 'cousine', title: 'La cousine au téléphone', sub: '{P} te passe le combiné', scene: 'appel', cast: ['cousine', 'me'], steps: [
        L('cousine', 'w_salaam', 'سلام!', 'salaam!', 'Bonjour !'),
        L('cousine', 's2c', 'نام تو چیست؟', 'naam-e tu chist?', 'Comment t\'appelles-tu ?'),
        T('Présente-toi.', 0,
          ['s2a', 'نام من {ME} است', 'naam-e man {ME} ast', 'Je m\'appelle {ME}'],
          ['w_az_kuja', 'از کجا استی؟', 'az kujaa asti?', 'D\'où viens-tu ?'],
          ['w_shab_bakhair', 'شب بخیر', 'shab bakhair', 'Bonne nuit']),
        L('cousine', 'w_az_kuja', 'از کجا استی؟', 'az kujaa asti?', 'D\'où viens-tu ?'),
        Q('Que veut-elle savoir ?', 1, 'Ton âge', 'D\'où tu viens', 'Si tu vas bien'),
        T('Réponds-lui.', 2,
          ['w_afghanistan', 'افغانستان', 'afghaanestaan', 'L\'Afghanistan'],
          ['w_tashakor', 'تشکر', 'tashakor', 'Merci'],
          ['s2b', 'من از فرانسه استم', 'man az faraansa astom', 'Je viens de France']),
        T('Elle parle vite. Sois modeste.', 1,
          ['w_chetor', 'چطور استی؟', 'chetor asti?', 'Comment vas-tu ?'],
          ['s2d', 'کمی دری می‌فهمم', 'kami dari mefahmom', 'Je comprends un peu le dari'],
          ['w_naam_e_tu', 'نام تو چیست؟', 'naam-e tu chist?', 'Comment t\'appelles-tu ?']),
        L('cousine', 'w_khosh_shodom', 'از دیدنت خوش شدم', 'az didanet khosh shodom', 'Ravie de te rencontrer'),
        L('cousine', 'w_khoda_hafez', 'خدا حافظ', 'khodaa haafez', 'Au revoir'),
      ],
    },
  },
  {
    id: 3, title: 'Les essentiels', fa: 'بلی، نه', sub: 'Oui, non, pardon, moins vite', felt: '#6b1420',
    motif: 'losange', ground: 'i', alt: 'r', line: 'y',
    tip: '« besyaar » (très) est typiquement afghan : les Iraniens disent « kheyli ». Et « gap zadan », c\'est parler.',
    l: [
      [
        w('bale', 'بلی', 'bale', 'Oui', 'u3-1', { defi: 'à sa prochaine question' }),
        w('na', 'نه', 'na', 'Non', 'u3-2', { note: 'À Kaboul on entend aussi « ne ».' }),
        w('lotfan', 'لطفاً', 'lotfan', 'S\'il te plaît', 'u3-3', { defi: 'en lui demandant quelque chose à table' }),
        w('bebakhshen', 'ببخشین', 'bebakhshen', 'Pardon, excusez-moi', 'u3-4', { defi: 'la prochaine fois que tu la déranges' }),
      ], [
        w('khob', 'خوب', 'khub', 'Bien, bon', 'u3-5'),
        w('bad', 'بد', 'bad', 'Mauvais', 'u3-6', { note: 'Comme en anglais !' }),
        w('besyaar', 'بسیار', 'besyaar', 'Très, beaucoup', 'u3-7'),
        w('besyaar_khob', 'بسیار خوب', 'besyaar khub', 'Très bien', 'u3-8', { defi: 'quand elle te propose un plan' }),
      ], [
        w('namefahmom', 'نمی‌فهمم', 'namefahmom', 'Je ne comprends pas', 'u3-9', { defi: 'quand elle parle dari et que tu décroches' }),
        w('aahesta', 'آهسته گپ بزن', 'aahesta gap bezan', 'Parle lentement', 'u3-10', { defi: 'quand elle parle trop vite pour toi' }),
        w('qabel', 'قابل تشکر نیست', 'qaabel-e tashakor nest', 'De rien', 'u3-11', { lit: 'ça ne vaut pas un merci', defi: 'quand elle te dit merci' }),
      ],
    ],
    sents: [
      s('s3a', 'بلی، بسیار خوب', 'bale besyaar khub', 'Oui, très bien'),
      s('s3b', 'ببخشین، نمی‌فهمم', 'bebakhshen namefahmom', 'Pardon, je ne comprends pas'),
      s('s3c', 'آهسته گپ بزن، لطفاً', 'aahesta gap bezan lotfan', 'Parle lentement, s\'il te plaît'),
    ],
    conv: {
      id: 'visite', title: 'La première visite', sub: 'Ta belle-mère t\'ouvre la porte', scene: 'porte', cast: ['khushu', 'me'], steps: [
        L('khushu', 'c_visite_0', 'السلام علیکم!', 'as-salaam alaikum!', 'Bonjour !'),
        T('Elle te salue avec respect. Rends-lui son salut.', 0,
          ['c_visite_2', 'وعلیکم السلام', 'wa alaikum as-salaam', 'Bonjour à vous'],
          ['w_shab_bakhair', 'شب بخیر', 'shab bakhair', 'Bonne nuit'],
          ['w_khoda_hafez', 'خدا حافظ', 'khodaa haafez', 'Au revoir']),
        L('khushu', 'c_visite_3', 'چطور استی؟', 'chetor asti?', 'Comment vas-tu ?'),
        T('Réponds poliment.', 1,
          ['w_namefahmom', 'نمی‌فهمم', 'namefahmom', 'Je ne comprends pas'],
          ['c_visite_5', 'خوب استم، تشکر', 'khub astom, tashakor', 'Je vais bien, merci'],
          ['w_bad', 'بد', 'bad', 'Mauvais']),
        L('khushu', 'c_visite_6', 'نام تو چیست؟', 'naam-e tu chist?', 'Comment t\'appelles-tu ?'),
        Q('Que te demande-t-elle ?', 2, 'D\'où tu viens', 'Si tu as faim', 'Comment tu t\'appelles'),
        T('Dis-lui ton nom.', 0,
          ['c_visite_8', 'نام من {ME} است', 'naam-e man {ME} ast', 'Je m\'appelle {ME}'],
          ['w_lotfan', 'لطفاً', 'lotfan', 'S\'il te plaît'],
          ['w_qabel', 'قابل تشکر نیست', 'qaabel-e tashakor nest', 'De rien']),
        L('khushu', 'c_visite_9', 'از کجا استی؟', 'az kujaa asti?', 'D\'où viens-tu ?'),
        T('Réponds-lui.', 1,
          ['w_bale', 'بلی', 'bale', 'Oui'],
          ['c_visite_11', 'من از فرانسه استم', 'man az faraansa astom', 'Je viens de France'],
          ['w_tashakor', 'تشکر', 'tashakor', 'Merci']),
        L('khushu', 'c_visite_12', 'بسیار خوب! خوش آمدید', 'besyaar khub! khosh aamaden', 'Très bien ! Bienvenue'),
      ],
    },
  },
  {
    id: 4, title: 'La famille', fa: 'خانواده', sub: 'La tienne… et celle de {P}', felt: '#c98a16',
    motif: 'famille', ground: 't', alt: 'i', line: 'w',
    tip: 'La famille passe avant tout. Connaître « khusur » et « khushu », beau-père et belle-mère, fera fondre tes beaux-parents.',
    l: [
      [
        w('khanawada', 'خانواده', 'khaanawaada', 'La famille', 'u4-1', { note: 'On dit aussi « faamil ».' }),
        w('madar', 'مادر', 'maadar', 'La mère', 'u4-2'),
        w('padar', 'پدر', 'padar', 'Le père', 'u4-3'),
        w('in', 'این', 'in', 'Ceci, c\'est…', 'u4-12'),
      ], [
        w('baradar', 'برادر', 'baraadar', 'Le frère', 'u4-4'),
        w('khwahar', 'خواهر', 'khwaahar', 'La sœur', 'u4-5', { note: 'À l\'oral, souvent « khaar ».' }),
        w('bacha', 'بچه', 'bacha', 'Le garçon, le fils', 'u4-8'),
        w('dokhtar', 'دختر', 'dokhtar', 'La fille', 'u4-9'),
      ], [
        w('khanum', 'خانم', 'khaanum', 'L\'épouse, madame', 'u4-6', { note: '« khaanum-e man » : ma femme.', defi: 'en la présentant : khaanum-e man' }),
        w('shauhar', 'شوهر', 'shauhar', 'Le mari', 'u4-7'),
        w('khusur', 'خسر', 'khusur', 'Le beau-père', 'u4-10', { defi: 'en demandant des nouvelles de son père' }),
        w('khushu', 'خشو', 'khushu', 'La belle-mère', 'u4-11', { defi: 'en demandant des nouvelles de sa mère' }),
      ],
    ],
    sents: [
      s('s4a', 'این مادر من است', 'in maadar-e man ast', 'C\'est ma mère'),
      s('s4b', 'خانم من {P} است', 'khaanum-e man {P} ast', 'Ma femme, c\'est {P}'),
      s('s4c', 'این برادر من است', 'in baraadar-e man ast', 'C\'est mon frère'),
    ],
    conv: {
      id: 'album', title: 'L\'album photo', sub: 'Un cousin te montre la famille', scene: 'album', cast: ['cousin', 'me'], steps: [
        L('cousin', 'w_salaam', 'سلام!', 'salaam!', 'Salut !'),
        L('cousin', 's4a', 'این مادر من است', 'in maadar-e man ast', 'C\'est ma mère'),
        Q('Qui est sur la photo ?', 0, 'Sa mère', 'Sa sœur', 'Sa femme'),
        L('cousin', 's4c', 'این برادر من است', 'in baraadar-e man ast', 'C\'est mon frère'),
        Q('Et là ?', 1, 'Son père', 'Son frère', 'Son fils'),
        T('À toi : montre-lui {P} sur ton téléphone.', 2,
          ['s4a', 'این مادر من است', 'in maadar-e man ast', 'C\'est ma mère'],
          ['w_khushu', 'خشو', 'khushu', 'La belle-mère'],
          ['s4b', 'خانم من {P} است', 'khaanum-e man {P} ast', 'Ma femme, c\'est {P}']),
        L('cousin', 'w_besyaar_khob', 'بسیار خوب!', 'besyaar khub!', 'Très bien !'),
        T('Remercie-le.', 1,
          ['w_na', 'نه', 'na', 'Non'],
          ['w_tashakor', 'تشکر', 'tashakor', 'Merci'],
          ['w_bad', 'بد', 'bad', 'Mauvais']),
      ],
    },
  },
  {
    id: 5, title: 'Chez la belle-famille', fa: 'مهمانی', sub: 'Les formules qui font fondre une khushu', felt: '#31602c',
    motif: 'theiere', ground: 'm', alt: 'd', line: 'y',
    tip: 'L\'hospitalité a ses formules. En quittant la table, « khaana-taan aabaad » (que votre maison prospère) vaut tous les mercis.',
    l: [
      [
        w('khosh_aamaden', 'خوش آمدید', 'khosh aamaden', 'Bienvenue', 'u5-1', { note: 'Forme polie, pour accueillir.', defi: 'quand quelqu\'un arrive chez vous' }),
        w('befarmaayen', 'بفرمایید', 'befarmaayen', 'Je vous en prie', 'u5-2', { note: 'Pour inviter à entrer, s\'asseoir ou se servir.', defi: 'en servant le thé' }),
        w('mehmaan', 'مهمان', 'mehmaan', 'L\'invité', 'u5-3'),
        w('biyaa', 'بیا', 'biyaa', 'Viens', 'u5-12', { defi: 'pour l\'appeler à côté de toi' }),
      ], [
        w('jor_asti', 'جور استی؟', 'jor asti?', 'Tu vas bien ?', 'u5-4', { note: 'Le « ça va ? » de Kaboul. Les Iraniens ne le disent pas.', defi: 'à la place de « chetor asti » ce soir' }),
        w('alhamdulillah', 'الحمدلله', 'alhamdulillaah', 'Ça va bien, Dieu merci', 'u5-5', { note: 'La réponse classique à « jor asti? ».', defi: 'quand on te demande si tu vas bien' }),
        w('inshallah', 'ان شاء الله', 'inshaallaah', 'Si Dieu le veut', 'u5-6', { defi: 'en parlant d\'un projet ensemble' }),
        w('chashm', 'چشم', 'chashm', 'Avec plaisir, tout de suite', 'u5-7', { lit: 'œil', note: 'Répondre « chashm » à un aîné est très respectueux.', defi: 'quand elle te demande un service' }),
      ], [
        w('zinda_bashi', 'زنده باشی', 'zenda baashi', 'Merci, longue vie à toi', 'u5-8', { note: 'Un merci chaleureux, très afghan.', defi: 'quand elle te rend un service' }),
        w('dastet_dard', 'دستت درد نکند', 'dastet dard nakona', 'Merci pour ta peine', 'u5-9', { lit: 'que ta main n\'ait pas mal', note: 'À dire à qui a cuisiné pour toi.', defi: 'après le prochain repas qu\'elle prépare' }),
        w('khanatan_abad', 'خانه تان آباد', 'khaana-taan aabaad', 'Merci pour l\'accueil', 'u5-10', { lit: 'que votre maison prospère', defi: 'en quittant la table chez sa famille' }),
        w('qurbanet', 'قربانت شوم', 'qurbaanet shawom', 'Je ferais tout pour toi', 'u5-11', { note: 'Très tendre, en famille ou en amour.', defi: 'quand elle te fait un cadeau' }),
      ],
    ],
    sents: [
      s('s5a', 'خوش آمدید، بفرمایید', 'khosh aamaden befarmaayen', 'Bienvenue, entrez'),
      s('s5b', 'دستت درد نکند، {P} جان', 'dastet dard nakona {P} jaan', 'Merci pour ta peine, {P} chérie'),
      s('s5c', 'جور استی؟ الحمدلله', 'jor asti? alhamdulillaah', 'Tu vas bien ? Dieu merci'),
    ],
    conv: {
      id: 'invite', title: 'L\'invité parfait', sub: 'Un thé chez ta khushu', scene: 'porte', cast: ['khushu', 'me'], steps: [
        L('khushu', 's5a', 'خوش آمدید، بفرمایید', 'khosh aamaden, befarmaayen', 'Bienvenue, entrez'),
        T('Salue-la avec respect.', 2,
          ['w_biyaa', 'بیا', 'biyaa', 'Viens'],
          ['w_naam', 'نام', 'naam', 'Le nom'],
          ['w_salaam_alaikum', 'السلام علیکم', 'as-salaam alaikum', 'Bonjour']),
        L('khushu', 'w_jor_asti', 'جور استی؟', 'jor asti?', 'Tu vas bien ?'),
        T('Réponds à l\'afghane.', 0,
          ['w_alhamdulillah', 'الحمدلله', 'alhamdulillaah', 'Ça va bien, Dieu merci'],
          ['w_mehmaan', 'مهمان', 'mehmaan', 'L\'invité'],
          ['w_na', 'نه', 'na', 'Non']),
        Q('Elle te demande d\'apporter le plateau. Quel mot montre ton respect ?', 1, 'na', 'chashm', 'cheraa'),
        T('Dis-le.', 0,
          ['w_chashm', 'چشم', 'chashm', 'Avec plaisir'],
          ['w_namefahmom', 'نمی‌فهمم', 'namefahmom', 'Je ne comprends pas'],
          ['w_khoda_hafez', 'خدا حافظ', 'khodaa haafez', 'Au revoir']),
        L('khushu', 'w_zinda_bashi', 'زنده باشی', 'zenda baashi', 'Merci, longue vie à toi'),
        T('Tu repars. Remercie-la pour l\'accueil.', 1,
          ['w_befarmaayen', 'بفرمایید', 'befarmaayen', 'Je vous en prie'],
          ['w_khanatan_abad', 'خانه تان آباد', 'khaana-taan aabaad', 'Merci pour l\'accueil'],
          ['w_chetor', 'چطور استی؟', 'chetor asti?', 'Comment vas-tu ?']),
        L('khushu', 'w_qurbanet', 'قربانت شوم', 'qurbaanet shawom', 'Je ferais tout pour toi'),
      ],
    },
  },
  {
    id: 6, title: 'Compter', fa: '۱ ۲ ۳', sub: 'De yak à dah', felt: '#e9dcc2',
    motif: 'chiffre', ground: 'i', alt: 'l', line: 'w',
    tip: 'Les chiffres s\'écrivent de gauche à droite, même si le texte va de droite à gauche.',
    l: [
      [
        w('yak', 'یک', 'yak', 'Un', '', { num: '۱' }), w('du', 'دو', 'du', 'Deux', '', { num: '۲' }), w('se', 'سه', 'se', 'Trois', '', { num: '۳', defi: 'en comptant avant une photo : yak, du, se !' }),
      ], [
        w('chaar', 'چهار', 'chaar', 'Quatre', '', { num: '۴' }), w('panj', 'پنج', 'panj', 'Cinq', '', { num: '۵', note: 'Comme le Pandjchir, la vallée des cinq lions.' }), w('shash', 'شش', 'shash', 'Six', '', { num: '۶' }),
      ], [
        w('haft', 'هفت', 'haft', 'Sept', '', { num: '۷' }), w('hasht', 'هشت', 'hasht', 'Huit', '', { num: '۸' }), w('noh', 'نه', 'noh', 'Neuf', '', { num: '۹', note: 'S\'écrit comme « na » (non). Le contexte décide.' }), w('dah', 'ده', 'dah', 'Dix', '', { num: '۱۰', defi: 'en comptant jusqu\'à dix avec elle' }),
      ],
    ],
    sents: [s('s6a', 'یک، دو، سه!', 'yak du se!', 'Un, deux, trois !'), s('s6b', 'چهار، پنج، شش', 'chaar panj shash', 'Quatre, cinq, six')],
    conv: {
      id: 'cache', title: 'Cache-cache', sub: 'Avec le petit cousin', scene: 'album', cast: ['petit', 'me'], steps: [
        L('petit', 'w_biyaa', 'بیا!', 'biyaa!', 'Viens !'),
        L('petit', 's6a', 'یک، دو، سه!', 'yak, du, se!', 'Un, deux, trois !'),
        T('Continue de compter.', 1,
          ['s6a', 'یک، دو، سه!', 'yak, du, se!', 'Un, deux, trois !'],
          ['s6b', 'چهار، پنج، شش', 'chaar, panj, shash', 'Quatre, cinq, six'],
          ['w_dah', 'ده', 'dah', 'Dix']),
        L('petit', 'w_haft', 'هفت…', 'haft…', 'Sept…'),
        T('Et après ?', 0,
          ['w_hasht', 'هشت', 'hasht', 'Huit'],
          ['w_panj', 'پنج', 'panj', 'Cinq'],
          ['w_yak', 'یک', 'yak', 'Un']),
        L('petit', 'w_noh', 'نه…', 'noh…', 'Neuf…'),
        T('Finis !', 2,
          ['w_se', 'سه', 'se', 'Trois'],
          ['w_chaar', 'چهار', 'chaar', 'Quatre'],
          ['w_dah', 'ده', 'dah!', 'Dix !']),
        L('petit', 'w_besyaar_khob', 'بسیار خوب!', 'besyaar khub!', 'Très bien !'),
      ],
    },
  },
  {
    id: 7, title: 'À table', fa: 'نان', sub: 'Autour du dastarkhaan', felt: '#3f8f9c',
    motif: 'grenade', ground: 't', alt: 'w', line: 'y',
    tip: '« naan khordan », manger du pain, veut dire prendre un repas. Et pendant le repas, on se dit « nosh-e jaan » !',
    l: [
      [
        w('naan', 'نان', 'naan', 'Le pain, le repas', 'u7-1'),
        w('aab', 'آب', 'aab', 'L\'eau', 'u7-2', { note: 'À Kaboul on dit souvent « aaw ».', defi: 'en demandant de l\'eau à table' }),
        w('chaai', 'چای', 'chaai', 'Le thé', 'u7-3', { note: 'Servi à chaque visite, sans exception.', defi: 'en lui proposant un thé' }),
        w('chai_sabz', 'چای سبز', 'chaai-e sabz', 'Le thé vert', 'u7-4', { defi: 'en lui proposant un thé vert' }),
      ], [
        w('palaw', 'پلو', 'palaw', 'Le riz pilaf', 'u7-5'),
        w('qabuli', 'قابلی پلو', 'qaabuli palaw', 'Le qabuli palaw', 'u7-6', { note: 'Riz, agneau, carottes, raisins secs : LE plat afghan.', defi: 'en réclamant ton plat préféré' }),
        w('mantu', 'منتو', 'mantu', 'Les mantu, raviolis vapeur', 'u7-7'),
        w('bolani', 'بولانی', 'bolaani', 'Le bolani, galette farcie', 'u7-8'),
        w('gosht', 'گوشت', 'gosht', 'La viande', 'u7-9'),
      ], [
        w('anaar', 'انار', 'anaar', 'La grenade', 'u7-10', { note: 'Celles de Kandahar sont célèbres.' }),
        w('mazadar', 'مزه‌دار', 'mazadaar', 'Délicieux', 'u7-11', { defi: 'pendant le prochain repas qu\'elle prépare' }),
        w('goshna', 'گشنه استم', 'goshna astom', 'J\'ai faim', 'u7-12', { defi: 'en rentrant ce soir' }),
        w('nosh_e_jan', 'نوش جان', 'nosh-e jaan', 'Bon appétit', 'x-1', { note: 'Aussi en réponse à un merci pour le repas.', defi: 'au prochain repas ensemble' }),
      ],
    ],
    sents: [
      s('s7a', 'دو چای، لطفاً', 'du chaai lotfan', 'Deux thés, s\'il te plaît'),
      s('s7b', 'نان مزه‌دار است', 'naan mazadaar ast', 'Le repas est délicieux'),
      s('s7c', 'قابلی پلو بسیار مزه‌دار است', 'qaabuli palaw besyaar mazadaar ast', 'Le qabuli est vraiment délicieux'),
    ],
    conv: {
      id: 'diner', title: 'Le dîner du vendredi', sub: '{P} a préparé un qabuli', scene: 'table', cast: ['elle', 'me'], steps: [
        L('elle', 'c_diner_0', 'نان تیار است!', 'naan tayaar ast!', 'Le repas est prêt !'),
        T('Tu meurs de faim. Dis-le.', 0,
          ['c_diner_1', 'گشنه استم!', 'goshna astom!', 'J\'ai faim !'],
          ['w_namefahmom', 'نمی‌فهمم', 'namefahmom', 'Je ne comprends pas'],
          ['w_shab_bakhair', 'شب بخیر', 'shab bakhair', 'Bonne nuit']),
        L('elle', 'c_diner_2', 'نوش جان!', 'nosh-e jaan!', 'Bon appétit !'),
        T('Tu goûtes : c\'est excellent.', 1,
          ['w_bad', 'بد', 'bad', 'Mauvais'],
          ['c_diner_4', 'بسیار مزه‌دار است!', 'besyaar mazadaar ast!', 'C\'est vraiment délicieux !'],
          ['w_aab', 'آب', 'aab', 'L\'eau']),
        L('elle', 'c_diner_5', 'چای می‌خوری؟', 'chaai mekhori?', 'Tu veux du thé ?'),
        Q('Que te propose-t-elle ?', 0, 'Du thé', 'De l\'eau', 'Du pain'),
        T('Accepte poliment.', 2,
          ['w_na', 'نه', 'na', 'Non'],
          ['w_gosht', 'گوشت', 'gosht', 'La viande'],
          ['c_diner_8', 'بلی، لطفاً', 'bale, lotfan', 'Oui, s\'il te plaît']),
        T('Le repas est fini. Remercie-la pour sa peine.', 0,
          ['c_diner_10', 'دستت درد نکند، {P} جان', 'dastet dard nakona, {P} jaan', 'Merci pour ta peine, {P} chérie'],
          ['w_az_kuja', 'از کجا استی؟', 'az kujaa asti?', 'D\'où viens-tu ?'],
          ['w_yak', 'یک', 'yak', 'Un']),
        L('elle', 'c_diner_11', 'نوش جان، عزیزم', 'nosh-e jaan, azizem', 'Avec plaisir, mon chéri'),
      ],
    },
  },
  {
    id: 8, title: 'Les mots du cœur', fa: 'دل', sub: 'Ce que tu as vraiment envie de lui dire', felt: '#22224f',
    motif: 'coeur', ground: 'i', alt: 'l', line: 'y',
    tip: 'Le dari est la langue de Rumi, né à Balkh. Le chanteur Ahmad Zahir a rendu « dostet daarom » inoubliable.',
    l: [
      [
        w('dostat_daram', 'دوستت دارم', 'dostet daarom', 'Je t\'aime', 'u8-1', { note: 'À l\'écrit : « dostat daaram ». À Kaboul on dit « dostet daarom ».', defi: 'à un moment où elle ne s\'y attend pas' }),
        w('man_ham', 'من هم دوستت دارم', 'man ham dostet daarom', 'Moi aussi je t\'aime', 'u8-2', { defi: 'quand elle te dit « dostet daarom »' }),
        w('azizam', 'عزیزم', 'azizem', 'Mon chéri, ma chérie', 'u8-4', { defi: 'à la place de son prénom' }),
        w('jan_e_man', 'جان من', 'jaan-e man', 'Mon âme', 'u8-3', { defi: 'en l\'appelant' }),
      ], [
        w('del', 'دل', 'del', 'Le cœur', 'u8-5'),
        w('maqbul', 'مقبول', 'maqbul', 'Belle, jolie', 'u8-6', { note: 'Le mot de tous les jours à Kaboul. « Zebaa » est plus poétique.' }),
        w('tu_maqbul', 'تو مقبول استی', 'tu maqbul asti', 'Tu es belle', 'u8-7', { defi: 'quand elle se prépare pour sortir' }),
        w('hamesha', 'همیشه', 'hamesha', 'Toujours', 'u8-8'),
      ], [
        w('khosh', 'خوش', 'khosh', 'Heureux, content', 'u8-9'),
        w('khosh_astom', 'خوش استم', 'khosh astom', 'Je suis heureux', 'u8-10', { defi: 'ce soir, simplement' }),
        w('poshtet_deq', 'پشتت دق شدم', 'poshtet deq shodom', 'Tu me manques', 'u8-12', { lit: 'derrière toi, je suis devenu triste', note: 'Très kaboulien. Plus classique : « delem baraayet tang shoda ».', defi: 'par message quand vous êtes loin' }),
      ],
    ],
    sents: [
      s('s8a', '{P} جان، دوستت دارم', '{P} jaan dostet daarom', '{P} chérie, je t\'aime'),
      s('s8b', 'تو بسیار مقبول استی', 'tu besyaar maqbul asti', 'Tu es très belle'),
      s('s8c', 'دوستت دارم، همیشه', 'dostet daarom hamesha', 'Je t\'aime, pour toujours'),
      s('s8d', 'با تو خوش استم', 'baa tu khosh astom', 'Avec toi, je suis heureux'),
    ],
    conv: {
      id: 'soir', title: 'Un soir à deux', sub: 'Vous sortez ce soir', scene: 'soir', cast: ['elle', 'me'], steps: [
        L('elle', 'c_soir_0', 'سلام {ME} جان!', 'salaam {ME} jaan!', 'Salut {ME} chéri !'),
        T('Elle rentre du travail. Tu connais la formule.', 1,
          ['w_nosh_e_jan', 'نوش جان', 'nosh-e jaan', 'Bon appétit'],
          ['c_soir_2', 'مانده نباشی', 'maanda nabaashi', 'Repose-toi, bon courage'],
          ['w_dah', 'ده', 'dah', 'Dix']),
        L('elle', 'c_soir_3', 'سلامت باشی', 'salaamat baashi', 'Merci, reste en bonne santé'),
        T('Elle s\'est faite belle pour sortir. Dis-le-lui.', 2,
          ['w_goshna', 'گشنه استم', 'goshna astom', 'J\'ai faim'],
          ['w_in', 'این', 'in', 'Ceci'],
          ['c_soir_5', 'تو بسیار مقبول استی', 'tu besyaar maqbul asti', 'Tu es très belle']),
        L('elle', 'c_soir_6', 'تشکر، عزیزم', 'tashakor, azizem', 'Merci, mon chéri'),
        T('Et maintenant, le plus important.', 0,
          ['c_soir_8', 'دوستت دارم', 'dostet daarom', 'Je t\'aime'],
          ['w_khoda_hafez', 'خدا حافظ', 'khodaa haafez', 'Au revoir'],
          ['w_chashm', 'چشم', 'chashm', 'Avec plaisir']),
        L('elle', 'c_soir_9', 'من هم دوستت دارم', 'man ham dostet daarom', 'Moi aussi je t\'aime'),
        Q('Qu\'a-t-elle répondu ?', 1, 'Bonne nuit', 'Moi aussi je t\'aime', 'Tu me manques'),
        T('Il est tard. Souhaite-lui bonne nuit, tendrement.', 1,
          ['w_sob_bakhair', 'صبح بخیر', 'sob bakhair', 'Bonjour (le matin)'],
          ['c_soir_11', 'شب بخیر، جان من', 'shab bakhair, jaan-e man', 'Bonne nuit, mon âme'],
          ['w_mehmaan', 'مهمان', 'mehmaan', 'L\'invité']),
      ],
    },
  },
  {
    id: 9, title: 'Poser des questions', fa: 'کجا؟', sub: 'Qui, quoi, où, quand, combien', felt: '#5a3420',
    motif: 'question', ground: 'm', alt: 'i', line: 'w',
    tip: 'Dans « waqt » (le temps), le و se prononce « w » en Afghanistan, et « v » en Iran.',
    l: [
      [
        w('chi', 'چی', 'chi', 'Quoi', 'u9-1'), w('ki', 'کی', 'ki', 'Qui', 'u9-3'), w('kujaa', 'کجا', 'kujaa', 'Où', 'u9-2'),
      ], [
        w('chera', 'چرا', 'cheraa', 'Pourquoi', 'u9-4', { defi: 'à sa prochaine décision surprenante' }), w('chand', 'چند', 'chand', 'Combien', 'u9-5'), w('chi_waqt', 'چی وقت', 'chi waqt', 'Quand', 'u9-6', { defi: 'en demandant quand on mange' }),
      ], [
        w('in_chist', 'این چیست؟', 'in chist?', 'Qu\'est-ce que c\'est ?', 'u9-7', { defi: 'en montrant un plat ou un objet' }), w('khaana', 'خانه', 'khaana', 'La maison', 'u9-8'),
      ],
    ],
    sents: [
      s('s9a', 'خانه کجا است؟', 'khaana kujaa ast?', 'Où est la maison ?'),
      s('s9b', '{P} کجا است؟', '{P} kujaa ast?', 'Où est {P} ?'),
      s('s9c', 'این چیست؟', 'in chist?', 'Qu\'est-ce que c\'est ?'),
    ],
    conv: {
      id: 'tel', title: 'Un appel de Kaboul', sub: 'Ton beau-père au téléphone', scene: 'appel', cast: ['khusur', 'me'], steps: [
        L('khusur', 'c_tel_0', 'الو! {ME} جان، جور استی؟', 'alo! {ME} jaan, jor asti?', 'Allô ! {ME}, tu vas bien ?'),
        T('Réponds à l\'afghane.', 1,
          ['w_bebakhshen', 'ببخشین', 'bebakhshen', 'Pardon'],
          ['c_tel_2', 'الحمدلله، خوب استم', 'alhamdulillaah, khub astom', 'Dieu merci, je vais bien'],
          ['w_chand', 'چند', 'chand?', 'Combien ?']),
        L('khusur', 'c_tel_3', '{P} کجا است؟', '{P} kujaa ast?', 'Où est {P} ?'),
        Q('Que demande-t-il ?', 0, 'Où est {P}', 'Qui est {P}', 'Pourquoi {P} est fatiguée'),
        T('Réponds : elle est à la maison.', 2,
          ['w_chi_waqt', 'چی وقت؟', 'chi waqt?', 'Quand ?'],
          ['w_khushu', 'خشو', 'khushu', 'La belle-mère'],
          ['c_tel_5', '{P} در خانه است', '{P} dar khaana ast', '{P} est à la maison']),
        L('khusur', 'c_tel_6', 'خوب، خوب! امروز در کابل هوا بسیار خوب است و…', 'khub, khub! emroz dar Kaabul hawaa besyaar khub ast wa…', 'Bien, bien ! Aujourd\'hui à Kaboul il fait très beau et…'),
        T('Il parle trop vite. Demande-lui de ralentir.', 0,
          ['c_tel_8', 'ببخشین، آهسته گپ بزن، لطفاً', 'bebakhshen, aahesta gap bezan, lotfan', 'Pardon, parle lentement s\'il te plaît'],
          ['w_nosh_e_jan', 'نوش جان', 'nosh-e jaan', 'Bon appétit'],
          ['w_biyaa', 'بیا', 'biyaa', 'Viens']),
        L('khusur', 'c_tel_9', 'خو، خو! دری می‌فهمی؟', 'kho, kho! dari mefahmi?', 'D\'accord ! Tu comprends le dari ?'),
        T('Sois modeste.', 1,
          ['w_na', 'نه', 'na', 'Non'],
          ['c_tel_11', 'کمی دری می‌فهمم', 'kami dari mefahmom', 'Je comprends un peu le dari'],
          ['w_chera', 'چرا', 'cheraa?', 'Pourquoi ?']),
        L('khusur', 'c_tel_12', 'شاباش! خدا حافظ', 'shaabaash! khodaa haafez', 'Bravo ! Au revoir'),
      ],
    },
  },
  {
    id: 10, title: 'Fêtes et vœux', fa: 'جشن', sub: 'Aïd, Nawroz, anniversaires', felt: '#a8641a',
    motif: 'tulipe', ground: 'w', alt: 't', line: 'm',
    tip: 'Nawroz, le nouvel an du 21 mars, se fête avec le « haft mewa », une compote de sept fruits secs.',
    l: [
      [
        w('eid', 'عید', 'eid', 'L\'Aïd', 'u10-1'),
        w('eidetan_mobarak', 'عید تان مبارک', 'eid-etaan mobaarak', 'Bonne fête de l\'Aïd', 'u10-2', { defi: 'au prochain Aïd, à toute sa famille' }),
        w('mobarak', 'مبارک', 'mobaarak', 'Félicitations, béni soit…', 'u10-3', { defi: 'à la prochaine bonne nouvelle' }),
        w('tabrik', 'تبریک', 'tabrik', 'Bravo, félicitations', 'u10-4'),
      ], [
        w('nawroz', 'نوروز', 'nawroz', 'Nawroz, le nouvel an', 'u10-5'),
        w('nawroz_mobarak', 'نوروز مبارک', 'nawroz mobaarak', 'Joyeux Nawroz', 'u10-6', { defi: 'le 21 mars au matin' }),
        w('haft_mewa', 'هفت میوه', 'haft mewa', 'La compote des sept fruits', 'u10-7', { note: 'Raisins secs, pistaches, amandes, abricots…' }),
      ], [
        w('saal_e_naw', 'سال نو مبارک', 'saal-e naw mobaarak', 'Bonne année', 'u10-11', { defi: 'le 1er janvier à minuit' }),
        w('tawalodet', 'تولدت مبارک', 'tawalodet mobaarak', 'Joyeux anniversaire', 'u10-9', { defi: 'à son prochain anniversaire, en premier' }),
        w('jashn', 'جشن', 'jashn', 'La fête', 'u10-10'),
      ],
    ],
    sents: [
      s('s10a', 'عید تان مبارک', 'eid-etaan mobaarak', 'Bonne fête de l\'Aïd'),
      s('s10b', 'تولدت مبارک، {P} جان', 'tawalodet mobaarak {P} jaan', 'Joyeux anniversaire, {P} chérie'),
      s('s10c', 'نوروز مبارک!', 'nawroz mobaarak!', 'Joyeux Nawroz !'),
    ],
    conv: {
      id: 'nawroz', title: 'Nawroz en famille', sub: 'Le 21 mars chez tes beaux-parents', scene: 'nawroz', cast: ['khushu', 'me'], steps: [
        L('khushu', 'c_nawroz_0', 'خوش آمدید! بفرمایید', 'khosh aamaden! befarmaayen', 'Bienvenue ! Entre'),
        T('C\'est le nouvel an. Souhaite-le-lui.', 1,
          ['w_shab_bakhair', 'شب بخیر', 'shab bakhair', 'Bonne nuit'],
          ['c_nawroz_2', 'نوروز مبارک!', 'nawroz mobaarak!', 'Joyeux Nawroz !'],
          ['w_tawalodet', 'تولدت مبارک', 'tawalodet mobaarak', 'Joyeux anniversaire']),
        L('khushu', 'c_nawroz_3', 'سال نو مبارک! هفت میوه بخور', 'saal-e naw mobaarak! haft mewa bokhor', 'Bonne année ! Mange du haft mewa'),
        Q('Qu\'est-ce qu\'elle t\'offre ?', 2, 'Du thé vert', 'Du qabuli', 'La compote des sept fruits'),
        T('Elle te demande d\'apporter des chaises. Réponds avec respect.', 0,
          ['c_nawroz_6', 'چشم', 'chashm', 'Avec plaisir, tout de suite'],
          ['w_chera', 'چرا', 'cheraa?', 'Pourquoi ?'],
          ['w_na', 'نه', 'na', 'Non']),
        L('khushu', 'c_nawroz_7', 'زنده باشی!', 'zenda baashi!', 'Merci, mon fils !'),
        T('Tu repars. Remercie-la, à l\'afghane.', 1,
          ['w_khob_astom', 'خوب استم', 'khub astom', 'Je vais bien'],
          ['c_nawroz_9', 'خانه تان آباد', 'khaana-taan aabaad', 'Merci pour votre accueil'],
          ['w_in_chist', 'این چیست؟', 'in chist?', 'Qu\'est-ce que c\'est ?']),
        L('khushu', 'c_nawroz_10', 'قربانت شوم، بچیم', 'qurbaanet shawom, bachem', 'Je t\'adore, mon fils'),
      ],
    },
  },
  {
    id: 11, title: 'Cent pour cent afghan', fa: 'گپ', sub: 'Ce qu\'on n\'apprend pas dans un livre de farsi', felt: '#8d8478',
    motif: 'cerf', ground: 'i', alt: 'l', line: 'w',
    tip: 'Le dari a pris « motar » et « baaisikel » à l\'anglais, là où le farsi d\'Iran a puisé dans le français.',
    l: [
      [
        w('gap_zadan', 'گپ زدن', 'gap zadan', 'Parler, discuter', 'u11-1', { note: 'En Iran on dit « harf zadan ».' }),
        w('kho', 'خو', 'kho', 'OK, d\'accord', 'u11-8', { note: 'Le « OK » afghan de tous les jours.', defi: 'la prochaine fois qu\'elle te demande quelque chose' }),
        w('motar', 'موتر', 'motar', 'La voiture', 'u11-2', { note: 'De l\'anglais « motor ».' }),
        w('chawki', 'چوکی', 'chawki', 'La chaise', 'u11-3'),
      ], [
        w('emroz', 'امروز', 'emroz', 'Aujourd\'hui', 'u11-5'),
        w('farda', 'فردا', 'fardaa', 'Demain', 'u11-6', { defi: 'en lui disant à demain' }),
        w('diroz', 'دیروز', 'diroz', 'Hier', 'u11-7'),
        w('kaar', 'کار', 'kaar', 'Le travail', 'u11-4'),
      ], [
        w('shafakhana', 'شفاخانه', 'shafaakhaana', 'L\'hôpital', 'u11-9', { lit: 'maison de guérison' }),
        w('baisikel', 'بایسیکل', 'baaisikel', 'Le vélo', 'u11-10'),
        w('naan_khordan', 'نان خوردن', 'naan khordan', 'Manger, prendre un repas', 'u11-11'),
      ],
    ],
    sents: [
      s('s11a', 'بیا گپ بزنیم', 'biyaa gap bezanem', 'Viens, on discute'),
      s('s11b', 'فردا کار دارم', 'fardaa kaar daarom', 'Demain, j\'ai du travail'),
      s('s11c', 'موتر من کجا است؟', 'motar-e man kujaa ast?', 'Où est ma voiture ?'),
    ],
    conv: {
      id: 'gap', title: 'Viens, on discute', sub: 'Toute une conversation, sans filet', scene: 'table', cast: ['elle', 'me'], steps: [
        L('elle', 's11a', 'بیا گپ بزنیم', 'biyaa gap bezanem', 'Viens, on discute'),
        T('Accepte, à l\'afghane.', 0,
          ['w_kho', 'خو', 'kho', 'OK, d\'accord'],
          ['w_baisikel', 'بایسیکل', 'baaisikel', 'Le vélo'],
          ['w_diroz', 'دیروز', 'diroz', 'Hier']),
        L('elle', 'w_jor_asti', 'جور استی؟', 'jor asti?', 'Tu vas bien ?'),
        T('Oui, mais préviens-la pour demain.', 1,
          ['w_emroz', 'امروز', 'emroz', 'Aujourd\'hui'],
          ['s11b', 'فردا کار دارم', 'fardaa kaar daarom', 'Demain, j\'ai du travail'],
          ['w_eid', 'عید', 'eid', 'L\'Aïd']),
        L('elle', 'w_manda_nabashi', 'مانده نباشی', 'maanda nabaashi', 'Bon courage'),
        T('Tu as perdu tes clés… et ta voiture.', 2,
          ['s9a', 'خانه کجا است؟', 'khaana kujaa ast?', 'Où est la maison ?'],
          ['w_chawki', 'چوکی', 'chawki', 'La chaise'],
          ['s11c', 'موتر من کجا است؟', 'motar-e man kujaa ast?', 'Où est ma voiture ?']),
        L('elle', 'w_namefahmom', 'نمی‌فهمم!', 'namefahmom!', 'Je ne comprends pas !'),
        T('Finis en beauté.', 0,
          ['s8c', 'دوستت دارم، همیشه', 'dostet daarom, hamesha', 'Je t\'aime, pour toujours'],
          ['w_bad', 'بد', 'bad', 'Mauvais'],
          ['w_shafakhana', 'شفاخانه', 'shafaakhaana', 'L\'hôpital']),
      ],
    },
  },
  {
    id: 12, title: 'Je veux, je peux', fa: 'می‌خواهم', sub: 'Les verbes qui débloquent tout', felt: '#1f5f63',
    motif: 'cle', ground: 'm', alt: 'd', line: 'w',
    tip: 'La fin du verbe dit qui agit : « -om » pour je, « -i » pour tu. Et « na- » devant, c\'est la négation : mekhaayom, namekhaayom.',
    l: [
      [
        w('mekhaayom', 'می‌خواهم', 'mekhaayom', 'Je veux', 'u12-1', { defi: 'en réclamant du thé : chaai mekhaayom' }),
        w('mekhaayi', 'می‌خواهی؟', 'mekhaayi?', 'Tu veux ?', 'u12-2', { defi: 'en lui montrant quelque chose à manger' }),
        w('namekhaayom', 'نمی‌خواهم', 'namekhaayom', 'Je ne veux pas', 'u12-3', { defi: 'pour refuser gentiment une troisième assiette' }),
        w('metaanom', 'می‌توانم', 'metaanom', 'Je peux', 'u12-4'),
      ], [
        w('merom', 'می‌روم', 'merom', 'Je vais, je pars', 'u12-5', { defi: 'en partant travailler' }),
        w('meyaayom', 'می‌آیم', 'meyaayom', 'Je viens, j\'arrive', 'u12-6', { defi: 'quand elle t\'appelle depuis la cuisine' }),
        w('mekonom', 'می‌کنم', 'mekonom', 'Je fais', 'u12-7'),
        w('medaanom', 'می‌دانم', 'medaanom', 'Je sais', 'u12-8', { defi: 'quand elle te rappelle quelque chose' }),
      ], [
        w('biyaa_berem', 'بیا برویم', 'biyaa berem', 'Viens, on y va', 'u12-9', { defi: 'au moment de sortir' }),
        w('sabr_ko', 'صبر کن', 'sabr ko', 'Attends', 'u12-10', { defi: 'quand elle est déjà à la porte' }),
        w('yak_dafa', 'یک دفعه دیگر', 'yak dafa diga', 'Encore une fois', 'u12-11', { defi: 'pour qu\'elle répète un mot' }),
        w('komak', 'کمک', 'komak', 'De l\'aide', 'u12-12'),
      ],
    ],
    sents: [
      s('s12a', 'چای می‌خواهم', 'chaai mekhaayom', 'Je veux du thé'),
      s('s12b', 'دری گپ زده می‌توانم', 'dari gap zada metaanom', 'Je peux parler dari'),
      s('s12c', 'خانه می‌روم', 'khaana merom', 'Je vais à la maison'),
      s('s12d', 'چی می‌خواهی؟', 'chi mekhaayi?', 'Que veux-tu ?'),
    ],
    conv: {
      id: 'plan', title: 'On fait quoi ce soir ?', sub: 'Organise la soirée avec {P}', scene: 'soir', cast: ['elle', 'me'], steps: [
        L('elle', 's12d', 'چی می‌خواهی؟', 'chi mekhaayi?', 'Que veux-tu ?'),
        T('Tu veux du thé.', 1,
          ['w_namekhaayom', 'نمی‌خواهم', 'namekhaayom', 'Je ne veux pas'],
          ['s12a', 'چای می‌خواهم', 'chaai mekhaayom', 'Je veux du thé'],
          ['w_motar', 'موتر', 'motar', 'La voiture']),
        L('elle', 'c_plan_2', 'خو، می‌آیم', 'kho, meyaayom', 'D\'accord, j\'arrive'),
        Q('Que fait-elle ?', 0, 'Elle arrive', 'Elle s\'en va', 'Elle dort'),
        T('Propose-lui de sortir.', 2,
          ['w_diroz', 'دیروز', 'diroz', 'Hier'],
          ['w_komak', 'کمک', 'komak', 'De l\'aide'],
          ['w_biyaa_berem', 'بیا برویم', 'biyaa berem', 'Viens, on y va']),
        L('elle', 'w_sabr_ko', 'صبر کن!', 'sabr ko!', 'Attends !'),
        T('Impressionne-la : dis-lui que tu parles dari.', 0,
          ['s12b', 'دری گپ زده می‌توانم', 'dari gap zada metaanom', 'Je peux parler dari'],
          ['s12c', 'خانه می‌روم', 'khaana merom', 'Je vais à la maison'],
          ['w_gosht', 'گوشت', 'gosht', 'La viande']),
        L('elle', 'c_plan_8', 'آفرین! یک دفعه دیگر بگو', 'aafarin! yak dafa diga bogo', 'Bravo ! Dis-le encore une fois'),
      ],
    },
  },
  {
    id: 13, title: 'Comment tu te sens', fa: 'حال', sub: 'Prendre soin l\'un de l\'autre', felt: '#7a2a4a',
    motif: 'soleil', ground: 'i', alt: 't', line: 'y',
    tip: '« maanda shodom » (je suis fatigué) et « maanda nabaashi » (ne sois pas fatigué) partagent le même mot : maanda.',
    l: [
      [
        w('maanda_shodom', 'مانده شدم', 'maanda shodom', 'Je suis fatigué', 'u13-1', { lit: 'fatigué je suis devenu', defi: 'en t\'écroulant sur le canapé' }),
        w('mariz_astom', 'مریض استم', 'mariz astom', 'Je suis malade', 'u13-2'),
        w('khawem_meyaaya', 'خوابم می‌آید', 'khaawem meyaaya', 'J\'ai sommeil', 'u13-3', { lit: 'mon sommeil vient', defi: 'ce soir devant le film' }),
        w('khoshhaal_astom', 'خوشحال استم', 'khosh-haal astom', 'Je suis content', 'u13-4', { defi: 'à la prochaine bonne nouvelle' }),
      ], [
        w('sarem_dard', 'سرم درد می‌کند', 'sarem dard mekona', 'J\'ai mal à la tête', 'u13-5'),
        w('garm_ast', 'گرم است', 'garm ast', 'Il fait chaud', 'u13-6'),
        w('khonok_ast', 'خنک است', 'khonok ast', 'Il fait froid', 'u13-7', { note: 'À Kaboul « khonok » veut dire froid, pas frais.', defi: 'en sortant ce matin' }),
      ], [
        w('chi_gap_ast', 'چی گپ است؟', 'chi gap ast?', 'Quoi de neuf ?', 'u13-8', { lit: 'quelle parole y a-t-il ?', note: 'Aussi « qu\'est-ce qui se passe ? ».', defi: 'en rentrant ce soir' }),
        w('parwaa_nadaara', 'پروا ندارد', 'parwaa nadaara', 'Ce n\'est pas grave', 'u13-9', { note: 'Très afghan.', defi: 'à sa prochaine petite catastrophe' }),
        w('tashwish_nako', 'تشویش نکن', 'tashwish nako', 'Ne t\'inquiète pas', 'u13-10', { note: 'Très afghan aussi.', defi: 'quand elle se fait du souci' }),
      ],
    ],
    sents: [
      s('s13a', 'امروز مانده شدم', 'emroz maanda shodom', 'Aujourd\'hui, je suis fatigué'),
      s('s13b', 'تشویش نکن، {P} جان', 'tashwish nako {P} jaan', 'Ne t\'inquiète pas, {P} chérie'),
      s('s13c', 'امروز بسیار خنک است', 'emroz besyaar khonok ast', 'Aujourd\'hui, il fait très froid'),
    ],
    conv: {
      id: 'soin', title: 'Une longue journée', sub: '{P} ne se sent pas bien', scene: 'soir', cast: ['elle', 'me'], steps: [
        T('Elle s\'assoit sans un mot. Demande ce qui se passe.', 0,
          ['w_chi_gap_ast', 'چی گپ است؟', 'chi gap ast?', 'Qu\'est-ce qui se passe ?'],
          ['w_nawroz_mobarak', 'نوروز مبارک', 'nawroz mobaarak', 'Joyeux Nawroz'],
          ['w_garm_ast', 'گرم است', 'garm ast', 'Il fait chaud']),
        L('elle', 'c_soin_1', 'مانده شدم. سرم درد می‌کند', 'maanda shodom. sarem dard mekona', 'Je suis fatiguée. J\'ai mal à la tête'),
        Q('Où a-t-elle mal ?', 1, 'Au dos', 'À la tête', 'Au cœur'),
        T('Rassure-la.', 2,
          ['w_chera', 'چرا', 'cheraa?', 'Pourquoi ?'],
          ['w_mariz_astom', 'مریض استم', 'mariz astom', 'Je suis malade'],
          ['s13b', 'تشویش نکن، {P} جان', 'tashwish nako, {P} jaan', 'Ne t\'inquiète pas, {P} chérie']),
        L('elle', 'c_soin_4', 'خوابم می‌آید', 'khaawem meyaaya', 'J\'ai sommeil'),
        T('Souhaite-lui bonne nuit.', 1,
          ['w_merom', 'می‌روم', 'merom', 'Je pars'],
          ['s1c', 'شب بخیر، {P} جان', 'shab bakhair, {P} jaan', 'Bonne nuit, {P} chérie'],
          ['w_chand', 'چند', 'chand?', 'Combien ?']),
        L('elle', 'c_soin_6', 'زنده باشی، عزیزم', 'zenda baashi, azizem', 'Merci, mon chéri'),
      ],
    },
  },
  {
    id: 14, title: 'Au bazar', fa: 'بازار', sub: 'Demander, comparer, marchander', felt: '#b4552a',
    motif: 'chameau', ground: 'm', alt: 'd', line: 'y',
    tip: '« kalaan » (grand) et « khord » (petit) sont les mots de tous les jours à Kaboul. En Iran on dirait « bozorg » et « kuchak ».',
    l: [
      [
        w('chand_ast', 'چند است؟', 'chand ast?', 'C\'est combien ?', 'u14-1', { defi: 'en faisant les courses ensemble' }),
        w('qimat_ast', 'قیمت است', 'qimat ast', 'C\'est cher', 'u14-2', { note: 'En Iran on dit « geraan ».', defi: 'devant une étiquette' }),
        w('arzaan', 'ارزان', 'arzaan', 'Bon marché', 'u14-3'),
        w('paysa', 'پیسه', 'paysa', 'L\'argent', 'u14-4', { note: 'En Iran on dit « pul ».' }),
      ], [
        w('mewa', 'میوه', 'mewa', 'Les fruits', 'u14-5'),
        w('tarkaari', 'ترکاری', 'tarkaari', 'Les légumes', 'u14-6'),
        w('seb', 'سیب', 'seb', 'La pomme', 'u14-7', { defi: 'en lui tendant une pomme' }),
        w('dokaan', 'دکان', 'dokaan', 'La boutique', 'u14-8'),
      ], [
        w('kalaan', 'کلان', 'kalaan', 'Grand', 'u14-9'),
        w('khord', 'خرد', 'khord', 'Petit', 'u14-10'),
        w('bas_ast', 'بس است', 'bas ast', 'Ça suffit', 'u14-11', { defi: 'quand on te ressert encore du riz' }),
      ],
    ],
    sents: [
      s('s14a', 'این چند است؟', 'in chand ast?', 'C\'est combien, ça ?'),
      s('s14b', 'بسیار قیمت است!', 'besyaar qimat ast!', 'C\'est très cher !'),
      s('s14c', 'سیب می‌خواهم', 'seb mekhaayom', 'Je veux des pommes'),
    ],
    conv: {
      id: 'bazar', title: 'Le marchand de fruits', sub: 'Un matin au bazar de Kaboul', scene: 'bazar', cast: ['marchand', 'me'], steps: [
        L('marchand', 'c_bazar_0', 'سلام! بفرمایید', 'salaam! befarmaayen', 'Bonjour ! Je vous en prie'),
        T('Tu veux des pommes.', 1,
          ['w_seb', 'سیب', 'seb', 'La pomme'],
          ['s14c', 'سیب می‌خواهم', 'seb mekhaayom', 'Je veux des pommes'],
          ['w_dokaan', 'دکان', 'dokaan', 'La boutique']),
        T('Demande le prix.', 0,
          ['s14a', 'این چند است؟', 'in chand ast?', 'C\'est combien, ça ?'],
          ['w_kujaa', 'کجا', 'kujaa?', 'Où ?'],
          ['w_bas_ast', 'بس است', 'bas ast', 'Ça suffit']),
        L('marchand', 'c_bazar_3', 'ده افغانی', 'dah afghaani', 'Dix afghanis'),
        Q('Combien demande-t-il ?', 2, 'Deux afghanis', 'Cinq afghanis', 'Dix afghanis'),
        T('Marchande un peu !', 1,
          ['w_arzaan', 'ارزان', 'arzaan', 'Bon marché'],
          ['s14b', 'بسیار قیمت است!', 'besyaar qimat ast!', 'C\'est très cher !'],
          ['w_khoda_hafez', 'خدا حافظ', 'khodaa haafez', 'Au revoir']),
        L('marchand', 'c_bazar_6', 'خو، هفت افغانی', 'kho, haft afghaani', 'Bon, sept afghanis'),
        T('Marché conclu.', 0,
          ['c_bazar_7', 'بسیار خوب، تشکر', 'besyaar khub, tashakor', 'Très bien, merci'],
          ['w_na', 'نه', 'na', 'Non'],
          ['w_namefahmom', 'نمی‌فهمم', 'namefahmom', 'Je ne comprends pas']),
      ],
    },
  },
  {
    id: 15, title: 'Raconter sa journée', fa: 'قصه', sub: 'Le passé, en toute simplicité', felt: '#31456f',
    motif: 'lune', ground: 'i', alt: 'm', line: 'w',
    tip: 'Au passé, même terminaison « -om » pour je : raftom, khordom, didom. Et à Kaboul « kardom » devient souvent « kadom ».',
    l: [
      [
        w('raftom', 'رفتم', 'raftom', 'Je suis allé', 'u15-1'),
        w('aamadom', 'آمدم', 'aamadom', 'Je suis venu, me voilà', 'u15-2', { defi: 'en rentrant à la maison' }),
        w('khordom', 'خوردم', 'khordom', 'J\'ai mangé', 'u15-3', { defi: 'quand on veut te resservir' }),
        w('didom', 'دیدم', 'didom', 'J\'ai vu', 'u15-4'),
      ], [
        w('kaar_kadom', 'کار کردم', 'kaar kadom', 'J\'ai travaillé', 'u15-5', { defi: 'en racontant ta journée' }),
        w('goftom', 'گفتم', 'goftom', 'J\'ai dit', 'u15-6'),
        w('kharidom', 'خریدم', 'kharidom', 'J\'ai acheté', 'u15-7', { defi: 'en posant les courses' }),
        w('yaad_gereftom', 'یاد گرفتم', 'yaad gereftom', 'J\'ai appris', 'u15-8', { defi: 'en lui montrant ton tapis' }),
      ], [
        w('khoshem_aamad', 'خوشم آمد', 'khoshem aamad', 'Ça m\'a plu', 'u15-9', { defi: 'après un film ou un plat' }),
        w('khosh_gozasht', 'خوش گذشت', 'khosh gozasht', 'C\'était super', 'u15-10', { defi: 'en rentrant de soirée' }),
        w('pasaan', 'پسان', 'pasaan', 'Plus tard', 'u15-11', { note: 'Un mot afghan. En Iran : « ba\'dan ».', defi: 'quand elle te demande de ranger' }),
      ],
    ],
    sents: [
      s('s15a', 'امروز بسیار کار کردم', 'emroz besyaar kaar kadom', 'Aujourd\'hui, j\'ai beaucoup travaillé'),
      s('s15b', 'دیروز بازار رفتم', 'diroz baazaar raftom', 'Hier, je suis allé au bazar'),
      s('s15c', 'منتو خوردم، خوشم آمد', 'mantu khordom khoshem aamad', 'J\'ai mangé des mantu, ça m\'a plu'),
    ],
    conv: {
      id: 'journee', title: 'Raconte-moi', sub: 'Ta belle-mère veut tout savoir', scene: 'table', cast: ['khushu', 'me'], steps: [
        L('khushu', 'c_journee_0', 'بیا بچیم، چی گپ است؟', 'biyaa bachem, chi gap ast?', 'Viens mon fils, quoi de neuf ?'),
        T('Tu as beaucoup travaillé aujourd\'hui.', 2,
          ['w_didom', 'دیدم', 'didom', 'J\'ai vu'],
          ['s15b', 'دیروز بازار رفتم', 'diroz baazaar raftom', 'Hier, je suis allé au bazar'],
          ['s15a', 'امروز بسیار کار کردم', 'emroz besyaar kaar kadom', 'Aujourd\'hui, j\'ai beaucoup travaillé']),
        L('khushu', 'w_manda_nabashi', 'مانده نباشی', 'maanda nabaashi', 'Repose-toi, bon courage'),
        L('khushu', 'c_journee_3', 'نان خوردی؟', 'naan khordi?', 'Tu as mangé ?'),
        Q('Que veut-elle savoir ?', 0, 'Si tu as mangé', 'Où tu es allé', 'Ce que tu as acheté'),
        T('Oui, des mantu, et tu as adoré.', 1,
          ['w_pasaan', 'پسان', 'pasaan', 'Plus tard'],
          ['s15c', 'منتو خوردم، خوشم آمد', 'mantu khordom, khoshem aamad', 'J\'ai mangé des mantu, ça m\'a plu'],
          ['w_goftom', 'گفتم', 'goftom', 'J\'ai dit']),
        L('khushu', 'w_nosh_e_jan', 'نوش جان', 'nosh-e jaan', 'Grand bien te fasse'),
        T('C\'était une belle soirée. Dis-le en partant.', 0,
          ['w_khosh_gozasht', 'خوش گذشت', 'khosh gozasht', 'C\'était super'],
          ['w_qimat_ast', 'قیمت است', 'qimat ast', 'C\'est cher'],
          ['w_sabr_ko', 'صبر کن', 'sabr ko', 'Attends']),
      ],
    },
  },
  {
    id: 16, title: 'La maison', fa: 'خانه', sub: 'Les mots afghans du quotidien', felt: '#4d6b3a',
    motif: 'maison', ground: 'i', alt: 'm', line: 'y',
    tip: 'Plusieurs mots de la maison viennent de l\'Inde ou de l\'anglais : kaalaa, boot, bootal. {P} sourira en t\'entendant.',
    l: [
      [
        w('darwaaza', 'دروازه', 'darwaaza', 'La porte', 'u16-1'),
        w('kelkin', 'کلکین', 'kelkin', 'La fenêtre', 'u16-2', { note: 'Un mot 100 % afghan. En Iran : « panjare ».' }),
        w('utaaq', 'اتاق', 'utaaq', 'La chambre, la pièce', 'u16-3'),
        w('aashpazkhaana', 'آشپزخانه', 'aashpaz-khaana', 'La cuisine', 'u16-4', { lit: 'la maison du cuisinier' }),
      ], [
        w('kaalaa', 'کالا', 'kaalaa', 'Les vêtements', 'u16-5', { note: 'En Iran « kaalaa » veut dire marchandise.' }),
        w('boot', 'بوت', 'but', 'Les chaussures', 'u16-6', { note: 'On les enlève toujours à l\'entrée.' }),
        w('kili', 'کلی', 'kili', 'La clé', 'u16-7', { defi: 'en cherchant tes clés' }),
        w('mobaail', 'مبایل', 'mobaail', 'Le téléphone', 'u16-8', { defi: 'en cherchant ton téléphone' }),
      ], [
        w('cheraagh', 'چراغ', 'cheraagh', 'La lampe, la lumière', 'u16-9'),
        w('toshak', 'توشک', 'toshak', 'Le matelas du salon', 'u16-10', { note: 'On s\'assoit dessus, autour du thé.' }),
        w('baaz_ko', 'باز کن', 'baaz ko', 'Ouvre', 'u16-11', { defi: 'quand on sonne à la porte' }),
        w('basta_ko', 'بسته کن', 'basta ko', 'Ferme', 'u16-12', { defi: 'quand il y a un courant d\'air' }),
      ],
    ],
    sents: [
      s('s16a', 'دروازه را باز کن', 'darwaaza ra baaz ko', 'Ouvre la porte'),
      s('s16b', 'مبایل من کجا است؟', 'mobaail-e man kujaa ast?', 'Où est mon téléphone ?'),
      s('s16c', 'کلکین را بسته کن، لطفاً', 'kelkin ra basta ko lotfan', 'Ferme la fenêtre, s\'il te plaît'),
    ],
    conv: {
      id: 'cherche', title: 'Où est mon téléphone ?', sub: 'Dix minutes avant de partir', scene: 'soir', cast: ['elle', 'me'], steps: [
        L('elle', 'w_biyaa_berem', 'بیا برویم!', 'biyaa berem!', 'Viens, on y va !'),
        T('Tu ne trouves plus ton téléphone.', 1,
          ['s16a', 'دروازه را باز کن', 'darwaaza ra baaz ko', 'Ouvre la porte'],
          ['s16b', 'مبایل من کجا است؟', 'mobaail-e man kujaa ast?', 'Où est mon téléphone ?'],
          ['w_boot', 'بوت', 'but', 'Les chaussures']),
        L('elle', 'c_cherche_2', 'در آشپزخانه است', 'dar aashpaz-khaana ast', 'Il est dans la cuisine'),
        Q('Où est-il ?', 0, 'Dans la cuisine', 'Dans la voiture', 'Dans la chambre'),
        L('elle', 's16c', 'کلکین را بسته کن، لطفاً', 'kelkin ra basta ko, lotfan', 'Ferme la fenêtre, s\'il te plaît'),
        Q('Que dois-tu faire ?', 2, 'Ouvrir la porte', 'Allumer la lampe', 'Fermer la fenêtre'),
        T('Avec plaisir !', 0,
          ['w_chashm', 'چشم', 'chashm', 'Avec plaisir, tout de suite'],
          ['w_khonok_ast', 'خنک است', 'khonok ast', 'Il fait froid'],
          ['w_kaalaa', 'کالا', 'kaalaa', 'Les vêtements']),
        L('elle', 'c_cherche_7', 'آفرین، عزیزم', 'aafarin, azizem', 'Bravo, mon chéri'),
      ],
    },
  },
]

export const UNITS: Unit[] = RAW.map(({ l, ...u }) => ({
  ...u,
  lessons: l.map(x => x.map(y => y.id)),
  words: l.flatMap((x, li) => x.map(y => ({ ...y, unit: u.id, lesson: li }))),
}))
export const WORDS: Word[] = UNITS.flatMap(u => u.words)
export const WORD: Record<string, Word> = Object.fromEntries(WORDS.map(x => [x.id, x]))
export const SENTS: Sent[] = UNITS.flatMap(u => u.sents)
export const CONVS = UNITS.map(u => ({ ...u.conv, unit: u.id }))

export const CAST: Record<string, { name: string; role: string; pic: string }> = {
  me: { name: '{ME}', role: 'Toi', pic: 'u4-7' },
  elle: { name: '{P}', role: 'Ta femme', pic: 'c-elle' },
  khushu: { name: 'Khushu', role: 'Ta belle-mère', pic: 'u4-11' },
  khusur: { name: 'Khusur', role: 'Ton beau-père', pic: 'u4-10' },
  cousine: { name: 'La cousine', role: 'Au téléphone', pic: 'u4-5' },
  cousin: { name: 'Le cousin', role: 'De la famille', pic: 'u4-3' },
  petit: { name: 'Le petit cousin', role: 'Six ans', pic: 'u4-8' },
  marchand: { name: 'Le marchand', role: 'Au bazar', pic: 'u5-3' },
}
export const isLine = (x: Step): x is Line => 'who' in x
export const isTurn = (x: Step): x is Turn => 'goal' in x

/* Titres gagnés au fil du tapis (en nœuds de mots appris). */
export const TITLES = [
  { at: 0, tr: 'Mosaafer', fr: 'Voyageur' }, { at: 8, tr: 'Mehmaan', fr: 'Invité' }, { at: 24, tr: 'Aashnaa', fr: 'Connaissance' },
  { at: 46, tr: 'Dost', fr: 'Ami' }, { at: 70, tr: 'Andiwaal', fr: 'Ami proche' }, { at: 96, tr: 'Hamzabaan', fr: 'Celui qui parle la même langue' },
  { at: 120, tr: 'Ustaad', fr: 'Maître' },
]
