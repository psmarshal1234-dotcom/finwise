export default async function handler(req, res) {
  const symbols = (req.query.symbols || "").split(",").filter(Boolean).slice(0, 20);
  const out = {};
  await Promise.all(symbols.map(async function (s) {
    try {
      const url = "https://query1.finance.yahoo.com/v8/finance/chart/" +
        encodeURIComponent(s) + "?interval=1d&range=1mo";
      const r = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
      const j = await r.json();
      const m = j.chart.result[0];
      const closes = m.indicators.quote[0].close.filter(function (v) { return v != null; });
      out[s] = { price: m.meta.regularMarketPrice, closes: closes };
    } catch (e) {}
  }));
  res.setHeader("Cache-Control", "s-maxage=30");
  res.status(200).json(out);
}