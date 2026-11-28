import React from 'react';
import { MapContainer, Marker, TileLayer, useMapEvents } from 'react-leaflet';
import { divIcon } from 'leaflet';
import 'leaflet/dist/leaflet.css';

type Point = { latitude: number; longitude: number };

function SelectPoint({ onChange }: { onChange: (point: Point) => void }) {
  useMapEvents({ click: ({ latlng }) => onChange({ latitude: latlng.lat, longitude: latlng.lng }) });
  return null;
}

const marker = divIcon({ html: '📍', className: '', iconSize: [24, 26], iconAnchor: [12, 24] });

export default function CoordinatePicker({ coordinates, onChange }: { coordinates: Point; onChange: (point: Point) => void }) {
  const position: [number, number] = [coordinates.latitude, coordinates.longitude];
  return <MapContainer center={position} zoom={13} style={{ flex: 1 }}>
    <TileLayer attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" />
    <Marker position={position} icon={marker} />
    <SelectPoint onChange={onChange} />
  </MapContainer>;
}
