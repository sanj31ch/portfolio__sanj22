import { useState, type FormEvent } from 'react';
import { CheckCircle2, Github, Linkedin, Mail, MapPin, Send } from 'lucide-react';
import { submitContactMessage } from '../lib/dataProvider';
import type { ProfileData } from '../types/portfolio';

interface ContactSectionProps {
  profile: ProfileData;
}

export function ContactSection({ profile }: ContactSectionProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (name.trim().length < 2) {
      setError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 2) {
      setError('Please enter a subject.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSuccess(true);
      setName('');
      setEmail('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="contact"
      className="py-20 sm:py-24 border-b border-[#C58B86]/15 bg-[#1B1316]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-mono tracking-[0.18em] text-[#C58B86]">
                GET IN TOUCH
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#FAF4F0]">
                Contact Me
              </h2>
            </div>

            <p className="text-sm sm:text-base text-[#D9AAA2] leading-relaxed">
              I am seeking opportunities to apply my programming and project experience, collaborate with engineering teams, and contribute to meaningful software solutions.
            </p>

            <div className="space-y-4 pt-2">
              {profile.email && (
                <a
                  href={`mailto:${profile.email}`}
                  className="flex items-center gap-4 p-4 rounded-xl border border-[#C58B86]/20 bg-[#241A1D] hover:border-[#C58B86]/50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#3B101F] border border-[#C58B86]/30 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4 text-[#E8C9B8]" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-[#D9AAA2]">Email</p>
                    <p className="text-sm font-medium text-[#FAF4F0] truncate">
                      {profile.email}
                    </p>
                  </div>
                </a>
              )}

              {profile.location && (
                <div className="flex items-center gap-4 p-4 rounded-xl border border-[#C58B86]/20 bg-[#241A1D]">
                  <div className="w-10 h-10 rounded-lg bg-[#3B101F] border border-[#C58B86]/30 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4 text-[#E8C9B8]" />
                  </div>
                  <div>
                    <p className="text-xs text-[#D9AAA2]">Location</p>
                    <p className="text-sm font-medium text-[#FAF4F0]">{profile.location}</p>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                {profile.linkedin_url && (
                  <a
                    href={profile.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#C58B86]/35 bg-[#3B101F]/60 hover:bg-[#511B30] text-xs font-semibold text-[#FAF4F0] transition-colors"
                  >
                    <Linkedin className="w-4 h-4 text-[#E8C9B8]" />
                    <span>LinkedIn</span>
                  </a>
                )}
                {profile.github_url && (
                  <a
                    href={profile.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#C58B86]/35 bg-[#3B101F]/60 hover:bg-[#511B30] text-xs font-semibold text-[#FAF4F0] transition-colors"
                  >
                    <Github className="w-4 h-4 text-[#E8C9B8]" />
                    <span>GitHub</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Validated Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-[#C58B86]/25 bg-[#241A1D] p-6 sm:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label htmlFor="contact-name" className="block text-xs font-medium text-[#E8C9B8]">
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="w-full px-4 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#1B1316] text-sm text-[#FAF4F0] placeholder:text-[#D9AAA2]/45 focus:outline-none focus:border-[#C58B86]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="contact-email" className="block text-xs font-medium text-[#E8C9B8]">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#1B1316] text-sm text-[#FAF4F0] placeholder:text-[#D9AAA2]/45 focus:outline-none focus:border-[#C58B86]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-subject" className="block text-xs font-medium text-[#E8C9B8]">
                  Subject
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Internship inquiry, project collaboration, or feedback"
                  className="w-full px-4 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#1B1316] text-sm text-[#FAF4F0] placeholder:text-[#D9AAA2]/45 focus:outline-none focus:border-[#C58B86]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-xs font-medium text-[#E8C9B8]">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your message here..."
                  className="w-full px-4 py-2.5 rounded-lg border border-[#C58B86]/25 bg-[#1B1316] text-sm text-[#FAF4F0] placeholder:text-[#D9AAA2]/45 focus:outline-none focus:border-[#C58B86] resize-y"
                />
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-rose-400/40 bg-rose-950/50 px-4 py-3 text-xs text-rose-200"
                >
                  {error}
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="rounded-lg border border-emerald-400/40 bg-emerald-950/40 px-4 py-3 text-xs text-emerald-200 flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Thank you! Your message has been saved and will be reviewed shortly.</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#C58B86] hover:bg-[#D9AAA2] disabled:opacity-60 text-[#241A1D] text-sm font-semibold transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Sending...' : 'Send Message'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
