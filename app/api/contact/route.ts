import nodemailer from "nodemailer";
import { customerMail, teamMail } from "@/lib/contactEmails";
import { CONTACT_SERVICES } from "@/lib/data";
import { SITE, SITE_URL } from "@/lib/site";

/**
 * Contact form → email.
 * Needs SMTP_USER and SMTP_PASS (the mailbox that sends); see .env.example for the rest.
 */

const MAX = { firstName: 80, lastName: 80, email: 160, phone: 40, service: 80, message: 4000 };

const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(req: Request) {
  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("Invalid request.", 400);
  }

  // honeypot: people never see this field, spam bots fill it in
  if (form.get("website")) return Response.json({ ok: true });

  const read = (key: keyof typeof MAX) => String(form.get(key) ?? "").trim().slice(0, MAX[key]);
  const oneLine = (key: keyof typeof MAX) => read(key).replace(/[\r\n]+/g, " ");

  const firstName = oneLine("firstName");
  const lastName = oneLine("lastName");
  const email = oneLine("email");
  const phone = oneLine("phone");
  const service = CONTACT_SERVICES.includes(oneLine("service")) ? oneLine("service") : "";
  const message = read("message");

  if (!firstName || !lastName || !phone || !service || !message) return fail("Please fill in all the fields.", 400);
  if (!/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(email)) return fail("Please enter a valid email address.", 400);
  if (phone.replace(/\D/g, "").length < 7) return fail("Please enter a valid phone number.", 400);

  const { SMTP_HOST = "smtp.hostinger.com", SMTP_PORT = "465", SMTP_USER, SMTP_PASS, CONTACT_TO = SITE.email } = process.env;
  if (!SMTP_USER || !SMTP_PASS) {
    console.error("[contact] SMTP_USER / SMTP_PASS are not set — enquiry was not sent");
    return fail(`We couldn't send your message. Please email us at ${SITE.email}.`, 500);
  }

  const name = `${firstName} ${lastName}`.trim();
  const port = Number(SMTP_PORT);

  const transport = nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });

  const brand = { name: SITE.name, shortName: SITE.shortName, email: CONTACT_TO, url: SITE_URL };

  try {
    await transport.sendMail({
      from: { name: `${SITE.shortName} Website`, address: SMTP_USER },
      to: CONTACT_TO,
      replyTo: { name, address: email },
      ...teamMail(brand, { name, email, phone, service, message }),
    });
  } catch (err) {
    console.error("[contact] sending failed:", err);
    return fail(`We couldn't send your message. Please email us at ${SITE.email}.`, 502);
  }

  // confirmation to the visitor. The enquiry has already reached us, so a failure here is only logged.
  try {
    await transport.sendMail({
      from: { name: SITE.name, address: SMTP_USER },
      to: email,
      replyTo: CONTACT_TO,
      ...customerMail(brand, { firstName, service }),
      headers: { "Auto-Submitted": "auto-replied" }, // keeps out-of-office bots from answering back
    });
  } catch (err) {
    console.error("[contact] confirmation mail failed:", err);
  }

  return Response.json({ ok: true });
}
