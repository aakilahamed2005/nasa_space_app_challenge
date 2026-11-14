# Challenge resource audit

Reviewed on 2026-11-14. This is an editorial check against the supplied records, not NASA approval or independent scientific peer review.

## Boundary

The user supplied NASA mission pages and the NASA Space Science Data Coordinated Archive (NSSDCA), explicitly including searching that catalog for spacecraft and instruments. Factual story text now uses only those supplied mission pages and relevant NSSDCA entries. The NSSDCA rover article is linked from the supplied Apollo 15 entry. The exact active references are registered in `src/challengeSources.js`.

The reviewed text is in `src/reviewedContent.js`. It supplies the cards, facts, overview, science/engineering paragraphs, instrument descriptions, timeline, final disposition, and quizzes. It is paraphrased text, not NASA-authored prose. The old, independently sourced narratives have been removed from the active source files.

## Record-to-content map

| Displayed story | Supporting resources | Where to check the claims |
|---|---|---|
| Eagle | [Apollo 11 LM/EASEP](https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1969-059C) | Description and Mission Profile: crew, landing, sample mass, surface stay, ascent; Spacecraft and Subsystems: two stages and hardware; EASEP: experiments and operating dates. The record explicitly leaves the discarded ascent stage’s fate uncertain. |
| Falcon | [Apollo 15 LM/ALSEP](https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1971-063C) | Mission Profile: crew, traverses, sample mass, dates and ascent-stage impact; Spacecraft and Subsystems: landing/ascent hardware; ALSEP: station operations. |
| Apollo 15 ALSEP | [Apollo 15 LM/ALSEP](https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1971-063C) | ALSEP, RTG, and ALSEP Scientific Instruments sections: central station, power, instrument purposes, activation and shutdown. Purposes are described as purposes rather than discoveries. |
| Apollo 15 rover | [Apollo 15 LM/ALSEP](https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1971-063C), [NSSDCA LRV article](https://nssdc.gsfc.nasa.gov/planetary/lunar/apollo_lrv.html) | Mission Profile: traverse dates and geology; LRV article: folding deployment, seats, wheels, motors, batteries, navigation and three flown rovers. |
| Opportunity | [Supplied rover overview](https://science.nasa.gov/mission/mars-exploration-rovers-spirit-and-opportunity/), [NSSDCA Opportunity](https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=2003-032A) | Overview: ancient-water conclusion, driving distance and dust storm; catalog Description, Spacecraft and Subsystems, Mission Profile: objectives, instruments, launch/landing times, Meridiani hematite and last communication. No claim of discovering life. |
| Ingenuity | [Supplied helicopter page](https://science.nasa.gov/mission/mars-2020-perseverance/ingenuity-mars-helicopter/) | Legacy of Ingenuity, Key Facts, Timeline, 5 Things to Know and Tech Specs: demonstration phases, dates, flight count, distance, time, thin air, mass, rotor span and solar/battery power. Avoid obsolete initial design limits when describing achieved flights. |
| Viking 1 | [Supplied Viking 1 page](https://science.nasa.gov/mission/viking-1/), [NSSDCA lander](https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1975-075C) | Results and catalog Mission Profile: landing, sampling, biology ambiguity, failed seismometer and communications; instrument lists: hardware and power. End date shown at month precision because sources disagree on day. |
| Viking 2 | [NSSDCA lander](https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1975-083C), [supplied Viking overview](https://science.nasa.gov/mission/viking-1/) | Catalog Description, Spacecraft and Instrumentation, Mission Profile: paired architecture, launch/landing, tilt, instruments, generators, communications, battery failure, 1,281 sols. Shared Viking biology context from supplied overview; no frost claim retained without a supporting result in these selected records. |
| InSight | [Supplied InSight page](https://science.nasa.gov/mission/insight/), [NSSDCA InSight](https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=2018-042A) | Landing Site, Meet InSight, Key Dates; catalog Description, Spacecraft and Subsystems, Mission Profile: goals, deployment, instruments, solar power, probe depth, final transmission and later declaration. No numerical quake count added from an outside source. |
| Dawn | [Supplied Dawn page](https://science.nasa.gov/mission/dawn/), [NSSDCA Dawn](https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=2007-043A) | Supplied overview: targets and main belt; catalog objectives, solar/ion/hydrazine systems, Mission Profile: arrival/departure dates and final orbit. Some catalog design language is prospective; canceled/proposed instruments are not copied into the story. No perpetual-orbit claim. |
| NEAR Shoemaker | [Supplied NEAR page](https://science.nasa.gov/mission/near-shoemaker/), [NSSDCA NEAR](https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1996-008A) | In Depth and catalog Mission Profile: revised journey, orbit, Eros, landing and final contact; instrument lists: hardware; NASA In Depth: magnetic-field result, mapped fraction and image count. Touchdown shown by date, not conflicting minute-level times. |
| Pioneer 10 | [Supplied Pioneer page](https://science.nasa.gov/mission/pioneer-10/), [NSSDCA Pioneer](https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1972-012A) | In Depth and catalog Description: firsts, Jupiter, trajectory, declining power, tracking, telemetry and last signal; catalog Facts in Brief: UTC launch date. No current-distance estimate or disputed RTG count/direction description. |
| Kepler | [Supplied Kepler page](https://science.nasa.gov/mission/kepler/), [NSSDCA Kepler](https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=2009-011A) | Overview: transit technique and telescope; Planets are Everywhere, K2, Legacy: population findings, wheel failure, second mission, retirement and archive; catalog: UTC launch time and Earth-trailing heliocentric orbit. |

## Corrections and conservative choices

- The supplied ALSEP link `1969-099C` describes **Apollo 12**, not Apollo 15. The displayed Apollo 15 story instead uses the supplied Apollo 15 record `1971-063C`, which includes that mission’s rover and ALSEP.
- Apollo 11 carried **EASEP**, the earlier package, not the later ALSEP configuration.
- The Apollo 15 record reports **27.9 km**, while the linked LRV article reports **27.8 km**. The revised story uses **approximately 28 km** and retains both references.
- Opportunity, Pioneer 10 and Kepler launch dates differ by calendar day between UTC and Florida local time. UTC is explicit in the facts/timeline, with the local date explained.
- Viking 1’s supplied page gives November 11, 1982; its NSSDCA lander entry gives November 13. The story uses **November 1982** and explains the disagreement.
- Viking 2’s catalog reports April 11, 1980. The previous page used April 12 without support from the selected record; the revision uses **April 1980**.
- InSight’s December 15 last transmission and December 21 mission-end declaration are distinct. A probe design depth is not an achieved depth.
- Dawn’s source estimates a long-lived final orbit. It does not establish an eternal orbit or a live current position. Do not copy prospective catalog instruments into an as-flown instrument list.
- **Eros is a near-Earth asteroid**. NEAR’s former “Asteroid belt” tag has been corrected.
- Pioneer 10’s last telemetry and last detected signal are different events. Conflicting descriptions of its heliospheric direction and generator count are omitted.
- Kepler’s K2 pointing explanation is retained from the supplied page; unrelated external-source explanations have been removed.
- Spitzer, Galileo, Magellan and Mars Global Surveyor are withheld from this version to keep the collection within the user’s named challenge examples. The general NSSDCA catalog could support future additions; these four have not received a complete review under this source boundary. Their old routes no longer render their old narratives. Asset files remain available locally.
- Surveyor, Sojourner, Spirit, Phoenix and Pioneer 11 were not existing story pages and have not been newly added by this task. A supplied resource list is not a claim that all examples have been implemented.

## Visuals

Existing photographs, diagrams, models, and decorative art are retained with separate media credits in `src/storyMedia.js` and `src/modelCatalog.js`. They are **not claimed to have all been supplied in the resource list**. They are not evidence for scientific statements. The two educational reconstructions remain labeled, shared mission models retain their configuration notes, and animated motion is labeled illustrative. This pass checked narrative facts against records; it did not perform a dimensional validation of 3D assets or a fresh pixel-level provenance check of every image.

## Repeating the review

Run `scripts/fetch-challenge-sources.ps1` in PowerShell 7 to retrieve readable source records into ignored `.source-cache/`. This is an editorial aid; downloads are not bundled in the website and successful retrieval does not prove a claim. The script rejects catalog error pages. TLS certificate verification remains enabled.

`npm.cmd run build` and `npm.cmd run check` check the rendered pages, registered source boundary, section references, quiz consistency, removal of withheld routes, assets and bundle budget. There is no word-count minimum that encourages unsupported filler. These checks cannot independently establish scientific truth. New or changed facts still require checking against the cited passages.
