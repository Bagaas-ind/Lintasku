import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";

export const LOCATION_TASK = "lintasku-browser-location-v1";
export const ACTIVE_SESSION_KEY = "@lintasku/active-session-v1";

export type TrackPoint = {
  latitude: number;
  longitude: number;
  altitude: number | null;
  accuracy: number | null;
  recorded_at: string;
};

export type ActiveSession = {
  sport: "running" | "cycling" | "trail_running";
  startedAt: number;
  pausedMs: number;
  pauseStartedAt: number | null;
  isPaused: boolean;
  distanceMeters: number;
  points: TrackPoint[];
  updatedAt: number;
};

const radians = (value: number) => value * Math.PI / 180;

export function distanceBetween(a: TrackPoint, b: TrackPoint) {
  const dLat = radians(b.latitude - a.latitude);
  const dLon = radians(b.longitude - a.longitude);
  const lat1 = radians(a.latitude);
  const lat2 = radians(b.latitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 6371000 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export async function readActiveSession(): Promise<ActiveSession | null> {
  try {
    const raw = await AsyncStorage.getItem(ACTIVE_SESSION_KEY);
    return raw ? JSON.parse(raw) as ActiveSession : null;
  } catch {
    return null;
  }
}

export async function writeActiveSession(session: ActiveSession) {
  session.updatedAt = Date.now();
  await AsyncStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(session));
}

export async function clearActiveSession() {
  await AsyncStorage.removeItem(ACTIVE_SESSION_KEY);
}

export async function ingestLocationObjects(locations: Location.LocationObject[]) {
  const session = await readActiveSession();
  if (!session || session.isPaused) return;

  let changed = false;
  for (const location of locations) {
    const coords = location.coords;
    const point: TrackPoint = {
      latitude: coords.latitude,
      longitude: coords.longitude,
      altitude: coords.altitude,
      accuracy: coords.accuracy,
      recorded_at: new Date(location.timestamp).toISOString()
    };

    if (point.accuracy !== null && point.accuracy > 50) continue;
    const previous = session.points[session.points.length - 1];
    if (previous) {
      const seconds = (Date.parse(point.recorded_at) - Date.parse(previous.recorded_at)) / 1000;
      if (seconds <= 0) continue;
      const meters = distanceBetween(previous, point);
      const speedLimit = session.sport === "cycling" ? 25 : 12;
      if (meters / seconds > speedLimit || meters < 3) continue;
      session.distanceMeters += meters;
    }
    session.points.push(point);
    changed = true;
  }
  if (changed) await writeActiveSession(session);
}

let browserWatch: Location.LocationSubscription | null = null;

export async function startLocationTracking() {
  if (browserWatch) return;
  const permission = await Location.requestForegroundPermissionsAsync();
  if (permission.status !== "granted") {
    throw new Error("Izin lokasi diperlukan untuk merekam aktivitas melalui browser.");
  }
  browserWatch = await Location.watchPositionAsync(
    { accuracy: Location.Accuracy.BestForNavigation, timeInterval: 3000, distanceInterval: 3 },
    location => { void ingestLocationObjects([location]); }
  );
}

export async function stopLocationTracking() {
  browserWatch?.remove();
  browserWatch = null;
}

export function activeDurationSeconds(session: ActiveSession, now = Date.now()) {
  const pausedNow = session.isPaused && session.pauseStartedAt ? now - session.pauseStartedAt : 0;
  return Math.max(0, Math.floor((now - session.startedAt - session.pausedMs - pausedNow) / 1000));
}
