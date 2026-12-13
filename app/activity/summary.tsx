import { Pressable,StyleSheet,Text,View } from "react-native";
import { router,useLocalSearchParams } from "expo-router";
const names:Record<string,string>={running:"Lari",cycling:"Bersepeda",trail_running:"Trail run",swimming:"Renang"};
function clock(n:number){const h=Math.floor(n/3600).toString().padStart(2,"0"),m=Math.floor(n%3600/60).toString().padStart(2,"0"),s=(n%60).toString().padStart(2,"0");return h==="00"?`${m}:${s}`:`${h}:${m}:${s}`;}
export default function SummaryScreen(){
 const p=useLocalSearchParams<{sport:string;duration:string;distance:string;points:string;saved:string}>();const meters=Number(p.distance??0),duration=Number(p.duration??0),saved=p.saved==="true";
 return <View style={s.page}><View style={s.check}><Text style={s.checkText}>✓</Text></View><Text style={s.title}>Sesi selesai.</Text><Text style={s.sub}>Bagus, kamu sudah menyelesaikan aktivitas {names[p.sport]??"olahraga"}.</Text>
  <View style={s.card}><Text style={s.label}>JARAK TERCATAT</Text><Text style={s.distance}>{(meters/1000).toFixed(2)} <Text style={s.unit}>km</Text></Text><View style={s.divider}/><View style={s.row}><View><Text style={s.metricLabel}>DURASI</Text><Text style={s.metricValue}>{clock(duration)}</Text></View><View><Text style={s.metricLabel}>{p.sport==="swimming"?"SUMBER":"TITIK GPS"}</Text><Text style={s.metricValue}>{p.sport==="swimming"?"Manual":p.points??"0"}</Text></View></View></View>
  <Text style={s.note}>{saved?"Aktivitas berhasil disimpan sebagai pribadi di akun Lintasku.":"Ringkasan ini hanya tersedia di perangkat karena Supabase belum dikonfigurasi."} {p.sport!=="swimming"?"Rekaman GPS versi ini hanya berjalan saat aplikasi aktif.":""}</Text>
  <Pressable onPress={()=>router.replace("/(tabs)")} style={s.button}><Text style={s.buttonText}>Kembali ke beranda</Text></Pressable>
 </View>;
}
const s=StyleSheet.create({
 page:{flex:1,backgroundColor:"#F7F8F5",justifyContent:"center",padding:24},
 check:{width:58,height:58,borderRadius:20,backgroundColor:"#C7F36B",alignItems:"center",justifyContent:"center",marginBottom:20},
 checkText:{color:"#171A16",fontSize:29,fontWeight:"900"},
 title:{color:"#171A16",fontSize:34,fontWeight:"900",letterSpacing:-1.4},
 sub:{color:"#858B80",fontSize:13,lineHeight:20,marginTop:8},
 card:{backgroundColor:"#171A16",borderRadius:23,padding:23,marginTop:27},
 label:{color:"#C7F36B",fontSize:9,fontWeight:"900",letterSpacing:1.4},
 distance:{color:"#FFFFFF",fontSize:52,fontWeight:"900",letterSpacing:-1.8,marginTop:8},
 unit:{color:"#B8BEB2",fontSize:16,fontWeight:"700"},
 divider:{height:1,backgroundColor:"#373D33",marginVertical:19},
 row:{flexDirection:"row",gap:55},
 metricLabel:{color:"#A8B09F",fontSize:9,fontWeight:"900",letterSpacing:.9},
 metricValue:{color:"#FFFFFF",fontSize:20,fontWeight:"900",marginTop:7},
 note:{color:"#858B80",fontSize:11,lineHeight:18,marginTop:18},
 button:{backgroundColor:"#C7F36B",borderRadius:14,padding:17,alignItems:"center",marginTop:23},
 buttonText:{color:"#171A16",fontSize:13,fontWeight:"900"}
});