import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Link, router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { supabase } from "@/lib/supabase";

export default function SignUpScreen() {
  const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [busy,setBusy]=useState(false);
  async function submit() {
    if (!supabase) return Alert.alert("Backend belum disiapkan","Isi konfigurasi Supabase di file .env.");
    if (!name.trim() || !email.trim() || password.length<8) return Alert.alert("Periksa data","Isi nama, email, dan kata sandi minimal 8 karakter.");
    setBusy(true); const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{data:{display_name:name.trim()}}}); setBusy(false);
    if(error) Alert.alert("Pendaftaran gagal",error.message); else if(!data.session) Alert.alert("Periksa email","Konfirmasi email kamu sebelum masuk."); else router.replace("/(tabs)");
  }
  return (
    <KeyboardAvoidingView style={s.page} behavior={Platform.OS==="ios"?"padding":undefined}>
      <View style={s.top}><View style={s.brandMark}><Text style={s.brandLetter}>l.</Text></View><Text style={s.brandName}>lintasku</Text></View>
      <View style={s.form}>
        <Text style={s.eyebrow}>MULAI DARI SINI</Text><Text style={s.title}>Ruang gerak{"\n"}milikmu.</Text><Text style={s.subtitle}>Buat akun gratis. Tidak ada kompetisi dengan dirimu sendiri—cukup terus berkembang.</Text>
        <Text style={s.label}>Nama tampilan</Text><View style={s.inputWrap}><Ionicons name="person-outline" size={18} color="#92988D"/><TextInput value={name} onChangeText={setName} placeholder="Nama kamu" placeholderTextColor="#A1A69D" style={s.input}/></View>
        <Text style={s.label}>Alamat email</Text><View style={s.inputWrap}><Ionicons name="mail-outline" size={18} color="#92988D"/><TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="nama@email.com" placeholderTextColor="#A1A69D" style={s.input}/></View>
        <Text style={s.label}>Kata sandi · minimal 8 karakter</Text><View style={s.inputWrap}><Ionicons name="lock-closed-outline" size={18} color="#92988D"/><TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="Buat kata sandi" placeholderTextColor="#A1A69D" style={s.input}/></View>
        <Pressable onPress={submit} disabled={busy} style={s.button}><Text style={s.buttonText}>{busy?"Membuat akun...":"Buat akun gratis"}</Text><Ionicons name="arrow-forward" size={18} color="#171A16"/></Pressable>
        <View style={s.footer}><Text style={s.footerText}>Sudah bergabung?</Text><Link href="/(auth)/sign-in" style={s.link}>Masuk</Link></View>
      </View>
      <Text style={s.bottom}>GERAK DENGAN CARA KAMU SENDIRI.</Text>
    </KeyboardAvoidingView>
  );
}
const s=StyleSheet.create({
 page:{flex:1,backgroundColor:"#F7F8F5",padding:25,justifyContent:"space-between"},top:{paddingTop:15,alignItems:"center"},brandMark:{width:53,height:53,borderRadius:18,backgroundColor:"#C7F36B",alignItems:"center",justifyContent:"center"},brandLetter:{fontSize:31,fontWeight:"900",color:"#171A16"},brandName:{fontSize:18,fontWeight:"900",color:"#171A16",marginTop:7},
 form:{width:"100%",maxWidth:430,alignSelf:"center",paddingVertical:18},eyebrow:{fontSize:9,fontWeight:"900",letterSpacing:1.3,color:"#789B35"},title:{fontSize:35,lineHeight:39,fontWeight:"900",letterSpacing:-1.4,color:"#171A16",marginTop:11},subtitle:{fontSize:12,lineHeight:19,color:"#747B70",marginTop:8,marginBottom:13},
 label:{fontSize:11,fontWeight:"800",color:"#343A31",marginBottom:7,marginTop:11},inputWrap:{height:50,borderWidth:1,borderColor:"#E4E8DF",backgroundColor:"#FFFFFF",borderRadius:12,paddingHorizontal:13,flexDirection:"row",alignItems:"center",gap:10},input:{flex:1,color:"#171A16",fontSize:13},
 button:{height:53,backgroundColor:"#C7F36B",borderRadius:13,marginTop:20,paddingHorizontal:17,flexDirection:"row",alignItems:"center",justifyContent:"space-between"},buttonText:{fontSize:13,fontWeight:"900",color:"#171A16"},
 footer:{flexDirection:"row",justifyContent:"center",gap:6,marginTop:19},footerText:{fontSize:12,color:"#858B80"},link:{fontSize:12,fontWeight:"900",color:"#171A16"},bottom:{textAlign:"center",fontSize:8,fontWeight:"800",letterSpacing:1.2,color:"#A1A69D",paddingBottom:12}
});