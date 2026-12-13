import { useState } from "react";
import { Alert,Pressable,StyleSheet,Text,View } from "react-native";
import { router,useLocalSearchParams } from "expo-router";
import * as Location from "expo-location";
const labels:Record<string,string>={running:"Lari",cycling:"Bersepeda",trail_running:"Trail run"};
export default function ReadyScreen() {
  const {sport}=useLocalSearchParams<{sport:string}>(); const [busy,setBusy]=useState(false);
  async function check() {
    setBusy(true);
    try {
      const foreground=await Location.requestForegroundPermissionsAsync();
      if(!foreground.granted){Alert.alert("Izin lokasi diperlukan","Izinkan akses lokasi saat menggunakan aplikasi untuk merekam rute.");return;}
      if(!(await Location.hasServicesEnabledAsync())){Alert.alert("GPS belum aktif","Aktifkan layanan lokasi di pengaturan ponsel, lalu coba lagi.");return;}

      // Background permission is requested explicitly. If declined, the user can
      // still record while Lintasku remains open; no background capability is claimed.
      const background=await Location.requestBackgroundPermissionsAsync();
      const fix=await Location.getCurrentPositionAsync({accuracy:Location.Accuracy.BestForNavigation});
      if(fix.coords.accuracy!==null&&fix.coords.accuracy>50){
        Alert.alert("Sinyal GPS belum akurat","Pindah ke area terbuka dan tunggu sampai akurasi lokasi membaik sebelum mulai merekam.");
        return;
      }
      router.push({pathname:"/activity/recording",params:{sport,backgroundAllowed:String(background.granted)}});
    } catch {
      Alert.alert("Lokasi belum tersedia","Pastikan GPS aktif dan coba lagi di area terbuka.");
    } finally {setBusy(false);}
  }
  return <View style={s.page}><Text style={s.kicker}>PERSIAPAN</Text><Text style={s.title}>Siap untuk {(labels[sport]??"aktivitas").toLowerCase()}?</Text><Text style={s.body}>Lintasku membutuhkan lokasi akurat untuk menghitung rute dan jarak. Izinkan akses lokasi saat digunakan. Izin latar belakang membantu rekaman tetap berjalan saat layar terkunci.</Text>
    <View style={s.item}><Text style={s.icon}>◎</Text><View style={s.copy}><Text style={s.itemTitle}>Akurasi lokasi</Text><Text style={s.itemBody}>Mulai setelah GPS mendapatkan posisi yang cukup akurat.</Text></View></View>
    <View style={s.item}><Text style={s.icon}>◷</Text><View style={s.copy}><Text style={s.itemTitle}>Rekaman berkelanjutan</Text><Text style={s.itemBody}>Pada build native yang mendukungnya, rekaman dapat berlanjut di latar belakang. Izin ditentukan oleh pengaturan perangkat.</Text></View></View>
    <Pressable onPress={check} disabled={busy} style={s.button}><Text style={s.buttonText}>{busy?"Memeriksa lokasi...":"Izinkan & mulai"}</Text></Pressable><Pressable onPress={()=>router.back()} style={s.cancel}><Text style={s.cancelText}>Kembali</Text></Pressable>
  </View>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#FFF",padding:24,justifyContent:"center"},kicker:{color:"#789F27",fontSize:11,fontWeight:"900",letterSpacing:1.5},title:{color:"#171914",fontSize:30,fontWeight:"900",lineHeight:36,marginTop:9},body:{color:"#777D72",fontSize:14,lineHeight:22,marginTop:10,marginBottom:25},item:{flexDirection:"row",alignItems:"center",padding:16,backgroundColor:"#F5F6F3",borderRadius:15,marginBottom:10},icon:{color:"#789F27",fontSize:25,width:42},copy:{flex:1},itemTitle:{color:"#171914",fontSize:14,fontWeight:"800"},itemBody:{color:"#777D72",fontSize:12,lineHeight:18,marginTop:3},button:{backgroundColor:"#B7F34A",borderRadius:14,padding:17,alignItems:"center",marginTop:24},buttonText:{color:"#171914",fontWeight:"900",fontSize:16},cancel:{padding:15,alignItems:"center",marginTop:5},cancelText:{color:"#777D72",fontWeight:"700"}});
