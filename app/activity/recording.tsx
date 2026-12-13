import { useEffect,useRef,useState } from "react";
import { Alert,Pressable,StyleSheet,Text,View } from "react-native";
import { router,useLocalSearchParams } from "expo-router";
import * as Location from "expo-location";

type Point={latitude:number;longitude:number;altitude:number|null;accuracy:number|null;recorded_at:string};
const names:Record<string,string>={running:"Lari",cycling:"Bersepeda",trail_running:"Trail run"};
function distance(a:Point,b:Point){const rad=(n:number)=>n*Math.PI/180;const dLat=rad(b.latitude-a.latitude),dLon=rad(b.longitude-a.longitude),lat1=rad(a.latitude),lat2=rad(b.latitude);const h=Math.sin(dLat/2)**2+Math.cos(lat1)*Math.cos(lat2)*Math.sin(dLon/2)**2;return 6371000*2*Math.atan2(Math.sqrt(h),Math.sqrt(1-h));}
function clock(n:number){const h=Math.floor(n/3600).toString().padStart(2,"0"),m=Math.floor(n%3600/60).toString().padStart(2,"0"),s=(n%60).toString().padStart(2,"0");return h==="00"?`${m}:${s}`:`${h}:${m}:${s}`;}
export default function RecordingScreen(){
 const {sport}=useLocalSearchParams<{sport:string}>();const [paused,setPaused]=useState(false);const [elapsed,setElapsed]=useState(0);const [meters,setMeters]=useState(0);const [status,setStatus]=useState("Mencari sinyal GPS...");
 const points=useRef<Point[]>([]);const sub=useRef<Location.LocationSubscription|null>(null);const started=useRef(Date.now());const pauseStart=useRef<number|null>(null);const pausedMs=useRef(0);
 useEffect(()=>{const timer=setInterval(()=>{if(!paused)setElapsed(Math.max(0,Math.floor((Date.now()-started.current-pausedMs.current)/1000)));},1000);return()=>clearInterval(timer);},[paused]);
 useEffect(()=>{
   let active=true;
   async function watch(){
     try{sub.current=await Location.watchPositionAsync({accuracy:Location.Accuracy.High,timeInterval:3000,distanceInterval:5},loc=>{
       if(!active)return;const c=loc.coords;const next:Point={latitude:c.latitude,longitude:c.longitude,altitude:c.altitude,accuracy:c.accuracy,recorded_at:new Date(loc.timestamp).toISOString()};
       if(next.accuracy!==null&&next.accuracy>50){setStatus("Akurasi GPS rendah · mencari sinyal");return;}
       const prev=points.current.at(-1);
       if(prev){const delta=distance(prev,next),secs=(Date.parse(next.recorded_at)-Date.parse(prev.recorded_at))/1000;if(secs<=0||delta/secs>12)return;setMeters(v=>v+delta);}
       points.current.push(next);setStatus("GPS aktif · lokasi tercatat");
     });}catch{Alert.alert("GPS terhenti","Lintasku tidak dapat melanjutkan rekaman.");router.back();}
   }
   if(!paused)watch();
   return()=>{active=false;sub.current?.remove();sub.current=null;};
 },[paused]);
 function toggle(){if(!paused){pauseStart.current=Date.now();setPaused(true);setStatus("Aktivitas dijeda");}else{if(pauseStart.current)pausedMs.current+=Date.now()-pauseStart.current;pauseStart.current=null;setPaused(false);setStatus("Melanjutkan rekaman...");}}
 function finish(){Alert.alert("Selesaikan aktivitas?","Ringkasan ini belum disimpan ke akun pada scaffold awal.",[{text:"Lanjut",style:"cancel"},{text:"Selesaikan",onPress:()=>{sub.current?.remove();router.replace({pathname:"/activity/summary",params:{sport:sport??"running",duration:String(elapsed),distance:String(Math.round(meters)),points:String(points.current.length)}});}}]);}
 return <View style={s.page}><Text style={s.kicker}>{names[sport]??"AKTIVITAS"} · SEDANG BERLANGSUNG</Text><Text style={s.timer}>{clock(elapsed)}</Text><Text style={s.status}>{status}</Text>
  <View style={s.metrics}><View style={s.metric}><Text style={s.value}>{(meters/1000).toFixed(2)}</Text><Text style={s.label}>JARAK (KM)</Text></View><View style={s.metric}><Text style={s.value}>{points.current.length}</Text><Text style={s.label}>TITIK GPS</Text></View></View>
  <View style={s.notice}><Text style={s.noticeText}>Versi awal merekam saat aplikasi aktif. Rekaman ketika aplikasi berada di latar belakang belum diaktifkan.</Text></View>
  <Pressable onPress={toggle} style={s.pause}><Text style={s.pauseText}>{paused?"Lanjutkan":"Jeda"}</Text></Pressable><Pressable onPress={finish} style={s.finish}><Text style={s.finishText}>Selesaikan aktivitas</Text></Pressable>
 </View>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#FFF",padding:24,justifyContent:"center",alignItems:"center"},kicker:{color:"#789F27",fontSize:11,fontWeight:"900",letterSpacing:1},timer:{color:"#171914",fontSize:62,fontWeight:"900",letterSpacing:-2,marginTop:22,fontVariant:["tabular-nums"]},status:{color:"#777D72",fontSize:13,marginTop:8},metrics:{flexDirection:"row",width:"100%",marginTop:42,marginBottom:28},metric:{flex:1,alignItems:"center",borderRightWidth:1,borderRightColor:"#E6E9E2"},value:{color:"#171914",fontSize:31,fontWeight:"900"},label:{color:"#777D72",fontSize:10,fontWeight:"800",letterSpacing:1,marginTop:6},notice:{backgroundColor:"#F5F6F3",borderRadius:14,padding:14,width:"100%",marginBottom:28},noticeText:{color:"#777D72",fontSize:12,lineHeight:18,textAlign:"center"},pause:{backgroundColor:"#B7F34A",borderRadius:14,padding:17,width:"100%",alignItems:"center"},pauseText:{color:"#171914",fontSize:16,fontWeight:"900"},finish:{padding:17,marginTop:7},finishText:{color:"#A64242",fontSize:14,fontWeight:"800"}});