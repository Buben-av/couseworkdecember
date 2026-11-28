// Metro selects CoordinatePicker.web.tsx on web. Native uses Google Maps.
export default function CoordinatePicker(_: { coordinates: { latitude: number; longitude: number }; onChange: (point: { latitude: number; longitude: number }) => void }) {
  return null;
}
