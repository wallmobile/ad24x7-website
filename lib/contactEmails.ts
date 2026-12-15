/**
 * The two contact-form emails: the enquiry to the team and the confirmation to the visitor.
 * Email clients ignore most modern CSS, so the layout is tables with inline styles.
 */

type Brand = { name: string; shortName: string; email: string; url: string };
export type Enquiry = { name: string; email: string; phone: string; service: string; message: string };
export type Mail = { subject: string; text: string; html: string };

const HOURS = "Mon – Sat, 10 AM – 7 PM IST";
const FONT = "font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const button = (href: string, label: string, solid = true) =>
  `<a href="${esc(href)}" style="display:inline-block;margin:0 8px 10px 0;padding:12px 24px;border-radius:999px;border:1px solid ${solid ? "#1d6696" : "#cfdbe6"};background:${solid ? "#1d6696" : "#ffffff"};color:${solid ? "#ffffff" : "#0a0c10"};${FONT}font-size:14px;font-weight:600;text-decoration:none;">${label}</a>`;

/** header band, white body and footer shared by both mails */
function layout(brand: Brand, o: { preview: string; kicker: string; title: string; body: string; footer: string }) {
  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(o.title)}</title></head>
<body style="margin:0;padding:0;background:#eef3f8;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(o.preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef3f8;">
<tr><td align="center" style="padding:28px 14px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:20px;overflow:hidden;">
    <tr><td bgcolor="#1d6696" style="background:#1d6696;background-image:linear-gradient(135deg,#5aaee0 0%,#2273a8 45%,#0b2f4a 100%);padding:30px 32px 32px;">
      <p style="margin:0 0 22px;${FONT}font-size:20px;font-weight:700;color:#ffffff;">Ad24<span style="color:#bfe3fa;">×</span>7 <span style="font-weight:400;font-size:13px;color:#d6ecfa;">Technologies</span></p>
      <p style="margin:0 0 6px;${FONT}font-size:12px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#bfe3fa;">${esc(o.kicker)}</p>
      <h1 style="margin:0;${FONT}font-size:26px;line-height:1.25;font-weight:700;color:#ffffff;">${esc(o.title)}</h1>
    </td></tr>
    <tr><td style="padding:30px 32px 24px;${FONT}font-size:15px;line-height:1.65;color:#33404d;">${o.body}</td></tr>
    <tr><td style="padding:20px 32px 26px;background:#f7fafc;border-top:1px solid #e8edf2;${FONT}font-size:12.5px;line-height:1.6;color:#6b7682;">${o.footer}</td></tr>
  </table>
</td></tr>
</table>
</body>
</html>`;
}

const footerFor = (brand: Brand) =>
  `<strong style="color:#0a0c10;">${esc(brand.name)}</strong><br>Strategy. Creativity. Results.<br>
