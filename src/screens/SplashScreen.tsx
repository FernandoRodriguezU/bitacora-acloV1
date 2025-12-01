import { Dimensions, Image, StatusBar, Text, View } from "react-native";

// 💡 Opcional: Obtener el alto de la pantalla para manejar el espaciado
const { height } = Dimensions.get('window');

export default function SplashScreen() {
  return (
    <View className="flex-1 bg-green-800 p-6"> 
      <StatusBar barStyle="light-content" backgroundColor="#14532D" />
      
      {/* Contenedor principal que centra el contenido y ajusta el padding vertical */}
      <View className="flex-1 justify-center items-center" style={{ paddingVertical: height * 0.15 }}>

        {/* 🌟 Logo con un borde sutil para darle más presencia */}
        <Image
          source={require("../../assets/images/logo.jpg")}
          className="w-52 h-52 mb-8 rounded-2xl shadow-lg border-2 border-green-500"
          resizeMode="cover" // Cambiamos a 'cover' si la imagen es cuadrada
        />

        {/* 📝 Título principal (Más grande y llamativo) */}
        <Text className="text-4xl font-extrabold text-white text-center mb-2 tracking-tight">
          Bitácora Digital
        </Text>
        <Text className="text-xl font-medium text-green-300 text-center mb-8">
          Vehículos y Recorridos
        </Text>

        {/* 💡 Versión con estilo secundario */}
        <View className="py-1 px-3 bg-green-700 rounded-full">
            <Text className="text-sm text-green-200 font-semibold">
                v1.0.0 - 2025
            </Text>
        </View>

      </View>

      {/* 🦶 Pie de página (Posición absoluta moderna) */}
      <View className="absolute bottom-10 left-0 right-0 items-center px-6">
        <Text className="text-white text-center text-sm opacity-70">
          Desarrollado por Fernando Rodríguez Ugarte
        </Text>
      </View>
    </View>
  );
}