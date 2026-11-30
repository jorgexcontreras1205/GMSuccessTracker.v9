/* ===================================================================
   MODULE TEMPLATE — copy this file to add a new module
   ===================================================================
   1. Copy this file and name it g<grade>-m<module>.js, for example:
        g3-m2.js   (Grade 3, Module 2)
        gK-m1.js   (Kindergarten, Module 1)
        gA1-m4.js  (Algebra I, Module 4)
   2. Fill in the fields below from the module's official lesson list and AD overview.
   3. Add the same id (without .js) to `ready` in catalog.js, and upload the new file next to index.html.
   4. Add the file path to the FILES list in sw.js and bump VERSION there.
   The module then appears in every role's module picker.

   Tips
   - Write exponents as x^2 or x^m; they show as superscripts.
   - Wrap a word in *asterisks* to make it bold (used for the AD verbs).
   - `optional: true` marks an optional lesson.
   - Topics group lessons (the colored tags). Use 3–7 topics per module.
     tint = soft background, text = readable text color on white, sq = accent color.
   - An AD's `lessons` list is every lesson whose Exit Ticket counts toward that AD.
   =================================================================== */
GMST.addModule({
  id: 'g3-m2',            /* must match the file name */
  grade: '3',             /* 'K', '1' … '8', or 'A1' — must match a grade key in catalog.js */
  module: 2,
  adPrefix: '3.Mod2.AD',  /* shown before each AD number, e.g. 3.Mod2.AD4 */
  title: { en: 'Module title in English', es: 'Título del módulo en español' },

  topics: [
    { k: 'topicA', tint: '#EEF0F8', text: '#5563A9', sq: '#5563A9', en: 'First topic', es: 'Primer tema' },
    { k: 'topicB', tint: '#E6F4F8', text: '#1E6E86', sq: '#6EC1D4', en: 'Second topic', es: 'Segundo tema' }
  ],

  lessons: [
    { n: 1, topic: 'topicA',
      en: 'Lesson 1 title', es: 'Título de la Lección 1',
      oen: ['First objective', 'Second objective'],
      oes: ['Primer objetivo', 'Segundo objetivo'] },
    { n: 2, topic: 'topicB', optional: true,
      en: 'Lesson 2 title', es: 'Título de la Lección 2',
      oen: ['Objective'], oes: ['Objetivo'] }
  ],

  ads: [
    { id: 1, lessons: [1, 2],
      en: '*Verb* the rest of the achievement descriptor.',
      es: '*Verbo* el resto del descriptor de logro.' }
  ]
});
