# Globe data and verification

Reviewed 2026-11-15. All stored longitudes are east-positive, normalized to
[-180, 180]. Coordinates are body-fixed, not sky positions. The globe is a
spherical overview, not a survey model. Display precision follows the source.

| Pin | Latitude | Longitude | Evidence and scope |
| --- | ---: | ---: | --- |
| Apollo 11 lunar module | 0.67416 | 23.47314 | [NASA NSSDCA Apollo table](https://nssdc.gsfc.nasa.gov/planetary/lunar/lunar_sites.html): planetocentric Mean Earth/Polar Axis, DE421, based on LRO imagery. |
| Apollo 15 lunar module | 26.13239 | 3.63330 | Same table. Rover and ALSEP grouped here at globe scale; this is **not** their individual coordinate. |
| Endeavour regional reference | -2.28 | -5.20 | [USGS/IAU gazetteer](https://planetarynames.wr.usgs.gov/Feature/14501) crater centre 354.80 E, equivalent to -5.20. **Not Opportunity's final position.** [NASA final traverse map](https://science.nasa.gov/photojournal/opportunitys-final-traverse-map/) identifies its operating site on the western rim. |
| Jezero regional reference | 18.41 | 77.69 | [USGS/IAU gazetteer](https://planetarynames.wr.usgs.gov/Feature/14300) crater centre. **Not Ingenuity's final position.** [NASA/JPL imagery](https://www.jpl.nasa.gov/images/pia26237-ingenuity-at-valinor-hills/) identifies Valinor Hills; [NASA mission update](https://science.nasa.gov/blog/farewell-to-our-flying-friend-and-closing-in-on-the-crater-rim/) places the end of the mission in Neretva Vallis. Exact final numeric coordinates were not established from these sources. |
| Viking 1 | 22.270 | -48.264 | [NASA PDS Viking context v2.1](https://pds.nasa.gov/data/pds4/context-pds4/investigation/mission.viking_2.1.xml), revised areocentric position. |
| Viking 2 | 47.669 | 133.968 | Same PDS record: 226.032 W = 133.968 E. |
| InSight | 4.50 | 135.62 | [NASA GISS Mars24](https://www.giss.nasa.gov/tools/mars24/help/landers.html), rounded landing coordinates. |

NASA's historical Viking summary and Mars24 have differing Viking values.
The map consistently uses the revised, explicitly areocentric values in PDS
context version 2.1 (modified 2024-10-22), rather than mixing those summaries.
The XML was retrieved directly from NASA PDS during this audit.

## Images and alignment

- `public/map-moon.jpg`: NASA SVS [CGI Moon Kit](https://svs.gsfc.nasa.gov/4720/),
  2025 2048 × 1024 LROC color map. Source asset:
  https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/lroc_color_2k.jpg
- `public/map-moon-height.jpg`: the same kit's 1024 × 512 LOLA elevation preview:
  https://svs.gsfc.nasa.gov/vis/a000000/a004700/a004720/ldem_3_8bit.jpg
  Used only for relief shading, not geometric displacement or elevation measurement.
  The color kit includes processed/inpainted areas and is intended for visualization.
- `public/map-mars.jpg`: existing 1440 × 720
  [Caltech/JPL/USGS Viking mosaic](https://space.jpl.nasa.gov/tmaps/mars.html).
  No synthetic terrain or photographic brightness interpreted as elevation.

Both color maps are north-up, equirectangular, with 0° longitude at their centre.
The texture convention is u = (longitude + 180) / 360, v = (latitude + 90) / 180
(Three.js UV coordinates, bottom-up v). `surfacePoint` and the grid share that
mapping. Tests check cardinal directions and actual texture UV placement.
Surface imagery is finite-resolution; zoom is deliberately bounded. Lighting
is illustrative and follows the viewing direction for readability, not an
astronomical ephemeris. Marker sizes are exaggerated for touch interaction.

## Runtime

The map route and its Three.js scene are loaded on demand. List view does not
mount the globe. Rendering is demand-driven, with frames during dragging,
damping, texture loading, resize, or site transitions; no idle rotation.
The renderer limits pixel ratio and disposes textures, geometry, controls and
listeners when switching worlds, views or routes. WebGL/texture failures offer
retry and the existing accessible location list.
