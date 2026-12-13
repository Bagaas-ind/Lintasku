import { createContext, useContext, useEffect, useState, type PropsWithChildren } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

type AuthValue = { session:Session|null; user:User|null; loading:boolean; configurationMissing:boolean };
const Context = createContext<AuthValue>({session:null,user:null,loading:true,configurationMissing:false});

export function AuthProvider({children}:PropsWithChildren) {
  const [session,setSession] = useState<Session|null>(null);
  const [loading,setLoading] = useState(true);
  useEffect(() => {
    if (!supabase) { setLoading(false); return; }
    supabase.auth.getSession().then(({data,error}) => {
      if (error) console.warn("Session restore failed:",error.message);
      setSession(data.session); setLoading(false);
    });
    const {data} = supabase.auth.onAuthStateChange((_event,next) => { setSession(next); setLoading(false); });
    return () => data.subscription.unsubscribe();
  },[]);
  return <Context.Provider value={{session,user:session?.user??null,loading,configurationMissing:!supabase}}>{children}</Context.Provider>;
}
export const useAuth = () => useContext(Context);