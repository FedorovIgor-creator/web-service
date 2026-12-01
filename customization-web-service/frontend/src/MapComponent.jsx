import { YMaps, Map, Placemark } from '@pbe/react-yandex-maps';

export default function MapComponent({ companies }) {
  if (!companies || companies.length === 0) {
    return (
      <div style={{ padding: '40px', textAlign: 'center', color: '#666' }}>
        Компании не найдены
      </div>
    );
  }

  return (
    <YMaps>
      <Map
        defaultState={{ center: [55.751244, 37.618423], zoom: 10 }}
        width="100%"
        height="400px"
        style={{ borderRadius: '8px' }}
      >
        {companies.map((company) => {
          const coords = company.location
            ? company.location.split(',').map(Number)
            : [55.75, 37.62];
          return (
            <Placemark
              key={company.id}
              geometry={coords}
              properties={{
                balloonContentHeader: company.name,
                balloonContentBody: `
                  <b>Адрес:</b> ${company.address}<br/>
                  <b>Телефон:</b> ${company.phone || 'не указан'}<br/>
                  <b>Услуги:</b> ${company.description || 'не указаны'}
                `,
              }}
              options={{ preset: 'islands#redDotIcon' }}
            />
          );
        })}
      </Map>
    </YMaps>
  );
}
