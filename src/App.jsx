import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";

// 1. Upewnij się, że importujesz plik CSS, w którym wyczyściliśmy style Vite
import "./App.css";

// IMPORT KOMPONENTU
import MilitaryOSMLayer from "./MilitaryLayer";

function SetView({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, zoom);
  }, [map, center, zoom]);
  return null;
}

export default function App() {
  const center = [52.069167, 19.480556];
  const zoom = 7;

  return (
    /* 2. Dodaj center i zoom bezpośrednio do MapContainer jako wartości domyślne */
    <MapContainer 
      center={center} 
      zoom={zoom} 
      style={{ height: "100vh", width: "100vw" }}
    >
      <SetView center={center} zoom={zoom} />

      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      {/* Wywołanie komponentu wojskowego */}
      <MilitaryOSMLayer /> 
      
    </MapContainer>
  );
}