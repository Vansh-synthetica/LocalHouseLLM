import { useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '@/components/Layout';
import Mission from '@/components/about/Mission';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import SEO from '@/components/SEO';
import { Reveal } from '@/components/system/Motion';
import './about.css';

const leadership = [
  { name: 'Vansh Bukkarwal', role: 'CEO & Founder' },
  { name: 'Shandie', role: 'CDO & Co-Founder' },
  { name: 'Genesis', role: 'CBO & Co-Founder' },
  { name: 'Mimi 🐱', role: 'Tuna eater' },
  { name: 'Rika 🎀', role: 'You don’t wanna know' },
];

const timeline = [
  { date: 'April 2025', title: 'LocalHouseLLM begins', body: 'We start with one idea: AI should run on your own machine and answer to you.' },
  { date: 'July 2025', title: 'The research starts', body: 'We look into how small, specialised models can work together, as an alternative to one huge model.' },
  { date: 'October 2025', title: 'The first prototype', body: 'We build AMAI, short for Adaptive Modular AI. It’s our first working system made of separate parts.' },
  { date: 'Early 2026', title: 'The stack takes shape', body: 'A model needs more than itself to be useful, so we begin ORCHA for planning, Nomi for memory and AICL to connect them.' },
  { date: '11 February 2026', title: 'Anvira and North Star begin', body: 'We make the first version of Anvira as a place to try our research on a real PC. The North Star Project starts the same day.' },
  { date: 'Mid 2026', title: 'Anvira learns to work', body: 'Early versions grow from local chat into an agent that can read a project, edit its files and check the result.' },
  { date: 'September 2026', title: 'Anvira 1.0 and Anvira Notes', body: 'Anvira 1.0 and Anvira Runtime come out on 20 September. Anvira Notes for Windows follows a day later. All of them are free.' },
  { date: 'Autumn 2026', title: 'Anvira Notes goes mobile', body: 'It arrives on iPhone and iPad in October, and on Android in November.' },
  { date: 'December 2026', title: 'North Star opens up', body: 'We make the project public, so anyone can follow the work and help with it.' },
];

const socials = [
  { label: 'GitHub', href: 'https://github.com/LocalHouseLLM', desc: 'Follow our open source work' },
  { label: 'X (Twitter)', href: 'https://x.com/localhousellm_', desc: 'Latest updates and news' },
  { label: 'Instagram', href: 'https://www.instagram.com/localhousellm_com/', desc: 'Behind the scenes' },
  { label: 'Discord', href: 'https://discord.com/invite/bEVhPqTGCj?utm_source=disboard&utm_medium=external_directory&utm_campaign=organic_discovery', desc: 'Join our community' },
];

const About = () => {
  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About LocalHouseLLM',
    url: 'https://localhousellm.com/about',
    description: 'The mission, story and people behind LocalHouseLLM, and how to contact the team.',
    isPartOf: { '@id': 'https://localhousellm.com/#website' },
    about: { '@id': 'https://localhousellm.com/#organization' },
    mainEntity: { '@id': 'https://localhousellm.com/#organization' },
  };

  const { toast } = useToast();
  const [formData, setFormData] = useState({ name: '', email: '', subject: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    // Simulate form submission
    setTimeout(() => {
      toast({
        title: 'Message sent!',
        description: "We'll get back to you within 48 hours.",
        duration: 5000,
      });
      setFormData({ name: '', email: '', subject: '', message: '' });
      setIsSubmitting(false);
    }, 1500);
  };

  return (
    <Layout>
      <SEO
        title="About LocalHouseLLM — Our Mission, Story, Team & Contact"
        description="LocalHouseLLM is a small company based in India making free AI apps that run on your own devices. Read our mission, our story, who we are and how to reach us."
        keywords="LocalHouseLLM team, AI company, modular AI development, Vansh Bukkarwal founder, AI research team, AMAI development, AICL technology team, contact LocalHouseLLM"
        canonical="https://localhousellm.com/about"
        schema={aboutSchema}
      />

      <section className="max-container about-hero">
        <h1>We make AI you can own.</h1>
        <p>
          LocalHouseLLM is a small company based in India. We make free AI apps, and the technology that lets them run
          on your own PC and phone.
        </p>
      </section>

      <Mission />

      {/* ---------- Story ---------- */}
      <section className="about-section" id="story">
        <div className="max-container page-split">
          <div>
            <h2 className="about-title">How we got here</h2>
            <p className="about-text">
              We started with research papers. Then we built the tools the research needed, and those tools became apps
              that anyone can use.
            </p>
            <p className="about-text">
              The papers are in our <Link to="/archive">research archive</Link>, and the tools are explained on the{' '}
              <Link to="/stack">stack page</Link>.
            </p>
          </div>
          <ol className="about-timeline">
            {timeline.map((t) => (
              <li key={t.title}>
                <p className="about-timeline__date">{t.date}</p>
                <div>
                  <h3>{t.title}</h3>
                  <p>{t.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Team ---------- */}
      <section className="about-section" id="team">
        <div className="max-container">
          <h2 className="about-title">Who we are</h2>
          <ul className="about-team">
            {leadership.map((p) => (
              <li key={p.name}>
                <h3>{p.name}</h3>
                <p>{p.role}</p>
              </li>
            ))}
          </ul>
          <div className="about-join">
            <div>
              <h3>Want to build this with us?</h3>
              <p>
                We’re looking for systems engineers, AI researchers and people who like joining early. Tell us what you’d
                want to work on.
              </p>
            </div>
            <a href="mailto:vanshbukkarwal@localhousellm.com" className="about-button">
              Email the founder
            </a>
          </div>
        </div>
      </section>

      {/* ---------- Contact ---------- */}
      <section id="contact" className="about-section scroll-mt-20">
        <div className="max-container page-column mb-14">
          <h2 className="about-title">Talk to us</h2>
          <p className="about-text">
            Questions, ideas, bug reports and offers to help are all welcome. We reply within 48 hours.
          </p>
        </div>

        <div className="max-container grid grid-cols-1 lg:grid-cols-2 gap-16">
          <Reveal>
            <h3 className="font-display text-2xl font-semibold mb-6">Send us a message</h3>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm text-foreground mb-2">Name</label>
                <Input id="name" name="name" value={formData.name} onChange={handleChange} placeholder="Your name" required className="rounded-xl bg-card border-border" />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm text-foreground mb-2">Email</label>
                <Input id="email" name="email" type="email" value={formData.email} onChange={handleChange} placeholder="Your email address" required className="rounded-xl bg-card border-border" />
              </div>
              <div>
                <label htmlFor="subject" className="block text-sm text-foreground mb-2">Subject</label>
                <Input id="subject" name="subject" value={formData.subject} onChange={handleChange} placeholder="Subject of your message" required className="rounded-xl bg-card border-border" />
              </div>
              <div>
                <label htmlFor="message" className="block text-sm text-foreground mb-2">Message</label>
                <Textarea id="message" name="message" value={formData.message} onChange={handleChange} placeholder="Your message" required className="rounded-xl min-h-[150px] bg-card border-border" />
              </div>
              <Button
                type="submit"
                className="w-full rounded-full bg-foreground text-background hover:bg-foreground/90 h-11"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Sending...' : 'Send message'}
              </Button>
            </form>
          </Reveal>

          <Reveal delay={0.08} className="space-y-12">
            <div>
              <h3 className="font-display text-2xl font-semibold mb-6">Direct</h3>
              <div className="space-y-5">
                <div>
                  <p className="technical-label">Email</p>
                  <p className="text-muted-foreground mt-1">contact@localhousellm.com</p>
                </div>
                <div>
                  <p className="technical-label">Location</p>
                  <p className="text-muted-foreground mt-1">India</p>
                </div>
                <div>
                  <p className="technical-label">Press</p>
                  <p className="text-muted-foreground mt-1">
                    Writing about us? Use our{' '}
                    <Link to="/brand" className="text-foreground underline decoration-1 underline-offset-4 hover:decoration-2">
                      logos and pictures
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-display text-2xl font-semibold mb-6">Elsewhere</h3>
              <div className="divide-y divide-border border-t border-b border-border">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target={s.comingSoon ? undefined : '_blank'}
                    rel={s.comingSoon ? undefined : 'noopener noreferrer'}
                    onClick={s.comingSoon ? (e) => e.preventDefault() : undefined}
                    className="flex items-baseline justify-between py-4 group"
                  >
                    <span className="font-display font-semibold text-foreground group-hover:text-primary transition-colors">{s.label}</span>
                    <span className="text-sm text-muted-foreground">{s.desc}</span>
                  </a>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </Layout>
  );
};

export default About;
