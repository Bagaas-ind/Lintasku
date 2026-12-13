import { Alert,Pressable,StyleSheet,Text,View } from "react-native";
import { router } from "expo-router";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/providers/auth-provider";
export default function ProfileScreen() {
  const {user}=useAuth(); const name=user?.user_metadata?.display_name||user?.email?.split("@")[0]||"Pengguna Lintasku";
  async function signOut() { if(!supabase)return; const {error}=await supabase.auth.signOut(); if(error)Alert.alert("Gagal keluar",error.message); else router.replace("/(auth)/sign-in"); }
  return <View style={s.page}><Text style={s.kicker}>PROFIL</Text><Text style={s.title}>Tentang kamu.</Text>
    <View style={s.card}><View style={s.avatar}><Text style={s.avatarText}>{name.charAt(0).toUpperCase()}</Text></View><Text style={s.name}>{name}</Text><Text style={s.email}>{user?.email??"Mode pratinjau — Supabase belum dikonfigurasi"}</Text></View>
    <View style={s.info}><Text style={s.infoTitle}>Privasi aktivitas</Text><Text style={s.infoBody}>Aktivitas baru dirancang bersifat pribadi secara default. Kamu yang menentukan kapan aktivitas dibagikan.</Text></View>
    {user&&<Pressable onPress={signOut} style={s.button}><Text style={s.buttonText}>Keluar dari akun</Text></Pressable>}
    <Text style={s.version}>Lintasku · Tahap fondasi</Text>
  </View>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#FFF",padding:22,paddingTop:30},kicker:{color:"#789F27",fontSize:11,fontWeight:"900",letterSpacing:1.5},title:{color:"#171914",fontSize:29,fontWeight:"900",marginTop:8,marginBottom:24},card:{alignItems:"center",backgroundColor:"#F5F6F3",borderRadius:20,padding:25},avatar:{width:68,height:68,borderRadius:23,backgroundColor:"#B7F34A",alignItems:"center",justifyContent:"center"},avatarText:{color:"#171914",fontSize:29,fontWeight:"900"},name:{color:"#171914",fontSize:19,fontWeight:"900",marginTop:13},email:{color:"#777D72",fontSize:13,marginTop:5},info:{borderWidth:1,borderColor:"#E6E9E2",borderRadius:16,padding:16,marginTop:18},infoTitle:{color:"#171914",fontSize:14,fontWeight:"800"},infoBody:{color:"#777D72",fontSize:13,lineHeight:20,marginTop:6},button:{borderWidth:1,borderColor:"#E6E9E2",borderRadius:13,padding:15,alignItems:"center",marginTop:22},buttonText:{color:"#B34444",fontWeight:"800",fontSize:14},version:{color:"#A1A69D",fontSize:11,textAlign:"center",marginTop:25}});