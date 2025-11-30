import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import "./style.css";
import LocationLayer from "./LocationLayer";

const map = new maplibregl.Map({
  container: "map",
  style: "https://tiles.versatiles.org/assets/styles/colorful/style.json",
  center: [4.479581, 51.921322],
  zoom: 12,
  fadeDuration: 0,
});

map.addControl(
  new maplibregl.NavigationControl({
    showZoom: true,
    showCompass: true,
  }),
);

map.on("load", () => {
  new LocationLayer(map);
});
