import { Image, StatusBar, Text, View, useWindowDimensions } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function SplashScreen() {
  const { width } = useWindowDimensions();
  const isCompact = width < 380;
  const logoSize = isCompact ? 104 : 124;

  return (
    <View className="flex-1 bg-emerald-950">
      <StatusBar barStyle="light-content" backgroundColor="#022c22" />

      <View className="flex-1 justify-between px-6 pb-9 pt-12">
        <View className="items-center">
          <View className="mb-7 rounded-[28px] border border-white/20 bg-white/10 p-3">
            <Image
              source={require("../../assets/images/logo.jpg")}
              style={{ height: logoSize, width: logoSize }}
              className="rounded-2xl"
              resizeMode="cover"
            />
          </View>

          <Text
            className={`text-center font-bold text-white ${isCompact ? "text-3xl" : "text-4xl"}`}
          >
            Bitacora Digital
          </Text>
          <Text className="mt-3 max-w-[310px] text-center text-base leading-6 text-emerald-50">
            Control de viajes, vehiculos y reportes institucionales.
          </Text>
        </View>

        <View>
          <View className="mb-5 rounded-2xl border border-white/15 bg-white/10 p-4">
            <View className="flex-row items-center">
              <View className="mr-3 h-10 w-10 items-center justify-center rounded-full bg-emerald-400/20">
                <Ionicons name="shield-checkmark-outline" size={22} color="#bbf7d0" />
              </View>
              <View className="flex-1">
                <Text className="text-sm font-bold text-white">Sistema ACLO</Text>
                <Text className="mt-1 text-xs leading-5 text-emerald-100">
                  Preparando tu espacio de trabajo...
                </Text>
              </View>
            </View>

            <View className="mt-4 h-2 overflow-hidden rounded-full bg-white/15">
              <View className="h-2 w-4/5 rounded-full bg-emerald-300" />
            </View>
          </View>

          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center">
              <Ionicons name="car-sport-outline" size={18} color="#a7f3d0" />
              <Text className="ml-2 text-xs font-semibold text-emerald-100">v1.0.0</Text>
            </View>
            <Text className="text-xs text-emerald-100">Fernando Rodriguez Ugarte</Text>
          </View>
        </View>
      </View>
    </View>
  );
}
