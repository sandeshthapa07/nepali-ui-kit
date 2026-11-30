# Data sources

## Local levels and wards

`nepali-canonical-municipalities.json` is `name-of-places/municipalities.json` from
[ritushishir/nepali-canonical](https://github.com/ritushishir/nepali-canonical) at commit
`3a85560226491d9fc45cc639b66fc799e16f41c6`, licensed
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). It is unmodified;
`scripts/build-local-levels.mjs` turns it into `src/local-levels/`.

**Checks made when it was added (2026-11-30):**

- 753 local levels: 6 metropolitan cities, 11 sub-metropolitan cities, 276 municipalities and 460
  rural municipalities, with 6,743 wards in total, matching the Ministry of Federal Affairs and
  General Administration's figures.
- Ward counts were compared with the Department of Postal Services' postal-code directory, as
  published in [Forgesaroj/nepal-reference-data](https://github.com/Forgesaroj/nepal-reference-data)
  (retrieved from gpo.gov.np on 2026-09-27). All 753 local levels pair up within their districts:
  600 by an identical Nepali name and 153 by a close spelling, and every pair has the same ward
  count.

**Spellings still need a Nepali speaker's review.** The ward counts and types are confirmed by two
sources, but the Nepali spellings come from one. Its district names include what look like
legacy-font conversion slips (सखुंवासभा, ओखलढुगां, पाचँथर), so `src/districts.ts` keeps its own
district spellings. `spelling-review.csv` lists the 153 local levels whose Nepali name differs from the
postal directory's, side by side with the directory's official local-level code; pairs were matched
automatically within each district, and every pair has the same ward count. Correct a name by fixing
it in the JSON and regenerating.

`spelling-review.csv` quotes names and codes from the postal directory data in
[Forgesaroj/nepal-reference-data](https://github.com/Forgesaroj/nepal-reference-data) (MIT), which
takes them from the Department of Postal Services.

To update: replace the JSON with a newer release, run `node scripts/build-local-levels.mjs`, and
repeat the checks above.
