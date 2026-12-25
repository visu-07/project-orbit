export type PlanetName =
  | 'Mercury'
  | 'Venus'
  | 'Earth'
  | 'Mars'
  | 'Jupiter'
  | 'Saturn'
  | 'Uranus'
  | 'Neptune';

interface OrbitalElements {
  eccentricity: number;
  eccentricityRate: number;
  meanLongitude: number;
  meanLongitudeRate: number;
  perihelionLongitude: number;
  perihelionLongitudeRate: number;
}

// JPL approximate orbital elements, epoch J2000.
// Rates are per Julian century.
const ELEMENTS: Record<PlanetName, OrbitalElements> = {
  Mercury: {
    eccentricity: 0.20563593,
    eccentricityRate: 0.00001906,
    meanLongitude: 252.2503235,
    meanLongitudeRate: 149472.67411175,
    perihelionLongitude: 77.45779628,
    perihelionLongitudeRate: 0.16047689,
  },
  Venus: {
    eccentricity: 0.00677672,
    eccentricityRate: -0.00004107,
    meanLongitude: 181.9790995,
    meanLongitudeRate: 58517.81538729,
    perihelionLongitude: 131.60246718,
    perihelionLongitudeRate: 0.00268329,
  },
  Earth: {
    eccentricity: 0.01671123,
    eccentricityRate: -0.00004392,
    meanLongitude: 100.46457166,
    meanLongitudeRate: 35999.37244981,
    perihelionLongitude: 102.93768193,
    perihelionLongitudeRate: 0.32327364,
  },
  Mars: {
    eccentricity: 0.0933941,
    eccentricityRate: 0.00007882,
    meanLongitude: -4.55343205,
    meanLongitudeRate: 19140.30268499,
    perihelionLongitude: -23.94362959,
    perihelionLongitudeRate: 0.44441088,
  },
  Jupiter: {
    eccentricity: 0.04838624,
    eccentricityRate: -0.00013253,
    meanLongitude: 34.39644051,
    meanLongitudeRate: 3034.74612775,
    perihelionLongitude: 14.72847983,
    perihelionLongitudeRate: 0.21252668,
  },
  Saturn: {
    eccentricity: 0.05386179,
    eccentricityRate: -0.00050991,
    meanLongitude: 49.95424423,
    meanLongitudeRate: 1222.49362201,
    perihelionLongitude: 92.59887831,
    perihelionLongitudeRate: -0.41897216,
  },
  Uranus: {
    eccentricity: 0.04725744,
    eccentricityRate: -0.00004397,
    meanLongitude: 313.23810451,
    meanLongitudeRate: 428.48202785,
    perihelionLongitude: 170.9542763,
    perihelionLongitudeRate: 0.40805281,
  },
  Neptune: {
    eccentricity: 0.00859048,
    eccentricityRate: 0.00005105,
    meanLongitude: -55.12002969,
    meanLongitudeRate: 218.45945325,
    perihelionLongitude: 44.96476227,
    perihelionLongitudeRate: -0.32241464,
  },
};

const DEG_TO_RAD = Math.PI / 180;

function normalizeRadians(angle: number): number {
  const fullTurn = Math.PI * 2;
  return ((angle % fullTurn) + fullTurn) % fullTurn;
}

function julianCenturiesSinceJ2000(date: Date): number {
  const julianDate = date.getTime() / 86_400_000 + 2_440_587.5;
  return (julianDate - 2_451_545) / 36_525;
}

/**
 * Returns the planet's real heliocentric ecliptic longitude,
 * in radians, for the given date and time.
 */
export function getRealPlanetAngle(
  planet: PlanetName,
  date: Date = new Date(),
): number {
  const elements = ELEMENTS[planet];
  const centuries = julianCenturiesSinceJ2000(date);

  const eccentricity =
    elements.eccentricity + elements.eccentricityRate * centuries;
  const meanLongitude =
    elements.meanLongitude + elements.meanLongitudeRate * centuries;
  const perihelionLongitude =
    elements.perihelionLongitude +
    elements.perihelionLongitudeRate * centuries;

  const meanAnomaly = normalizeRadians(
    (meanLongitude - perihelionLongitude) * DEG_TO_RAD,
  );

  // Solve Kepler's equation: M = E - e * sin(E)
  let eccentricAnomaly = meanAnomaly;
  for (let i = 0; i < 8; i += 1) {
    eccentricAnomaly -=
      (eccentricAnomaly - eccentricity * Math.sin(eccentricAnomaly) - meanAnomaly) /
      (1 - eccentricity * Math.cos(eccentricAnomaly));
  }

  const trueAnomaly =
    2 *
    Math.atan2(
      Math.sqrt(1 + eccentricity) * Math.sin(eccentricAnomaly / 2),
      Math.sqrt(1 - eccentricity) * Math.cos(eccentricAnomaly / 2),
    );

  return normalizeRadians(perihelionLongitude * DEG_TO_RAD + trueAnomaly);
}

export function formatRealTime(date: Date): string {
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];
  const pad = (value: number): string => String(value).padStart(2, '0');

  return `${pad(date.getDate())} ${months[date.getMonth()]} ${date.getFullYear()}, ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}
