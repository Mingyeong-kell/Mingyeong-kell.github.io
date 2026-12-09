# Private data (not committed, not deployed)

Everything in this folder except this README is listed in `.gitignore`.

* Put entries here that are **not ready to be public**: unconfirmed presentations,
  manuscripts under review, certifications whose dates you still need to check, etc.
* Use the same file names and fields as `src/data/` (e.g. `publications.yaml`).
* `npm run dev` and `npm run build` **ignore** this folder.
* `npm run dev:private` shows these entries on your own computer, marked with a
  red **PRIVATE / DRAFT** badge, so you can check how they will look.
* To publish an entry: confirm every field, set `visibility: public`, and **move**
  it into the matching file in `src/data/`.

Keep a backup of this folder somewhere private (it is not in GitHub).
