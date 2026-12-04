import { personalInfo } from "@/data/portfolio";
import { ContactChat } from "./ContactChat";
import { ScrollWords } from "./Motion";
import { SectionHead } from "./SectionHead";
import { ArrowUpRight, GithubIcon, LinkedinIcon, MailIcon, PinIcon, WhatsappIcon } from "./icons";

const css = (v: Record<string, string | number>) => v as React.CSSProperties;

export function Contact() {
  const links = [
    ...(personalInfo.whatsapp
      ? [{ href: `https://wa.me/${personalInfo.whatsapp}`, icon: <WhatsappIcon />, name: "WhatsApp", handle: "Mensagem direta", external: true }]
      : []),
    { href: personalInfo.github, icon: <GithubIcon />, name: "GitHub", handle: `@${personalInfo.githubUser}`, external: true },
    { href: personalInfo.linkedin, icon: <LinkedinIcon />, name: "LinkedIn", handle: personalInfo.linkedinHandle, external: true },
    { href: `mailto:${personalInfo.email}`, icon: <MailIcon />, name: "E-mail", handle: personalInfo.email, external: false },
  ];

  return (
    <section id="contact" className="container-site section" aria-labelledby="contact-title">
      <SectionHead label="06 — Contato" meta="Oportunidades e projetos" />
      <ScrollWords as="h2" id="contact-title" className="display contact-h" text="Vamos conversar?" />
      <div className="contact-grid">
        <div data-reveal="" style={css({ "--i": 1 })}>
          <ContactChat />
        </div>
        <ul className="socials-list" data-reveal-group="">
          {links.map((l, i) => (
            <li key={l.name} data-reveal-item="" style={css({ "--i": i + 1 })}>
              <a href={l.href} {...(l.external ? { target: "_blank", rel: "noreferrer" } : {})}>
                {l.icon}
                <span className="name">{l.name}</span>
                <span className="handle mono">{l.handle}</span>
                <ArrowUpRight className="arrow" />
              </a>
            </li>
          ))}
          <li data-reveal-item="" style={css({ "--i": links.length + 1 })}>
            <span className="loc">
              <PinIcon />
              <span className="name">Localização</span>
              <span className="handle mono">{personalInfo.locationShort}</span>
            </span>
          </li>
        </ul>
      </div>
    </section>
  );
}
