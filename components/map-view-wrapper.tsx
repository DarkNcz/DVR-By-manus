import { Platform, View, Text } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "./ui/icon-symbol";

// Conditionally import MapView only on native platforms
let MapView: any = null;
let Polyline: any = null;
let Marker: any = null;
let PROVIDER_GOOGLE: any = null;

if (Platform.OS !== "web") {
  const maps = require("react-native-maps");
  MapView = maps.default;
  Polyline = maps.Polyline;
  Marker = maps.Marker;
  PROVIDER_GOOGLE = maps.PROVIDER_GOOGLE;
}

interface MapViewWrapperProps {
  region: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  coordinates: Array<{ latitude: number; longitude: number }>;
  startPoint: { latitude: number; longitude: number };
  endPoint: { latitude: number; longitude: number };
  endTitle?: string;
  endDescription?: string;
  polylineColor: string;
}

export function MapViewWrapper({
  region,
  coordinates,
  startPoint,
  endPoint,
  endTitle,
  endDescription,
  polylineColor,
}: MapViewWrapperProps) {
  const colors = useColors();

  if (Platform.OS === "web" || !MapView) {
    return (
      <View className="flex-1 justify-center items-center bg-surface">
        <IconSymbol name="map.fill" size={64} color={colors.muted} />
        <Text className="text-lg font-bold text-foreground mt-4 mb-2">ไม่รองรับบนเว็บ</Text>
        <Text className="text-muted text-center px-6">
          การแสดงแผนที่ใช้งานได้เฉพาะบนมือถือเท่านั้น{"\n"}
          กรุณาเปิดแอปใน Expo Go
        </Text>
      </View>
    );
  }

  return (
    <MapView
      provider={PROVIDER_GOOGLE}
      style={{ flex: 1 }}
      initialRegion={region}
    >
      <Polyline
        coordinates={coordinates}
        strokeColor={polylineColor}
        strokeWidth={4}
      />
      <Marker
        coordinate={startPoint}
        title="จุดเริ่มต้น"
        pinColor="green"
      />
      <Marker
        coordinate={endPoint}
        title={endTitle || "จุดสิ้นสุด"}
        description={endDescription}
        pinColor="red"
      />
    </MapView>
  );
}
