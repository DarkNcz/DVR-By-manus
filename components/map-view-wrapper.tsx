import { Platform, View, Text, ActivityIndicator } from "react-native";
import { useColors } from "@/hooks/use-colors";
import { IconSymbol } from "./ui/icon-symbol";
import { useState, useEffect } from "react";
import type { ComponentType } from "react";

interface WebViewProps {
  source: { html: string };
  style: { flex: 1 };
  onLoadEnd: () => void;
}

interface MapViewWrapperProps {
  region: {
    latitude: number;
    longitude: number;
    latitudeDelta: number;
    longitudeDelta: number;
  };
  coordinates: { latitude: number; longitude: number }[];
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
  const [loading, setLoading] = useState(true);
  const [WebView, setWebView] = useState<ComponentType<WebViewProps> | null>(null);

  useEffect(() => {
    if (Platform.OS !== "web") {
      // eslint-disable-next-line import/no-unresolved
      import("react-native-webview")
        .then((module) => {
          setWebView(() => module.WebView);
        })
        .catch((error) => {
          console.error("Failed to load WebView:", error);
        });
    }
  }, []);

  // Generate HTML for OpenStreetMap with Leaflet
  const generateMapHTML = () => {
    const polylinePoints = coordinates
      .map((coord) => `[${coord.latitude}, ${coord.longitude}]`)
      .join(",");

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css" />
        <script src="https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"></script>
        <style>
          body { margin: 0; padding: 0; }
          #map { position: absolute; top: 0; bottom: 0; width: 100%; }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script>
          const map = L.map('map').setView([${region.latitude}, ${region.longitude}], 13);
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors',
            maxZoom: 19
          }).addTo(map);

          // Add route polyline
          const polylineCoords = [${polylinePoints}];
          if (polylineCoords.length > 0) {
            L.polyline(polylineCoords, {
              color: '${polylineColor}',
              weight: 4,
              opacity: 0.8
            }).addTo(map);
          }

          // Add start marker
          L.circleMarker([${startPoint.latitude}, ${startPoint.longitude}], {
            radius: 8,
            fillColor: '#22C55E',
            color: '#16A34A',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8
          }).bindPopup('จุดเริ่มต้น').addTo(map);

          // Add end marker
          L.circleMarker([${endPoint.latitude}, ${endPoint.longitude}], {
            radius: 8,
            fillColor: '#EF4444',
            color: '#DC2626',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8
          }).bindPopup('${endTitle || "จุดสิ้นสุด"}').addTo(map);

          // Fit bounds to show entire route
          if (polylineCoords.length > 0) {
            const bounds = L.latLngBounds(polylineCoords);
            map.fitBounds(bounds, { padding: [50, 50] });
          }
        </script>
      </body>
      </html>
    `;
    return html;
  };

  if (Platform.OS === "web") {
    return (
      <View className="flex-1 bg-surface">
        {loading && (
          <View className="absolute inset-0 justify-center items-center bg-surface z-10">
            <ActivityIndicator size="large" color={colors.primary} />
            <Text className="text-muted mt-4">กำลังโหลดแผนที่...</Text>
          </View>
        )}
        <iframe
          srcDoc={generateMapHTML()}
          style={{
            width: "100%",
            height: "100%",
            border: "none",
          }}
          onLoad={() => setLoading(false)}
        />
      </View>
    );
  }

  if (!WebView) {
    // Fallback if WebView is not available or still loading
    return (
      <View className="flex-1 justify-center items-center bg-surface">
        <IconSymbol name="map.fill" size={64} color={colors.muted} />
        <Text className="text-lg font-bold text-foreground mt-4 mb-2">
          ไม่สามารถแสดงแผนที่
        </Text>
        <Text className="text-muted text-center px-6">
          อาจเกิดปัญหาในการโหลด WebView
        </Text>
      </View>
    );
  }

  return (
    <View className="flex-1">
      {loading && (
        <View className="absolute inset-0 justify-center items-center bg-surface z-10">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      )}
      <WebView
        source={{ html: generateMapHTML() }}
        style={{ flex: 1 }}
        onLoadEnd={() => setLoading(false)}
      />
    </View>
  );
}
