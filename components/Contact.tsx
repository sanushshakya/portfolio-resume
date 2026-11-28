"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeading } from "@/components/ui/section-heading";
import { CONTACT_EMAIL, socials } from "@/lib/socials";

const fieldClass =
  "w-full border-0 border-b border-border bg-transparent py-3 text-lg outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-primary";

// Input limits (mirrored by firestore.rules) and a client-side send cooldown.
const LIMITS = { name: 80, email: 254, subject: 120, message: 2000 } as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const COOLDOWN_MS = 60000;
const COOLDOWN_KEY = "contact-last-sent";
// The Firebase SDK retries forever when offline or blocked (e.g. by an ad blocker)
// instead of failing, which would leave the button stuck on "Sending...".
const SEND_TIMEOUT_MS = 15000;

const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  // Honeypot. Deliberately not named "website"/"url"/etc: browsers and password
  // managers autofill those, which silently turned real messages into fake successes.
  const [honeypot, setHoneypot] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [sendFailed, setSendFailed] = useState(false);

  const handleChange = (e: { target: { name: any; value: any } }) => {
    const { name, value } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const validateForm = () => {
    const name = formData.name.trim();
    const email = formData.email.trim();
    const subject = formData.subject.trim();
    const message = formData.message.trim();
    if (!name || !email || !subject || !message) {
      setError("All fields are required.");
      return false;
    }
    if (
      name.length > LIMITS.name ||
      email.length > LIMITS.email ||
      subject.length > LIMITS.subject ||
      message.length > LIMITS.message
    ) {
      setError("One of the fields is too long. Please shorten it.");
      return false;
    }
    if (!EMAIL_RE.test(email)) {
      setError("Please enter a valid email address.");
      return false;
    }
    return true;
  };

  const readLastSent = () => {
    try {
      return Number(localStorage.getItem(COOLDOWN_KEY)) || 0;
    } catch {
      return 0; // storage unavailable: skip the cooldown
    }
  };

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    setSuccess("");
    setSendFailed(false);

    // Honeypot: real visitors never see or fill this field. Pretend success and
    // send nothing so bots get no signal.
    if (honeypot) {
      setSuccess("Message sent successfully!");
      setFormData({ name: "", email: "", subject: "", message: "" });
      setIsSubmitting(false);
      return;
    }

    if (!validateForm()) {
      setIsSubmitting(false);
      return;
    }

    if (Date.now() - readLastSent() < COOLDOWN_MS) {
      setError("Please wait a minute before sending another message.");
      setIsSubmitting(false);
      return;
    }

    try {
      const send = async () => {
        // Load the Firestore SDK only when the form is actually submitted.
        const { db, collection, addDoc } = await import("../firebase");
        await addDoc(collection(db, "contacts"), {
          name: formData.name.trim(),
          email: formData.email.trim(),
          subject: formData.subject.trim(),
          message: formData.message.trim(),
        });
      };
      await Promise.race([
        send(),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("send timed out")), SEND_TIMEOUT_MS)
        ),
      ]);
      try {
        localStorage.setItem(COOLDOWN_KEY, String(Date.now()));
      } catch {
        /* storage unavailable: no cooldown */
      }
      setSuccess("Message sent successfully!");
      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (err) {
      setError("Error sending message. Please try again.");
      setSendFailed(true);
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="px-6 py-24 md:px-10 md:py-36">
      <Reveal>
        <SectionHeading
          eyebrow="Contact"
          title={
            <>
              Let&apos;s build{" "}
              <span className="text-gradient">something</span> together
            </>
          }
        />

        <div className="grid gap-16 md:grid-cols-12">
          <div className="min-w-0 space-y-8 md:col-span-4">
            <p className="text-lg text-muted-foreground">
              Interested in working together or have a question? Reach out
              using the form or through any of the channels below.
            </p>
            <ul className="space-y-3 text-base">
              {socials.map(({ label, href, handle, icon: Icon, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="glass group flex min-h-[56px] items-center gap-4 rounded-2xl px-4 py-3 transition-colors hover:border-primary"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                      <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs uppercase tracking-widest text-muted-foreground">
                        {label}
                      </span>
                      <span className="block truncate group-hover:text-primary">
                        {handle}
                      </span>
                    </span>
                    <ArrowUpRight
                      className="ml-auto h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <form
            onSubmit={handleSubmit}
            className="min-w-0 space-y-8 md:col-span-7 md:col-start-6"
          >
            <div className="grid gap-8 sm:grid-cols-2">
              <div>
                <label htmlFor="name" className="label">
                  Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  maxLength={LIMITS.name}
                  value={formData.name}
                  onChange={handleChange}
                  className={fieldClass}
                  placeholder="Your name"
                />
              </div>
              <div>
                <label htmlFor="email" className="label">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  maxLength={LIMITS.email}
                  value={formData.email}
                  onChange={handleChange}
                  className={fieldClass}
                  placeholder="Your email"
                />
              </div>
            </div>
            <div>
              <label htmlFor="subject" className="label">
                Subject
              </label>
              <input
                id="subject"
                name="subject"
                type="text"
                maxLength={LIMITS.subject}
                value={formData.subject}
                onChange={handleChange}
                className={fieldClass}
                placeholder="Subject"
              />
            </div>
            <div>
              <label htmlFor="message" className="label">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                rows={4}
                maxLength={LIMITS.message}
                value={formData.message}
                onChange={handleChange}
                className={`${fieldClass} resize-none`}
                placeholder="Your message"
              />
            </div>

            {/* Honeypot: hidden from people and assistive tech, bots tend to fill it. */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-[9999px] h-0 w-0 overflow-hidden"
            >
              <label htmlFor="contact_extra_info">Leave this field empty</label>
              <input
                id="contact_extra_info"
                name="contact_extra_info"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center gap-3 rounded-full bg-primary px-9 py-4 font-medium text-primary-foreground transition-transform hover:scale-[1.03] disabled:opacity-60"
            >
              {isSubmitting ? "Sending..." : "Send message"}
              <ArrowUpRight className="h-5 w-5" />
            </button>

            {success && (
              <p role="status" className="text-green-400">
                {success}
              </p>
            )}
            {error && (
              <p role="alert" className="text-red-400">
                {error}
                {sendFailed && (
                  <>
                    {" "}
                    You can also email me at{" "}
                    <a
                      href={`mailto:${CONTACT_EMAIL}`}
                      className="underline underline-offset-4"
                    >
                      {CONTACT_EMAIL}
                    </a>
                    .
                  </>
                )}
              </p>
            )}
          </form>
        </div>
      </Reveal>
    </section>
  );
};

export default Contact;
