import { NextResponse } from "next/server";
import { contactData } from "@/data/sections/contact";
import { socialData } from "@/data/social";

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, service, budget, message } = body ?? {};

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof service !== "string" ||
      typeof message !== "string" ||
      name.trim().length < 2 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
      service.trim().length === 0 ||
      message.trim().length < 10
    ) {
      return NextResponse.json({ error: "Invalid contact form submission." }, { status: 400 });
    }

    const apiKey = process.env.RESEND_API_KEY;
    const to = socialData.email.address;
    if (!apiKey) {
      return NextResponse.json(
        { error: contactData.notConfigured },
        { status: 503 },
      );
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.RESEND_FROM_EMAIL || `Portfolio <${socialData.email.address}>`,
        to: [to],
        reply_to: email,
        subject: `Portfolio enquiry — ${service}`,
        html: `
          <h2>New portfolio enquiry</h2>
          <p><strong>Name:</strong> ${escapeHtml(name)}</p>
          <p><strong>Email:</strong> ${escapeHtml(email)}</p>
          <p><strong>Service:</strong> ${escapeHtml(service)}</p>
          <p><strong>Budget:</strong> ${escapeHtml(String(budget || "Let's discuss"))}</p>
          <p><strong>Message:</strong><br/>${escapeHtml(message).replace(/\n/g, "<br/>")}</p>
        `,
      }),
    });

    if (!response.ok) {
      const details = await response.text();
      console.error("Resend contact delivery failed:", details);
      return NextResponse.json(
        { error: contactData.deliveryFailed },
        { status: 502 },
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Contact API error:", error);
    return NextResponse.json({ error: contactData.deliveryError }, { status: 500 });
  }
}
