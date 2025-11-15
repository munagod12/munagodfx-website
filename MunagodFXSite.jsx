import React, { useState } from "react";

export default function MunagodFXSite() {
  const [route, setRoute] = useState("home");
  const [selectedPrice, setSelectedPrice] = useState(150);
  const [email, setEmail] = useState("");
  const [checkoutUrl, setCheckoutUrl] = useState("");

  const wallet = {
    BTC: "bc1qllxqxk7aamnqgvcqk8nsmf2ta5tvhslahj4avp",
    ETH: "0x97654234953Fb78D1a5C234E39677938453C6D5C",
    USDT: "0xe7D241Ce9A5c80968D3855Af4bbC88e5e846EEd7",
  };

  async function startPayment(e) {
    e.preventDefault();
    if (!email) return alert("Please enter your email (we will send license after payment).");
    const payload = {
      price_amount: selectedPrice,
      price_currency: "usd",
      pay_currency: "usdttrc20",
      order_description: "Munagod FX - " + selectedPrice,
      customer_email: email,
      ipn_callback_url: window.location.origin.replace("http://", "https://") + "/api/ipn"
    };
    try {
      const res = await fetch("/api/create-payment", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data && data.invoice_url) {
        setCheckoutUrl(data.invoice_url);
        window.open(data.invoice_url, "_blank");
        alert("Checkout opened in a new tab. Complete payment, then return here.");
      } else {
        alert("Failed to create checkout. See console.");
        console.error(data);
      }
    } catch (err) {
      console.error(err);
      alert("Error creating payment. See console.");
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white font-sans">
      <header className="max-w-5xl mx-auto p-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Munagod FX</h1>
        <nav className="space-x-4">
          <button onClick={() => setRoute("home")} className="hover:underline">Home</button>
          <button onClick={() => setRoute("about")} className="hover:underline">About</button>
          <button onClick={() => setRoute("buy")} className="hover:underline">Buy</button>
        </nav>
      </header>

      <main className="max-w-5xl mx-auto p-6">
        {route === "home" && (
          <section className="bg-white/5 rounded-2xl p-8 shadow-lg">
            <h2 className="text-3xl font-semibold">Munagod FX — MT5 EA for Volatility 21s</h2>
            <p className="mt-4 text-slate-200">Automated trading for Volatility 21's on MetaTrader 5. Designed to be lightweight, reliable and easy to run — just load the EA on a VPS and let it trade.</p>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-white/3 rounded-lg">
                <h3 className="font-bold">Platform</h3>
                <p>MetaTrader 5 (MT5)</p>
              </div>
              <div className="p-4 bg-white/3 rounded-lg">
                <h3 className="font-bold">Price</h3>
                <p>$100 — $200 (choose on Buy page)</p>
              </div>
              <div className="p-4 bg-white/3 rounded-lg">
                <h3 className="font-bold">Payment</h3>
                <p>NOWPayments (recommended for Nigeria) — BTC / ETH / USDT TRC20</p>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-4">
              <button onClick={() => setRoute("buy")} className="px-4 py-2 rounded-xl bg-amber-500 text-slate-800 font-semibold">Buy Munagod FX</button>
              <a className="underline" href="#about" onClick={() => setRoute("about")}>Learn more</a>
            </div>
          </section>
        )}

        {route === "about" && (
          <section className="bg-white/5 rounded-2xl p-8 shadow-lg">
            <h2 className="text-2xl font-semibold">About Munagod FX</h2>
            <p className="mt-4 text-slate-200">Munagod FX is an automated expert advisor built specifically for trading the Volatility 21 instrument on MT5. The EA focuses on controlled entries and defined risk per trade. It is supplied as a compiled MT5 file and includes a short setup guide.</p>

            <h3 className="mt-6 font-semibold">What you get</h3>
            <ul className="list-disc ml-6 mt-2 text-slate-200">
              <li>Compiled MT5 EA (ex5) — ready to install</li>
              <li>Short PDF setup guide for a VPS + MT5</li>
              <li>Licensing: single-user activation (manual verification)</li>
            </ul>

            <h3 className="mt-6 font-semibold">Support</h3>
            <p className="text-slate-200">After purchase, contact <strong>@YourTelegram</strong> for setup help or troubleshooting. Consider running the EA on a low-latency VPS for best results.</p>
          </section>
        )}

        {route === "buy" && (
          <section className="bg-white/5 rounded-2xl p-8 shadow-lg">
            <h2 className="text-2xl font-semibold">Buy Munagod FX</h2>
            <p className="mt-2 text-slate-200">Choose an amount and pay with crypto. After sending the funds, paste the transaction hash (txid) and your email below so we can verify and provide the download link.</p>

            <div className="mt-6 grid md:grid-cols-2 gap-6">
              <div className="p-4 bg-white/6 rounded-lg">
                <h3 className="font-semibold">Select price</h3>
                <select value={selectedPrice} onChange={e => setSelectedPrice(Number(e.target.value))} className="mt-2 p-2 rounded-md text-slate-800 w-full">
                  <option value={100}>$100 — Basic</option>
                  <option value={150}>$150 — Standard</option>
                  <option value={200}>$200 — Pro</option>
                </select>

                <h3 className="mt-4 font-semibold">Payment (NOWPayments)</h3>
                <p className="text-slate-200 mt-2">We create a secure NOWPayments invoice for you. Enter your email so we can deliver your license after payment.</p>
                <ul className="mt-2 text-slate-200">
                  <li><strong>BTC:</strong> {wallet.BTC}</li>
                  <li><strong>ETH:</strong> {wallet.ETH}</li>
                  <li><strong>USDT (TRC20/ERC20):</strong> {wallet.USDT}</li>
                </ul>
              </div>

              <div className="p-4 bg-white/6 rounded-lg">
                <h3 className="font-semibold">Start payment</h3>
                <form onSubmit={startPayment} className="mt-2 space-y-3">
                  <div>
                    <label className="block text-sm text-slate-300">Email</label>
                    <input value={email} onChange={e => setEmail(e.target.value)} className="w-full p-2 rounded-md text-slate-800" placeholder="you@example.com" />
                  </div>

                  <button type="submit" className="mt-2 px-4 py-2 rounded-lg bg-emerald-500 text-slate-900 font-semibold">Pay with NOWPayments</button>
                </form>

              </div>
            </div>

            <div className="mt-6 text-sm text-slate-400">
              <p><strong>Security note:</strong> The current site creates invoices server-side and uses IPN webhooks to confirm payment. You must add NOWPayments keys to Vercel for it to work.</p>
            </div>
          </section>
        )}
      </main>

      <footer className="max-w-5xl mx-auto p-6 text-center text-slate-400">
        <p>© {new Date().getFullYear()} Munagod FX — Built for MT5 • Contact: @YourTelegram</p>
      </footer>
    </div>
  );
}
