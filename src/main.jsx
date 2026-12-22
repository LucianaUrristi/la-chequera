import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const initialVouchers = [
  ["Salida nocturna", "Una salida organizada por mí. Vos solo tenés que estar listo.", "✦", "Experiencias"],
  ["Noche de tragos", "Bartender en casa: tragos, música y una noche especial.", "◒", "Experiencias"],
  ["Milanesas con puré", "Milanesas y puré caseros, preparados por mí.", "♡", "Comida"],
  ["Player 1", "Elegís un juego y jugamos juntos.", "⌁", "Gaming"],
  ["¿Qué vemos?", "Esta vez yo elijo la película o serie.", "▣", "Experiencias"],
  ["Noche libre de obligaciones", "Vos disfrutás tu tiempo y yo me ocupo de los pendientes.", "☾", "Relax"],
  ["Auto SPA", "Llevo tu auto al lavadero.", "✧", "Favores"],
  ["Mandado resuelto", "Me encargo de un mandado que tengas pendiente.", "↗", "Favores"],
  ["Yo voy a buscar la comida", "Vos hacés el pedido y yo voy a retirarlo.", "⌖", "Favores"],
  ["Yo cocino", "Esta vez la comida queda completamente a mi cargo.", "♨", "Comida"],
  ["Recreo gastronómico", "Una comida fuera del plan fit, a elección tuya.", "✷", "Comida"],
  ["Menú a elección", "Elegís qué querés comer y yo me encargo de conseguirlo o prepararlo.", "❖", "Comida"],
  ["Postre casero", "Un postre hecho por mí.", "♡", "Comida"],
  ["Masaje", "Una sesión de masajes para vos.", "☁", "Relax"],
  ["Doble XP", "Combiná dos vales disponibles en un mismo canje.", "✚", "Especiales"],
  ["Corte de pelo", "Un corte de pelo hecho por mí.", "✂", "Relax"],
  ["Café a la cama", "Tu café servido en la cama.", "☕", "Comida"],
  ["Zapatillas como nuevas", "Limpieza de un par de zapatillas.", "◉", "Favores"],
  ["Interior del auto", "Limpieza del interior del auto.", "◇", "Favores"],
  ["Burger Night", "Hamburguesas caseras a tu gusto.", "☻", "Comida"],
  ["Hoy juego a lo que vos digas", "Me sumo a jugar a lo que elijas, aunque no sea mi favorito.", "⌘", "Gaming"],
  ["Free Pass", "Un deseo razonable, posible y que nos venga bien a los dos.", "★", "Especiales"],
  ["Stop a mis quejas", "Un período libre de mis quejas. ¡Aprovechalo!", "⊘", "Especiales"],
  ["Salimos en 15", "Me preparo para salir en 15 minutos. Sin demoras.", "➜", "Experiencias"],
  ["Vale repetir", "Elegí un vale que ya usaste y volvé a canjearlo.", "↻", "Especiales"]
].map(([title, description, icon, category], index) => ({
  id: index + 1, title, description, icon, category
}));

const STORAGE_KEY = "chequera-v1";
const readSaved = () => {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return value && Array.isArray(value.used) ? value : { used: [], history: [] };
  } catch {
    return { used: [], history: [] };
  }
};

