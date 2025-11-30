import maplibregl from "maplibre-gl";
import markerImage from "./marker.svg";

export default class LocationMarker extends maplibregl.Marker {
  static markerOffset = [-22, -22];
  static markerSize = [44, 44];

  constructor(feature) {
    const {
      geometry: { coordinates },
      properties: { title, address },
    } = feature;
    const element = document.createElement("img");
    element.src = markerImage;
    element.width = LocationMarker.markerSize[0];
    element.height = LocationMarker.markerSize[1];
    element.title = title;
    element.style = "cursor: pointer;";
    element.ariaLabel = title;
    super({ element, offset: LocationMarker.markerOffset })
      .setLngLat(coordinates)
      .setPopup(
        new maplibregl.Popup().setHTML(
          `<h2>${title}</h2><address>${address}</address>`,
        ),
      );
  }
}
