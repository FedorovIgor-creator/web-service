import { YMaps, Map, Placemark } from '@pbe/react-yandex-maps';

export default function MapComponent({ companies }) {
  const defaultCenter = [55.751244, 37.618423]; // Москва

  return (
    <YMaps>
      <div className="w-full h-[400px] rounded-xl overflow-hidden shadow-lg">
        <Map 
          defaultState={{ center: defaultCenter, zoom: 10 }} 
          width="100%" 
          height="100%"
        >
          {companies.map((company) => {
            if (!company.location) return null;
            const coords = company.location.split(',').map(Number);
            return (
              <Placemark
                key={company.id}
                geometry={coords}
                properties={{
                  balloonContentHeader: `<strong>${company.name}</strong>`,
                  balloonContentBody: `${company.address}<br><small>${company.phone || 'Нет телефона'}</small>`,
                }}
                options={{ preset: 'islands#blueDotIcon' }}
              />
            );
          })}
        </Map>
      </div>
    </YMaps>
  );
}