function App() {
  const [saved, setSaved] = useState(readSaved);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("Todos");
  const [dialog, setDialog] = useState(null);
  const [toast, setToast] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  }, [saved]);

  const usedSet = useMemo(() => new Set(saved.used), [saved.used]);
  const categories = ["Todos", ...new Set(initialVouchers.map(v => v.category))];
  const visible = initialVouchers.filter(v =>
    (filter === "Todos" || v.category === filter)
  );
  const availableCount = initialVouchers.filter(v => !usedSet.has(v.id)).length;

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2400);
  };

  const recordRedemption = (ids, label) => {
    const now = new Date().toISOString();
    setSaved(prev => ({
      used: [...new Set([...prev.used, ...ids])],
      history: [...prev.history, { ids, label, date: now }],
      canUndo: true
    }));
    setDialog(null);
    setSelected(null);
    notify("¡Canje registrado!");
  };

  const redeemSingle = (voucher) => {
    if (voucher.id === 15) {
      setDialog({ type: "double" });
      return;
    }
    if (voucher.id === 25) {
      setDialog({ type: "repeat" });
      return;
    }
    setDialog({ type: "confirm", voucher });
  };

  const confirmSingle = (voucher) => recordRedemption([voucher.id], voucher.title);

  const redeemDouble = (ids) => {
    if (ids.length !== 2) return;
    const titles = ids.map(id => initialVouchers.find(v => v.id === id).title);
    recordRedemption([...ids, 15], `Doble XP: ${titles.join(" + ")}`);
  };

  const repeatVoucher = (id) => {
    const voucher = initialVouchers.find(v => v.id === id);
    setSaved(prev => ({
      used: [...new Set([...prev.used.filter(usedId => usedId !== id), 25])],
      history: [...prev.history, { ids: [25], label: `Vale repetir: se habilitó ${voucher.title}`, date: new Date().toISOString() }],
      canUndo: true
    }));
    setDialog(null);
    setSelected(null);
    notify(`¡${voucher.title} vuelve a estar disponible!`);
  };

  const undoLast = () => {
  if (!saved.canUndo || !saved.history.length) return;

  setSaved(prev => {
    if (!prev.canUndo || !prev.history.length) return prev;

    const lastEntry = prev.history[prev.history.length - 1];

    return {
      ...prev,
      used: prev.used.filter(id => !lastEntry.ids.includes(id)),
      history: prev.history.slice(0, -1),
      canUndo: false
    };
  });

  notify("Se deshizo el último movimiento.");
};

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark">✦</div>
        <span>EDICIÓN ESPECIAL <b>· 2026</b></span>
        <button className="text-button" onClick={() => setDialog({ type: "history" })}>Historial</button>
      </header>

      <section className="hero">
        <p className="eyebrow">UN REGALO PENSADO CON AMOR</p>
        <h1>La chequera de <em>Martincito</em></h1>
        <p className="hero-copy">Pequeños permisos para hacer algo lindo.<br/>Elegí tu próximo vale.</p>
        <div className="stats">
          <div><strong>{availableCount}</strong><span>disponibles</span></div>
          <i />
          <div><strong>{saved.used.length}</strong><span>canjeados</span></div>
          <i />
          <div><strong>25</strong><span>en total</span></div>
        </div>
      </section>

      <section className="content">
        <div className="section-heading">
          <div><p className="eyebrow">TU COLECCIÓN</p><h2>Elegí un vale</h2></div>
          <span className="collection-count">01 — 25</span>
        </div>

        <div className="filters" aria-label="Filtrar vales">
          {categories.map(category => (
            <button key={category} className={filter === category ? "filter active" : "filter"} onClick={() => setFilter(category)}>{category}</button>
          ))}
        </div>

        <div className="voucher-grid">
          {visible.map(voucher => {
            const used = usedSet.has(voucher.id);
            return (
              <button key={voucher.id} className={`voucher-card ${used ? "is-used" : ""}`} onClick={() => setSelected(voucher)}>
                <div className="ticket-top"><span>VALE N.º {String(voucher.id).padStart(2, "0")}</span><span>{used ? "CANJEADO" : "SIN VENCIMIENTO"}</span></div>
                <div className="ticket-icon">{voucher.icon}</div>
                <div className="ticket-title">{voucher.title}</div>
                <p>{voucher.description}</p>
                <div className="ticket-bottom"><span>{voucher.category.toUpperCase()}</span><span>{used ? "✓ UTILIZADO" : "VER VALE ↗"}</span></div>
                {used && <div className="used-stamp">CANJEADO</div>}
              </button>
            );
          })}
        </div>
        <footer className="footer-note">Hecho especialmente para vos <span>♡</span></footer>
      </section>

      {selected && (
        <div className="overlay" onClick={() => setSelected(null)}>
          <section className="modal voucher-detail" onClick={e => e.stopPropagation()}>
            <button className="close" onClick={() => setSelected(null)} aria-label="Cerrar">×</button>
            <p className="eyebrow">VALE N.º {String(selected.id).padStart(2, "0")} · {selected.category.toUpperCase()}</p>
            <div className="detail-icon">{selected.icon}</div>
            <h2>{selected.title}</h2>
            <p className="detail-copy">{selected.description}</p>
            {usedSet.has(selected.id) && selected.id !== 15 && selected.id !== 24
              ? <div className="used-message">Este vale ya fue canjeado. ♡</div>
              : <button className="primary-button" onClick={() => redeemSingle(selected)}>
                  {selected.id === 15 ? "ELEGIR DOS VALES" : selected.id === 24 ? "ELEGIR UN VALE PARA REPETIR" : "CANJEAR ESTE VALE"}
                </button>}
            <p className="fine-print">Sin fecha de vencimiento · Canje sujeto a coordinación</p>
          </section>
        </div>
      )}

      {dialog && (
        <div className="overlay" onClick={() => setDialog(null)}>
          <section className="modal" onClick={e => e.stopPropagation()}>
            <button className="close" onClick={() => setDialog(null)} aria-label="Cerrar">×</button>
            {dialog.type === "confirm" && <>
              <p className="eyebrow">CONFIRMACIÓN DE CANJE</p><h2>¿Canjeamos<br/><em>{dialog.voucher.title}</em>?</h2>
              <p className="detail-copy">Este vale quedará marcado como utilizado.</p>
              <button className="primary-button" onClick={() => confirmSingle(dialog.voucher)}>SÍ, CANJEAR</button>
              <button className="secondary-button" onClick={() => setDialog(null)}>Mejor después</button>
            </>}
            {dialog.type === "double" && <DoublePicker usedSet={usedSet} onConfirm={redeemDouble} onCancel={() => setDialog(null)} />}
            {dialog.type === "repeat" && <RepeatPicker usedSet={usedSet} onConfirm={repeatVoucher} onCancel={() => setDialog(null)} />}
            {dialog.type === "history" && <div className="history-view">
              <p className="eyebrow">REGISTRO DE CANJES</p><h2>Historial</h2>
              {saved.history.length === 0 ? <p className="detail-copy">Todavía no hay vales canjeados.</p> : <ul>{[...saved.history].reverse().map((entry, i) => <li key={i}><b>{entry.label}</b><span>{new Date(entry.date).toLocaleString("es-AR", { dateStyle: "medium", timeStyle: "short" })}</span></li>)}</ul>}
              {saved.history.length > 0 && <button className="secondary-button" onClick={undoLast} disabled={!saved.canUndo}>Deshacer último movimiento</button>}
            </div>}
          </section>
        </div>
      )}

      {toast && <div className="toast">{toast}</div>}
      <div className="bottom-space" />
    </main>
  );
}

