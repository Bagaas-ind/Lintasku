import { useState } from "react";
import { Alert,Pressable,StyleSheet,Text,TextInput,View } from "react-native";
import { router } from "expo-router";
import { supabase } from "@/lib/supabase";
export default function SwimEntryScreen(){
 const [minutes,setMinutes]=useState("");const [meters,setMeters]=useState("");const [busy,setBusy]=useState(false);
 async function submit(){
  const duration=Number(minutes),distance=Number(meters);
  if(!Number.isInteger(duration)||duration<=0||!Number.isFinite(distance)||distance<0){Alert.alert("Periksa data","Masukkan durasi dalam menit dan jarak kolam dalam meter.");return;}
  setBusy(true);let activityId="";
  if(supabase){
   const {data:{user},error:userError}=await supabase.auth.getUser();
   if(userError||!user){setBusy(false);Alert.alert("Sesi tidak tersedia","Masuk kembali sebelum menyimpan aktivitas.");return;}
   const now=new Date(),started=new Date(now.getTime()-duration*60*1000);
   const {data,error}=await supabase.from("activities").insert({user_id:user.id,sport_type:"swimming",started_at:started.toISOString(),finished_at:now.toISOString(),duration_seconds:duration*60,distance_meters:Math.round(distance),visibility:"private",recording_source:"manual"}).select("id").single();
   if(error||!data){setBusy(false);Alert.alert("Aktivitas belum tersimpan",error?.message??"Terjadi kesalahan.");return;}
   activityId=data.id;
  }
  setBusy(false);
  router.replace({pathname:"/activity/summary",params:{sport:"swimming",duration:String(duration*60),distance:String(Math.round(distance)),points:"0",saved:activityId?"true":"false",activityId}});
 }
 return <View style={s.page}><Text style={s.kicker}>SESI RENANG</Text><Text style={s.title}>Catat renangmu.</Text><Text style={s.sub}>Masukkan hasil sesi setelah selesai. Ponsel tidak perlu merekam GPS di dalam air.</Text>
  <Text style={s.label}>Durasi (menit)</Text><TextInput value={minutes} onChangeText={setMinutes} keyboardType="number-pad" placeholder="Contoh: 30" placeholderTextColor="#858B80" style={s.input}/>
  <Text style={s.label}>Jarak total (meter)</Text><TextInput value={meters} onChangeText={setMeters} keyboardType="number-pad" placeholder="Contoh: 500" placeholderTextColor="#858B80" style={s.input}/>
  <Pressable onPress={submit} disabled={busy} style={s.button}><Text style={s.buttonText}>{busy?"Menyimpan...":"Simpan ringkasan"}</Text></Pressable><Pressable onPress={()=>router.back()} style={s.cancel}><Text style={s.cancelText}>Kembali</Text></Pressable>
 </View>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#FFF",justifyContent:"center",padding:24},kicker:{color:"#789F27",fontSize:11,fontWeight:"900",letterSpacing:1.5},title:{color:"#171914",fontSize:30,fontWeight:"900",marginTop:8},sub:{color:"#777D72",fontSize:14,lineHeight:21,marginTop:8,marginBottom:25},label:{color:"#171914",fontWeight:"800",fontSize:14,marginBottom:8,marginTop:15},input:{backgroundColor:"#F5F6F3",borderWidth:1,borderColor:"#E6E9E2",borderRadius:13,padding:16,color:"#171914",fontSize:17},button:{backgroundColor:"#B7F34A",borderRadius:14,padding:17,alignItems:"center",marginTop:26},buttonText:{color:"#171914",fontWeight:"900",fontSize:16},cancel:{padding:15,alignItems:"center"},cancelText:{color:"#777D72",fontWeight:"700"}});