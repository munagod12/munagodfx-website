/* Express NOWPayments integration (deployment-ready).
Env vars required:
- NOW_API_KEY
- NOW_IPN_SECRET
Do NOT store keys in code. Add them in Vercel env vars.
*/
const express = require('express');
const fetch = require('node-fetch');
const crypto = require('crypto');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(bodyParser.json({
  verify: function (req, res, buf) { req.rawBody = buf.toString(); }
}));

const NOW_API_KEY = process.env.NOW_API_KEY || 'REPLACE_ME';
const NOW_IPN_SECRET = process.env.NOW_IPN_SECRET || 'REPLACE_ME';
const LICENSE_FILE = path.join(__dirname, 'licenses.json');
if (!fs.existsSync(LICENSE_FILE)) fs.writeFileSync(LICENSE_FILE, JSON.stringify([]));

function createLicense(){
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let k = "";
  for (let i=0;i<16;i++) k += chars[Math.floor(Math.random()*chars.length)];
  return k.match(/.{1,4}/g).join('-');
}

app.post('/api/create-payment', async (req, res) => {
  const { price_amount, price_currency, pay_currency, order_description, customer_email, ipn_callback_url } = req.body;
  if (!price_amount || !price_currency || !pay_currency || !customer_email || !ipn_callback_url) {
    return res.status(400).json({ error: 'missing fields' });
  }
  try {
    const payload = {
      price_amount: price_amount,
      price_currency: price_currency,
      pay_currency: pay_currency,
      ipn_callback_url: ipn_callback_url,
      order_id: 'order-' + Date.now(),
      order_description: order_description || 'Munagod FX purchase',
      customer_email: customer_email
    };
    const r = await fetch('https://api.nowpayments.io/v1/payment', {
      method: 'POST',
      headers: {
        'x-api-key': NOW_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    const data = await r.json();
    return res.json(data);
  } catch (err) {
    console.error('create-payment error', err);
    return res.status(500).json({ error: 'nowpayments create error' });
  }
});

app.post('/api/ipn', (req, res) => {
  const signature = req.headers['x-nowpayments-signature'] || req.headers['x-nowpayments-sig'] || '';
  const raw = req.rawBody || JSON.stringify(req.body);
  const hmac = crypto.createHmac('sha512', NOW_IPN_SECRET).update(raw).digest('hex');
  if (!signature || signature !== hmac) {
    console.warn('Invalid IPN signature', signature, hmac);
    return res.status(400).send('invalid signature');
  }
  const ipn = req.body;
  if (ipn && (ipn.status === 'finished' || ipn.status === 'confirm' || ipn.status === 'confirmed')) {
    const license = createLicense();
    const licenses = JSON.parse(fs.readFileSync(LICENSE_FILE));
    licenses.push({ license, ipn, created: new Date().toISOString() });
    fs.writeFileSync(LICENSE_FILE, JSON.stringify(licenses, null, 2));
    console.log('Issued license', license);
  } else {
    console.log('IPN received (non-final):', ipn.status);
  }
  res.send('ok');
});

app.get('/api/licenses', (req, res) => {
  const licenses = JSON.parse(fs.readFileSync(LICENSE_FILE));
  res.json(licenses);
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log('NowPayments server listening on port', PORT));
