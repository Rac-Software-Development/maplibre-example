import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { features } from "./locations.json";
import "./style.css";
import LocationMarker from "./LocationMarker";

const map = new maplibregl.Map({
  container: "map",
  style: "https://tiles.versatiles.org/assets/styles/colorful/style.json",
  center: [4.479581, 51.921322],
  zoom: 12,
});

map.addControl(
  new maplibregl.NavigationControl({
    showZoom: true,
    showCompass: true,
  }),
);

for (const feature of features) {
  new LocationMarker(feature).addTo(map);
}
