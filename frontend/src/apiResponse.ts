interface Location {
  lat: number;
  lng: number;
}

const api = "http://localhost:5008/Game/random-location";

export const fetchLocation = async (): Promise<Location> => {
  const response = await fetch(api);

  if (!response.ok) {
    throw new Error(`HTTP error! ${response.status}`);
  }

  const data = await response.json();

  return {
    lat: data.lat,
    lng: data.lng,
  };
};