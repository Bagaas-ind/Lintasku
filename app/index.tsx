import { Redirect } from "expo-router";
import { ActivityIndicator, View } from "react-native";
import { useAuth } from "@/providers/auth-provider";

export default function IndexScreen() {
  const { session, loading, configurationMissing } = useAuth();
  if (loading) return <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#FFFFFF" }}><ActivityIndicator size="large" color="#789F27" /></View>;
  if (configurationMissing || session) return <Redirect href="/(tabs)" />;
  return <Redirect href="/(auth)/sign-in" />;
}