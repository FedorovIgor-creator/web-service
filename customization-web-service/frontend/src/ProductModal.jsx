export default function ProductModal({ product, onClose }) {
  if (!product) return null;
  
  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.7)', display: 'flex',
      alignItems: 'center', justifyContent: 'center', zIndex: 1000
    }}>
      <div style={{
        background: '#fff', padding: '30px', borderRadius: '12px',
        maxWidth: '500px', width: '90%'
      }}>
        <h2>{product.name}</h2>
        <p style={{ color: '#c93607', fontSize: '1.5rem', fontWeight: 700 }}>
          {product.price} ₽
        </p>
        <p><strong>Категория:</strong> {product.category}</p>
        {product.customization_options?.length > 0 && (
          <div>
            <strong>Опции кастомизации:</strong>
            <ul>
              {product.customization_options.map((opt, i) => (
                <li key={i}>{opt}</li>
              ))}
            </ul>
          </div>
        )}
        <button onClick={onClose} style={{
          background: '#ff4a15', color: '#fff', border: 'none',
          padding: '10px 20px', borderRadius: '6px', cursor: 'pointer'
        }}>Закрыть</button>
      </div>
    </div>
  );
}
