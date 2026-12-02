import { useState, useEffect } from 'react';

const API = 'http://localhost:8000/api';

// ===== СТИЛИ =====
const colors = {
  ink: '#131316',
  paper: '#f1f1ef',
  paper2: '#ffffff',
  accent: '#ff4a15',
  accentText: '#c93607',
  mute: '#5a5a62',
  line: '#d7d7d1',
};

const s = {
  body: { fontFamily: "'Helvetica Neue', Arial, sans-serif", background: colors.paper, color: colors.ink, margin: 0, lineHeight: 1.6 },
  container: { maxWidth: '1240px', margin: '0 auto', padding: '0 20px' },
  
  // Cover
  cover: { background: colors.ink, color: '#fff', padding: 'clamp(72px, 12vh, 140px) clamp(20px, 5vw, 72px) clamp(56px, 9vh, 104px)', minHeight: '80vh', display: 'flex', alignItems: 'flex-end', position: 'relative', overflow: 'hidden' },
  coverInner: { maxWidth: '760px', position: 'relative', zIndex: 2 },
  route: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '30px', fontSize: '15px', fontWeight: 600, color: '#ffd9c9', letterSpacing: '0.02em' },
  routeDot: { width: '7px', height: '7px', borderRadius: '50%', background: colors.accent },
  coverTitle: { fontSize: 'clamp(2.4rem, 5.6vw, 4.4rem)', lineHeight: 1.02, letterSpacing: '-0.035em', margin: 0, fontWeight: 700 },
  coverLead: { fontSize: 'clamp(16px, 1.5vw, 19px)', lineHeight: 1.55, color: '#dcdcd8', marginTop: '28px', maxWidth: '60ch' },
  coverBtn: { display: 'inline-block', background: colors.accent, color: colors.ink, padding: '16px 36px', borderRadius: '4px', fontWeight: 700, fontSize: '17px', textDecoration: 'none', marginTop: '40px', border: 'none', cursor: 'pointer' },
  
  // Problem
  problem: { background: colors.paper, padding: 'clamp(64px, 9vw, 120px) clamp(20px, 5vw, 72px)' },
  problemHead: { display: 'grid', gridTemplateColumns: '1.15fr 1fr', gap: '64px', alignItems: 'end', maxWidth: '1240px', margin: '0 auto 76px' },
  problemTitle: { fontSize: 'clamp(1.9rem, 4vw, 3.1rem)', lineHeight: 1.06, letterSpacing: '-0.03em', margin: 0 },
  problemLead: { fontSize: '17px', lineHeight: 1.6, color: colors.mute, margin: 0, maxWidth: '56ch' },
  chain: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '56px', maxWidth: '1240px', margin: '0 auto', listStyle: 'none', padding: 0 },
  chainIcon: { width: '56px', height: '56px', border: `1px solid ${colors.line}`, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '26px', fontSize: '24px' },
  chainLabel: { display: 'block', marginBottom: '8px', fontSize: '13px', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', color: colors.accentText },
  chainName: { margin: '0 0 12px', fontSize: 'clamp(1.15rem, 1.8vw, 1.4rem)', lineHeight: 1.2, letterSpacing: '-0.02em' },
  chainText: { margin: 0, maxWidth: '40ch', fontSize: '15.5px', lineHeight: 1.6, color: colors.mute },
  compare: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', maxWidth: '1240px', margin: '74px auto 0' },
  compareBox: { padding: '30px 32px', borderRadius: '6px', border: `1px solid ${colors.line}` },
  compareBoxNow: { background: colors.paper },
  compareBoxNew: { background: colors.ink, borderColor: colors.ink, color: colors.paper },
  compareTitle: { display: 'block', marginBottom: '10px', fontSize: '14px', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: colors.mute },
  compareTitleNew: { color: '#ff8a5c' },
  compareText: { margin: 0, fontSize: '17px', lineHeight: 1.5, color: colors.ink },
  compareTextNew: { color: '#d9d9d5' },
  
  // Flow (tabs)
  flow: { background: colors.paper2, padding: 'clamp(64px, 9vw, 120px) clamp(20px, 5vw, 72px)', borderTop: `1px solid ${colors.line}` },
  flowHead: { display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: '64px', alignItems: 'end', maxWidth: '1240px', margin: '0 auto 54px' },
  flowTitle: { fontSize: 'clamp(1.9rem, 4vw, 3.1rem)', lineHeight: 1.06, letterSpacing: '-0.03em', margin: 0 },
  flowLead: { margin: 0, maxWidth: '54ch', fontSize: '17px', lineHeight: 1.6, color: colors.mute },
  tabs: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', maxWidth: '1240px', margin: '0 auto 36px' },
  tab: { display: 'flex', alignItems: 'center', gap: '18px', padding: '22px', border: `1px solid ${colors.line}`, borderRadius: '6px', background: colors.paper, cursor: 'pointer', fontFamily: 'inherit', fontSize: '17px', fontWeight: 600, transition: 'all 0.3s' },
  tabActive: { background: colors.ink, borderColor: colors.ink, color: colors.paper },
  tabNum: { fontSize: '26px', fontWeight: 700, letterSpacing: '-0.03em', color: colors.accentText },
  tabNumActive: { color: colors.accent },
  panel: { border: `1px solid ${colors.line}`, borderRadius: '8px', background: colors.paper, padding: '40px', maxWidth: '1240px', margin: '0 auto' },
  productGrid: { display: 'grid', gridTemplateColumns: '0.9fr 1.1fr', gap: '44px', alignItems: 'start' },
  productShot: { borderRadius: '6px', overflow: 'hidden', aspectRatio: '4/3', background: colors.paper2, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '6rem' },
  productMeta: { display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '14px' },
  pill: { padding: '6px 12px', borderRadius: '999px', background: '#fff', border: `1px solid ${colors.line}`, fontSize: '13px', color: colors.mute },
  productName: { margin: '0 0 8px', fontSize: 'clamp(1.3rem, 2.4vw, 1.8rem)', letterSpacing: '-0.02em', lineHeight: 1.15 },
  productPrice: { fontSize: 'clamp(1.1rem, 2vw, 1.35rem)', fontWeight: 700, color: colors.accentText },
  specList: { listStyle: 'none', margin: '26px 0 0', padding: 0, borderTop: `1px solid ${colors.line}` },
  specItem: { display: 'flex', justifyContent: 'space-between', gap: '18px', padding: '12px 0', borderBottom: `1px solid ${colors.line}`, fontSize: '15px' },
  specLabel: { color: colors.mute },
  specValue: { fontWeight: 600, textAlign: 'right' },
  
  // Taste (filters)
  taste: { background: colors.paper, padding: 'clamp(64px, 9vw, 120px) clamp(20px, 5vw, 72px)' },
  tasteHead: { display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: '64px', alignItems: 'end', maxWidth: '1240px', margin: '0 auto 54px' },
  tasteTitle: { fontSize: 'clamp(1.9rem, 4vw, 3.1rem)', lineHeight: 1.06, letterSpacing: '-0.03em', margin: 0 },
  tasteLead: { margin: 0, maxWidth: '56ch', fontSize: '17px', lineHeight: 1.6, color: colors.mute },
  tasteGrid: { display: 'grid', gridTemplateColumns: '0.78fr 1.22fr', gap: '48px', maxWidth: '1240px', margin: '0 auto' },
  profile: { border: `1px solid ${colors.line}`, borderRadius: '8px', background: colors.paper2, padding: '30px' },
  profileTitle: { margin: '0 0 22px', fontSize: '1.25rem', letterSpacing: '-0.02em' },
  group: { marginBottom: '22px' },
  groupLabel: { display: 'block', marginBottom: '10px', fontSize: '13px', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase', color: colors.mute },
  chips: { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  chip: { padding: '9px 15px', borderRadius: '999px', border: `1px solid ${colors.line}`, background: colors.paper, color: colors.ink, fontSize: '14.5px', cursor: 'pointer', fontFamily: 'inherit', transition: 'all 0.25s' },
  chipActive: { background: colors.ink, borderColor: colors.ink, color: colors.paper },
  history: { marginTop: '28px', paddingTop: '24px', borderTop: `1px solid ${colors.line}`, listStyle: 'none', padding: 0 },
  historyItem: { position: 'relative', padding: '0 0 14px 22px', fontSize: '14.5px', lineHeight: 1.5, color: colors.mute },
  historyDot: { position: 'absolute', left: 0, top: '7px', width: '9px', height: '9px', borderRadius: '50%', background: colors.accent },
  resultsHead: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '22px' },
  resultsTitle: { margin: 0, fontSize: '1.25rem', letterSpacing: '-0.02em' },
  count: { fontSize: '14.5px', color: colors.mute },
  cards: { listStyle: 'none', margin: 0, padding: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '22px' },
  card: { display: 'flex', flexDirection: 'column', border: `1px solid ${colors.line}`, borderRadius: '8px', background: colors.paper2, overflow: 'hidden' },
  cardShot: { aspectRatio: '4/3', background: colors.paper, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' },
  cardBody: { display: 'flex', flexDirection: 'column', flex: 1, padding: '20px' },
  cardTags: { display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '10px' },
  cardTag: { padding: '4px 9px', borderRadius: '4px', background: colors.paper, border: `1px solid ${colors.line}`, fontSize: '12.5px', color: colors.mute },
  cardName: { margin: '0 0 6px', fontSize: '17px', fontWeight: 600, letterSpacing: '-0.01em', lineHeight: 1.25 },
  cardText: { margin: 0, fontSize: '14.5px', lineHeight: 1.5, color: colors.mute },
  cardFoot: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', paddingTop: '18px' },
  cardPrice: { fontSize: '17px', fontWeight: 700, color: colors.accentText },
  
  // Geo (map)
  geo: { background: colors.ink, color: colors.paper, padding: 'clamp(64px, 9vw, 120px) clamp(20px, 5vw, 72px)' },
  geoHead: { display: 'grid', gridTemplateColumns: '1.1fr 1fr', gap: '64px', alignItems: 'end', maxWidth: '1240px', margin: '0 auto 54px' },
  geoTitle: { margin: 0, fontSize: 'clamp(1.9rem, 4vw, 3.1rem)', lineHeight: 1.06, letterSpacing: '-0.03em', color: '#fff' },
  geoLead: { margin: 0, maxWidth: '56ch', fontSize: '17px', lineHeight: 1.6, color: '#a2a2ab' },
  geoGrid: { display: 'grid', gridTemplateColumns: '1.3fr 0.85fr', gap: '36px', maxWidth: '1240px', margin: '0 auto' },
  map: { position: 'relative', borderRadius: '8px', overflow: 'hidden', aspectRatio: '4/3', background: '#1b1b20', border: `1px solid #32323a` },
  mapGradient: { position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  pin: { position: 'absolute', width: '26px', height: '26px', background: colors.accent, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', boxShadow: '0 6px 18px rgba(0,0,0,0.45)' },
  pinCenter: { position: 'absolute', left: '50%', top: '50%', width: '8px', height: '8px', margin: '-4px 0 0 -4px', borderRadius: '50%', background: colors.ink },
  mapCaption: { display: 'flex', justifyContent: 'space-between', marginTop: '18px', fontSize: '14px', color: '#a2a2ab' },
  mapCaptionStrong: { color: colors.paper, fontWeight: 600 },
  listHead: { fontFamily: 'inherit', fontSize: '1.2rem', letterSpacing: '-0.02em', margin: '0 0 18px', color: '#fff' },
  placeList: { listStyle: 'none', margin: 0, padding: 0, borderTop: `1px solid #32323a` },
  place: { width: '100%', textAlign: 'left', padding: '20px 8px', border: 0, borderBottom: `1px solid #32323a`, background: 'none', color: 'inherit', fontFamily: 'inherit', cursor: 'pointer', transition: 'all 0.3s' },
  placeTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '6px' },
  placeName: { fontSize: '18px', fontWeight: 600, letterSpacing: '-0.01em', color: '#fff' },
  placeDist: { fontSize: '16px', fontWeight: 700, color: colors.accent, whiteSpace: 'nowrap' },
  placeService: { display: 'block', fontSize: '14.5px', color: '#a2a2ab', lineHeight: 1.5, marginBottom: '8px' },
  placeMeta: { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  placeMetaTag: { padding: '4px 10px', borderRadius: '4px', border: `1px solid #32323a`, fontSize: '12.5px', color: '#cfcfd4' },
  
  // Masters
  masters: { background: colors.paper2, padding: 'clamp(64px, 9vw, 120px) clamp(20px, 5vw, 72px)', borderTop: `1px solid ${colors.line}` },
  mastersInner: { maxWidth: '1240px', margin: '0 auto', display: 'grid', gridTemplateColumns: '0.95fr 1.05fr', gap: '64px', alignItems: 'center' },
  mastersMedia: { position: 'relative' },
  mastersShot: { borderRadius: '8px', overflow: 'hidden', aspectRatio: '4/5', background: colors.paper, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '8rem' },
  mastersTitle: { margin: 0, fontSize: 'clamp(1.75rem, 3.6vw, 2.8rem)', lineHeight: 1.07, letterSpacing: '-0.03em' },
  mastersLead: { margin: '24px 0 36px', maxWidth: '56ch', fontSize: '17px', lineHeight: 1.6, color: colors.mute },
  mastersList: { listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '26px' },
  mastersItem: { display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '20px', alignItems: 'start' },
  mastersIcon: { display: 'flex', alignItems: 'center', justifyContent: 'center', width: '48px', height: '48px', borderRadius: '50%', background: colors.paper, border: `1px solid ${colors.line}`, fontSize: '24px' },
  mastersItemName: { margin: '0 0 5px', fontSize: '18px', letterSpacing: '-0.01em', lineHeight: 1.25 },
  mastersItemText: { margin: 0, fontSize: '15px', lineHeight: 1.55, color: colors.mute, maxWidth: '46ch' },
  
  // CTA
  cta: { background: colors.accent, color: colors.ink, padding: 'clamp(64px, 9vw, 120px) clamp(20px, 5vw, 72px)' },
  ctaInner: { maxWidth: '1240px', margin: '0 auto', display: 'grid', gridTemplateColumns: '1fr 0.9fr', gap: '72px', alignItems: 'center' },
  ctaTitle: { margin: 0, fontSize: 'clamp(1.9rem, 4.2vw, 3.4rem)', lineHeight: 1.04, letterSpacing: '-0.035em' },
  ctaLead: { margin: '22px 0 0', maxWidth: '48ch', fontSize: '17.5px', lineHeight: 1.6, color: 'rgba(19,19,22,0.86)' },
  ctaPoints: { listStyle: 'none', margin: '30px 0 0', padding: 0, display: 'flex', flexWrap: 'wrap', gap: '26px', fontSize: '14.5px', fontWeight: 600 },
  ctaPoint: { display: 'flex', alignItems: 'center', gap: '8px' },
  ctaPointDot: { width: '9px', height: '9px', borderRadius: '50%', background: colors.ink },
  ctaBox: { background: colors.paper, borderRadius: '8px', padding: '36px', boxShadow: '0 24px 60px rgba(19,19,22,0.2)' },
  ctaForm: { display: 'grid', gap: '20px' },
  ctaGroup: { display: 'grid', gap: '8px' },
  ctaLabel: { fontSize: '14px', fontWeight: 600, letterSpacing: '-0.01em', color: colors.ink },
  ctaInput: { width: '100%', minHeight: '52px', padding: '0 16px', border: `1px solid #c9c9c2`, borderRadius: '4px', background: '#fff', color: colors.ink, fontSize: '16px', fontFamily: 'inherit', boxSizing: 'border-box' },
  ctaSelect: { width: '100%', minHeight: '52px', padding: '0 16px', border: `1px solid #c9c9c2`, borderRadius: '4px', background: '#fff', color: colors.ink, fontSize: '16px', fontFamily: 'inherit', boxSizing: 'border-box' },
  ctaSubmit: { minHeight: '56px', border: 0, borderRadius: '4px', background: colors.ink, color: colors.paper, fontSize: '17px', fontWeight: 700, letterSpacing: '-0.01em', cursor: 'pointer', fontFamily: 'inherit' },
  ctaFoot: { margin: 0, fontSize: '13.5px', lineHeight: 1.5, color: '#5a5a62' },
  
  // Footer
  footer: { background: colors.ink, color: '#dcdcd8', padding: '30px', textAlign: 'center', marginTop: '60px' },
};

export default function App() {
  const [products, setProducts] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const [activeFilters, setActiveFilters] = useState([]);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('');
  const [submitted, setSubmitted] = useState(false);

useEffect(() => {
  Promise.all([
    fetch(`${API}/products/`).then(r => r.json()),
    fetch(`${API}/companies/`).then(r => r.json()),
  ])
    .then(([p, c]) => {
      // Если API возвращает пагинированный ответ — берём .results
      setProducts(Array.isArray(p) ? p : (p.results || []));
      setCompanies(Array.isArray(c) ? c : (c.results || []));
      setLoading(false);
    })
    .catch(() => setLoading(false));
}, []);

const loadRecs = async () => {
  try {
    const r = await fetch(`${API}/recommendations/`);
    const data = await r.json();
    setRecs(Array.isArray(data) ? data : (data.results || []));
  } catch (e) { alert('Ошибка'); }
};

  const toggleFilter = (tag) => {
    setActiveFilters(prev => 
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const filteredProducts = products.filter(p => {
    if (activeFilters.length === 0) return true;
    const pTags = [p.category?.toLowerCase()];
    return activeFilters.some(f => pTags.includes(f));
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email && role) setSubmitted(true);
  };

  if (loading) return <div style={s.body}>Загрузка...</div>;

  return (
    <div style={s.body}>
      {/* COVER */}
      <section style={s.cover}>
        <div style={s.coverInner}>
          <div style={s.route}>
            <span>Товар</span><span style={s.routeDot}></span><span>рекомендация</span><span style={s.routeDot}></span><span>мастерская рядом</span>
          </div>
          <h1 style={s.coverTitle}>Один маршрут: от товара <em style={{ fontStyle: 'normal', color: colors.accent }}>до мастерской</em></h1>
          <p style={s.coverLead}>Платформа подбирает вещь под ваш вкус, показывает похожие варианты и сразу отмечает на карте ателье, которое доработает её физически. Без гугления, переписок и ручных брифов.</p>
          <button style={s.coverBtn} onClick={() => document.getElementById('flow')?.scrollIntoView({ behavior: 'smooth' })}>Собрать свой маршрут</button>
        </div>
      </section>

      {/* PROBLEM */}
      <section style={s.problem}>
        <div style={s.problemHead}>
          <h2 style={s.problemTitle}>Сейчас путь собирается из трёх разных сервисов</h2>
          <p style={s.problemLead}>Маркетплейс, поиск по гео и переписка с мастером не знают друг о друге — и каждый раз вы объясняете одно и то же заново.</p>
        </div>
        <ul style={s.chain}>
          <li>
            <div style={s.chainIcon}>🛍️</div>
            <span style={s.chainLabel}>Шаг 1</span>
            <h3 style={s.chainName}>Поиск товара на маркетплейсе</h3>
            <p style={s.chainText}>Фильтры по размеру и цене, но ничего о том, что вы готовы доработать и какого вкуса придерживаетесь.</p>
          </li>
          <li>
            <div style={s.chainIcon}>📍</div>
            <span style={s.chainLabel}>Шаг 2</span>
            <h3 style={s.chainName}>«Ателье рядом» в поисковике</h3>
            <p style={s.chainText}>Непонятно, кто возьмётся на ваш материал, сколько это стоит и когда свободен мастер.</p>
          </li>
          <li>
            <div style={s.chainIcon}>💬</div>
            <span style={s.chainLabel}>Шаг 3</span>
            <h3 style={s.chainName}>Ручной бриф мастеру</h3>
            <p style={s.chainText}>Фото, размеры, правки и сроки — в переписке, где контекст теряется после первой недели.</p>
          </li>
        </ul>
        <div style={s.compare}>
          <div style={{ ...s.compareBox, ...s.compareBoxNow }}>
            <span style={s.compareTitle}>Сейчас</span>
            <p style={s.compareText}>Три сервиса, ручной бриф, история переписки вместо параметров товара.</p>
          </div>
          <div style={{ ...s.compareBox, ...s.compareBoxNew }}>
            <span style={{ ...s.compareTitle, ...s.compareTitleNew }}>В сервисе</span>
            <p style={{ ...s.compareText, ...s.compareTextNew }}>Один маршрут: товар, профиль вкуса и бриф собраны в одной карточке.</p>
          </div>
        </div>
      </section>

      {/* FLOW (TABS) */}
      <section id="flow" style={s.flow}>
        <div style={s.flowHead}>
          <h2 style={s.flowTitle}>Маршрут из трёх шагов</h2>
          <p style={s.flowLead}>Каждый шаг начинается там, где закончился предыдущий: товар не теряется, профиль вкуса не переспрашивают, бриф уезжает в мастерскую вместе с заказом.</p>
        </div>
        <div style={s.tabs}>
          {[
            { num: '01', text: 'Выбрать товар' },
            { num: '02', text: 'Получить рекомендации' },
            { num: '03', text: 'Найти мастерскую' }
          ].map((tab, i) => (
            <button key={i} style={{ ...s.tab, ...(activeTab === i ? s.tabActive : {}) }} onClick={() => setActiveTab(i)}>
              <span style={{ ...s.tabNum, ...(activeTab === i ? s.tabNumActive : {}) }}>{tab.num}</span>
              <span>{tab.text}</span>
            </button>
          ))}
        </div>
        <div style={s.panel}>
          {activeTab === 0 && (
            <div style={s.productGrid}>
              <div style={s.productShot}>📦</div>
              <div>
                <div style={s.productMeta}>
                  <span style={s.pill}>Деним</span>
                  <span style={s.pill}>Прямой крой</span>
                  <span style={s.pill}>Есть варианты доработки</span>
                </div>
                <h3 style={s.productName}>Куртка из денима с вышивкой</h3>
                <span style={s.productPrice}>6 490 ₽</span>
                <ul style={s.specList}>
                  <li style={s.specItem}><span style={s.specLabel}>Что можно изменить</span><span style={s.specValue}>длина, вышивка, потёртости, подгиб</span></li>
                  <li style={s.specItem}><span style={s.specLabel}>Размер</span><span style={s.specValue}>S · M · L · XL</span></li>
                  <li style={s.specItem}><span style={s.specLabel}>Цвет</span><span style={s.specValue}>🔵 ⚫ 🟤</span></li>
                  <li style={s.specItem}><span style={s.specLabel}>Готовность доработки</span><span style={s.specValue}>3–5 дней</span></li>
                </ul>
              </div>
            </div>
          )}
          {activeTab === 1 && (
            <div>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {[
                  { name: 'Куртка с прямым кроем и вышивкой', why: 'Совпадает крой и оттенок; доработка доступна в двух мастерских рядом', match: '96%' },
                  { name: 'Парка из плотной ткани', why: 'Похожий силуэт, чуть больше функциональных карманов', match: '88%' },
                  { name: 'Жакет из шерсти', why: 'Совпадает бюджет и лаконичный стиль, другой материал', match: '81%' }
                ].map((rec, i) => (
                  <li key={i} style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', alignItems: 'center', gap: '22px', padding: '18px 0', borderBottom: `1px solid ${colors.line}` }}>
                    <div style={{ width: '46px', height: '46px', borderRadius: '50%', background: ['#3f5b73', '#5a6b52', '#7a6a55'][i], boxShadow: 'inset 0 0 0 1px rgba(19,19,22,0.16)' }}></div>
                    <div>
                      <div style={{ fontSize: '17px', fontWeight: 600, marginBottom: '4px' }}>{rec.name}</div>
                      <div style={{ fontSize: '14.5px', color: colors.mute }}>{rec.why}</div>
                    </div>
                    <div style={{ fontSize: '17px', fontWeight: 700, color: colors.accentText, whiteSpace: 'nowrap' }}>{rec.match}</div>
                  </li>
                ))}
              </ul>
              <div style={{ margin: '28px 0 0', padding: '18px 20px', borderRadius: '6px', background: colors.paper2, border: `1px solid ${colors.line}`, fontSize: '14.5px', lineHeight: 1.55, color: colors.mute }}>
                <strong style={{ color: colors.ink }}>Почему показано:</strong> в вашем профиле прямой крой, нейтральные оттенки и бюджет до 7 000 ₽ — настройки собраны из просмотров за последние две недели.
              </div>
            </div>
          )}
          {activeTab === 2 && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 0.85fr', gap: '44px', alignItems: 'center' }}>
              <div>
                <h3 style={{ margin: '0 0 6px', fontSize: 'clamp(1.3rem, 2.4vw, 1.8rem)', letterSpacing: '-0.02em' }}>Ателье «Линия»</h3>
                <p style={{ margin: '0 0 22px', color: colors.mute, fontSize: '15.5px', lineHeight: 1.55 }}>ул. Мастерская, 14 · 650 м от вас · 8 минут пешком. Видит ваш бриф и берётся на вышивку и подгиб.</p>
                <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexWrap: 'wrap', gap: '26px' }}>
                  <li style={{ fontSize: '14.5px', color: colors.mute }}><strong style={{ display: 'block', fontSize: '19px', color: colors.ink, marginBottom: '2px' }}>от 1 200 ₽</strong>стоимость доработки</li>
                  <li style={{ fontSize: '14.5px', color: colors.mute }}><strong style={{ display: 'block', fontSize: '19px', color: colors.ink, marginBottom: '2px' }}>3–5 дней</strong>срок готовности</li>
                  <li style={{ fontSize: '14.5px', color: colors.mute }}><strong style={{ display: 'block', fontSize: '19px', color: colors.ink, marginBottom: '2px' }}>сегодня</strong>свободный слот</li>
                </ul>
              </div>
              <div style={{ position: 'relative', borderRadius: '6px', overflow: 'hidden', aspectRatio: '4/3', background: colors.ink }}>
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}></div>
                <div style={{ position: 'absolute', top: '30%', left: '26%', width: '20px', height: '20px', background: colors.accent, borderRadius: '50% 50% 50% 0', transform: 'rotate(-45deg)', boxShadow: '0 4px 14px rgba(0,0,0,0.4)' }}></div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* TASTE (FILTERS) */}
      <section style={s.taste}>
        <div style={s.tasteHead}>
          <h2 style={s.tasteTitle}>Подбор учится на вашем вкусе</h2>
          <p style={s.tasteLead}>Явные настройки задаёте вы, историю действий донашивает система: что смотрели, что отложили и чего не открывали вообще. Попробуйте снять или добавить фильтр — подборка пересоберётся.</p>
        </div>
        <div style={s.tasteGrid}>
          <div style={s.profile}>
            <h3 style={s.profileTitle}>Профиль вкуса</h3>
            <div style={s.group}>
              <span style={s.groupLabel}>Стиль</span>
              <div style={s.chips}>
                {['lace', 'street', 'vintage'].map(tag => (
                  <button key={tag} style={{ ...s.chip, ...(activeFilters.includes(tag) ? s.chipActive : {}) }} onClick={() => toggleFilter(tag)}>
                    {tag === 'lace' ? 'Лаконичный' : tag === 'street' ? 'Стрит' : 'Винтаж'}
                  </button>
                ))}
              </div>
            </div>
            <div style={s.group}>
              <span style={s.groupLabel}>Оттенок</span>
              <div style={s.chips}>
                {['neutral', 'bright'].map(tag => (
                  <button key={tag} style={{ ...s.chip, ...(activeFilters.includes(tag) ? s.chipActive : {}) }} onClick={() => toggleFilter(tag)}>
                    {tag === 'neutral' ? 'Нейтральный' : 'Яркий'}
                  </button>
                ))}
              </div>
            </div>
            <div style={s.group}>
              <span style={s.groupLabel}>Бюджет</span>
              <div style={s.chips}>
                {['low', 'limit'].map(tag => (
                  <button key={tag} style={{ ...s.chip, ...(activeFilters.includes(tag) ? s.chipActive : {}) }} onClick={() => toggleFilter(tag)}>
                    {tag === 'low' ? 'До 5 000 ₽' : 'Без лимита'}
                  </button>
                ))}
              </div>
            </div>
            <h3 style={{ ...s.profileTitle, marginTop: '28px', marginBottom: '18px' }}>История действий</h3>
            <ul style={s.history}>
              <li style={s.historyItem}><span style={s.historyDot}></span>Открыли 4 куртки с прямым кройом и нейтральным оттенком</li>
              <li style={s.historyItem}><span style={s.historyDot}></span>Отложили вышивку на дениме в подборке «На потом»</li>
              <li style={s.historyItem}><span style={s.historyDot}></span>Не открывали товары дороже 8 000 ₽ за последние две недели</li>
            </ul>
          </div>
          <div>
            <div style={s.resultsHead}>
              <h3 style={s.resultsTitle}>Подборка под ваш профиль</h3>
              <span style={s.count}>{filteredProducts.length} варианта</span>
            </div>
            <ul style={s.cards}>
              {filteredProducts.map(p => (
                <li key={p.id} style={s.card}>
                  <div style={s.cardShot}>📦</div>
                  <div style={s.cardBody}>
                    <div style={s.cardTags}>
                      <span style={s.cardTag}>{p.category}</span>
                    </div>
                    <h4 style={s.cardName}>{p.name}</h4>
                    <p style={s.cardText}>Можно доработать в ближайших мастерских</p>
                    <div style={s.cardFoot}>
                      <span style={s.cardPrice}>{p.price} ₽</span>
                      <span style={{ fontSize: '14px', color: colors.ink, textDecoration: 'none', borderBottom: `1px solid ${colors.line}` }}>{companies.length} мастерских рядом</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* GEO (MAP) */}
      <section style={s.geo}>
        <div style={s.geoHead}>
          <h2 style={s.geoTitle}>Товар сразу связан с местом, где его доработают</h2>
          <p style={s.geoLead}>На карте — только те мастерские, которые берутся на нужную услугу, видят ваш бриф заранее и находятся в шаговой доступности.</p>
        </div>
        <div style={s.geoGrid}>
          <div>
            <div style={s.map}>
              <div style={s.mapGradient}></div>
              <div style={{ ...s.pin, top: '35%', left: '32%' }}><div style={s.pinCenter}></div></div>
              <div style={{ ...s.pin, top: '24%', left: '58%' }}><div style={s.pinCenter}></div></div>
              <div style={{ ...s.pin, top: '62%', left: '70%' }}><div style={s.pinCenter}></div></div>
            </div>
            <div style={s.mapCaption}>
              <span><span style={s.mapCaptionStrong}>Маршрут от вашей геопозиции</span></span>
              <span>{companies.length} мастерских · шаговая доступность</span>
            </div>
          </div>
          <div>
            <h3 style={s.listHead}>{companies.length} мастерских рядом с выбранным товаром</h3>
            <ul style={s.placeList}>
              {companies.map((c, i) => (
                <li key={c.id}>
                  <button style={s.place}>
                    <div style={s.placeTop}>
                      <span style={s.placeName}>{c.name}</span>
                      <span style={s.placeDist}>{(i + 1) * 650} м</span>
                    </div>
                    <span style={s.placeService}>{c.description || 'Вышивка, подгиб, замена подкладки'} · видит ваш бриф</span>
                    <div style={s.placeMeta}>
                      <span style={s.placeMetaTag}>{8 + i * 6} мин пешком</span>
                      <span style={s.placeMetaTag}>от {(i + 1) * 1200} ₽</span>
                      <span style={s.placeMetaTag}>свободно сегодня</span>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* MASTERS */}
      <section style={s.masters}>
        <div style={s.mastersInner}>
          <div style={s.mastersMedia}>
            <div style={s.mastersShot}>🧵</div>
          </div>
          <div>
            <h2 style={s.mastersTitle}>Мастерские получают готовый заказ, а не ещё одну просьбу</h2>
            <p style={s.mastersLead}>Для ателье платформа — источник заказов с контекстом: понятный товар, параметры правок и клиент, который уже решил, что делать.</p>
            <ul style={s.mastersList}>
              {[
                { icon: '💡', name: 'Бриф собран заранее', text: 'Товар, фото, размеры и список правок приходят вместе с заявкой — ничего не переспрашивают.' },
                { icon: '📍', name: 'Заказы по геопозиции', text: 'Вас показывают тем, кто ищет кастомизацию в вашем районе и готов приехать с товаром.' },
                { icon: '📅', name: 'Слоты и сроки видны сразу', text: 'Свободные даты стоят в карточке, поэтому клиент выбирает время без переписки.' },
                { icon: '💰', name: 'Оплата и статусы в одном окне', text: 'Предоплата, этапы работы и передача изделия — без отдельных чатов и таблиц.' }
              ].map((item, i) => (
                <li key={i} style={s.mastersItem}>
                  <div style={s.mastersIcon}>{item.icon}</div>
                  <div>
                    <h3 style={s.mastersItemName}>{item.name}</h3>
                    <p style={s.mastersItemText}>{item.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={s.cta}>
        <div style={s.ctaInner}>
          <div>
            <h2 style={s.ctaTitle}>Начните с одного товара</h2>
            <p style={s.ctaLead}>Оставьте почту — пришлём доступ к подбору, рекомендациям и карте мастерских в вашем районе.</p>
            <ul style={s.ctaPoints}>
              <li style={s.ctaPoint}><span style={s.ctaPointDot}></span>Подбор по профилю вкуса</li>
              <li style={s.ctaPoint}><span style={s.ctaPointDot}></span>Бриф для мастера автоматически</li>
              <li style={s.ctaPoint}><span style={s.ctaPointDot}></span>Мастерские на карте</li>
            </ul>
          </div>
          <div style={s.ctaBox}>
            {!submitted ? (
              <form style={s.ctaForm} onSubmit={handleSubmit}>
                <div style={s.ctaGroup}>
                  <label style={s.ctaLabel}>Электронная почта</label>
                  <input style={s.ctaInput} type="email" placeholder="vy@primer.ru" value={email} onChange={e => setEmail(e.target.value)} required />
                </div>
                <div style={s.ctaGroup}>
                  <label style={s.ctaLabel}>Кто вы</label>
                  <select style={s.ctaSelect} value={role} onChange={e => setRole(e.target.value)} required>
                    <option value="">Выберите вариант</option>
                    <option value="buyer">Ищу товар и мастерскую</option>
                    <option value="atelier">У меня своя мастерская</option>
                  </select>
                </div>
                <button type="submit" style={s.ctaSubmit}>Получить ранний доступ</button>
                <p style={s.ctaFoot}>Доступ открываем по очереди заявок. Письмо приходит один раз, без рассылок.</p>
              </form>
            ) : (
              <div style={{ padding: '18px', borderRadius: '4px', background: '#e7f2e9', border: '1px solid #b9d6bf', color: '#1c3a22', fontSize: '15px', lineHeight: 1.5 }}>
                Готово — мы напишем на вашу почту, как только откроем доступ к подбору.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer style={s.footer}>
        <p>© 2026 CustomizeHub · Федоров И.К., НИ ТГУ</p>
      </footer>
    </div>
  );
}
