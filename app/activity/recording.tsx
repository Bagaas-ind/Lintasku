import { useCallback, useEffect, useRef, useState } from "react";
import { Alert, AppState, Pressable, StyleSheet, Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Location from "expo-location";
import { supabase } from "@/lib/supabase";
import {
  activeDurationSeconds, clearActiveSession, ingestLocationObjects,
  readActiveSession, startLocationTracking, stopLocationTracking,
  writeActiveSession, type ActiveSession
} from "@/lib/activity-tracking";

const names:Record<string,string>={running:"Lari",cycling:"Bersepeda",trail_running:"Trail run"};
function clock(n:number){const h=Math.floor(n/3600).toString().padStart(2,"0"),m=Math.floor(n%3600/60).toString().padStart(2,"0"),s=(n%60).toString().padStart(2,"0");return h==="00"?`${m}:${s}`:`${h}:${m}:${s}`;}

export default function RecordingScreen(){
  const {sport,backgroundAllowed}=useLocalSearchParams<{sport:string;backgroundAllowed:string}>();
  const [session,setSession]=useState<ActiveSession|null>(null);
  const [elapsed,setElapsed]=useState(0);
  const [status,setStatus]=useState("Menyiapkan GPS...");
  const [saving,setSaving]=useState(false);
  const [ready,setReady]=useState(false);
  const fallback=useRef<Location.LocationSubscription|null>(null);
  const mounted=useRef(true);

  const refresh=useCallback(async()=>{
    const latest=await readActiveSession();
    if(mounted.current&&latest){setSession(latest);setElapsed(activeDurationSeconds(latest));}
  },[]);

  useEffect(()=>{
    mounted.current=true;
    let cancelled=false;
    (async()=>{
      let current=await readActiveSession();
      if(!current||current.sport!==sport){
        current={sport:(sport==="cycling"||sport==="trail_running"?sport:"running"),startedAt:Date.now(),pausedMs:0,pauseStartedAt:null,isPaused:false,distanceMeters:0,points:[],updatedAt:Date.now()};
        await writeActiveSession(current);
      }
      if(cancelled)return;
      setSession(current);
      setElapsed(activeDurationSeconds(current));
      if(!current.isPaused){
        try{
          await startLocationTracking();
          setStatus(backgroundAllowed==="true"?"GPS aktif · rekaman latar belakang diizinkan":"GPS aktif · tetap buka aplikasi selama merekam");
        }catch(error){
          // Expo Go cannot run native background location tasks. Keep a foreground
          // watcher so development testing remains possible without losing points.
          try{
            fallback.current=await Location.watchPositionAsync(
              {accuracy:Location.Accuracy.BestForNavigation,timeInterval:3000,distanceInterval:3},
              location=>{void ingestLocationObjects([location]).then(refresh);}
            );
            setStatus("GPS aktif · mode foreground");
          }catch{
            setStatus("GPS tidak tersedia");
            Alert.alert("GPS tidak dapat dimulai","Periksa izin lokasi dan layanan GPS, lalu coba lagi.");
          }
        }
      }else setStatus("Aktivitas dijeda");
      setReady(true);
    })();
    return()=>{cancelled=true;mounted.current=false;fallback.current?.remove();fallback.current=null;};
  },[sport,backgroundAllowed,refresh]);

  useEffect(()=>{
    if(!ready)return;
    const timer=setInterval(()=>{void refresh();},2000);
    return()=>clearInterval(timer);
  },[ready,refresh]);

  useEffect(()=>{
    const sub=AppState.addEventListener("change",state=>{
      if(state==="active")void refresh();
    });
    return()=>sub.remove();
  },[refresh]);

  async function toggle(){
    if(!session||saving)return;
    if(!session.isPaused){
      await stopLocationTracking();
      fallback.current?.remove();fallback.current=null;
      const next={...session,isPaused:true,pauseStartedAt:Date.now()};
      await writeActiveSession(next);setSession(next);setElapsed(activeDurationSeconds(next));setStatus("Aktivitas dijeda");
      return;
    }
    const now=Date.now();
    const next={...session,isPaused:false,pausedMs:session.pausedMs+(session.pauseStartedAt?now-session.pauseStartedAt:0),pauseStartedAt:null};
    await writeActiveSession(next);setSession(next);
    try{await startLocationTracking();setStatus("GPS aktif · melanjutkan rekaman");}
    catch{
      try{
        fallback.current=await Location.watchPositionAsync({accuracy:Location.Accuracy.BestForNavigation,timeInterval:3000,distanceInterval:3},location=>{void ingestLocationObjects([location]).then(refresh);});
        setStatus("GPS aktif · mode foreground");
      }catch{setStatus("GPS tidak tersedia");Alert.alert("GPS tidak dapat dilanjutkan","Periksa izin lokasi dan layanan GPS.");}
    }
  }

  async function saveAndFinish(){
    if(!session||saving)return;
    setSaving(true);
    try{
      await stopLocationTracking();
      fallback.current?.remove();fallback.current=null;
      const latest=await readActiveSession()??session;
      const duration=activeDurationSeconds(latest);
      if(!supabase){
        Alert.alert("Belum tersambung","Sesi tetap disimpan di perangkat. Konfigurasikan koneksi akun sebelum mengunggah aktivitas.");
        setSaving(false);return;
      }
      const {data:{user},error:userError}=await supabase.auth.getUser();
      if(userError||!user){Alert.alert("Sesi akun tidak tersedia","Masuk kembali sebelum mengunggah aktivitas. Rekaman tetap tersimpan di perangkat.");setSaving(false);return;}
      const finishedAt=new Date();
      const {data:activity,error}=await supabase.from("activities").insert({
        user_id:user.id,sport_type:latest.sport,title:null,started_at:new Date(latest.startedAt).toISOString(),
        finished_at:finishedAt.toISOString(),duration_seconds:duration,distance_meters:Math.round(latest.distanceMeters),
        visibility:"private",recording_source:"phone_gps"
      }).select("id").single();
      if(error||!activity)throw new Error(error?.message??"Aktivitas gagal disimpan.");

      // Send bounded batches to avoid oversized requests on long activities.
      for(let offset=0;offset<latest.points.length;offset+=500){
        const rows=latest.points.slice(offset,offset+500).map(point=>({
          activity_id:activity.id,recorded_at:point.recorded_at,latitude:point.latitude,
          longitude:point.longitude,altitude_meters:point.altitude,accuracy_meters:point.accuracy
        }));
        const {error:pointsError}=await supabase.from("activity_points").insert(rows);
        if(pointsError){
          await supabase.from("activities").delete().eq("id",activity.id);
          throw new Error(`Rute gagal diunggah: ${pointsError.message}`);
        }
      }
      await clearActiveSession();
      router.replace({pathname:"/activity/summary",params:{
        sport:latest.sport,duration:String(duration),distance:String(Math.round(latest.distanceMeters)),
        points:String(latest.points.length),saved:"true",activityId:activity.id
      }});
    }catch(error){
      Alert.alert("Aktivitas belum tersimpan",error instanceof Error?error.message:"Periksa koneksi internet dan coba lagi. Rekaman lokal tetap dipertahankan.");
      setSaving(false);
    }
  }

  function finish(){Alert.alert("Selesaikan aktivitas?","Rekaman akan diunggah sebagai aktivitas pribadi.",[{text:"Lanjut",style:"cancel"},{text:"Selesaikan",style:"destructive",onPress:()=>{void saveAndFinish();}}]);}

  if(!session)return <View style={s.page}><Text style={s.status}>Menyiapkan sesi dan GPS...</Text></View>;
  return <View style={s.page}>
    <Text style={s.kicker}>{names[session.sport]??"AKTIVITAS"} · SEDANG BERLANGSUNG</Text>
    <Text style={s.timer}>{clock(elapsed)}</Text><Text style={s.status}>{status}</Text>
    <View style={s.metrics}>
      <View style={s.metric}><Text style={s.value}>{(session.distanceMeters/1000).toFixed(2)}</Text><Text style={s.label}>JARAK (KM)</Text></View>
      <View style={s.metric}><Text style={s.value}>{session.points.length}</Text><Text style={s.label}>TITIK GPS</Text></View>
    </View>
    <View style={s.notice}><Text style={s.noticeText}>Rekaman disimpan berkala di perangkat. Jangan paksa tutup aplikasi saat menyelesaikan unggahan.</Text></View>
    <Pressable onPress={()=>void toggle()} disabled={saving||!ready} style={s.pause}><Text style={s.pauseText}>{session.isPaused?"Lanjutkan":"Jeda"}</Text></Pressable>
    <Pressable onPress={finish} disabled={saving||!ready} style={s.finish}><Text style={s.finishText}>{saving?"Menyimpan aktivitas...":"Selesaikan aktivitas"}</Text></Pressable>
  </View>;
}

const s=StyleSheet.create({
  page:{flex:1,backgroundColor:"#FFF",padding:24,justifyContent:"center",alignItems:"center"},
  kicker:{color:"#789F27",fontSize:11,fontWeight:"900",letterSpacing:1},
  timer:{color:"#171914",fontSize:62,fontWeight:"900",letterSpacing:-2,marginTop:22,fontVariant:["tabular-nums"]},
  status:{color:"#777D72",fontSize:13,marginTop:8,textAlign:"center"},
  metrics:{flexDirection:"row",width:"100%",marginTop:42,marginBottom:28},
  metric:{flex:1,alignItems:"center",borderRightWidth:1,borderRightColor:"#E6E9E2"},
  value:{color:"#171914",fontSize:31,fontWeight:"900"},
  label:{color:"#777D72",fontSize:10,fontWeight:"800",letterSpacing:1,marginTop:6},
  notice:{backgroundColor:"#F5F6F3",borderRadius:14,padding:14,width:"100%",marginBottom:28},
  noticeText:{color:"#777D72",fontSize:12,lineHeight:18,textAlign:"center"},
  pause:{backgroundColor:"#B7F34A",borderRadius:14,padding:17,width:"100%",alignItems:"center"},
  pauseText:{color:"#171914",fontSize:16,fontWeight:"900"},
  finish:{padding:17,marginTop:7},
  finishText:{color:"#A64242",fontSize:14,fontWeight:"800"}
});
