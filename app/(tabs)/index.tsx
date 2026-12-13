import { useCallback, useRef, useState } from "react";
import { Link, router, useFocusEffect, type Href } from "expo-router";
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { supabase } from "@/lib/supabase";
import { clearActiveSession, readActiveSession, stopLocationTracking } from "@/lib/activity-tracking";

type Activity = {
  id: string;
  sport_type: string;
  started_at: string;
  duration_seconds: number;
  distance_meters: number | null;
};

const sportNames: Record<string, string> = {
  running: "Lari",
  cycling: "Bersepeda",
  trail_running: "Trail run",
  swimming: "Renang"
};

const sportIcons: Record<string, string> = {
  running: "↗",
  cycling: "⌁",
  trail_running: "⌁",
  swimming: "≈"
};

function durationLabel(value: number) {
  const h = Math.floor(value / 3600);
  const m = Math.floor((value % 3600) / 60);
  const s = value % 60;
  return h
    ? `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
    : `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function dateLabel(value: string) {
  return new Date(value).toLocaleDateString("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short"
  });
}

export default function HomeScreen() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [displayName, setDisplayName] = useState("Atlet");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState("");
  const recoveryPrompted = useRef(false);

  const loadHome = useCallback(async (pull = false) => {
    if (!supabase) {
      setLoading(false);
      setLoadError("Koneksi Supabase belum dikonfigurasi.");
      return;
    }
    if (pull) setRefreshing(true);
    else setLoading(true);

    const { data: userResult } = await supabase.auth.getUser();
    const user = userResult.user;
    if (!user) {
      setActivities([]);
      setLoading(false);
      setRefreshing(false);
      setLoadError("Sesi masuk tidak ditemukan. Silakan masuk kembali.");
      return;
    }

    const [profileResult, activityResult] = await Promise.all([
      supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(),
      supabase
        .from("activities")
        .select("id,sport_type,started_at,duration_seconds,distance_meters")
        .eq("user_id", user.id)
        .order("started_at", { ascending: false })
        .limit(100)
    ]);

    if (profileResult.data?.display_name) setDisplayName(profileResult.data.display_name);
    if (activityResult.error) {
      setLoadError("Aktivitas belum dapat dimuat. Tarik layar untuk mencoba lagi.");
    } else {
      setActivities(activityResult.data ?? []);
      setLoadError("");
    }
    setLoading(false);
    setRefreshing(false);
  }, []);

  // Tab screens stay mounted. Refresh every time Home receives focus so a newly
  // saved activity appears immediately after returning from its summary.
  useFocusEffect(
    useCallback(() => {
      void loadHome();
      if (recoveryPrompted.current) return;
      recoveryPrompted.current = true;
      void readActiveSession().then((session) => {
        if (!session) return;
        const sportName = sportNames[session.sport] ?? "aktivitas";
        Alert.alert(
          "Ada rekaman yang belum selesai",
          `Lintasku menemukan sesi ${sportName} yang tersimpan di perangkat. Ingin melanjutkannya?`,
          [
            {
              text: "Buang sesi",
              style: "destructive",
              onPress: () => {
                void stopLocationTracking().finally(() => clearActiveSession());
              }
            },
            {
              text: "Lanjutkan rekaman",
              onPress: () => router.push({
                pathname: "/activity/recording",
                params: { sport: session.sport, backgroundAllowed: "true" }
              } as Href)
            }
          ],
          { cancelable: false }
        );
      });
    }, [loadHome])
  );

  const totalDistance = activities.reduce((sum, item) => sum + (item.distance_meters ?? 0), 0);
  const totalDuration = activities.reduce((sum, item) => sum + item.duration_seconds, 0);

  return (
    <ScrollView
      style={s.page}
      contentContainerStyle={s.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => void loadHome(true)}
          tintColor="#789F27"
        />
      }
    >
      <View style={s.top}>
        <View>
          <Text style={s.kicker}>LINTASKU</Text>
          <Text style={s.title}>Halo, {displayName}.</Text>
          <Text style={s.greeting}>Siap bergerak hari ini?</Text>
        </View>
        <View style={s.avatar}><Text style={s.avatarText}>L</Text></View>
      </View>

      <View style={s.hero}>
        <Text style={s.heroLabel}>LANGKAH BERIKUTNYA</Text>
        <Text style={s.heroTitle}>Setiap perjalanan punya cerita.</Text>
        <Text style={s.heroBody}>Rekam aktivitasmu dan lihat perkembanganmu, satu sesi dalam satu waktu.</Text>
        <Link href="/(tabs)/record" style={s.cta}>Mulai aktivitas <Text style={s.ctaArrow}>→</Text></Link>
      </View>

      <View style={s.statsHeader}>
        <Text style={s.section}>Ringkasan aktivitas</Text>
        <Text style={s.period}>MAKS. 100 TERBARU</Text>
      </View>
      <View style={s.stats}>
        <View style={s.stat}>
          <Text style={s.statValue}>{activities.length}</Text>
          <Text style={s.statLabel}>SESI TERBARU</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={s.statValue}>{(totalDistance / 1000).toFixed(1)}</Text>
          <Text style={s.statLabel}>KM TERBARU</Text>
        </View>
        <View style={s.statDivider} />
        <View style={s.stat}>
          <Text style={s.statValue}>{Math.floor(totalDuration / 3600)}h</Text>
          <Text style={s.statLabel}>JAM TERBARU</Text>
        </View>
      </View>

      <View style={s.activityHeader}>
        <Text style={s.section}>Aktivitas terbaru</Text>
        <Text style={s.count}>{activities.length} tersimpan</Text>
      </View>

      {loading ? (
        <View style={s.empty}><Text style={s.emptyBody}>Memuat aktivitasmu...</Text></View>
      ) : loadError ? (
        <View style={s.empty}>
          <Text style={s.emptyTitle}>Belum bisa memuat data</Text>
          <Text style={s.emptyBody}>{loadError}</Text>
        </View>
      ) : activities.length === 0 ? (
        <View style={s.empty}>
          <Text style={s.emptyIcon}>↗</Text>
          <Text style={s.emptyTitle}>Aktivitas pertamamu menunggu.</Text>
          <Text style={s.emptyBody}>Setelah kamu menyelesaikan sesi olahraga, riwayatnya akan muncul otomatis di sini.</Text>
        </View>
      ) : (
        activities.map((activity) => (
          <Pressable key={activity.id} onPress={() => router.push({ pathname: "/activity/[id]", params: { id: activity.id } } as Href)} style={({ pressed }) => [s.activity, pressed && { opacity: 0.65 }]}>
            <View style={s.sportIcon}>
              <Text style={s.sportIconText}>{sportIcons[activity.sport_type] ?? "•"}</Text>
            </View>
            <View style={s.activityCopy}>
              <Text style={s.activityName}>{sportNames[activity.sport_type] ?? "Aktivitas"}</Text>
              <Text style={s.activityDate}>{dateLabel(activity.started_at)} · {durationLabel(activity.duration_seconds)}</Text>
            </View>
            <View style={s.distanceWrap}>
              <Text style={s.activityDistance}>{((activity.distance_meters ?? 0) / 1000).toFixed(2)}</Text>
              <Text style={s.distanceUnit}>KM</Text>
            </View>
            <Text style={s.rowArrow}>›</Text>
          </Pressable>
        ))
      )}

      <Text style={s.foot}>Terus bergerak. Catatanmu tersimpan dengan aman.</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { padding: 22, paddingTop: 25, paddingBottom: 38 },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 23 },
  kicker: { color: "#789F27", fontWeight: "900", letterSpacing: 2, fontSize: 10 },
  title: { color: "#171914", fontSize: 27, fontWeight: "900", letterSpacing: -0.8, marginTop: 5 },
  greeting: { color: "#777D72", fontSize: 13, marginTop: 4 },
  avatar: { width: 44, height: 44, borderRadius: 15, backgroundColor: "#B7F34A", alignItems: "center", justifyContent: "center" },
  avatarText: { fontWeight: "900", fontSize: 21, color: "#171914" },
  hero: { backgroundColor: "#171914", borderRadius: 23, padding: 23, marginBottom: 27 },
  heroLabel: { color: "#B7F34A", fontWeight: "900", fontSize: 9, letterSpacing: 1.4 },
  heroTitle: { color: "#FFFFFF", fontWeight: "900", fontSize: 26, lineHeight: 32, marginTop: 13, maxWidth: 280 },
  heroBody: { color: "#C5C9BF", fontSize: 13, lineHeight: 20, marginTop: 9, marginBottom: 20 },
  cta: { overflow: "hidden", backgroundColor: "#B7F34A", color: "#171914", fontSize: 13, fontWeight: "900", paddingVertical: 13, paddingHorizontal: 16, borderRadius: 12, alignSelf: "flex-start" },
  ctaArrow: { fontWeight: "900" },
  statsHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 12 },
  section: { color: "#171914", fontSize: 18, fontWeight: "900", letterSpacing: -0.3 },
  period: { color: "#8A9085", fontSize: 9, fontWeight: "900", letterSpacing: 1 },
  stats: { flexDirection: "row", alignItems: "center", backgroundColor: "#F5F6F3", borderRadius: 17, paddingVertical: 17, marginBottom: 27 },
  stat: { flex: 1, alignItems: "center" },
  statValue: { color: "#171914", fontSize: 22, fontWeight: "900" },
  statLabel: { color: "#858B80", fontSize: 9, fontWeight: "900", letterSpacing: 0.8, marginTop: 4 },
  statDivider: { width: 1, height: 29, backgroundColor: "#E0E4DA" },
  activityHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 11 },
  count: { color: "#8A9085", fontSize: 11, fontWeight: "700" },
  empty: { backgroundColor: "#F5F6F3", borderRadius: 18, padding: 23, alignItems: "center" },
  emptyIcon: { color: "#789F27", fontSize: 27, fontWeight: "800", marginBottom: 8 },
  emptyTitle: { color: "#171914", fontWeight: "800", fontSize: 15, textAlign: "center" },
  emptyBody: { color: "#777D72", textAlign: "center", lineHeight: 19, fontSize: 12, marginTop: 7, maxWidth: 275 },
  activity: { flexDirection: "row", alignItems: "center", paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: "#E9ECE5" },
  sportIcon: { width: 42, height: 42, borderRadius: 14, backgroundColor: "#EAF6D4", alignItems: "center", justifyContent: "center", marginRight: 12 },
  sportIconText: { color: "#55771C", fontSize: 22, fontWeight: "900" },
  activityCopy: { flex: 1 },
  activityName: { color: "#171914", fontSize: 14, fontWeight: "800" },
  activityDate: { color: "#858B80", fontSize: 11, marginTop: 4 },
  distanceWrap: { alignItems: "flex-end" },
  activityDistance: { color: "#171914", fontSize: 15, fontWeight: "900" },
  distanceUnit: { color: "#858B80", fontSize: 9, fontWeight: "800", marginTop: 2 },
  rowArrow: { color: "#A2A89D", fontSize: 23, marginLeft: 10 },
  foot: { color: "#969C91", fontSize: 11, textAlign: "center", marginTop: 27 }
});
