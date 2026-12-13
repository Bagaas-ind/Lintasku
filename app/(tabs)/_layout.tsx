import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Platform } from "react-native";

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: "#171A16",
      tabBarInactiveTintColor: "#92988D",
      tabBarLabelStyle: { fontSize: 10, fontWeight: "700", letterSpacing: 0.1 },
      tabBarItemStyle: { paddingTop: 4 },
      tabBarStyle: {
        height: Platform.OS === "ios" ? 86 : 70,
        paddingTop: 9,
        paddingBottom: Platform.OS === "ios" ? 24 : 10,
        borderTopWidth: 1,
        borderTopColor: "#E8EBE3",
        backgroundColor: "#FFFFFF",
        elevation: 0
      }
    }}>
      <Tabs.Screen name="index" options={{ title: "Hari ini", tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? "home" : "home-outline"} color={color} size={size + 1} /> }} />
      <Tabs.Screen name="community" options={{ title: "Teman", tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? "people" : "people-outline"} color={color} size={size + 1} /> }} />
      <Tabs.Screen name="record" options={{ title: "Rekam", tabBarIcon: ({ color, size }) => <ViewRecordIcon color={color} size={size} /> }} />
      <Tabs.Screen name="profile" options={{ title: "Profil", tabBarIcon: ({ color, size, focused }) => <Ionicons name={focused ? "person" : "person-outline"} color={color} size={size + 1} /> }} />
    </Tabs>
  );
}

function ViewRecordIcon({ color, size }: { color: string; size: number }) {
  return <Ionicons name="add-circle" color={color} size={size + 7} />;
}