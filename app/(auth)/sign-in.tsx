import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Link, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "@/lib/supabase";

export default function SignInScreen() {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [busy,setBusy]=useState(false);
  async function submit() {
    if (!supabase) return Alert.alert("Backend belum disiapkan","Isi konfigurasi Supabase di file .env.");
    if (!email.trim() || !password) return Alert.alert("Data belum lengkap","Masukkan email dan kata sandi.");
    setBusy(true); const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password}); setBusy(false);
    if(error) Alert.alert("Tidak bisa masuk",error.message); else router.replace("/(tabs)");
  }
  return (
    <KeyboardAvoidingView style={s.page} behavior={Platform.OS==="ios"?"padding":undefined}>
      <View style={s.top}><View style={s.brandMark}><Text style={s.brandLetter}>l.</Text></View><Text style={s.brandName}>lintasku</Text><View style={s.pill}><Text style={s.pillText}>MOVE YOUR WAY</Text></View></View>
      <View style={s.form}>
        <Text style={s.eyebrow}>SENANG MELIHATMU KEMBALI</Text><Text style={s.title}>Lanjutkan{"\n"}perjalananmu.</Text><Text style={s.subtitle}>Masuk dan temukan progres kecil yang sudah kamu buat.</Text>
        <Text style={s.label}>Alamat email</Text><View style={s.inputWrap}><Ionicons name="mail-outline" size={18} color="#92988D"/><TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="nama@email.com" placeholderTextColor="#A1A69D" style={s.input}/></View>
        <Text style={s.label}>Kata sandi</Text><View style={s.inputWrap}><Ionicons name="lock-closed-outline" size={18} color="#92988D"/><TextInput value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" placeholder="Masukkan kata sandi" placeholderTextColor="#A1A69D" style={s.input}/></View>
        <Pressable onPress={submit} disabled={busy} style={({pressed})=>[s.button,pressed&&{opacity:.8}]}><Text style={s.buttonText}>{busy?"Memproses...":"Masuk ke Lintasku"}</Text><Ionicons name="arrow-forward" size={18} color="#171A16"/></Pressable>
        <View style={s.footer}><Text style={s.footerText}>Belum punya akun?</Text><Link href="/(auth)/sign-up" style={s.link}>Daftar gratis</Link></View>
      </View>
      <Text style={s.bottom}>OLAHRAGA ADALAH MILIK SEMUA ORANG.</Text>
    </KeyboardAvoidingView>
  );
}
const s=StyleSheet.create({
 page:{flex:1,backgroundColor:"#F7F8F5",padding:25,justifyContent:"space-between"},top:{paddingTop:22,alignItems:"center"},brandMark:{width:58,height:58,borderRadius:20,backgroundColor:"#C7F36B",alignItems:"center",justifyContent:"center"},brandLetter:{fontSize:34,fontWeight:"900",color:"#171A16",letterSpacing:-2},brandName:{fontSize:19,fontWeight:"900",letterSpacing:-.8,color:"#171A16",marginTop:8},pill:{marginTop:11,backgroundColor:"#EBEEE7",borderRadius:20,paddingHorizontal:11,paddingVertical:6},pillText:{fontSize:8,fontWeight:"900",letterSpacing:1.4,color:"#747B70"},
 form:{width:"100%",maxWidth:430,alignSelf:"center",paddingVertical:25},eyebrow:{fontSize:9,fontWeight:"900",letterSpacing:1.3,color:"#789B35"},title:{fontSize:36,lineHeight:40,fontWeight:"900",letterSpacing:-1.5,color:"#171A16",marginTop:12},subtitle:{fontSize:13,lineHeight:20,color:"#747B70",marginTop:9,marginBottom:22},
 label:{fontSize:11,fontWeight:"800",color:"#343A31",marginBottom:8,marginTop:14},inputWrap:{height:54,borderWidth:1,borderColor:"#E4E8DF",backgroundColor:"#FFFFFF",borderRadius:13,paddingHorizontal:14,flexDirection:"row",alignItems:"center",gap:10},input:{flex:1,color:"#171A16",fontSize:14},
 button:{height:55,backgroundColor:"#C7F36B",borderRadius:14,marginTop:24,paddingHorizontal:17,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},buttonText:{fontSize:14,fontWeight:"900",color:"#171A16"},
 footer:{flexDirection:"row",justifyContent:"center",gap:6,marginTop:22},footerText:{fontSize:12,color:"#858B80"},link:{fontSize:12,fontWeight:"900",color:"#171A16"},bottom:{textAlign:"center",fontSize:8,fontWeight:"800",letterSpacing:1.3,color:"#A1A69D",paddingBottom:12}
});