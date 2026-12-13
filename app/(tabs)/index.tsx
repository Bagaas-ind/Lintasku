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
  page:{flex:1,backgroundColor:"#F7F8F5"},
  content:{padding:22,paddingTop:27,paddingBottom:40},
  top:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:24},
  kicker:{color:"#858B80",fontWeight:"800",letterSpacing:1.6,fontSize:9},
  title:{color:"#171A16",fontSize:29,fontWeight:"900",letterSpacing:-1.1,marginTop:7},
  greeting:{color:"#858B80",fontSize:13,marginTop:4},
  avatar:{width:45,height:45,borderRadius:16,backgroundColor:"#C7F36B",alignItems:"center",justifyContent:"center"},
  avatarText:{fontWeight:"900",fontSize:21,color:"#171A16"},
  hero:{backgroundColor:"#171A16",borderRadius:25,padding:23,marginBottom:27,overflow:"hidden"},
  heroLabel:{color:"#C7F36B",fontWeight:"900",fontSize:9,letterSpacing:1.5},
  heroTitle:{color:"#FFFFFF",fontWeight:"900",fontSize:29,lineHeight:34,letterSpacing:-.8,marginTop:15,maxWidth:290},
  heroBody:{color:"#C0C6B9",fontSize:12,lineHeight:19,marginTop:9,marginBottom:21,maxWidth:290},
  cta:{overflow:"hidden",backgroundColor:"#C7F36B",color:"#171A16",fontSize:12,fontWeight:"900",paddingVertical:13,paddingHorizontal:17,borderRadius:12,alignSelf:"flex-start"},
  ctaArrow:{fontWeight:"900"},
  statsHeader:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",marginBottom:12},
  section:{color:"#171A16",fontSize:17,fontWeight:"900",letterSpacing:-.3},
  period:{color:"#92988D",fontSize:8,fontWeight:"900",letterSpacing:.8},
  stats:{flexDirection:"row",alignItems:"center",backgroundColor:"#FFFFFF",borderWidth:1,borderColor:"#E8EBE3",borderRadius:18,paddingVertical:18,marginBottom:28},
  stat:{flex:1,alignItems:"center"},
  statValue:{color:"#171A16",fontSize:23,fontWeight:"900",letterSpacing:-.7},
  statLabel:{color:"#92988D",fontSize:8,fontWeight:"900",letterSpacing:.7,marginTop:5},
  statDivider:{width:1,height:30,backgroundColor:"#E8EBE3"},
  activityHeader:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",marginBottom:12},
  count:{color:"#92988D",fontSize:10,fontWeight:"700"},
  empty:{backgroundColor:"#FFFFFF",borderWidth:1,borderColor:"#E8EBE3",borderRadius:18,padding:23,alignItems:"center"},
  emptyIcon:{color:"#789B35",fontSize:27,fontWeight:"800",marginBottom:8},
  emptyTitle:{color:"#171A16",fontWeight:"900",fontSize:14,textAlign:"center"},
  emptyBody:{color:"#858B80",textAlign:"center",lineHeight:19,fontSize:11,marginTop:7,maxWidth:275},
  activity:{flexDirection:"row",alignItems:"center",padding:13,backgroundColor:"#FFFFFF",borderWidth:1,borderColor:"#E8EBE3",borderRadius:15,marginBottom:9},
  sportIcon:{width:42,height:42,borderRadius:14,backgroundColor:"#EEF5E5",alignItems:"center",justifyContent:"center",marginRight:11},
  sportIconText:{color:"#55771C",fontSize:21,fontWeight:"900"},
  activityCopy:{flex:1},
  activityName:{color:"#171A16",fontSize:13,fontWeight:"800"},
  activityDate:{color:"#92988D",fontSize:10,marginTop:4},
  distanceWrap:{alignItems:"flex-end"},
  activityDistance:{color:"#171A16",fontSize:14,fontWeight:"900"},
  distanceUnit:{color:"#92988D",fontSize:8,fontWeight:"900",marginTop:2},
  rowArrow:{color:"#A2A89D",fontSize:22,marginLeft:9},
  foot:{color:"#A1A69D",fontSize:10,textAlign:"center",marginTop:23}
});