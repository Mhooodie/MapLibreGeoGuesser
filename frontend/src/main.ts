import maplibregl, { GlobeControl } from "maplibre-gl";
import { fetchLocation } from "./apiResponse";

const newRoundBtn = document.getElementById("randLocation-Btn") as HTMLButtonElement;
const readyBtn = document.getElementById("readyBtn") as HTMLButtonElement;
let score = document.getElementById("scoreCount") as HTMLParagraphElement;

let currentScore = 0;

let gameState: "locked" | "guessing" | "unlocked" | "revealed" = "unlocked";

let actualLocation: { lat: number; lng: number } | null = null;
let guessMarker: maplibregl.Marker | null = null;
let actualMarker: maplibregl.Marker | null = null;

const map = new maplibregl.Map({
  container: "map",
  style: "https://demotiles.maplibre.org/globe.json", // Base map if TileSet Not Loaded
  attributionControl: false,
  center: [0, 0],
  zoom: 2
});

map.on("style.load", () => {
  map.setProjection({ type: "globe" });
});

map.addControl(new GlobeControl(), "bottom-left");
map.addControl(new maplibregl.NavigationControl(), "top-right");

// Map Lock
function lockMap() {
  map.boxZoom.disable();
  map.scrollZoom.disable();
  map.dragRotate.disable();
  map.dragPan.disable();
  map.keyboard.disable();
  map.touchZoomRotate.disable();
}

// Map Unlock
function unlockMap() {
  map.boxZoom.enable();
  map.scrollZoom.enable();
  map.dragRotate.enable();
  map.dragPan.enable();
  map.keyboard.enable();
  map.touchZoomRotate.enable();
}

// Haversine Distance
function haversineDistance(a: {lat:number,lng:number}, b: {lat:number,lng:number}) {
  const R = 3958.8;

  const dLat = (b.lat - a.lat) * Math.PI / 180;
  const dLng = (b.lng - a.lng) * Math.PI / 180;

  const lat1 = a.lat * Math.PI / 180;
  const lat2 = b.lat * Math.PI / 180;

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);

  return 2 * R * Math.asin(Math.sqrt(h));
}

// Reveals Answer
function revealAnswer(guessed: { lat: number; lng: number }) {
  if (!actualLocation) return;

  gameState = "revealed";

  actualMarker = new maplibregl.Marker({ color: "red" })
    .setLngLat([actualLocation.lng, actualLocation.lat])
    .addTo(map);

  const distanceMiles = haversineDistance(actualLocation, guessed);

  if(distanceMiles < 100){
    currentScore += 100;
  } else if(distanceMiles < 500){
    currentScore += 80;
  } else if(distanceMiles < 1000){
    currentScore += 60;
  } else if(distanceMiles < 5000){
    currentScore += 40;
  } else {
    currentScore += 20;
  }
  score.textContent = `Score: ${currentScore}`;

  alert(`You were ${distanceMiles.toFixed(1)} miles away!`);

  readyBtn.style.display = "none";
  newRoundBtn.style.display = "block";

  gameState = "unlocked";
}

// ----- New Round -----
newRoundBtn.addEventListener("click", async () => {
  gameState = "locked";
  lockMap();

  guessMarker?.remove();
  actualMarker?.remove();

  actualLocation = await fetchLocation();

  if (actualLocation) {
    map.jumpTo({
      center: [actualLocation.lng, actualLocation.lat],
      zoom: 10
    });
  }

  newRoundBtn.style.display = "none";
  readyBtn.style.display = "block";
});

// ----- Ready To Guess -----
readyBtn.addEventListener("click", () => {
  gameState = "guessing";

  unlockMap();

  map.jumpTo({
    center: [0, 0],
    zoom: 2,
  });

  readyBtn.style.display = "none";
  newRoundBtn.style.display = "none";
});

// ----- Guessing -----
map.on("click", (e) => {
  if (gameState !== "guessing") return;

  const guessed = { lat: e.lngLat.lat, lng: e.lngLat.lng };

  guessMarker?.remove();
  guessMarker = new maplibregl.Marker({ color: "blue" })
    .setLngLat([guessed.lng, guessed.lat])
    .addTo(map);

  revealAnswer(guessed);
});