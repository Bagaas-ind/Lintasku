import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Link, router } from "expo-router";
import { supabase } from "@/lib/supabase";

export default function SignUpScreen() {
  const [name,setName]=useState(""); const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [busy,setBusy]=useState(false);
  async function submit() {
    if (!supabase) return Alert.alert("Backend belum disiapkan","Isi konfigurasi Supabase di file .env.");
    if (!name.trim() || !email.trim() || password.length<8) return Alert.alert("Periksa data","Isi nama, email, dan kata sandi minimal 8 karakter.");
    setBusy(true); const {data,error}=await supabase.auth.signUp({email:email.trim(),password,options:{data:{display_name:name.trim()}}}); setBusy(false);
    if(error) Alert.alert("Pendaftaran gagal",error.message); else if(!data.session) Alert.alert("Periksa email","Konfirmasi email kamu sebelum masuk."); else router.replace("/(tabs)");
  }
  return <KeyboardAvoidingView style={s.page} behavior={Platform.OS==="ios"?"padding":undefined}><View style={s.inner}>
    <Text style={s.kicker}>AKUN BARU</Text><Text style={s.title}>Selamat datang di Lintasku.</Text><Text style={s.sub}>Satu langkah kecil untuk mulai mencatat aktivitasmu.</Text>
    <Text style={s.label}>Nama tampilan</Text><TextInput value={name} onChangeText={setName} placeholder="Nama kamu" placeholderTextColor="#858B80" style={s.input}/>
    <Text style={s.label}>Email</Text><TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="nama@email.com" placeholderTextColor="#858B80" style={s.input}/>
    <Text style={s.label}>Kata sandi</Text><TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="Minimal 8 karakter" placeholderTextColor="#858B80" style={s.input}/>
    <Pressable onPress={submit} disabled={busy} style={s.button}><Text style={s.buttonText}>{busy?"Membuat akun...":"Buat akun"}</Text></Pressable>
    <View style={s.footer}><Text style={s.muted}>Sudah punya akun? </Text><Link href="/(auth)/sign-in" style={s.link}>Masuk</Link></View>
  </View></KeyboardAvoidingView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#FFF",justifyContent:"center",padding:26},inner:{width:"100%",maxWidth:440,alignSelf:"center"},kicker:{color:"#789F27",fontWeight:"900",letterSpacing:1.5,fontSize:12,marginBottom:12},title:{color:"#171914",fontSize:31,fontWeight:"900",letterSpacing:-1},sub:{color:"#777D72",fontSize:15,lineHeight:22,marginTop:8,marginBottom:20},label:{color:"#171914",fontSize:14,fontWeight:"700",marginBottom:8,marginTop:13},input:{backgroundColor:"#F5F6F3",borderWidth:1,borderColor:"#E6E9E2",borderRadius:13,padding:15,color:"#171914",fontSize:16},button:{marginTop:25,backgroundColor:"#B7F34A",borderRadius:14,padding:17,alignItems:"center"},buttonText:{color:"#171914",fontWeight:"900",fontSize:16},footer:{flexDirection:"row",justifyContent:"center",marginTop:24},muted:{color:"#777D72",fontSize:14},link:{color:"#171914",fontWeight:"900",fontSize:14}});