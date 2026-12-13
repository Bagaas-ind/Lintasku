import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/providers/auth-provider";

type Activity = { id:string; user_id:string; sport_type:string; title:string|null; started_at:string; duration_seconds:number; distance_meters:number|null; visibility:string };
type Profile = { id:string; display_name:string; username:string|null; avatar_url:string|null };
const sports:Record<string,string>={running:"Lari",cycling:"Bersepeda",trail_running:"Trail run",swimming:"Renang"};
const duration=(n:number)=>{const h=Math.floor(n/3600),m=Math.floor(n%3600/60),s=n%60;return h?String(h).padStart(2,"0")+":"+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0"):String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");};

export default function CommunityScreen(){
 const {user}=useAuth();
 const [items,setItems]=useState<Activity[]>([]);
 const [profiles,setProfiles]=useState<Record<string,Profile>>({});
 const [following,setFollowing]=useState<Set<string>>(new Set());
 const [kudos,setKudos]=useState<Set<string>>(new Set());
 const [counts,setCounts]=useState<Record<string,number>>({});
 const [loading,setLoading]=useState(true);
 const [busy,setBusy]=useState<string|null>(null);
 const [error,setError]=useState("");

 const load=useCallback(async()=>{
  if(!supabase||!user){setLoading(false);setError("Masuk untuk melihat komunitas Lintasku.");return;}
  const [activityRes,followRes]=await Promise.all([
   supabase.from("activities").select("id,user_id,sport_type,title,started_at,duration_seconds,distance_meters,visibility").neq("user_id",user.id).in("visibility",["public","followers"]).order("started_at",{ascending:false}).limit(30),
   supabase.from("user_follows").select("following_id").eq("follower_id",user.id)
  ]);
  if(activityRes.error){setError("Komunitas belum tersedia. Pastikan migrasi sosial sudah diterapkan di Supabase.");setLoading(false);return;}
  const rows=(activityRes.data??[]) as Activity[];
  const ids=[...new Set(rows.map(x=>x.user_id))];
  const activityIds=rows.map(x=>x.id);
  const [profileRes,kudosRes,mineRes]=await Promise.all([
   ids.length?supabase.from("profiles").select("id,display_name,username,avatar_url").in("id",ids):Promise.resolve({data:[],error:null}),
   activityIds.length?supabase.from("activity_kudos").select("activity_id,user_id").in("activity_id",activityIds):Promise.resolve({data:[],error:null}),
   activityIds.length?supabase.from("activity_kudos").select("activity_id").eq("user_id",user.id).in("activity_id",activityIds):Promise.resolve({data:[],error:null})
  ]);
  const p:Record<string,Profile>={};for(const x of (profileRes.data??[]) as Profile[])p[x.id]=x;
  const c:Record<string,number>={};const mine=new Set<string>();
  for(const x of kudosRes.data??[])c[x.activity_id]=(c[x.activity_id]??0)+1;
  for(const x of mineRes.data??[])mine.add(x.activity_id);
  setItems(rows);setProfiles(p);setFollowing(new Set((followRes.data??[]).map((x:any)=>x.following_id)));setCounts(c);setKudos(mine);setError("");setLoading(false);
 },[user]);

 useEffect(()=>{void load();},[load]);

 async function toggleFollow(target:string){
  if(!supabase||!user||busy)return;setBusy(target);
  const isFollowing=following.has(target);
  const result=isFollowing?await supabase.from("user_follows").delete().eq("follower_id",user.id).eq("following_id",target):await supabase.from("user_follows").insert({follower_id:user.id,following_id:target});
  setBusy(null);
  if(result.error){Alert.alert("Belum berhasil", "Tidak dapat memperbarui daftar mengikuti. Coba lagi.");return;}
  setFollowing(prev=>{const next=new Set(prev);if(isFollowing)next.delete(target);else next.add(target);return next;});
 }

 async function toggleKudos(id:string){
  if(!supabase||!user||busy)return;setBusy(id);
  const liked=kudos.has(id);
  const result=liked?await supabase.from("activity_kudos").delete().eq("activity_id",id).eq("user_id",user.id):await supabase.from("activity_kudos").insert({activity_id:id,user_id:user.id});
  setBusy(null);
  if(result.error){Alert.alert("Belum berhasil","Kudos tidak dapat diperbarui. Coba lagi.");return;}
  setKudos(prev=>{const next=new Set(prev);if(liked)next.delete(id);else next.add(id);return next;});
  setCounts(prev=>({...prev,[id]:Math.max(0,(prev[id]??0)+(liked?-1:1))}));
 }

 return <ScrollView style={s.page} contentContainerStyle={s.content} refreshControl={<RefreshControl refreshing={false} onRefresh={()=>{setLoading(true);void load();}} tintColor="#789F27"/>}>
  <Text style={s.kicker}>LINTASKU COMMUNITY</Text><Text style={s.title}>Bergerak bersama.</Text><Text style={s.subtitle}>Temukan aktivitas publik dan beri semangat kepada sesama atlet.</Text>
  <View style={s.banner}><Text style={s.bannerTitle}>Komunitas yang saling mendukung.</Text><Text style={s.bannerText}>Ikuti atlet lain, rayakan progres mereka, dan bagikan perjalananmu saat kamu siap.</Text></View>
  <View style={s.sectionRow}><Text style={s.section}>Aktivitas komunitas</Text><Text style={s.small}>TERBARU</Text></View>
  {loading?<View style={s.center}><ActivityIndicator color="#789F27"/><Text style={s.muted}>Memuat aktivitas...</Text></View>:error?<View style={s.empty}><Text style={s.emptyTitle}>Komunitas belum siap</Text><Text style={s.muted}>{error}</Text></View>:items.length===0?<View style={s.empty}><Text style={s.emptyTitle}>Belum ada aktivitas publik.</Text><Text style={s.muted}>Aktivitas pengguna lain akan muncul di sini setelah mereka memilih visibilitas publik.</Text></View>:items.map(item=>{
   const p=profiles[item.user_id];const name=p?.display_name??"Atlet Lintasku";const km=(item.distance_meters??0)/1000;
   return <View key={item.id} style={s.card}>
    <View style={s.cardHead}><View style={s.avatar}><Text style={s.avatarText}>{name.trim().charAt(0).toUpperCase()}</Text></View><View style={s.userCopy}><Text style={s.userName}>{name}</Text><Text style={s.meta}>{sports[item.sport_type]??"Aktivitas"} · {new Date(item.started_at).toLocaleDateString("id-ID",{day:"numeric",month:"short"})}</Text></View><Pressable onPress={()=>void toggleFollow(item.user_id)} disabled={busy===item.user_id} style={s.follow}><Text style={s.followText}>{following.has(item.user_id)?"Mengikuti":"Ikuti +"}</Text></Pressable></View>
    <Text style={s.activityTitle}>{item.title||sports[item.sport_type]||"Aktivitas baru"}</Text>
    <View style={s.metrics}><View><Text style={s.metricValue}>{km.toFixed(2)} km</Text><Text style={s.metricLabel}>JARAK</Text></View><View><Text style={s.metricValue}>{duration(item.duration_seconds)}</Text><Text style={s.metricLabel}>DURASI</Text></View></View>
    <View style={s.cardFoot}><Text style={s.visibility}>Aktivitas dibagikan oleh pemilik</Text><Pressable onPress={()=>void toggleKudos(item.id)} disabled={busy===item.id} style={s.kudos}><Text style={s.kudosText}>{kudos.has(item.id)?"♥":"♡"}  {counts[item.id]??0} Kudos</Text></Pressable></View>
   </View>;
  })}
  <Text style={s.foot}>Jaga ruang ini tetap positif. Hormati privasi dan perjalanan setiap orang.</Text>
 </ScrollView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:"#FFF"},content:{padding:21,paddingTop:29,paddingBottom:40},kicker:{color:"#789F27",fontSize:10,fontWeight:"900",letterSpacing:1.5},title:{color:"#171914",fontSize:29,fontWeight:"900",letterSpacing:-.8,marginTop:8},subtitle:{color:"#777D72",fontSize:13,lineHeight:20,marginTop:7},banner:{backgroundColor:"#171914",borderRadius:18,padding:19,marginTop:21,marginBottom:24},bannerTitle:{color:"#B7F34A",fontSize:16,fontWeight:"900"},bannerText:{color:"#D0D4C9",fontSize:12,lineHeight:19,marginTop:7},sectionRow:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginBottom:12},section:{color:"#171914",fontSize:17,fontWeight:"900"},small:{color:"#92988D",fontSize:9,fontWeight:"900",letterSpacing:1},center:{alignItems:"center",padding:28},muted:{color:"#777D72",fontSize:12,lineHeight:19,marginTop:7},empty:{backgroundColor:"#F5F6F3",borderRadius:16,padding:22,alignItems:"center"},emptyTitle:{color:"#171914",fontSize:14,fontWeight:"900",textAlign:"center"},card:{backgroundColor:"#FFF",borderWidth:1,borderColor:"#E8EBE4",borderRadius:17,padding:15,marginBottom:12},cardHead:{flexDirection:"row",alignItems:"center"},avatar:{width:39,height:39,borderRadius:14,backgroundColor:"#EAF6D4",alignItems:"center",justifyContent:"center"},avatarText:{color:"#55771C",fontSize:16,fontWeight:"900"},userCopy:{flex:1,marginLeft:10},userName:{color:"#171914",fontSize:13,fontWeight:"900"},meta:{color:"#858B80",fontSize:10,marginTop:3},follow:{backgroundColor:"#EAF5D6",paddingHorizontal:12,paddingVertical:8,borderRadius:10},followText:{color:"#405D16",fontSize:10,fontWeight:"900"},activityTitle:{color:"#171914",fontSize:15,fontWeight:"900",marginTop:16},metrics:{flexDirection:"row",gap:40,backgroundColor:"#F5F6F3",borderRadius:12,padding:13,marginTop:12},metricValue:{color:"#171914",fontSize:18,fontWeight:"900"},metricLabel:{color:"#858B80",fontSize:9,fontWeight:"900",letterSpacing:.8,marginTop:3},cardFoot:{flexDirection:"row",justifyContent:"space-between",alignItems:"center",marginTop:13},visibility:{color:"#92988D",fontSize:9},kudos:{paddingVertical:5,paddingHorizontal:8},kudosText:{color:"#5C7D22",fontSize:12,fontWeight:"900"},foot:{color:"#92988D",fontSize:10,textAlign:"center",marginTop:16}});
