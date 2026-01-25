import { useEffect, useRef, useState } from "react";
import { GeoJSON, useMap } from "react-leaflet";
import { MILITARY_TYPES, MILITARY_LABELS } from "./militaryConstants"; // Import stałych
import "./MilitaryLayer.css"; // Import stylów

export default function MilitaryOSMLayer() {
    const [militaryType, setMilitaryType] = useState("barracks");
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [color, setColor] = useState("#ff0000");
    const [weight, setWeight] = useState(6);
    const [opacity, setOpacity] = useState(1);

    const layerRef = useRef(null);
    const map = useMap();

    const objectCount = data 
        ? (Array.isArray(data) 
            ? data.reduce((acc, curr) => acc + (curr.features?.length || 0), 0)
            : data.features?.length || 0)
        : 0;

    const fetchData = async (type) => {
        setLoading(true); setData(null); setError(null);
        try {
            if (type === "all") {
                const promises = MILITARY_TYPES.map(t => fetch(`/data/${t}.json`).then(res => res.ok ? res.json() : null));
                const results = await Promise.all(promises);
                setData(results.filter(r => r !== null));
            } else {
                const res = await fetch(`/data/${type}.json`);
                if (!res.ok) throw new Error(`Błąd HTTP: ${res.status}`);
                setData(await res.json());
            }
        } catch (e) {
            setError(`Błąd ładowania danych: ${type}`);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(militaryType); }, [militaryType]);

    useEffect(() => {
        if (!data || !layerRef.current) return;
        try {
            const bounds = layerRef.current.getBounds();
            if (bounds.isValid()) map.fitBounds(bounds, { animate: true, padding: [20, 20] });
        } catch (e) { console.warn(e); }
    }, [data, map]);

    return (
        <>
            {loading && <div className="loader-overlay">Ładowanie danych...</div>}

            <div className="type-panel">
                <div style={{ fontWeight: "bold" }}>Typ obiektu:</div>
                {MILITARY_TYPES.map((type) => (
                    <button 
                        key={type} 
                        className={`military-button ${type === militaryType ? 'active' : ''}`}
                        onClick={() => setMilitaryType(type)}
                    >
                        {MILITARY_LABELS[type]}
                    </button>
                ))}
                <button 
                    className={`military-button ${militaryType === 'all' ? 'active' : ''}`}
                    style={{ border: "2px solid #2c3e50" }}
                    onClick={() => setMilitaryType("all")}
                >
                    Pokaż wszystko
                </button>
            </div>

            <div className="legend-panel">
                <strong>Legenda</strong><br/>
                Typ: {MILITARY_LABELS[militaryType]}<br/>
                Obiekty: {objectCount}
            </div>

           <div className="style-panel" 
        onMouseEnter={() => {map.scrollWheelZoom.disable(); map.dragging.disable();}}
        onMouseLeave={() => {map.scrollWheelZoom.enable(); map.dragging.enable();}}
    >
        <strong style={{fontSize: "18px", marginBottom: "5px"}}>Styl warstwy</strong>
        
        <div>
            <label style={{display: "block", fontSize: "14px"}}>Kolor:</label>
            <input type="color" value={color} onChange={(e) => setColor(e.target.value)} style={{width: '100%', cursor: 'pointer'}}/>
        </div>

        <div>
            <label style={{display: "block", fontSize: "14px"}}>Grubość: {weight}</label>
            <input type="range" min="1" max="20" value={weight} onChange={(e) => setWeight(parseInt(e.target.value))} style={{width: '100%', cursor: 'pointer', transform: 'scaleY(2)'}}/>
        </div>

        <div>
            <label style={{display: "block", fontSize: "14px"}}>Przezroczystość: {opacity}</label>
            <input type="range" min="0.1" max="1" step="0.1" value={opacity} onChange={(e) => setOpacity(parseFloat(e.target.value))} style={{width: '100%', cursor: 'pointer', transform: 'scaleY(2)' }}/>
        </div>
    </div>
            {data && (
                <GeoJSON
                    key={`${militaryType}-${color}-${weight}-${opacity}`}
                    data={data}
                    ref={layerRef}
                    style={() => ({
                        color: color, weight: weight, opacity: opacity,
                        fillColor: color, fillOpacity: opacity * 0.3,
                    })}
                />
            )}
        </>
    );
}