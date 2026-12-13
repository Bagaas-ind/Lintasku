import { Stack, Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { AuthProvider, useAuth } from "@/providers/auth-provider";

function Navigator() {
  const {session,loading,configurationMissing} = useAuth();
  if (loading) return <View style={{flex:1,alignItems:"center",justifyContent:"center",backgroundColor:"#FFFFFF"}}><ActivityIndicator size="large" color="#789F27" /></View>;
  if (configurationMissing) return <Redirect href="/(tabs)" />;
  if (!session) return <Redirect href="/(auth)/sign-in" />;
  return <Redirect href="/(tabs)" />;
}
export default function RootLayout() {
  return <AuthProvider><StatusBar style="dark" /><Stack screenOptions={{headerShown:false}}><Stack.Screen name="(auth)" /><Stack.Screen name="(tabs)" /><Stack.Screen name="activity" /></Stack><Navigator /></AuthProvider>;
}