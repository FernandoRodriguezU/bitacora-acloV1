import React, { useEffect } from "react";
import { View, Text, Alert } from "react-native";
import { testFirebase } from "../src/testFirebase";

export default function TestFirebaseScreen() {
  useEffect(() => {
    testFirebase();
  }, []);

  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ fontSize: 18 }}>🔥 Probando conexión Firebase</Text>
    </View>
  );
}
