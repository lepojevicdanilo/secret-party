"use client";

import Link from "next/link";
import { useState } from "react";
import { formatDin } from "@/lib/orderTotal";

const drinks = [
  { name: "Coca-Cola", price: 300, quantity: 2 },
  { name: "Heineken", price: 450, quantity: 2 },
  { name: "Jelen", price: 400, quantity: 1 }
];

// Decorative sample only. It contains no account number or payment payload.
function SampleCode() {
  const size = 25;
  const finder = (x, y, ox, oy) => {
    const dx = x - ox, dy = y - oy;
    if (dx < 0 || dy < 0 || dx > 6 || dy > 6) return null;
    return dx === 0 || dy === 0 || dx === 6 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
  };
  const cells = [];
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const marks = [finder(x,y,0,0), finder(x,y,size-7,0), finder(x,y,0,size-7)];
    const marked = marks.find(value => value !== null);
    const filled = marked ?? (((x * 19 + y * 31 + x * y * 7 + (x ^ y) * 13) % 11) < 5);
    if (filled) cells.push(<rect key={x + ":" + y} x={x+2} y={y+2} width="1" height="1" />);
  }
  return (
    <div className="demo-code">
      <svg viewBox="0 0 29 29" aria-hidden="true" shapeRendering="crispEdges">{cells}</svg>
      <span>DEMO</span>
    </div>
  );
}

export default function DemoIps() {
  const [paid, setPaid] = useState(false);
  const total = drinks.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <main className="ips-demo">
      <div className="ips-demo-wrap">
        <Link href="/" className="demo-back">Secret Party</Link>
        <div className="demo-heading">
          <p className="board-eyebrow">Probni prikaz</p>
          <h1>IPS plaćanje</h1>
          <p>Primer kako bi gost video i platio račun stola.</p>
        </div>
        <div className="demo-layout">
          <section className="demo-bill">
            <div className="demo-bill-header"><div><p>Račun stola</p><h2>Sto 12</h2></div><span className={paid ? "demo-state paid" : "demo-state"}>{paid ? "Plaćeno" : "Na čekanju"}</span></div>
            <div className="demo-lines">{drinks.map(item => (
              <div key={item.name}><span>{item.quantity} × {item.name}</span><strong>{formatDin(item.price * item.quantity)}</strong></div>
            ))}</div>
            <div className="demo-total"><span>Ukupno</span><strong>{formatDin(total)}</strong></div>
          </section>
          <section className="demo-payment" aria-live="polite">
            {paid ? (
              <div className="demo-success"><div className="demo-check">✓</div><h2>Uplata potvrđena</h2><p>Simulacija je završena. Novac nije prebačen.</p><button onClick={() => setPaid(false)}>Ponovi prikaz</button></div>
            ) : (
              <>
                <p className="board-eyebrow">Način plaćanja</p>
                <h2>IPS QR</h2>
                <SampleCode />
                <p>Skeniranje bi otvorilo nalog u aplikaciji mobilnog bankarstva. Ovaj kod je samo ilustracija.</p>
                <button onClick={() => setPaid(true)}>Simuliraj potvrdu</button>
              </>
            )}
          </section>
        </div>
        <p className="demo-disclaimer">DEMO · Bez stvarne naplate i bez bankovnog računa.</p>
      </div>
    </main>
  );
}
