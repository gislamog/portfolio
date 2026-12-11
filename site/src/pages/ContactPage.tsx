import { useSearchParams } from 'react-router-dom';
import { FaGithub, FaLinkedin, FaRegHandshake } from 'react-icons/fa6';
import { FiMail, FiPhone } from 'react-icons/fi';
import { profile } from '../data/profile';
import { ContactForm } from '../components/ContactForm';
import { PageHeader } from '../components/PageHeader';
import { usePageTitle } from '../hooks/usePageTitle';
import './ContactPage.css';

const shortUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '');

const contactLinks = [
  { label: 'Email', value: profile.email, href: `mailto:${profile.email}`, icon: FiMail },
  { label: 'Phone', value: profile.phone, href: `tel:${profile.phone.replace(/\D/g, '')}`, icon: FiPhone },
  { label: 'LinkedIn', value: shortUrl(profile.linkedin), href: profile.linkedin, icon: FaLinkedin, external: true },
  { label: 'GitHub', value: shortUrl(profile.github), href: profile.github, icon: FaGithub, external: true },
  { label: 'Handshake', value: 'ASU Handshake profile', href: profile.handshake, icon: FaRegHandshake, external: true },
];

export function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialMessage = searchParams.get('message') ?? undefined;

  usePageTitle('Contact');

  return (
    <div id="contact-page" className="portfolio-content contact-page">
      <PageHeader eyebrow="Get in touch" title="Contact"
        summary="I’m open to software engineering and related roles. I also welcome questions about my projects, requests for repository access, and opportunities to collaborate or connect." />

      <div className="contact-columns">
        <ContactForm key={initialMessage} initialMessage={initialMessage} />
        <aside className="panel contact-profile" aria-label="Contact details">
          <header className="contact-profile-person">
            <img src={`${import.meta.env.BASE_URL}avatar-cat.jpg`} alt="" width={48} height={48} />
            <div>
              <h2>{profile.name}</h2>
              <p>{profile.title}</p>
            </div>
          </header>
          <address>
            {contactLinks.map(({ label, value, href, icon: Icon, external }) => (
              <a key={label} href={href} {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>
                <Icon aria-hidden="true" />
                <span><strong>{label}</strong><span>{value}</span></span>
              </a>
            ))}
          </address>
        </aside>
      </div>
    </div>
  );
}
