import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Link, router } from "expo-router";
import { supabase } from "@/lib/supabase";

export default function SignInScreen() {
  const [email,setEmail]=useState(""); const [password,setPassword]=useState(""); const [busy,setBusy]=useState(false);
  async function submit() {
    if (!supabase) return Alert.alert("Backend belum disiapkan","Isi konfigurasi Supabase di file .env.");
    if (!email.trim() || !password) return Alert.alert("Data belum lengkap","Masukkan email dan kata sandi.");
    setBusy(true); const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password}); setBusy(false);
    if(error) Alert.alert("Tidak bisa masuk",error.message); else router.replace("/(tabs)");
  }
  return <KeyboardAvoidingView style={s.page} behavior={Platform.OS==="ios"?"padding":undefined}><View style={s.inner}>
    <View style={s.mark}><Text style={s.markText}>L</Text></View><Text style={s.brand}>Lintasku</Text>
    <Text style={s.title}>Mulai bergerak.</Text><Text style={s.sub}>Masuk untuk mencatat perjalanan olahragamu.</Text>
    <Text style={s.label}>Email</Text><TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" autoComplete="email" placeholder="nama@email.com" placeholderTextColor="#858B80" style={s.input}/>
    <Text style={s.label}>Kata sandi</Text><TextInput value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" placeholder="Masukkan kata sandi" placeholderTextColor="#858B80" style={s.input}/>
    <Pressable onPress={submit} disabled={busy} style={s.button}><Text style={s.buttonText}>{busy?"Memproses...":"Masuk"}</Text></Pressable>
    <View style={s.footer}><Text style={s.muted}>Belum punya akun? </Text><Link href="/(auth)/sign-up" style={s.link}>Daftar</Link></View>
  </View></KeyboardAvoidingView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#FFF",justifyContent:"center",padding:26},inner:{width:"100%",maxWidth:440,alignSelf:"center"},mark:{width:54,height:54,borderRadius:17,backgroundColor:"#B7F34A",alignItems:"center",justifyContent:"center",marginBottom:15},markText:{fontSize:30,fontWeight:"900",color:"#171914"},brand:{color:"#171914",fontSize:17,fontWeight:"800",marginBottom:30},title:{color:"#171914",fontSize:32,fontWeight:"900",letterSpacing:-1},sub:{color:"#777D72",fontSize:15,lineHeight:22,marginTop:8,marginBottom:26},label:{color:"#171914",fontSize:14,fontWeight:"700",marginBottom:8,marginTop:15},input:{backgroundColor:"#F5F6F3",borderWidth:1,borderColor:"#E6E9E2",borderRadius:13,padding:15,color:"#171914",fontSize:16},button:{marginTop:25,backgroundColor:"#B7F34A",borderRadius:14,padding:17,alignItems:"center"},buttonText:{color:"#171914",fontWeight:"900",fontSize:16},footer:{flexDirection:"row",justifyContent:"center",marginTop:24},muted:{color:"#777D72",fontSize:14},link:{color:"#171914",fontSize:14,fontWeight:"900"}});