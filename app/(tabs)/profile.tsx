import { useEffect, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { router } from "expo-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/providers/auth-provider";

export default function ProfileScreen() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState(user?.email ?? "");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      if (!supabase || !user) {
        setName(user?.user_metadata?.display_name ?? "");
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from("profiles")
        .select("display_name")
        .eq("id", user.id)
        .maybeSingle();
      if (!active) return;
      if (error) {
        Alert.alert("Profil belum dimuat", "Periksa koneksi lalu tarik ulang halaman profil.");
        setName(user.user_metadata?.display_name ?? "");
      } else {
        setName(data?.display_name ?? user.user_metadata?.display_name ?? "");
      }
      setEmail(user.email ?? "");
      setLoading(false);
    }
    void loadProfile();
    return () => { active = false; };
  }, [user]);

  async function saveProfile() {
    const displayName = name.trim();
    if (displayName.length < 2 || displayName.length > 30) {
      Alert.alert("Nama belum sesuai", "Gunakan nama dengan panjang 2–30 karakter.");
      return;
    }
    if (!supabase || !user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ display_name: displayName, updated_at: new Date().toISOString() })
      .eq("id", user.id);
    if (error) {
      setSaving(false);
      Alert.alert("Belum tersimpan", "Profil gagal diperbarui. Periksa koneksi lalu coba lagi.");
      return;
    }
    const { error: metadataError } = await supabase.auth.updateUser({
      data: { display_name: displayName }
    });
    setSaving(false);
    if (metadataError) {
      Alert.alert("Profil tersimpan", "Nama profil sudah diperbarui. Sinkronisasi informasi akun akan dicoba lagi saat kamu masuk berikutnya.");
      return;
    }
    Alert.alert("Berhasil", "Nama profil sudah diperbarui.");
  }

  async function signOut() {
    if (!supabase) return;
    setSigningOut(true);
    const { error } = await supabase.auth.signOut();
    setSigningOut(false);
    if (error) Alert.alert("Gagal keluar", "Periksa koneksi lalu coba lagi.");
    else router.replace("/(auth)/sign-in");
  }

  const initial = name.trim().charAt(0).toUpperCase() || "L";

  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <Text style={s.kicker}>AKUN</Text>
      <Text style={s.title}>Profil kamu.</Text>
      <View style={s.card}>
        <View style={s.avatar}><Text style={s.avatarText}>{initial}</Text></View>
        <Text style={s.name}>{name.trim() || "Pengguna Lintasku"}</Text>
        <Text style={s.email}>{email || "Mode pratinjau"}</Text>
      </View>

      <Text style={s.section}>Informasi profil</Text>
      <Text style={s.label}>Nama tampilan</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        editable={!loading && !saving && Boolean(user)}
        maxLength={30}
        placeholder="Nama kamu"
        placeholderTextColor="#92988D"
        returnKeyType="done"
        style={s.input}
      />
      <Pressable onPress={() => void saveProfile()} disabled={loading || saving || !user} style={[s.saveButton, (loading || saving || !user) && s.disabled]}>
        <Text style={s.saveText}>{loading ? "Memuat profil..." : saving ? "Menyimpan..." : "Simpan perubahan"}</Text>
      </Pressable>

      <View style={s.info}>
        <Text style={s.infoTitle}>Lintasku tetap gratis.</Text>
        <Text style={s.infoBody}>Tidak ada langganan, paket Pro, atau fitur olahraga yang dikunci di balik pembayaran. Semua fitur inti tersedia untuk setiap pengguna.</Text>
      </View>
      <View style={s.privacy}>
        <Text style={s.privacyTitle}>Privasi aktivitas</Text>
        <Text style={s.privacyBody}>Aktivitas baru bersifat pribadi secara default. Kamu yang menentukan kapan aktivitas dibagikan.</Text>
      </View>
      {user ? (
        <Pressable onPress={() => void signOut()} disabled={signingOut} style={s.logout}>
          <Text style={s.logoutText}>{signingOut ? "Keluar..." : "Keluar dari akun"}</Text>
        </Pressable>
      ) : null}
      <Text style={s.version}>Lintasku · Gratis untuk semua</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: "#FFFFFF" },
  content: { padding: 22, paddingTop: 30, paddingBottom: 40 },
  kicker: { color: "#789F27", fontSize: 11, fontWeight: "900", letterSpacing: 1.5 },
  title: { color: "#171914", fontSize: 29, fontWeight: "900", marginTop: 8, marginBottom: 22 },
  card: { alignItems: "center", backgroundColor: "#F5F6F3", borderRadius: 20, padding: 22 },
  avatar: { width: 64, height: 64, borderRadius: 22, backgroundColor: "#B7F34A", alignItems: "center", justifyContent: "center" },
  avatarText: { color: "#171914", fontSize: 28, fontWeight: "900" },
  name: { color: "#171914", fontSize: 18, fontWeight: "900", marginTop: 12 },
  email: { color: "#777D72", fontSize: 12, marginTop: 4 },
  section: { color: "#171914", fontSize: 16, fontWeight: "900", marginTop: 23, marginBottom: 12 },
  label: { color: "#454B40", fontSize: 12, fontWeight: "800", marginBottom: 7 },
  input: { backgroundColor: "#F5F6F3", borderWidth: 1, borderColor: "#E6E9E2", borderRadius: 12, padding: 14, color: "#171914", fontSize: 14 },
  saveButton: { backgroundColor: "#B7F34A", borderRadius: 12, padding: 14, alignItems: "center", marginTop: 10 },
  disabled: { opacity: 0.55 },
  saveText: { color: "#171914", fontSize: 13, fontWeight: "900" },
  info: { backgroundColor: "#F0F7E5", borderRadius: 15, padding: 15, marginTop: 20 },
  infoTitle: { color: "#334B17", fontSize: 13, fontWeight: "900" },
  infoBody: { color: "#5E6B50", fontSize: 12, lineHeight: 18, marginTop: 5 },
  privacy: { borderWidth: 1, borderColor: "#E6E9E2", borderRadius: 15, padding: 15, marginTop: 11 },
  privacyTitle: { color: "#171914", fontSize: 13, fontWeight: "800" },
  privacyBody: { color: "#777D72", fontSize: 12, lineHeight: 18, marginTop: 5 },
  logout: { borderWidth: 1, borderColor: "#E9D6D3", borderRadius: 12, padding: 14, alignItems: "center", marginTop: 18 },
  logoutText: { color: "#A4433B", fontWeight: "800", fontSize: 13 },
  version: { color: "#A1A69D", fontSize: 10, textAlign: "center", marginTop: 16 }
});
