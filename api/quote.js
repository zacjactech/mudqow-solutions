// Vercel Serverless Function for Quote Emails (ready for Resend / Cloudflare Email Worker)
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const { service, qty, speed, email, notes } = req.body || {};
  if (!service) {
    return res.status(400).json({ error: 'Service is required' });
  }
  const targetEmail = process.env.STUDIO_TO_EMAIL || 'hello@mudqowsolutions.com';

  // Without a relay key the request would be silently dropped; return an error
  // so the site falls back to opening the visitor's email app instead.
  if (!process.env.RESEND_API_KEY) {
    return res.status(503).json({ error: 'Email relay is not configured' });
  }

  const resp = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.STUDIO_FROM_EMAIL || 'MUDQOW Desk <onboarding@resend.dev>',
      to: [targetEmail],
      reply_to: email || undefined,
      subject: `New Quote Request: ${service}`,
      text: `Service: ${service}\nQuantity: ${qty || 1}\nTurnaround: ${speed || 'Same day'}\nReply Email: ${email || 'N/A'}\nNotes: ${notes || 'None'}`,
    }),
  });
  if (!resp.ok) {
    return res.status(502).json({ error: 'Email relay failed' });
  }

  return res.status(200).json({ ok: true, routedTo: targetEmail });
}
