"use client";

import { useState } from "react";
import { Clock, Mail, MapPin, Send } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast.error("Please fill in your name, email, and message.");
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      toast.success("Message sent! Our support team will reply within 24 hours.");
      setForm({ name: "", email: "", subject: "", message: "" });
      setSubmitting(false);
    }, 500);
  };

  return (
    <div className="bg-cream-50">
      <section className="bg-pixel-emerald py-14 text-white sm:py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold-400">
            Contact Support
          </p>
          <h1 className="mt-3 font-serif text-4xl font-bold sm:text-5xl">
            We&apos;d Love to <span className="text-gold-400">Hear From You</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-cream-100/80 sm:text-base">
            Questions about licensing, seller applications, payments, or custom
            support? Reach out and our team will respond promptly.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8">
        <div className="space-y-5 lg:col-span-5">
          {[
            {
              icon: Mail,
              title: "Email Us",
              value: "hello@pixelmart.com",
              hint: "For buyer orders, seller onboarding & partnerships",
            },
            {
              icon: MapPin,
              title: "Office Location",
              value: "Dhaka, Bangladesh",
              hint: "Serving independent creators worldwide",
            },
            {
              icon: Clock,
              title: "Support Hours",
              value: "24/7 Priority Assistance",
              hint: "Average response time under 12 hours",
            },
          ].map(({ icon: Icon, title, value, hint }) => (
            <div
              key={title}
              className="flex items-start gap-4 rounded-2xl border border-cream-200 bg-white p-5 shadow-[var(--shadow-card)]"
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sage-100 text-emerald-800">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-ink-900">{title}</h2>
                <p className="mt-0.5 font-medium text-emerald-800">{value}</p>
                <p className="mt-1 text-xs text-ink-500">{hint}</p>
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-3xl border border-cream-200 bg-white p-6 shadow-[var(--shadow-card)] sm:p-8 lg:col-span-7"
        >
          <h2 className="font-serif text-2xl font-bold text-ink-900">
            Send a Message
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-700">
                Full Name *
              </label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-ink-700">
                Email Address *
              </label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                required
              />
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-700">
              Subject
            </label>
            <Input
              value={form.subject}
              onChange={(e) => setForm({ ...form, subject: e.target.value })}
              placeholder="How can we help?"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-ink-700">
              Message *
            </label>
            <textarea
              rows={5}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Write your message here..."
              required
              className="w-full rounded-xl border border-cream-200 bg-white px-4 py-3 text-sm text-ink-900 placeholder:text-ink-400 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-gold-400/40"
            />
          </div>
          <Button type="submit" variant="primary" size="lg" disabled={submitting}>
            <Send className="h-4 w-4" />
            {submitting ? "Sending..." : "Send Message"}
          </Button>
        </form>
      </section>
    </div>
  );
}
