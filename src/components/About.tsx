import { storyPreview } from '../utils/storyPreview';
import { useEffect, useRef, useState } from 'react';
import type { Lang } from '../types';
import { copyFor, t, type TrText } from '../i18n';

type Member = {
  name: string;
  role?: TrText;
  expertise?: TrText;
  contribution?: TrText;
  photo?: string;
  statement?: TrText;
  link?: string;
};
// Names given by the team. Add the other fields only with approved bios and portraits.
const team: Member[] = [
  { name: 'Yasmine FIHRI' },
  { name: 'Abdel Hay LOUHI' },
  { name: 'Oumaima IDAMER' },
  { name: 'Ghanem MERYEM' },
  { name: 'Chris KONATE' },
  { name: 'Hafida BELAYD' },
];

export default function About({ lang }: { lang: Lang }) {
  const l = copyFor(lang);
  const [scene, setScene] = useState(0);
  const story = useRef<HTMLDivElement>(null);
  const chapters = [
    [
      l('Hiba a les compétences.', 'هبة تملك المهارات.', 'Hiba has the skills.'),
      l(
        'À Ouarzazate, elle a suivi les commandes d’une coopérative sur Excel et répondu aux clients par e-mail.',
        'في ورزازات، تابعت طلبيات تعاونية على إكسل وأجابت عن رسائل الزبائن.',
        'In Ouarzazate, she tracked a cooperative’s orders in Excel and answered customer emails.',
      ),
      '/media/qadirin-hero-small.webp',
    ],
    [
      l('Elle trouve une offre qui lui correspond.', 'تجد عرضًا يناسبها.', 'She finds a matching job.'),
      l(
        'Une entreprise cherche une assistante administrative. Classer des dossiers, répondre par écrit… Hiba connaît déjà ces tâches.',
        'شركة تبحث عن مساعدة إدارية. ترتيب الملفات والرد كتابةً من صميم تجربتها.',
        'A company needs an administrative assistant. Filing and writing replies are familiar tasks.',
      ),
      storyPreview('job', lang),
    ],
    [
      l('Trois marches l’empêchent d’entrer.', 'ثلاث درجات تمنعها من الدخول.', 'Three steps block her way.'),
      l(
        'Dans notre bureau fictif, le premier obstacle se trouve avant même l’entretien.',
        'في مكتبنا الافتراضي، يظهر أول عائق قبل المقابلة.',
        'At our fictional office, the first barrier appears before the interview.',
      ),
      storyPreview('amenagement', lang),
    ],
    [
      l('Et si nous changions l’environnement ?', 'ماذا لو غيّرنا المحيط؟', 'What if we changed the environment?'),
      l(
        'Ajoutez une rampe, puis suivez Hiba jusqu’au prochain obstacle. Qu’est-ce qui reste à adapter ?',
        'أضف منحدرًا ثم رافق هبة إلى العائق التالي. ما الذي ما زال يحتاج إلى تهيئة؟',
        'Add a ramp, then follow Hiba to the next barrier. What else needs to change?',
      ),
      storyPreview('ramp', lang),
    ],
  ];
  useEffect(() => {
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) setScene(Number((e.target as HTMLElement).dataset.index));
        }),
      { rootMargin: '-45% 0px -45% 0px' },
    );
    story.current?.querySelectorAll('article').forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  return (
    <>
      <div className="nameplate ed-grid">
        <div>
          <span className="word" dir="rtl" lang="ar">
            قادرين
          </span>
          <h1>
            {l('Un mot marocain.', 'كلمة مغربية.', 'A Moroccan word.')}
            <br />
            {l('Une conviction.', 'قناعة راسخة.', 'A conviction.')}
          </h1>
          <p>
            {l(
              'Nous avons choisi le nom Qadirin parce que nous croyons que le talent existe partout, même là où les opportunités manquent.',
              'اخترنا اسم «قادرين» لأننا نؤمن أن المواهب موجودة في كل مكان، حتى حيث تقلّ الفرص.',
              'We chose the name Qadirin because we believe talent exists everywhere, even where opportunities are scarce.',
            )}
          </p>
        </div>
        <img
          src="/media/story/studio.webp"
          alt={l(
            'Illustration de deux architectes travaillant sur une maquette.',
            'صورة توضيحية لمهندسين يشتغلان على مجسّم معماري.',
            'Illustration of two architects working on a scale model.',
          )}
        />
      </div>
      <section className="threshold ed-grid ed-space">
        <h2>
          {l(
            'Combien de talents restent invisibles simplement parce qu’une porte est',
            'كم من المواهب لا نراها لأن الباب',
            'How many talents go unseen simply because a door is',
          )}{' '}
          <em>{l('trop étroite ?', 'ضيّق جدًا؟', 'too narrow?')}</em>
        </h2>
        <img loading="lazy" src="/media/story/door.webp" alt="" />
      </section>
      <h2>{l('Le parcours de Hiba', 'مسار هبة', 'Hiba’s journey')}</h2>
      <p>
        {l('Personnage fictif de la démonstration', 'شخصية خيالية في العرض التجريبي', 'Fictional demo character')}
      </p>
      <div className="ed-grid hiba" ref={story}>
        <figure>
          <img alt="" src={chapters[scene][2]} />
          <figcaption>{chapters[scene][0]}</figcaption>
        </figure>
        <div>
          {chapters.map(([heading, text, image], i) => (
            <article key={i} data-index={i} data-current={i === scene}>
              <strong>0{i + 1}</strong>
              <h3>{heading}</h3>
              <img alt="" loading="lazy" src={image} />
              <p>{text}</p>
              {i === 3 && (
                <a className="btn-primary" href="#/amenagement">
                  {l('Découvrir la simulation', 'استكشف المحاكاة', 'Explore the simulation')}
                </a>
              )}
            </article>
          ))}
        </div>
      </div>
      <section className="ed-grid ed-space">
        <img src="/media/qadirin-employers.webp" loading="lazy" alt="" />
        <div>
          <h2>{l('Pourquoi Qadirin ?', 'لماذا قادرين؟', 'Why Qadirin?')}</h2>
          <p>
            {l(
              'Sur un CV, Hiba peut montrer ce qu’elle sait faire. Dans une offre, elle doit aussi pouvoir repérer les conditions de travail et les aménagements à discuter avec l’entreprise.',
              'تُبرز هبة مهاراتها في سيرتها الذاتية. ومن حقها أن تعرف من العرض ظروف العمل والتهيئات التي يمكن مناقشتها مع المشغّل.',
              'Hiba can show her skills on a CV. A job listing should also tell her about working conditions and what adjustments to discuss with the employer.',
            )}
          </p>
          <p>
            {l(
              'D’une province à l’autre, l’aide disponible varie. Les données ouvertes permettent de repérer les lieux d’accompagnement et les territoires où un accueil de proximité manque encore dans les fichiers.',
              'يختلف الدعم بين الأقاليم. تساعدنا البيانات المفتوحة على تحديد مراكز المواكبة والمناطق التي لا تظهر فيها خدمات قريبة في السجلات.',
              'Local support varies by province. Open data helps locate services and spot areas where nearby support is absent from the records.',
            )}
          </p>
        </div>
      </section>
      <section className="ed-band">
        <h2>{l('Les visages derrière Qadirin.', 'الوجوه وراء قادرين.', 'The people behind Qadirin.')}</h2>
        <p>
          {l(
            'Nous sommes l’équipe 11 de la 3e édition du Hackathon Open Data. Notre prototype relie les données publiques marocaines aux démarches du quotidien.',
            'نحن الفريق 11 في الدورة الثالثة لهاكاثون البيانات المفتوحة. يربط نموذجنا الأولي البيانات العمومية المغربية بالمساطر اليومية.',
            'We are team 11 of the third Open Data Hackathon. Our prototype connects Moroccan public data to everyday tasks.',
          )}
        </p>
        <ul className="team">
          {team.map((m) => (
            <li key={m.name}>
              {m.photo && <img loading="lazy" src={m.photo} alt="" />}
              <h3>
                <bdi lang="fr">{m.link ? <a href={m.link}>{m.name}</a> : m.name}</bdi>
              </h3>
              {(m.role || m.expertise) && (
                <p>{[m.role, m.expertise].flatMap((x) => (x ? [t(lang, x)] : [])).join(' · ')}</p>
              )}
              {m.contribution && <p>{t(lang, m.contribution)}</p>}
              {m.statement && <blockquote>{t(lang, m.statement)}</blockquote>}
            </li>
          ))}
        </ul>
        <p>
          {l(
            'Les images sont illustratives. Les offres de démonstration et les simulations sont fictives. Le profil sans compte est enregistré sur cet appareil. Consultez nos engagements avant de partager des informations ou d’utiliser Claude.',
            'الصور توضيحية والعروض التجريبية والمحاكاة خيالية. يُحفظ الملف دون حساب على هذا الجهاز. اقرأ التزاماتنا قبل مشاركة معلومات أو استخدام Claude.',
            'Images are illustrative. Demo jobs and simulations are fictional. Guest profiles are stored on this device. Read our commitments before sharing information or using Claude.',
          )}
        </p>
        <div className="ed-links">
          <a href="#/sources">{l('Données ouvertes', 'البيانات المفتوحة', 'Open data')}</a>
          <a href="#/engagements">{l('Nos engagements', 'التزاماتنا', 'Our commitments')}</a>
          <a href="#/emploi">{l('Découvrir les opportunités', 'اكتشف الفرص', 'Explore opportunities')}</a>
        </div>
      </section>
    </>
  );
}
