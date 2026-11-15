// Matches Three.js SphereGeometry UVs for a north-up equirectangular image
// spanning 180 W to 180 E. The prime meridian points along +X; east is -Z.
export function surfacePoint(lat, lon, radius = 1) {
  const latitude = lat * Math.PI / 180, longitude = lon * Math.PI / 180;
  return [radius * Math.cos(latitude) * Math.cos(longitude), radius * Math.sin(latitude), -radius * Math.cos(latitude) * Math.sin(longitude)];
}
export function pointCoordinates([x, y, z]) {
  return {lat: Math.atan2(y, Math.hypot(x, z)) * 180 / Math.PI, lon: Math.atan2(-z, x) * 180 / Math.PI};
}
export function coordinateLabel(lat, lon, precision = 2) {
  return `${Math.abs(lat).toFixed(precision)}° ${lat < 0 ? 'S' : 'N'}, ${Math.abs(lon).toFixed(precision)}° ${lon < 0 ? 'W' : 'E'}`;
}
