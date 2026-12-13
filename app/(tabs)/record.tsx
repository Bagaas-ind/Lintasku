import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

const sports = [
  { id: "running", name: "Lari", detail: "Jalan, treadmill, atau lintasan", icon: "walk-outline", tag: "GPS" },
  { id: "cycling", name: "Bersepeda", detail: "Road cycling dan bersepeda santai", icon: "bicycle-outline", tag: "GPS" },
  { id: "trail_running", name: "Trail run", detail: "Jelajahi jalur dan medan alam", icon: "trail-sign-outline", tag: "GPS" },
  { id: "swimming", name: "Renang", detail: "Catat jarak dan durasi sesi", icon: "water-outline", tag: "MANUAL" }
] as const;

export default function RecordScreen() {
  return (
    <ScrollView style={s.page} contentContainerStyle={s.content}>
      <View style={s.topline}><Text style={s.eyebrow}>LINTASKU / AKTIVITAS</Text><View style={s.live}><View style={s.dot}/><Text style={s.liveText}>SIAP MEREKAM</Text></View></View>
      <Text style={s.title}>Waktunya{"\n"}bergerak.</Text>
      <Text style={s.subtitle}>Pilih olahraga. Kami bantu mencatat setiap progresmu.</Text>
      <View style={s.feature}>
        <View style={s.featureIcon}><Ionicons name="navigate" size={22} color="#C7F36B"/></View>
        <View style={s.featureCopy}><Text style={s.featureTitle}>Rekaman yang fokus</Text><Text style={s.featureBody}>GPS hanya aktif setelah kamu memulai sesi.</Text></View>
      </View>
      <Text style={s.section}>PILIH OLAHRAGA</Text>
      {sports.map((item, index) => (
        <Pressable key={item.id} onPress={() => router.push(item.id === "swimming" ? "/activity/swim" : { pathname: "/activity/ready", params: { sport: item.id } })} style={({ pressed }) => [s.card, pressed && s.pressed]}>
          <View style={s.iconBox}><Ionicons name={item.icon as any} size={25} color="#26321B"/></View>
          <View style={s.copy}><Text style={s.name}>{item.name}</Text><Text style={s.detail}>{item.detail}</Text></View>
          <View style={s.cardEnd}><Text style={s.tag}>{item.tag}</Text><Ionicons name="arrow-forward" size={17} color="#858B80"/></View>
        </Pressable>
      ))}
      <View style={s.tip}><Ionicons name="shield-checkmark-outline" size={18} color="#58752A"/><Text style={s.tipText}>Aktivitas baru tersimpan sebagai pribadi. Kamu selalu memegang kendali untuk membagikannya.</Text></View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  page:{flex:1,backgroundColor:"#F7F8F5"},content:{padding:22,paddingTop:28,paddingBottom:36},
  topline:{flexDirection:"row",justifyContent:"space-between",alignItems:"center"},eyebrow:{fontSize:10,fontWeight:"800",letterSpacing:1.4,color:"#858B80"},
  live:{flexDirection:"row",alignItems:"center",gap:6,backgroundColor:"#EDF5E1",paddingHorizontal:10,paddingVertical:7,borderRadius:30},dot:{width:6,height:6,borderRadius:3,backgroundColor:"#789B35"},liveText:{fontSize:9,fontWeight:"800",letterSpacing:.7,color:"#526D2B"},
  title:{fontSize:38,lineHeight:42,fontWeight:"900",letterSpacing:-1.8,color:"#171A16",marginTop:24},subtitle:{fontSize:14,lineHeight:21,color:"#747B70",marginTop:10,maxWidth:300},
  feature:{backgroundColor:"#171A16",borderRadius:18,padding:17,flexDirection:"row",alignItems:"center",gap:13,marginTop:25,marginBottom:30},featureIcon:{width:43,height:43,borderRadius:14,backgroundColor:"#30392A",alignItems:"center",justifyContent:"center"},featureCopy:{flex:1},featureTitle:{fontSize:14,fontWeight:"800",color:"#FFFFFF"},featureBody:{fontSize:11,color:"#B8BEB2",marginTop:4,lineHeight:16},
  section:{fontSize:10,fontWeight:"900",letterSpacing:1.3,color:"#858B80",marginBottom:12},card:{backgroundColor:"#FFFFFF",borderWidth:1,borderColor:"#E8EBE3",borderRadius:17,padding:14,flexDirection:"row",alignItems:"center",marginBottom:10},pressed:{opacity:.65},
  iconBox:{width:49,height:49,borderRadius:15,backgroundColor:"#EEF5E5",alignItems:"center",justifyContent:"center"},copy:{flex:1,marginLeft:13},name:{fontSize:15,fontWeight:"800",color:"#171A16"},detail:{fontSize:11,color:"#858B80",marginTop:4},cardEnd:{alignItems:"flex-end",gap:6},tag:{fontSize:8,fontWeight:"900",letterSpacing:.8,color:"#789B35"},
  tip:{flexDirection:"row",gap:10,alignItems:"flex-start",backgroundColor:"#EEF5E5",padding:14,borderRadius:14,marginTop:13},tipText:{flex:1,fontSize:11,lineHeight:17,color:"#536448"}
});