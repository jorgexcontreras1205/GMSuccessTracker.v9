/* GM Success Tracker — course catalog
   ------------------------------------------------------------------
   Every grade the tracker offers, and how many modules each one has.
   A module becomes selectable as soon as its data file exists in data/modules/
   and its id is listed in `ready` below. Copy data/modules/_TEMPLATE.js to start a new one.

   ⚠ Module counts are a starting point. Check them against the current EM² scope and
   sequence before publishing, and edit the numbers here if needed. */
var GMST_CATALOG = {
  grades: [
    { k: 'K',  en: 'Kindergarten', es: 'Kínder',    short: { en: 'K',     es: 'K' },     modules: 6 },
    { k: '1',  en: 'Grade 1',      es: 'Grado 1',   short: { en: 'G1',    es: 'G1' },    modules: 6 },
    { k: '2',  en: 'Grade 2',      es: 'Grado 2',   short: { en: 'G2',    es: 'G2' },    modules: 8 },
    { k: '3',  en: 'Grade 3',      es: 'Grado 3',   short: { en: 'G3',    es: 'G3' },    modules: 7 },
    { k: '4',  en: 'Grade 4',      es: 'Grado 4',   short: { en: 'G4',    es: 'G4' },    modules: 6 },
    { k: '5',  en: 'Grade 5',      es: 'Grado 5',   short: { en: 'G5',    es: 'G5' },    modules: 6 },
    { k: '6',  en: 'Grade 6',      es: 'Grado 6',   short: { en: 'G6',    es: 'G6' },    modules: 6 },
    { k: '7',  en: 'Grade 7',      es: 'Grado 7',   short: { en: 'G7',    es: 'G7' },    modules: 6 },
    { k: '8',  en: 'Grade 8',      es: 'Grado 8',   short: { en: 'G8',    es: 'G8' },    modules: 6 },
    { k: 'A1', en: 'Algebra I',    es: 'Álgebra I', short: { en: 'Alg I', es: 'Álg I' }, modules: 5 }
  ],
  /* Module data files that are finished and ready to use, as 'g<grade>-m<module>' ids.
     The file for an id lives at data/modules/<id>.js (for example g8-m1 → data/modules/g8-m1.js). */
  ready: ['g8-m1']
};
