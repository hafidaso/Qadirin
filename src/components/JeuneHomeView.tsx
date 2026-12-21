import { Briefcase, FileText, MapPin, MessageSquare, QrCode, Volume2 } from 'lucide-react';
import type { Lang } from '../types';
import { UI, t } from '../i18n';

interface JeuneHomeViewProps {
  lang: Lang;
  offersCount: number;
  hasEmployerReply: boolean;
  onSpeakClip: (clipId: string, fallback: string) => void;
}

export default function JeuneHomeView({
  lang,
  offersCount,
  hasEmployerReply,
  onSpeakClip,
}: JeuneHomeViewProps) {
  const heading = t(lang, {
    fr: 'Bonjour ! Par quoi voulez-vous commencer ?',
    ar: 'مرحبًا! بماذا تريد أن تبدأ الآن؟',
    en: 'Welcome! What would you like to do first?',
  });

  const subtitle = t(lang, {
    fr: 'Tout est gratuit, sans inscription et utilisable avec un petit forfait mobile. Appuyez sur une action simple ci-dessous.',
    ar: 'كل شيء مجاني وبدون تسجيل وخفيف على الأنترنت. اختر خطوة واحدة بسيطة مما يلي.',
    en: 'Everything is free, requires no account, and runs lightly on low mobile data. Tap one simple action below.',
  });

  const tiles = [
    {
      href: '#/jeune/carte',
      icon: MapPin,
      title: { fr: 'Où peut-on m’aider ?', ar: 'فين يعاونوني قريب ليا؟', en: 'Where can I get help nearby?' },
      desc: {
        fr: 'Centres d’aide, maisons de jeunes, formations et hôpitaux près de chez moi.',
        ar: 'مراكز التوجيه، دور الشباب، التكوين والمستشفيات القريبة مني.',
        en: 'Support centers, youth houses, training institutes, and hospitals near you.',
      },
      accent: true,
    },
    {
      href: '#/jeune/droits',
      icon: FileText,
      title: { fr: 'À quoi ai-je droit ?', ar: 'شنو حقي والوثائق؟', en: 'What are my rights?' },
      desc: {
        fr: 'Carte gratuite, quota 7 %, CNOPS et démarches expliquées simplement.',
        ar: 'البطاقة المجانية، حصة 7%، التغطية الصحية والمساطر ببساطة.',
        en: 'Free disability card, 7% quota, CNOPS health coverage, and key procedures.',
      },
    },
    {
      href: '#/jeune/passeport',
      icon: QrCode,
      title: { fr: 'Créer mon profil et mon CV', ar: 'نصاوب ملفي وسيرتي الذاتية', en: 'Create my profile and CV' },
      desc: hasEmployerReply
        ? {
            fr: 'Un employeur a répondu à votre passeport ! Ouvrir pour lire sa réponse.',
            ar: 'ردّت شركة على جوازك! افتح لقراءة الجواب.',
            en: 'An employer replied to your passport. Open to read their message.',
          }
        : {
            fr: 'Un seul formulaire en 6 étapes courtes, sans dossier médical. À continuer quand vous voulez.',
            ar: 'استمارة واحدة من 6 خطوات قصيرة، بدون ملف طبي. أكملها متى شئت.',
            en: 'One form in 6 short steps, with no medical file. Finish it whenever you like.',
          },
    },
    {
      href: '#/jeune/offres',
      icon: Briefcase,
      title: {
        fr: `Voir les offres (${offersCount}) et concours`,
        ar: `فرص الشغل (${offersCount}) والمباريات`,
        en: `Browse jobs (${offersCount}) & exams`,
      },
      desc: {
        fr: 'Concours réservés officiels de l’État et offres accessibles des entreprises.',
        ar: 'المباريات المخصصة الرسمية وعروض الشركات الولوجة.',
        en: 'Official public-sector reserved exams and accessible partner job listings.',
      },
    },
    {
      href: '#/jeune/assistant',
      icon: MessageSquare,
      title: { fr: 'Poser une question à la voix', ar: 'نسول المساعد بالصوت', en: 'Ask the voice assistant' },
      desc: {
        fr: 'Réponses simples et vérifiées sur Ouarzazate, Midelt, les droits et la carte.',
        ar: 'إجابات بسيطة ومؤكدة حول ورزازات، ميدلت، الحقوق والبطاقة.',
        en: 'Verified answers on Ouarzazate, Midelt, rights, exams, and the disability card.',
      },
    },
  ];

  return (
    <section aria-labelledby="jhome-heading">
      <div className="view-head">
        <div>
          <h1 id="jhome-heading">{heading}</h1>
          <p>{subtitle}</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => onSpeakClip('jeune_home', `${heading}. ${subtitle}`)}>
          <Volume2 size={18} aria-hidden="true" />
          {t(lang, UI.readAloud)}
        </button>
      </div>

      <div className="guided-grid">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <a key={tile.href} href={tile.href} className={`guided-tile ${tile.accent ? 'is-featured' : ''}`}>
              <span className="guided-icon" aria-hidden="true">
                <Icon size={24} />
              </span>
              <div>
                <h2>{t(lang, tile.title)}</h2>
                <p>{t(lang, tile.desc)}</p>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
