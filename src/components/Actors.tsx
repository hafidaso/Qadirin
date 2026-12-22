import { storyPreview } from '../utils/storyPreview';
import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { Lang } from '../types';
import { copyFor } from '../i18n';

export default function Actors({ lang, journey }: { lang: Lang; journey: boolean }) {
  const l = copyFor(lang);
  const [active, pick] = useState(0);
  const actors = [
    {
      role: l('Candidat', 'مترشح', 'Candidate'),
      title: journey
        ? l('Je cherche une opportunité.', 'أبحث عن فرصة.', 'I’m looking for an opportunity.')
        : l('Je veux trouver ma place.', 'أريد أن أجد مكاني.', 'I want to find my place.'),
      intro: l(
        'Découvrez des opportunités professionnelles et repérez les conditions de travail qui vous conviennent.',
        'اكتشف الفرص وحدد الظروف التي تساعدك على العمل.',
        'Explore opportunities and identify what helps you work well.',
      ),
      story: l(
        'Hiba crée son profil, décrit ses compétences et demande un accès sans marche. Elle compare les offres, prépare son CV et choisit de rendre son profil visible ou de le garder privé.',
        'تنشئ هبة ملفها وتحدد مهاراتها وحاجتها إلى مدخل دون درج. تقارن العروض وتجهّز سيرتها وتقرر إظهار ملفها أو إبقاءه خاصًا.',
        'Hiba creates a profile, adds skills and asks for step-free entry. She compares jobs, prepares a CV and chooses whether to make her profile visible.',
      ),
      action: l('Explorer mon parcours', 'استكشف مساري', 'Explore my path'),
      href: 'emploi',
      photo: 'qadirin-hero-small',
      preview: 'job',
    },
    {
      role: l('Employeur', 'مشغّل', 'Employer'),
      title: l('Je veux recruter autrement.', 'أريد تغيير طريقة التوظيف.', 'I want to hire differently.'),
      intro: l(
        'Explorez les compétences disponibles et étudiez les aménagements possibles pour vos postes.',
        'اطّلع على المهارات وادرس تهيئة مناصب العمل.',
        'Explore skills and possible workplace adjustments.',
      ),
      story: l(
        'Avant de publier son offre, l’entreprise revoit les exigences du poste et teste une rampe dans le simulateur. Dans la démo, elle étudie la candidature partagée par Hiba avec son accord.',
        'قبل نشر العرض، تراجع الشركة متطلبات العمل وتجرّب منحدرًا في المحاكاة. في التجربة تدرس طلب هبة الذي شاركته بموافقتها.',
        'Before posting the job, the employer reviews requirements and tries a ramp in the simulator. In the demo, they review the application Hiba consented to share.',
      ),
      action: l('Adapter un poste', 'تهيئة منصب', 'Adapt a job'),
      href: 'amenagement',
      photo: 'qadirin-employers',
      preview: 'amenagement',
    },
    {
      role: l('Association', 'جمعية', 'Association'),
      title: journey
        ? l('J’agis sur le terrain.', 'أعمل في الميدان.', 'I work in the field.')
        : l('Je veux agir sur le terrain.', 'أريد العمل الميداني.', 'I want to work locally.'),
      intro: l(
        'Participez à une meilleure connaissance de l’accessibilité et accompagnez les personnes près de chez vous.',
        'ساهم في توثيق الولوجية ومواكبة الناس بالقرب منك.',
        'Improve local accessibility information and help people near you.',
      ),
      story: l(
        'Pour orienter Hiba, l’association consulte la couverture locale. Dans la démo, elle examine les signalements et peut consigner une vérification ou un rejet sur cet appareil.',
        'لتوجيه هبة تطّلع الجمعية على التغطية المحلية. وفي التجربة تراجع التبليغات وتسجّل التحقق أو الرفض على الجهاز.',
        'To guide Hiba, the association checks local coverage. In the demo it can review reports and record a verification or rejection on this device.',
      ),
      action: l('Découvrir mes outils en démo', 'جرّب أدوات الجمعية', 'Try the demo tools'),
      href: 'association',
      photo: 'story/association',
      preview: 'assoc',
    },
    {
      role: l('Décideur', 'صانع القرار', 'Policymaker'),
      title: l('Je veux savoir où agir.', 'أريد تحديد مناطق التدخل.', 'I want to know where to act.'),
      intro: l(
        'Explorez les données territoriales et simulez vos priorités d’intervention.',
        'استكشف البيانات الترابية وجرّب أولويات التدخل.',
        'Explore regional data and simulate intervention priorities.',
      ),
      story: l(
        'Sur la carte 3D, comparez les indicateurs régionaux et repérez les provinces sans COAPH répertorié. Simulez un point d’accueil supplémentaire pour préparer une discussion. Aucun projet n’est approuvé par cette simulation.',
        'قارن مؤشرات الجهات على الخريطة ثلاثية الأبعاد وحدد الأقاليم دون مركز مسجّل. حاكِ إضافة نقطة استقبال للنقاش. المحاكاة لا تعني اعتماد مشروع.',
        'Compare regional indicators on the 3D map and find provinces without a listed COAPH. Simulate an extra reception point for discussion. This does not approve a project.',
      ),
      action: l('Explorer les territoires', 'استكشف الجهات', 'Explore regions'),
      href: 'decideur',
      photo: 'story/decider',
      preview: 'decideur',
    },
  ];
  const current = actors[active];
  const preview = l('Aperçu de la démonstration', 'معاينة التجربة', 'Demo preview');
  if (!journey)
    return (
      <>
        <h1>{l('Chacun a un rôle à jouer.', 'لكلّ منا دور.', 'Everyone has a role to play.')}</h1>
        <p>
          {l(
            'Découvrez ce que vous pouvez faire avec Qadirin.',
            'اكتشف ما يمكنك فعله مع قادرين.',
            'Discover what you can do with Qadirin.',
          )}
        </p>
        <div className="audiences">
          {actors.map((a, i) => (
            <article key={i}>
              <button
                className="audience-photo"
                aria-label={preview + ' · ' + a.role}
                aria-pressed={active === i + 1}
                onClick={() => pick(active === i + 1 ? 0 : i + 1)}
              >
                <img loading={i < 2 ? 'eager' : 'lazy'} src={'/media/' + a.photo + '.webp'} alt="" />
                <img loading="lazy" className="peek" src={storyPreview(a.preview, lang)} alt="" />
                <span>{a.role}</span>
              </button>
              <h2>{a.title}</h2>
              <p>{a.intro}</p>
              <a href={'#/' + a.href}>
                {a.action} <ArrowRight aria-hidden className="flip-rtl" />
              </a>
            </article>
          ))}
        </div>
        <div className="ed-links">
          <a className="btn-primary" href="#/inscription">
            {l('Créer un compte', 'إنشاء حساب', 'Create account')}
          </a>
          <a href="#/connexion?demo=1">{l('Explorer une démonstration', 'استكشف تجربة', 'Explore a demo')}</a>
        </div>
      </>
    );
  return (
    <>
      <h1>
        {l('Quatre acteurs.', 'أربعة أطراف.', 'Four actors.')}
        <br />
        {l('Un même parcours.', 'مسار واحد.', 'One journey.')}
      </h1>
      <p>
        {l(
          'Découvrez comment les talents, les entreprises, les associations et les décideurs peuvent agir ensemble pour rendre une opportunité accessible.',
          'اكتشف كيف تتعاون المواهب والشركات والجمعيات وصنّاع القرار لإتاحة فرصة للجميع.',
          'See how talent, companies, associations and policymakers can work together to make an opportunity accessible.',
        )}
      </p>
      <div className="ed-grid city-layout">
        <div className="city" dir="ltr">
          <img
            src="/media/story/city.webp"
            alt={l(
              'Maison, entreprise, association et administration reliées par un chemin.',
              'منزل وشركة وجمعية وإدارة يربطها طريق.',
              'A path links a home, office, association and government building.',
            )}
          />
          <svg viewBox="0 0 100 100" aria-hidden>
            {['34 42', '66 42', '36 55', '59 54'].map((end, i) => (
              <path
                key={i}
                d={'M50 48 L' + end}
                stroke={active === i ? '#075e54' : '#ffd760'}
                strokeWidth={active === i ? 1.4 : 0.7}
                strokeLinecap="round"
              />
            ))}
          </svg>
          {actors.map((a, i) => (
            <button key={i} lang={lang} aria-pressed={active === i} onClick={() => pick(i)}>
              <span>{a.role}</span>
            </button>
          ))}
        </div>
        <div>
          <div className="ed-switch">
            {actors.map((a, i) => (
              <button key={i} aria-pressed={active === i} onClick={() => pick(i)}>
                {a.role}
              </button>
            ))}
          </div>
          <div aria-live="polite" className="actor-info">
            <h2>{current.title}</h2>
            <p>{current.story}</p>
            <figure>
              <img src={storyPreview(current.preview, lang)} alt="" />
              <figcaption>
                {preview} · {current.role}
              </figcaption>
            </figure>
            <a className="btn-primary" href={'#/' + current.href}>
              {current.action}
            </a>
          </div>
        </div>
      </div>
      <div className="ed-space ed-band">
        <h2>
          {l(
            'Une opportunité devient accessible lorsque chacun peut agir.',
            'تصبح الفرصة متاحة حين يساهم الجميع.',
            'An opportunity becomes accessible when everyone can act.',
          )}
        </h2>
        <a href="#/comptes">
          {l('Explorer les quatre espaces', 'استكشف الفضاءات الأربعة', 'Explore all four spaces')}
        </a>
      </div>
    </>
  );
}
