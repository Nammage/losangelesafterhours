// Vercel serverless function: receives the "Request my number" form.
//
// Every lead is written to the function logs (Vercel dashboard > Logs).
// To get leads somewhere useful, set LEAD_WEBHOOK_URL in the Vercel project's
// environment variables (a Slack incoming webhook, Zapier/Make hook, or your
// CRM's inbound URL). Each lead is POSTed there as JSON.

const FIELDS = ['name', 'business', 'phone', 'email', 'plan', 'areaCode', 'closesAt', 'notes'];

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body || {};

  // Honeypot: real visitors never fill the hidden "website" field.
  if (body.website) return res.status(200).json({ ok: true });

  const lead = {};
  for (const f of FIELDS) lead[f] = String(body[f] || '').trim().slice(0, 1000);

  if (!lead.name || !lead.business || !lead.phone || !/^\S+@\S+\.\S+$/.test(lead.email)) {
    return res.status(400).json({ error: 'Name, business, phone and a valid email are required.' });
  }

  lead.receivedAt = new Date().toISOString();
  console.log('NEW_LEAD', JSON.stringify(lead));

  const hook = process.env.LEAD_WEBHOOK_URL;
  if (hook) {
    try {
      const r = await fetch(hook, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: `New LosAngelesAfterHours lead: ${lead.name}, ${lead.business}, ${lead.phone}, ${lead.email} (plan ${lead.plan}, area code ${lead.areaCode}, closes ${lead.closesAt})`,
          ...lead,
        }),
      });
      if (!r.ok) throw new Error(`Webhook responded ${r.status}`);
    } catch (err) {
      console.error('LEAD_WEBHOOK_FAILED', err.message);
      return res.status(502).json({ error: 'Could not deliver the request.' });
    }
  }

  return res.status(200).json({ ok: true });
};

function safeParse(s) {
  try { return JSON.parse(s); } catch { return {}; }
}
