# GM Success Tracker v10

Exit Ticket progress for Eureka Math², Kindergarten through Algebra I. It works in English and Spanish, and it has four roles:

| Role | What they get |
|---|---|
| **Student** | **A study plan for the module test**, Exit Ticket recording, what to practice first, and a code to share with the teacher and family. Has sample scores for demos |
| **Teacher** | **A class review plan for the module test**, with small-group names for each lesson. A class roster (typed or from student codes), whole-class score entry for one lesson at a time, reteach groups, a heat map, family codes, a CSV export, and a class report file for administrators |
| **Family** | **A study plan for home**. A plain-language overview, up to three lessons to work on at home with questions to ask, questions for the teacher, notes, and a printable one-page sheet (one or two languages). Has sample scores for demos |
| **School leader** | **A school-wide intervention plan for the module test**. Combines teachers' class reports. Principals, APs, deans, counselors and coaches each see a focus card and tab order that fits their job, plus a Students to watch list, lesson and topic hotspots, and class comparisons |

All data stays on the device. People share it by passing codes and files to each other.

## Publish on GitHub Pages

1. Upload every file in this folder to the top level of the repo. All files sit side by side; there are no subfolders.
2. Go to **Settings → Pages → Deploy from a branch → `main` / root**.
3. The app goes live at `https://<user>.github.io/<repo>/`. Install it from Chrome's address bar, or on a phone use **Add to Home Screen**.

## Add a module (no coding needed)

1. Copy `_TEMPLATE.js` and name the copy after the module, for example `g3-m2.js` for Grade 3, Module 2. Use `gK-m1.js` for Kindergarten and `gA1-m1.js` for Algebra I.
2. Fill in the module title, topics, lessons (titles and objectives in English and Spanish) and achievement descriptors.
3. Add the id (for example `'g3-m2'`) to `ready` in `catalog.js`, and upload the new file next to `index.html`.
4. Add the file to `FILES` in `sw.js` and bump `VERSION` there.

Modules that aren't added yet still appear in the picker as "Not added yet", so everyone can see what's coming.

⚠ **Check the module counts in `catalog.js`** against the current EM² scope and sequence before publishing.

## Updating

Every time you push a change, bump `VERSION` in `sw.js`. Installed apps then load the new version the next time they open online.

## Moving from v8

Anyone who used v7 or v8 on the same device and browser keeps their Grade 8 Module 1 scores and class. Old `G8M1ET1.` codes still work too.

## Files (all at the top level)

```
index.html                     app page
base.css, app.css              styles
i18n.js                        all interface text (EN + ES)
core.js, ui.js, roles.js, main.js   the app
catalog.js                     grades, module counts, which modules are ready
g8-m1.js, …                    one file per module (_TEMPLATE.js to start a new one)
sw.js, manifest.webmanifest, *.png   installable app
```
