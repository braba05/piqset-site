// Vercel serverless function: stores the message in Supabase (insert-only anon key) and emails it via Resend when RESEND_API_KEY is set.
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://osmusvtlataczjjfygjc.supabase.co';
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || 'sb_publishable_XYmYwxvgIeiZNhK9LNSEUg_UiGI5R8L'; // public by design, RLS allows INSERT only
const TO = process.env.CONTACT_TO || 'plastikiq.office@gmail.com';
const FROM = process.env.CONTACT_FROM || 'piqset <onboarding@resend.dev>';

const clip = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

module.exports = async (req, res) => {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ ok: false }); }
  let b = req.body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  b = b || {};
  if (b.website) return res.status(200).json({ ok: true }); // honeypot: bots fill this, pretend success
  const d = {
    name: clip(b.name, 120), email: clip(b.email, 200), subject: clip(b.subject, 200) || null,
    message: clip(b.message, 5000), lang: clip(b.lang, 5) || null, source: clip(b.source, 200) || null
  };
  if (!d.name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(d.email) || !d.message) return res.status(400).json({ ok: false });

  let stored = false, emailed = false;
  try {
    const r = await fetch(SUPABASE_URL + '/rest/v1/site_contact_messages', {
      method: 'POST',
      headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
      body: JSON.stringify(d)
    });
    stored = r.ok;
  } catch (e) { /* handled below */ }

  if (process.env.RESEND_API_KEY) {
    try {
      const r = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          from: FROM, to: [TO], reply_to: d.email,
          subject: 'piqset.com: ' + (d.subject || 'new message') + ' (' + d.name + ')',
          html: '<p><b>' + esc(d.name) + '</b> &lt;' + esc(d.email) + '&gt;</p><p>' + esc(d.message).replace(/\n/g, '<br>') + '</p><p style="color:#667">Page: ' + esc(d.source || '') + ' · Lang: ' + esc(d.lang || '') + '</p>',
          text: d.name + ' <' + d.email + '>\n\n' + d.message + '\n\nPage: ' + (d.source || '') + ' Lang: ' + (d.lang || '')
        })
      });
      emailed = r.ok;
    } catch (e) { /* handled below */ }
  }

  if (!stored && !emailed) return res.status(502).json({ ok: false });
  return res.status(200).json({ ok: true });
};
