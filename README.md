# GM Success Tracker v9

Exit Ticket progress for Eureka Math², Kindergarten through Algebra I. It works in English and Spanish, and it has four roles:

| Role | What they get |
|---|---|
| **Student** | Record Exit Tickets, see what to practice first, a week-by-week study plan, and a code to share with the teacher and family |
| **Teacher** | A class roster (typed or from student codes), whole-class score entry for one lesson at a time, reteach groups, a heat map, family codes, a CSV export, and a class report file for administrators |
| **Family** | A plain-language overview, up to three lessons to work on at home with questions to ask, questions for the teacher, notes, and a printable one-page sheet (one or two languages) |
| **School leader** | Combines teachers' class reports. Principals, APs, deans, counselors and coaches each see a focus card and tab order that fits their job, plus a Students to watch list, lesson and topic hotspots, and class comparisons |

All data stays on the device. People share it by passing codes and files to each other.

## Publish on GitHub Pages

1. Upload everything in this folder to a repo, keeping the folders as they are.
2. Go to **Settings → Pages → Deploy from a branch → `main` / root**.
3. The app goes live at `https://<user>.github.io/<repo>/`. Install it from Chrome's address bar, or on a phone use **Add to Home Screen**.

## Add a module (no coding needed)

1. Copy `data/modules/_TEMPLATE.js` and name the copy after the module, for example `g3-m2.js` for Grade 3, Module 2. Use `gK-m1.js` for Kindergarten and `gA1-m1.js` for Algebra I.
2. Fill in the module title, topics, lessons (titles and objectives in English and Spanish) and achievement descriptors.
3. Add the id (for example `'g3-m2'`) to `ready` in `data/catalog.js`.
4. Add the file to `FILES` in `sw.js` and bump `VERSION` there.

Modules that aren't added yet still appear in the picker as "Not added yet", so everyone can see what's coming.

⚠ **Check the module counts in `data/catalog.js`** against the current EM² scope and sequence before publishing.

## Updating

Every time you push a change, bump `VERSION` in `sw.js`. Installed apps then load the new version the next time they open online.

## Moving from v8

Anyone who used v7 or v8 on the same device and browser keeps their Grade 8 Module 1 scores and class. Old `G8M1ET1.` codes still work too.

## Files

```
index.html             app page
css/base.css           styles carried over from v8
css/app.css            v9 styles: role colors, mobile bottom tabs, print
js/i18n.js             all interface text (EN + ES)
js/core.js             storage, scoring, codes and files, sample data
js/ui.js               shared parts: header, onboarding, settings, score entry
js/roles.js            student, teacher, family and school-leader screens
js/main.js             actions and events
data/catalog.js        grades, module counts, which modules are ready
data/modules/*.js      one file per module
sw.js, manifest.webmanifest, icons/   installable app
```
