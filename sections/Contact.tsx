"use client";

import { useLayoutEffect, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Briefcase, Mail, MessageSquare, User } from "lucide-react";
import { contactData } from "@/data/sections/contact";
import { socialData } from "@/data/social";
import { SocialIcon, SocialLinks } from "@/components/SocialLinks";

type FormErrors = Partial<Record<"name" | "email" | "service" | "message", string>>;
type ContactSubmission = {
  name: string;
  email: string;
  service: string;
  message: string;
};

/** Contact copy and social links are editable in data/sections/contact.ts and data/social.ts. */
export function Contact() {
  const sectionRef = useRef<HTMLElement>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [sending, setSending] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [whatsappReady, setWhatsappReady] = useState(false);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const context = gsap.context(() => {
      gsap.fromTo(
        [".contact-header", ".contact-grid"],
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.14,
          ease: "power3.out",
          scrollTrigger: { trigger: section, start: "top 82%", once: true },
        },
      );
    }, section);

    return () => context.revert();
  }, []);

  useLayoutEffect(() => {
    const successPanel = sectionRef.current?.querySelector(".contact-success");
    if (
      !success ||
      !successPanel ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const animation = gsap.fromTo(
      successPanel,
      { opacity: 0, scale: 0.92, y: 18 },
      { opacity: 1, scale: 1, y: 0, duration: 0.65, ease: "back.out(1.7)" },
    );
    return () => {
      animation.kill();
    };
  }, [success]);

  const validate = (form: HTMLFormElement): ContactSubmission | null => {
    const formData = new FormData(form);
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const service = String(formData.get("service") ?? "").trim();
    const message = String(formData.get("message") ?? "").trim();

    const nextErrors: FormErrors = {};
    if (name.length < 2) nextErrors.name = contactData.validation.name;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) nextErrors.email = contactData.validation.email;
    if (!service) nextErrors.service = contactData.validation.service;
    if (message.length < 10) nextErrors.message = contactData.validation.message;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return null;

    return { name, email, service, message };
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const submission = validate(form);
    if (!submission) return;

    setSending(true);
    setErrorMessage("");
    setWhatsappReady(false);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submission),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || contactData.notConfigured);
      setSuccess(true);
      form.reset();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : contactData.notConfigured);
    } finally {
      setSending(false);
    }
  };

  const sendViaWhatsApp = (form: HTMLFormElement) => {
    const submission = validate(form);
    if (!submission) return;

    const message = [
      `${contactData.fields.name}: ${submission.name}`,
      `${contactData.fields.email}: ${submission.email}`,
      `${contactData.fields.service}: ${submission.service}`,
      "",
      `${contactData.fields.message}:`,
      submission.message,
    ].join("\n");
    const url = `${socialData.whatsapp.href}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setErrorMessage("");
    setWhatsappReady(true);
  };

  return (
    <section
      id={contactData.id}
      ref={sectionRef}
      className="contact-section"
      aria-labelledby="contact-title"
    >
      <div className="contact-shell">
        <header className="contact-header">
          <h2 id="contact-title" className="contact-heading">{contactData.heading}</h2>
          <p className="contact-intro">{contactData.intro}</p>
        </header>

        <div className="contact-grid">
          {!success ? (
            <form
              className="contact-form"
              onSubmit={submit}
              onChange={() => setWhatsappReady(false)}
              noValidate
            >
              <div className="contact-field contact-field-name">
                <label htmlFor="contact-name">{contactData.fields.name}</label>
                <div className="contact-control">
                  <User className="contact-field-icon" size={18} aria-hidden="true" />
                  <input id="contact-name" name="name" type="text" autoComplete="name" required aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "contact-name-error" : undefined} />
                </div>
                {errors.name && <span className="contact-error" id="contact-name-error" role="alert">{errors.name}</span>}
              </div>
              <div className="contact-field contact-field-email">
                <label htmlFor="contact-email">{contactData.fields.email}</label>
                <div className="contact-control">
                  <Mail className="contact-field-icon" size={18} aria-hidden="true" />
                  <input id="contact-email" name="email" type="email" autoComplete="email" required aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "contact-email-error" : undefined} />
                </div>
                {errors.email && <span className="contact-error" id="contact-email-error" role="alert">{errors.email}</span>}
              </div>
              <div className="contact-field contact-field-service">
                <label htmlFor="contact-service">{contactData.fields.service}</label>
                <div className="contact-control">
                  <Briefcase className="contact-field-icon" size={18} aria-hidden="true" />
                  <select id="contact-service" name="service" defaultValue="" required aria-invalid={Boolean(errors.service)} aria-describedby={errors.service ? "contact-service-error" : undefined}>
                    <option value="" disabled>{contactData.servicePlaceholder}</option>
                    {contactData.services.map((service) => (
                      <option value={service} key={service}>{service}</option>
                    ))}
                  </select>
                </div>
                {errors.service && <span className="contact-error" id="contact-service-error" role="alert">{errors.service}</span>}
              </div>
              <div className="contact-field contact-field-message">
                <label htmlFor="contact-message">{contactData.fields.message}</label>
                <div className="contact-control contact-control-message">
                  <MessageSquare className="contact-field-icon" size={18} aria-hidden="true" />
                  <textarea id="contact-message" name="message" rows={5} required aria-invalid={Boolean(errors.message)} aria-describedby={errors.message ? "contact-message-error" : undefined} />
                </div>
                {errors.message && <span className="contact-error" id="contact-message-error" role="alert">{errors.message}</span>}
              </div>
              {errorMessage && <p className="contact-api-error" role="alert">{errorMessage}</p>}
              <div className="contact-actions">
                <button className="contact-submit" type="submit" disabled={sending}>
                  <span>{sending ? contactData.sending : contactData.submit}</span>
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <path d="M3 10h13M11 5l5 5-5 5" />
                  </svg>
                </button>
                <button
                  className="contact-whatsapp"
                  type="button"
                  onClick={(event) => {
                    const form = event.currentTarget.form;
                    if (form) sendViaWhatsApp(form);
                  }}
                >
                  <SocialIcon name="whatsapp" />
                  <span>{contactData.sendViaWhatsApp}</span>
                </button>
              </div>
              {whatsappReady && <p className="contact-whatsapp-ready" role="status">{contactData.whatsappReady}</p>}
            </form>
          ) : (
            <div className="contact-success" role="status" aria-live="polite">
              <span className="contact-success-ring" aria-hidden="true">
                <svg viewBox="0 0 44 44"><path d="m12 22 7 7 13-15" /></svg>
              </span>
              <h3>{contactData.successTitle}</h3>
              <p>{contactData.successCopy}</p>
              <button type="button" onClick={() => setSuccess(false)}>
                {contactData.reset}
              </button>
            </div>
          )}

          <aside className="contact-social" aria-label="Social profiles">
            <SocialLinks variant="contact" />
          </aside>
        </div>
      </div>
    </section>
  );
}
