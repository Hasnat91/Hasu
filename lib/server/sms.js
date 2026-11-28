// ShareWardrobe BD - SMS module (Alpha SMS, https://api.sms.net.bd)
// Server-side ONLY. The API key must come from an environment variable, never from the browser or git.
// Needs Node 18+ (built-in fetch). Add to .env on the VPS:  ALPHA_SMS_API_KEY=...   (optional) ALPHA_SMS_SENDER_ID=...

const BASE = 'https://api.sms.net.bd';
const KEY = () => { const k = process.env.ALPHA_SMS_API_KEY; if (!k) throw new Error('ALPHA_SMS_API_KEY is not set'); return k; };

// Bangladesh mobile 01XXXXXXXXX -> 8801XXXXXXXXX
const toIntl = (ph) => { const p = String(ph).replace(/\D/g, ''); if (/^01\d{9}$/.test(p)) return '88' + p; if (/^8801\d{9}$/.test(p)) return p; throw new Error('Invalid BD mobile number'); };

const ERR = { 400: 'Missing or invalid parameter', 403: 'No permission', 405: 'Authorization required', 409: 'Server error at Alpha SMS', 410: 'Account expired', 412: 'Invalid schedule', 413: 'Invalid Sender ID', 414: 'Message is empty', 415: 'Message too long', 416: 'No valid number', 417: 'Insufficient balance', 420: 'Content blocked', 421: 'Only registered number allowed until first recharge' };

// Core send. Returns { ok, requestId, error }. Never throws for gateway errors, so a failed SMS cannot break an order.
async function sendSms(phone, msg, opts = {}) {
  try {
    const body = new URLSearchParams({ api_key: KEY(), to: toIntl(phone), msg });
    if (process.env.ALPHA_SMS_SENDER_ID) body.set('sender_id', process.env.ALPHA_SMS_SENDER_ID);
    if (opts.schedule) body.set('schedule', opts.schedule); // 'Y-m-d H:i:s'
    const r = await fetch(BASE + '/sendsms', { method: 'POST', body });
    const j = await r.json();
    if (j.error === 0) return { ok: true, requestId: j.data && j.data.request_id };
    return { ok: false, error: j.error, reason: ERR[j.error] || j.msg };
  } catch (e) { return { ok: false, error: 'exception', reason: e.message }; }
}

async function deliveryReport(requestId) { const r = await fetch(`${BASE}/report/request/${requestId}/?api_key=${encodeURIComponent(KEY())}`); return r.json(); }
async function balance() { const r = await fetch(`${BASE}/user/balance/?api_key=${encodeURIComponent(KEY())}`); return r.json(); }

// The only 3 SMS types in the product. Keep texts short and English (Bangla/Unicode SMS = 70 chars per part, costs more).
const sendOtp = (phone, code, reset = false) => sendSms(phone, `ShareWardrobe: Your ${reset ? 'password reset ' : ''}OTP is ${code}. Do not share it with anyone.`);
const orderPlacedBuyer = (phone, o) => sendSms(phone, `ShareWardrobe: Order #${o.id} confirmed. Paid Tk ${o.paidNow}. Track it in your Orders.`);
const orderPlacedSeller = (phone, o, itemNames) => sendSms(phone, `ShareWardrobe: New order #${o.id} for ${itemNames.join(', ')}. Keep it ready for pickup.`);

module.exports = { sendSms, sendOtp, orderPlacedBuyer, orderPlacedSeller, deliveryReport, balance, toIntl };

/* How to use in the order flow (after payment is confirmed):
     await sms.orderPlacedBuyer(order.buyerPhone, order);
     for (const [sellerPhone, names] of groupBySeller(order.lines)) await sms.orderPlacedSeller(sellerPhone, order, names);
   OTP: generate a random 4-digit code, store a HASH with a 5-minute expiry and max 5 attempts, then await sms.sendOtp(phone, code).
   Rate-limit OTP sends (e.g. 3 per phone per 10 minutes) so nobody can drain the SMS balance. */
