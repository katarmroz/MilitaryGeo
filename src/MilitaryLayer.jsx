// ---- IMPORTY ----
import { useEffect, useRef, useState } from "react";
import { GeoJSON, useMap } from "react-leaflet";

// ---- LISTA TYPÓW ----
const MILITARY_TYPES = [
    "barracks",
    "naval_base",
    "airfield",
    "training_area",
    "range",
    "office",
    "danger_area",
    "shelter",
    "bunker"
];

// ---- ETYKIETY (Tłumaczenia) ----
const MILITARY_LABELS = {
    barracks: "Koszary",
    naval_base: "Baza morska",
    airfield: "Lotnisko wojskowe",
    training_area: "Poligon",
    range: "Strzelnica",
    office: "Biuro/Sztab",
    danger_area: "Obszar niebezpieczny",
    shelter: "Schron",
    bunker: "Bunkier"
};


export default function MilitaryOSMLayer() {
    const [militaryType, setMilitaryType] = useState("barracks");
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null); // TODO: Obsługa błędów w UI

    const layerRef = useRef(null);
    const map = useMap();

    // ---- FUNKCJA POBIERANIA DANYCH ----
    const fetchData = async (type) => {
        setLoading(true);
        setData(null);
        setError(null);

        const requestUrl = `/data/${type}.json`
        try {
            const res = await fetch(requestUrl)

            if (!res.ok) {
                console.error(`Http error: ${res.status}`)
                return;
            }

            const json = await res.json();
            console.log(JSON.stringify(json, null, 2));
            setData(json);
        } catch (e) {
            const error = `Błąd odczytu pliku: ${type}`
            console.error(error, e);
            setError(error);
        } finally {
            setLoading(false);
        }
    };

    // Pobieranie danych przy zmianie typu
    useEffect(() => {
        console.log("step 0")
        fetchData(militaryType);
    }, [militaryType]);

    // Dopasowanie widoku mapy do nowych danych
    useEffect(() => {
        if (!data || !layerRef.current) return;

        const bounds = layerRef.current.getBounds();

        if (bounds.isValid()) {
            map.fitBounds(bounds, { animate: true });
        }
    }, [data, map]);

    // ---- RENDER ----
    return (
        <>
            {/* ---- LOADER ---- */}
            {loading && (
                <div style={{
                    position: "fixed", top: 0, left: 0, width: "100vw", height: "100vh",
                    background: "rgba(0,0,0,0.5)", zIndex: 99999, display: "flex",
                    alignItems: "center", justifyContent: "center", color: "white",
                    fontSize: "24px", fontWeight: "bold"
                }}>
                    Ładowanie: {MILITARY_LABELS[militaryType] || militaryType}
                </div>
            )}

            {/* ---- PANEL PRZYCISKÓW ---- */}
            <div style={{
                position: "absolute", top: "80px", left: "20px", zIndex: 9999,
                background: "rgba(255,255,255,0.9)", padding: "10px",
                borderRadius: "8px", boxShadow: "0 2px 6px rgba(0,0,0,0.25)", width: "auto"
            }}>
                <div style={{ fontWeight: "bold", marginBottom: "6px" }}>Typ obiektu wojskowego:</div>
                {MILITARY_TYPES.map((type) => (
                    <button
                        key={type}
                        onClick={() => setMilitaryType(type)}
                        title={`Pokaż: ${MILITARY_LABELS[type] || type}`}
                        style={{
                            margin: "4px", padding: "6px 10px", borderRadius: "6px",
                            border: "1px solid #555",
                            background: type === militaryType ? "#c62828" : "#eee",
                            color: type === militaryType ? "#fff" : "#000",
                            cursor: "pointer"
                        }}
                    >
                        {MILITARY_LABELS[type] || type}
                    </button>
                ))}
                {error && <div style={{ color: "red", marginTop: "10px" }}>{error}</div>}
            </div>

            {/* ---- WARSTWA GEOJSON ---- */}
            {data && (
                <GeoJSON
                    key={militaryType}
                    data={data}
                    ref={layerRef}
                    style={() => ({
                        color: "#ff0000",
                        weight: 4,
                        opacity: 1,
                        fillColor: "#ff0000",
                        fillOpacity: 0.3,
                    })}
                />
            )}
        </>
    );
}