import { YMaps, Map, Placemark } from '@pbe/react-yandex-maps';

const API_KEY = import.meta.env.VITE_YANDEX_API_KEY;

export default function MapComponent({ companies }) {
  return (
    <YMaps query={{ apikey: API_KEY }}>
      <Map 
        defaultState={{ center: [55.751244, 37.618423], zoom: 10 }}
        width="100%" 
        height="400px"
      >
        {companies.map(c => {
          const coords = c.location.split(',').map(Number);
          return (
            <Placemark 
              key={c.id} 
              geometry={coords}
              properties={{
                balloonContentHeader: c.name,
                balloonContentBody: c.address
              }}
            />
          );
        })}
      </Map>
    </YMaps>
  );
}
