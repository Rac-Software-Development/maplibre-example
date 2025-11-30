import maplibregl from "maplibre-gl";
import locations from "./locations.json";
import markerImage from "./marker.svg";
import clusterImage from "./multiple.svg";

const LOCATION_SOURCE = "locations";
const LOCATION_CLUSTER = "cluster";
const LOCATION_CLUSTER_LAYER = "clusters";
const LOCATION_MARKER = "location";
const LOCATION_MARKER_LAYER = "markers";

export default class LocationLayer {
  static #markerSize = [44, 44];
  static #markerOffset = [-22, -22];
  static pixelRatio = window?.devicePixelRatio || 1;
  map;
  popup;
  tooltip;

  constructor(map) {
    this.map = map;
    this.popup = new maplibregl.Popup({
      closeButton: true,
      closeOnClick: true,
      offset: LocationLayer.#markerOffset,
    });
    this.tooltip = new maplibregl.Popup({
      closeButton: false,
      offset: [0, 4],
      anchor: "top",
      className: "tooltip",
    });

    map.addImage(LOCATION_CLUSTER, LocationLayer.createImage(clusterImage));
    map.addImage(LOCATION_MARKER, LocationLayer.createImage(markerImage));

    map.addSource(LOCATION_SOURCE, {
      type: "geojson",
      data: locations,
      cluster: true,
      clusterRadius: LocationLayer.#markerSize.reduce(
        (acc, size) => acc + size,
        0,
      ),
    });

    map.addLayer({
      id: LOCATION_CLUSTER_LAYER,
      type: "symbol",
      source: LOCATION_SOURCE,
      filter: ["has", "point_count"],
      layout: {
        "icon-image": LOCATION_CLUSTER,
        "icon-size": 1 / LocationLayer.pixelRatio,
        "icon-offset": LocationLayer.#markerOffset.map(
          (offset) => offset * LocationLayer.pixelRatio,
        ),
      },
    });

    map.on("click", LOCATION_CLUSTER_LAYER, this.handleClusterClick);
    map.on("mouseover", LOCATION_CLUSTER_LAYER, this.handleClusterMouseOver);
    map.on("mouseout", LOCATION_CLUSTER_LAYER, this.handleClusterMouseOut);

    map.addLayer({
      id: LOCATION_MARKER_LAYER,
      type: "symbol",
      source: LOCATION_SOURCE,
      filter: ["!", ["has", "point_count"]],
      layout: {
        "icon-image": LOCATION_MARKER,
        "icon-size": 1 / LocationLayer.pixelRatio,
        "icon-offset": LocationLayer.#markerOffset.map(
          (offset) => offset * LocationLayer.pixelRatio,
        ),
      },
    });

    map.on("click", LOCATION_MARKER_LAYER, this.handleMarkerClick);
    map.on("mouseover", LOCATION_MARKER_LAYER, this.handleMarkerMouseOver);
    map.on("mouseout", LOCATION_MARKER_LAYER, this.handleMarkerMouseOut);
  }

  handleClusterClick = async (event) => {
    const [feature] = this.map.queryRenderedFeatures(event.point, {
      layers: [LOCATION_CLUSTER_LAYER],
    });
    const clusterId = feature.properties.cluster_id;
    const zoom = await this.map
      .getSource(LOCATION_SOURCE)
      .getClusterExpansionZoom(clusterId);

    this.map.easeTo({
      center: feature.geometry.coordinates,
      zoom,
    });
  };

  handleClusterMouseOver = async (event) => {
    this.map.getCanvas().style.cursor = "pointer";
    const [feature] = event.features;
    const count = feature.properties.point_count;
    this.tooltip
      .setLngLat(feature.geometry.coordinates)
      .setText(`${count} locaties`)
      .addTo(this.map);
  };

  handleClusterMouseOut = () => {
    this.map.getCanvas().style.cursor = "";
    this.tooltip.remove();
  };

  handleMarkerClick = (event) => {
    const [feature] = event.features;
    this.popup
      .setLngLat(feature.geometry.coordinates)
      .setHTML(
        `<h2>${feature.properties.title}</h2><p>${feature.properties.address}</p>`,
      )
      .addTo(this.map);
  };

  handleMarkerMouseOver = (event) => {
    const [feature] = event.features;
    this.map.getCanvas().style.cursor = "pointer";
    this.tooltip
      .setLngLat(feature.geometry.coordinates)
      .setText(feature.properties.title)
      .addTo(this.map);
  };

  handleMarkerMouseOut = () => {
    this.map.getCanvas().style.cursor = "";
    this.tooltip.remove();
  };

  static createImage(src) {
    const pixelRatio = LocationLayer.pixelRatio;
    const element = document.createElement("img");
    element.src = src;
    element.width = LocationLayer.#markerSize[0] * pixelRatio;
    element.height = LocationLayer.#markerSize[1] * pixelRatio;
    element.title = location.title;
    element.style = "cursor: pointer;";
    element.ariaLabel = location.title;
    return element;
  }
}
