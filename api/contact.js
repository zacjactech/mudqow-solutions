// Vercel Serverless Function for Direct Contact Emails (ready for Resend / Cloudflare Email Worker)
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const { name, email, message } = req.body || {};
  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required' });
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
      from: process.env.STUDIO_FROM_EMAIL || 'MUDQOW Contact <onboarding@resend.dev>',
      to: [targetEmail],
      reply_to: email,
      subject: `Studio Inquiry from ${name}`,
      text: `From: ${name} <${email}>\n\n${message}`,
    }),
  });
  if (!resp.ok) {
    return res.status(502).json({ error: 'Email relay failed' });
  }

  return res.status(200).json({ ok: true, routedTo: targetEmail });
}
