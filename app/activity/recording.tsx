import { useEffect,useRef,useState } from "react";
import { Alert,Pressable,StyleSheet,Text,View } from "react-native";
import { router,useLocalSearchParams } from "expo-router";
import * as Location from "expo-location";
import { supabase } from "@/lib/supabase";

type Point={latitude:number;longitude:number;altitude:number|null;accuracy:number|null;recorded_at:string};
const names:Record<string,string>={running:"Lari",cycling:"Bersepeda",trail_running:"Trail run"};
function distance(a:Point,b:Point){const rad=(n:number)=>n*Math.PI/180;const dLat=rad(b.latitude-a.latitude),dLon=rad(b.longitude-a.longitude),lat1=rad(a.latitude),lat2=rad(b.latitude);const h=Math.sin(dLat/2)**2+Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;return 6371000*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h));}
function clock(n:number){const h=Math.floor(n/3600).toString().padStart(2,"0"),m=Math.floor(n%3600/60).toString().padStart(2,"0"),s=(n%60).toString().padStart(2,"0");return h==="00"?`${m}:${s}`:`${h}:${m}:${s}`;}
export default function RecordingScreen(){
 const {sport}=useLocalSearchParams<{sport:string}>();const [paused,setPaused]=useState(false);const [elapsed,setElapsed]=useState(0);const [meters,setMeters]=useState(0);const [pointCount,setPointCount]=useState(0);const [status,setStatus]=useState("Mencari sinyal GPS...");const [saving,setSaving]=useState(false);
 const points=useRef<Point[]>([]);const sub=useRef<Location.LocationSubscription|null>(null);const started=useRef(Date.now());const pauseStart=useRef<number|null>(null);const pausedMs=useRef(0);
 useEffect(()=>{const timer=setInterval(()=>{if(!paused)setElapsed(Math.max(0,Math.floor((Date.now()-started.current-pausedMs.current)/1000)));},1000);return()=>clearInterval(timer);},[paused]);
 useEffect(()=>{
   let active=true;
   async function watch(){
     try{sub.current=await Location.watchPositionAsync({accuracy:Location.Accuracy.High,timeInterval:3000,distanceInterval:5},loc=>{
       if(!active)return;const c=loc.coords;const next:Point={latitude:c.latitude,longitude:c.longitude,altitude:c.altitude,accuracy:c.accuracy,recorded_at:new Date(loc.timestamp).toISOString()};
       if(next.accuracy!==null&&next.accuracy>50){setStatus("Akurasi GPS rendah · mencari sinyal");return;}
       const previous=points.current[points.current.length-1];
       if(previous){const delta=distance(previous,next),secs=(Date.parse(next.recorded_at)-Date.parse(previous.recorded_at))/1000;if(secs<=0||delta/secs>12)return;setMeters(v=>v+delta);}
       points.current.push(next);setPointCount(points.current.length);setStatus("GPS aktif · lokasi tercatat");
     });}catch{Alert.alert("GPS terhenti","Lintasku tidak dapat melanjutkan rekaman.");router.back();}
   }
   if(!paused)watch();
   return()=>{active=false;sub.current?.remove();sub.current=null;};
 },[paused]);
 function toggle(){if(!paused){pauseStart.current=Date.now();setPaused(true);setStatus("Aktivitas dijeda");}else{if(pauseStart.current)pausedMs.current+=Date.now()-pauseStart.current;pauseStart.current=null;setPaused(false);setStatus("Melanjutkan rekaman...");}}
 async function saveAndFinish(){
   setSaving(true);sub.current?.remove();
   const endTime=Date.now();
   const totalPausedMs=pausedMs.current+(pauseStart.current?endTime-pauseStart.current:0);
   const finalElapsed=Math.max(0,Math.floor((endTime-started.current-totalPausedMs)/1000));
   let activityId:string|null=null;
   if(supabase){
     const {data:{user},error:userError}=await supabase.auth.getUser();
     if(userError||!user){setSaving(false);Alert.alert("Sesi tidak tersedia","Masuk kembali sebelum menyimpan aktivitas.");return;}
     const finishedAt=new Date();
     const {data:activity,error}=await supabase.from("activities").insert({
       user_id:user.id,sport_type:sport,title:null,started_at:new Date(started.current).toISOString(),finished_at:finishedAt.toISOString(),
       duration_seconds:finalElapsed,distance_meters:Math.round(meters),visibility:"private",recording_source:"phone_gps"
     }).select("id").single();
     if(error||!activity){setSaving(false);Alert.alert("Aktivitas belum tersimpan",error?.message??"Terjadi kesalahan saat menyimpan aktivitas.");return;}
     activityId=activity.id;
     if(points.current.length){
       const rows=points.current.map(p=>({activity_id:activity!.id,recorded_at:p.recorded_at,latitude:p.latitude,longitude:p.longitude,altitude_meters:p.altitude,accuracy_meters:p.accuracy}));
       const {error:pointsError}=await supabase.from("activity_points").insert(rows);
       if(pointsError){
         await supabase.from("activities").delete().eq("id",activity.id);
         setSaving(false);Alert.alert("Rute belum tersimpan",pointsError.message);return;
       }
     }
   }
   router.replace({pathname:"/activity/summary",params:{sport:sport??"running",duration:String(finalElapsed),distance:String(Math.round(meters)),points:String(points.current.length),saved:activityId?"true":"false",activityId:activityId??""}});
 }
 function finish(){Alert.alert("Selesaikan aktivitas?","Aktivitas baru akan disimpan sebagai pribadi.",[{text:"Lanjut",style:"cancel"},{text:"Selesaikan",onPress:()=>{void saveAndFinish();}}]);}
 return <View style={s.page}><Text style={s.kicker}>{names[sport]??"AKTIVITAS"} · SEDANG BERLANGSUNG</Text><Text style={s.timer}>{clock(elapsed)}</Text><Text style={s.status}>{status}</Text>
  <View style={s.metrics}><View style={s.metric}><Text style={s.value}>{(meters/1000).toFixed(2)}</Text><Text style={s.label}>JARAK (KM)</Text></View><View style={s.metric}><Text style={s.value}>{pointCount}</Text><Text style={s.label}>TITIK GPS</Text></View></View>
  <View style={s.notice}><Text style={s.noticeText}>Versi awal merekam saat aplikasi aktif. Rekaman ketika aplikasi berada di latar belakang belum diaktifkan.</Text></View>
  <Pressable onPress={toggle} disabled={saving} style={s.pause}><Text style={s.pauseText}>{paused?"Lanjutkan":"Jeda"}</Text></Pressable><Pressable onPress={finish} disabled={saving} style={s.finish}><Text style={s.finishText}>{saving?"Menyimpan...":"Selesaikan aktivitas"}</Text></Pressable>
 </View>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#FFF",padding:24,justifyContent:"center",alignItems:"center"},kicker:{color:"#789F27",fontSize:11,fontWeight:"900",letterSpacing:1},timer:{color:"#171914",fontSize:62,fontWeight:"900",letterSpacing:-2,marginTop:22,fontVariant:["tabular-nums"]},status:{color:"#777D72",fontSize:13,marginTop:8},metrics:{flexDirection:"row",width:"100%",marginTop:42,marginBottom:28},metric:{flex:1,alignItems:"center",borderRightWidth:1,borderRightColor:"#E6E9E2"},value:{color:"#171914",fontSize:31,fontWeight:"900"},label:{color:"#777D72",fontSize:10,fontWeight:"800",letterSpacing:1,marginTop:6},notice:{backgroundColor:"#F5F6F3",borderRadius:14,padding:14,width:"100%",marginBottom:28},noticeText:{color:"#777D72",fontSize:12,lineHeight:18,textAlign:"center"},pause:{backgroundColor:"#B7F34A",borderRadius:14,padding:17,width:"100%",alignItems:"center"},pauseText:{color:"#171914",fontSize:16,fontWeight:"900"},finish:{padding:17,marginTop:7},finishText:{color:"#A64242",fontSize:14,fontWeight:"800"}});