function DoublePicker({ usedSet, onConfirm, onCancel }) {
  const [chosen, setChosen] = useState([]);
  const candidates = initialVouchers.filter(v => ![15, 25].includes(v.id) && !usedSet.has(v.id));
  const toggle = id => setChosen(prev => prev.includes(id) ? prev.filter(x => x !== id) : prev.length < 2 ? [...prev, id] : prev);
  return <>
    <p className="eyebrow">BONUS ESPECIAL</p><h2>Doble <em>XP</em></h2>
    <p className="detail-copy">Elegí dos vales disponibles para combinar en un mismo canje.</p>
    <div className="picker-list">{candidates.map(v => <button key={v.id} className={chosen.includes(v.id) ? "pick selected" : "pick"} onClick={() => toggle(v.id)}><span>{v.title}</span><b>{chosen.includes(v.id) ? "✓" : "+"}</b></button>)}</div>
    <button className="primary-button" disabled={chosen.length !== 2} onClick={() => onConfirm(chosen)}>CANJEAR LOS DOS ({chosen.length}/2)</button>
    <button className="secondary-button" onClick={onCancel}>Cancelar</button>
  </>;
}

function RepeatPicker({ usedSet, onConfirm, onCancel }) {
  const [chosen, setChosen] = useState("");
  const candidates = initialVouchers.filter(v => ![15, 25].includes(v.id) && usedSet.has(v.id));
  return <>
    <p className="eyebrow">SEGUNDA OPORTUNIDAD</p><h2>Vale <em>repetir</em></h2>
    <p className="detail-copy">Elegí cuál de los vales ya utilizados querés volver a habilitar.</p>
    {candidates.length === 0 ? <p className="empty-state">Todavía no hay vales utilizados para repetir.</p> :
      <div className="picker-list">{candidates.map(v => <button key={v.id} className={chosen === String(v.id) ? "pick selected" : "pick"} onClick={() => setChosen(String(v.id))}><span>{v.title}</span><b>{chosen === String(v.id) ? "✓" : "↻"}</b></button>)}</div>}
    <button className="primary-button" disabled={!chosen} onClick={() => onConfirm(Number(chosen))}>HABILITAR REPETICIÓN</button>
    <button className="secondary-button" onClick={onCancel}>Cancelar</button>
  </>;
}

createRoot(document.getElementById("root")).render(<App />);