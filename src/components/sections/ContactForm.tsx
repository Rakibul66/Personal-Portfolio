import React, { useState } from "react";
import { Send, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import { apiService } from "../../services/api";

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [responseMsg, setResponseMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) return;

    setStatus("loading");
    setResponseMsg("");

    const res = await apiService.submitMessage(formData);
    if (res.success) {
      setStatus("success");
      setResponseMsg("Thank you. Your inquiry has been received.");
      setFormData({ name: "", email: "", subject: "", message: "" });
      setTimeout(() => setStatus("idle"), 5000);
    } else {
      setStatus("error");
      setResponseMsg(res.message || "Failed to send message. Please try again.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="contact-name"
            className="block font-mono text-[11px] uppercase tracking-wider text-zinc-400 mb-1.5"
          >
            Your Name
          </label>
          <input
            id="contact-name"
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Sarah Jenkins"
            className="w-full rounded-xl border border-white/10 bg-[#121518] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#b4c6ff] focus:outline-none transition-colors"
          />
        </div>
        <div>
          <label
            htmlFor="contact-email"
            className="block font-mono text-[11px] uppercase tracking-wider text-zinc-400 mb-1.5"
          >
            Email Address
          </label>
          <input
            id="contact-email"
            type="email"
            required
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="sarah@company.com"
            className="w-full rounded-xl border border-white/10 bg-[#121518] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#b4c6ff] focus:outline-none transition-colors"
          />
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="block font-mono text-[11px] uppercase tracking-wider text-zinc-400 mb-1.5"
        >
          Subject (Optional)
        </label>
        <input
          id="contact-subject"
          type="text"
          value={formData.subject}
          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
          placeholder="Interview invitation, architecture consulting, or project inquiry"
          className="w-full rounded-xl border border-white/10 bg-[#121518] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#b4c6ff] focus:outline-none transition-colors"
        />
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block font-mono text-[11px] uppercase tracking-wider text-zinc-400 mb-1.5"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          required
          rows={5}
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          placeholder="Share role details, project scope, or preferred interview times..."
          className="w-full rounded-xl border border-white/10 bg-[#121518] px-3.5 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-[#b4c6ff] focus:outline-none transition-colors resize-none"
        />
      </div>

      {status === "success" && (
        <div
          role="status"
          className="flex items-center gap-2 p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-sm"
        >
          <CheckCircle2 size={16} />
          <span>{responseMsg}</span>
        </div>
      )}

      {status === "error" && (
        <div
          role="alert"
          className="flex items-center gap-2 p-3 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-300 text-sm"
        >
          <AlertCircle size={16} />
          <span>{responseMsg}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-[#b4c6ff] hover:bg-[#c8d6ff] text-[#10141c] text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {status === "loading" ? (
          <>
            <Loader2 size={16} className="animate-spin" />
            <span>Sending...</span>
          </>
        ) : (
          <>
            <Send size={15} />
            <span>Send Message</span>
          </>
        )}
      </button>
    </form>
  );
}
