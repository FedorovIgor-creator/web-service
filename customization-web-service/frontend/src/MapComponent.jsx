export default function MapComponent({ companies }) {
  const mapStyle = {
    width: '100%',
    height: '400px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderRadius: '8px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontSize: '1.2rem',
    fontWeight: '600',
    position: 'relative',
    overflow: 'hidden',
  };

  const pinStyle = {
    position: 'absolute',
    width: '30px',
    height: '30px',
    background: '#ff4a15',
    borderRadius: '50% 50% 50% 0',
    transform: 'rotate(-45deg)',
    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
  };

  return (
    <div style={mapStyle}>
      <div style={{ ...pinStyle, top: '40%', left: '45%' }}></div>
      <div style={{ ...pinStyle, top: '55%', left: '60%' }}></div>
      <div style={{ ...pinStyle, top: '35%', left: '70%' }}></div>
      <div style={{ zIndex: 1, textAlign: 'center' }}>
        🗺️ Яндекс.Карты
        <div style={{ fontSize: '0.9rem', marginTop: '8px', opacity: 0.9 }}>
          {companies.length} мастерских на карте
        </div>
      </div>
    </div>
  );
}
