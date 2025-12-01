// babel.config.js
module.exports = function (api) {
  api.cache(true);

  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel", // 👈 NativeWind ahora va como preset
    ],
    // Sin plugins por ahora (ni nativewind aquí)
    // plugins: ["react-native-reanimated/plugin"], // solo si luego lo necesitas
  };
};