<a href="mailto:${esc(brand.email)}" style="color:#1d6696;text-decoration:none;">${esc(brand.email)}</a> &nbsp;·&nbsp;
<a href="${esc(brand.url)}" style="color:#1d6696;text-decoration:none;">${esc(brand.url.replace(/^https?:\/\//, ""))}</a><br>${HOURS}`;

/** to the team: every detail, with one-tap reply and call */
export function teamMail(brand: Brand, q: Enquiry): Mail {
  const row = (label: string, value: string) =>
    `<tr><td style="padding:11px 0;border-bottom:1px solid #e8edf2;width:110px;vertical-align:top;font-size:13px;color:#6b7682;">${label}</td><td style="padding:11px 0;border-bottom:1px solid #e8edf2;font-weight:600;color:#0a0c10;word-break:break-word;">${value}</td></tr>`;
  const tel = q.phone.replace(/[^\d+]/g, "");

  const body = `<p style="margin:0 0 14px;">A new enquiry has arrived from the website contact form.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="${FONT}font-size:15px;">
${row("Name", esc(q.name))}
${row("Email", `<a href="mailto:${esc(q.email)}" style="color:#1d6696;text-decoration:none;">${esc(q.email)}</a>`)}
${row("Phone", `<a href="tel:${esc(tel)}" style="color:#1d6696;text-decoration:none;">${esc(q.phone)}</a>`)}
${row("Service", esc(q.service))}
</table>
<p style="margin:22px 0 8px;font-size:13px;color:#6b7682;">Project details</p>
<div style="margin:0 0 24px;padding:16px 18px;border-radius:14px;background:#f2f8fc;border-left:4px solid #297fb1;color:#0a0c10;white-space:pre-wrap;word-break:break-word;">${esc(q.message)}</div>
${button(`mailto:${q.email}?subject=${encodeURIComponent(`Re: your ${q.service} enquiry`)}`, "Reply by email")}${button(`tel:${tel}`, "Call now", false)}`;

  return {
    subject: `New enquiry from ${q.name} — ${q.service}`,
    text: [`Name: ${q.name}`, `Email: ${q.email}`, `Phone: ${q.phone}`, `Service: ${q.service}`, "", q.message].join("\n"),
    html: layout(brand, {
      preview: `${q.name} is interested in ${q.service}`,
      kicker: "New website enquiry",
      title: `${q.name} wants to talk about ${q.service}`,
      body,
      footer: "Sent by the contact form on your website. Replying to this email goes straight to the customer.",
    }),
  };
}

/**
 * To the visitor. Anyone can type any address into the form, so this mail never repeats their free text
 * (it could be used to send spam from our mailbox); the name is used only when it is plain letters.
 */
export function customerMail(brand: Brand, q: Pick<Enquiry, "service"> & { firstName: string }): Mail {
  const plain = /^[\p{L}\p{M} .'-]{1,40}$/u.test(q.firstName) && !/\.\S/.test(q.firstName);
  const greeting = plain ? q.firstName : "there";
  const steps = [
    ["We review your enquiry", "A specialist reads your requirements and looks at your business."],
    ["We get in touch", `You'll hear from us within 4–8 business hours (${HOURS}).`],
    ["You get a growth plan", "We suggest a clear strategy, timeline and budget that fits your goals."],
  ];

  const body = `<p style="margin:0 0 14px;font-size:16px;color:#0a0c10;">Hi ${esc(greeting)},</p>
<p style="margin:0 0 22px;">Thank you for reaching out to <strong style="color:#0a0c10;">${esc(brand.name)}</strong>. We've received your enquiry about <strong style="color:#1d6696;">${esc(q.service)}</strong> and it's now with our team.</p>
<p style="margin:0 0 12px;font-weight:700;color:#0a0c10;">What happens next</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 22px;${FONT}font-size:14px;line-height:1.55;">
${steps
  .map(
    ([title, text], i) =>
      `<tr><td width="44" style="padding:0 0 14px;vertical-align:top;"><div style="width:30px;height:30px;line-height:30px;border-radius:50%;background:#e3f2fc;color:#1d6696;font-weight:700;text-align:center;">${i + 1}</div></td><td style="padding:3px 0 14px;vertical-align:top;"><strong style="color:#0a0c10;">${title}</strong><br><span style="color:#4d5866;">${text}</span></td></tr>`,
  )
  .join("\n")}
</table>
<p style="margin:0 0 22px;">Want to share more details, references or files? Just reply to this email.</p>
${button(`${brand.url}/blog`, "Read our latest insights")}
<p style="margin:14px 0 0;">Warm regards,<br><strong style="color:#0a0c10;">Team ${esc(brand.shortName)}</strong></p>`;

  return {
    subject: `Thanks for contacting ${brand.shortName} — we've received your enquiry`,
    text: [
      `Hi ${greeting},`,
      "",
      `Thank you for reaching out to ${brand.name}. We've received your enquiry about ${q.service}.`,
      "",
      "What happens next:",
      ...steps.map(([title, text], i) => `${i + 1}. ${title} - ${text}`),
      "",
      "Want to share more details? Just reply to this email.",
      "",
      "Warm regards,",
      `Team ${brand.shortName}`,
      brand.url,
    ].join("\n"),
    html: layout(brand, {
      preview: "We'll get back to you within 4–8 business hours.",
      kicker: "Enquiry received",
      title: "Thank you, we've got your message!",
      body,
      footer: `${footerFor(brand)}<br><br>You're receiving this because this email address was entered in the contact form on our website.`,
    }),
  };
}
