import type { CSSProperties } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import SignalField from '@/components/northstar/SignalField';
import { useReveal } from '@/hooks/useReveal';
import './mission.css';

const PROMISES = [
  {
    title: 'It’s yours',
    body: 'Our apps run their models on your own PC or phone. They’re free, and once they’re set up they work without the internet.',
    link: { to: '/#apps', label: 'See the apps' },
  },
  {
    title: 'You can check it',
    body: 'Anvira shows you every line it changes and lets you undo it. The AICL and ORCHA developer kits are open source.',
    link: { to: '/stack', label: 'See how it works' },
  },
  {
    title: 'More from the same machine',
    body: 'North Star studies how far a model can go on a home computer. We publish what we learn, including what fails.',
    link: { to: '/north-star', label: 'Follow the research' },
  },
];

const Mission = () => {
  const animated = useReveal('.mission');
  return (
    <section id="mission" className={`mission ${animated ? 'mission--anim' : ''}`}>
      <div className="mission__inner">
        <div className="mission__card" data-reveal>
          <SignalField className="mission__field" />
          <div className="mission__copy">
            <h2>
              <span className="mission__label">
                Our mission<span className="sr-only">:</span>
              </span>{' '}
              Put powerful AI in everyone’s hands, on the hardware they already own.
            </h2>
            <p>
              Most AI lives in someone else’s data centre. You rent it, and it can change or disappear without asking you.
              We want yours to live at home, working for you and getting smarter without needing a bigger machine.
            </p>
          </div>
        </div>
        <ul className="mission__promises">
          {PROMISES.map((p, i) => (
            <li key={p.title} data-reveal style={{ '--d': i } as CSSProperties}>
              <h3>{p.title}</h3>
              <p>{p.body}</p>
              <Link to={p.link.to}>
                {p.link.label} <ArrowRight aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Mission;
