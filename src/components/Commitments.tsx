import { useState } from 'react';
import type { Lang } from '../types';
import { copyFor } from '../i18n';
const initial = [true, true, false, false, false];
export default function Commitments({ lang }: { lang: Lang }) {
  const l = copyFor(lang);
  const [shared, set] = useState(initial);
  const fields = [
    [
      l('Partager mes compétences', 'مشاركة مهاراتي', 'Share my skills'),
      l('Excel et communication écrite', 'إكسل والتواصل الكتابي', 'Excel and written communication'),
    ],
    [
      l('Partager mon expérience', 'مشاركة تجربتي', 'Share my experience'),
      l(
        'Stage de trois mois en gestion administrative',
        'تدريب ثلاثة أشهر في التدبير الإداري',
        'Three-month administration internship',
      ),
    ],
    [
      l('Partager mes besoins d’aménagement', 'مشاركة احتياجات التهيئة', 'Share my adjustment needs'),
      l('Entrée sans marche', 'مدخل دون درج', 'Step-free entry'),
    ],
    [l('Afficher mes coordonnées', 'عرض بيانات الاتصال', 'Show contact details'), 'hiba@example.invalid'],
    [l('Partager mon CV', 'مشاركة سيرتي الذاتية', 'Share my CV'), 'Hiba-CV.pdf'],
  ];
  const roadmap = [
    [
      l('Réalisé', 'مُنجز', 'Done'),
      l(
        'Carte et simulation de bureau avec commandes textuelles',
        'خريطة ومحاكاة مكتب بتحكم نصي',
        'Map and office simulation with text controls',
      ),
    ],
    [
      l('En cours', 'قيد الإنجاز', 'In progress'),
      l(
        'Développement du prototype trilingue',
        'تطوير النموذج الأولي بثلاث لغات',
        'Trilingual prototype development',
      ),
    ],
    [
      l('À tester', 'للتجربة', 'To test'),
      l(
        'Utilisation avec des personnes à mobilité réduite',
        'سهولة الاستعمال مع أشخاص من ذوي الاحتياجات الخاصة',
        'Usability with people with disabilities',
      ),
    ],
    [
      l('À mesurer', 'للقياس', 'To measure'),
      l(
        'Énergie consommée par le site et les services d’IA',
        'استهلاك الموقع وخدمات الذكاء الاصطناعي للطاقة',
        'Energy used by the site and AI services',
      ),
    ],
  ];
  return (
    <>
      <h1>
        {l(
          'La technologie doit élargir les possibilités.',
          'التكنولوجيا يجب أن توسّع آفاقنا.',
          'Technology should expand possibilities.',
        )}
      </h1>
      <p>
        {l(
          'Découvrez les principes qui guident Qadirin, les choix que nous avons faits et ce qu’il nous reste à améliorer.',
          'اكتشف مبادئ قادرين واختياراتنا وما تبقّى علينا تحسينه.',
          'Explore our principles, the choices we made and what we still need to improve.',
        )}
      </p>
      <section className="ed-space ed-grid dignity">
        <div>
          <h2>
            {l(
              'Vous êtes une personne, pas un score.',
              'أنت إنسان، لا نقطة تقييم.',
              'You are a person, not a score.',
            )}
          </h2>
          <p>
            {l(
              'Le pourcentage sur une offre compare ses compétences demandées à celles du profil. Il sert à ordonner les offres. Le recrutement reste une décision humaine. Aucun diagnostic médical n’est demandé.',
              'تقارن النسبة مهارات العرض بمهارات الملف لترتيب العروض. يبقى التوظيف قرارًا بشريًا. لا نطلب تشخيصًا طبيًا.',
              'Job percentages compare required skills with profile skills to sort offers. People make hiring decisions. No medical diagnosis is requested.',
            )}
          </p>
        </div>
        <div>
          <img loading="lazy" alt="" src="/media/qadirin-hero-small.webp" />
          <h3>{l('Hiba · Profil fictif', 'هبة · ملف خيالي', 'Hiba · Fictional profile')}</h3>
          <p>
            {fields[0][1]} · {fields[1][1]}
          </p>
          <p>
            {l(
              'Suivi des commandes et classement des factures. Préférence pour les e-mails et le travail hybride.',
              'تتبع الطلبيات وترتيب الفواتير. تفضّل البريد الإلكتروني والعمل الهجين.',
              'Tracked orders and filed invoices. Prefers email and hybrid work.',
            )}{' '}
            {fields[2][1]}.
          </p>
        </div>
      </section>
      <section>
        <h2>{l('Vos données, vos choix.', 'بياناتك، اختياراتك.', 'Your data, your choices.')}</h2>
        <p>
          {l(
            'Simulation fictive et indépendante du compte. Les options ci-dessous illustrent le partage et ne modifient aucun profil réel.',
            'محاكاة مستقلة عن الحساب. الخيارات توضيحية ولا تغيّر أي ملف حقيقي.',
            'Fictional simulation separate from your account. These illustrative controls do not change a real profile.',
          )}
        </p>
        <div className="ed-grid privacy">
          <div>
            {fields.map(([label], i) => (
              <label key={i}>
                <input
                  type="checkbox"
                  role="switch"
                  checked={shared[i]}
                  onChange={() => set(shared.map((x, j) => (i === j ? !x : x)))}
                />
                {label}
              </label>
            ))}
            <button className="btn-secondary" onClick={() => set(initial)}>
              {l('Réinitialiser la démonstration', 'إعادة ضبط التجربة', 'Reset demo')}
            </button>
          </div>
          <div className="ed-band">
            <h3>{l('Voici ce que l’entreprise peut voir.', 'ما تراه الشركة.', 'What the employer can see.')}</h3>
            <div role="status" aria-atomic="true">
              <b>
                <bdi dir="ltr">{shared.filter(Boolean).length} / {fields.length}</bdi>
              </b>
              <ul>
                {fields.map(
                  ([, value], i) =>
                    shared[i] && (
                      <li key={i}>
                        <bdi>{value}</bdi>
                      </li>
                    ),
                )}
              </ul>
            </div>
          </div>
        </div>
      </section>
      <section className="ed-space">
        <h2>{l('L’IA doit rester à votre service.', 'الذكاء الاصطناعي في خدمتك.', 'AI should work for you.')}</h2>
        <div className="ed-grid principles">
          <div>
            <h3>{l('L’IA peut aider à', 'يمكنه المساعدة في', 'AI can help')}</h3>
            <p>
              {l(
                'Reformuler un CV, expliquer une offre, suggérer des aménagements ou réécrire une annonce. Relisez chaque proposition.',
                'تحسين صياغة السيرة وشرح العروض واقتراح تهيئات وإعادة كتابة الإعلان. راجع كل اقتراح.',
                'Rephrase a CV, explain a job ad, suggest adjustments or rewrite an ad. Check every suggestion.',
              )}
            </p>
          </div>
          <div>
            <h3>{l('L’IA ne doit pas', 'لا يجوز له', 'AI must never')}</h3>
            <p>
              {l(
                'Décider seule d’un recrutement, poser un diagnostic médical, attribuer une valeur humaine ou exclure automatiquement une personne.',
                'الانفراد بقرار التوظيف أو التشخيص الطبي أو تقييم قيمة الإنسان أو إقصائه تلقائيًا.',
                'Hire on its own, diagnose disability, assign human worth or automatically exclude someone.',
              )}
            </p>
          </div>
        </div>
        <p>
          {l(
            'Lorsque Claude est configuré, les outils d’IA transmettent via notre serveur à Anthropic le contenu à analyser (texte, photo ou question) et, selon l’outil, du contexte comme des données publiques. Des fonctions proposent un traitement local de secours. Évitez les noms, coordonnées, visages et données médicales.',
            'عند تفعيل Claude ترسل الأدوات عبر خادمنا إلى Anthropic النص أو الصورة أو السؤال، وقد تضيف سياقًا من البيانات العمومية. لبعض الوظائف بديل محلي. تجنّب الأسماء وبيانات الاتصال والوجوه والمعلومات الطبية.',
            'When Claude is configured, AI tools send material for analysis (text, photo or question) via our server to Anthropic and may include context such as public data. Some features have local fallbacks. Avoid names, contact details, faces and medical information.',
          )}
        </p>
        <p>
          {l(
            'Les comptes utilisent Supabase. Vérifiez la visibilité de votre profil et le contenu du CV ou du lien avant tout partage.',
            'تستعمل الحسابات Supabase. تحقّق من ظهور ملفك ومحتوى السيرة أو الرابط قبل المشاركة.',
            'Accounts use Supabase. Check profile visibility and the contents of a CV or link before sharing.',
          )}
        </p>
        <p>
          {l(
            'Pour la lecture à voix haute, les passages sans enregistrement peuvent être transmis au service vocal configuré, notamment Microsoft Azure Speech via le serveur de Qadirin.',
            'عند طلب القراءة الصوتية، قد تُرسل المقاطع التي لا يتوفر لها تسجيل إلى خدمة الصوت المُعدّة، ومنها Microsoft Azure Speech عبر خادم قادرين.',
            'When you request read-aloud, passages without a recording may be sent to the configured speech service, including Microsoft Azure Speech through the Qadirin server.',
          )}
        </p>
      </section>
      <h2>{l('Un accès plus sobre', 'وصول باستهلاك أقل', 'Using fewer resources')}</h2>
      <p>
        {l(
          'Les scènes 3D se chargent à la demande. Les listes permettent de consulter les lieux sans charger les fonds de carte. Vous pouvez agrandir le texte et renforcer le contraste.',
          'تُحمّل المشاهد ثلاثية الأبعاد عند الطلب. يمكن تصفح القوائم دون خرائط وتكبير الخط ورفع التباين.',
          '3D scenes load on demand. Lists let you browse places without map tiles. Text size and contrast are adjustable.',
        )}
      </p>
      <section className="ed-space">
        <h2>{l('Ce qu’il nous reste à accomplir.', 'ما تبقّى علينا إنجازه.', 'Work still ahead.')}</h2>
        <dl className="roadmap">
          {roadmap.map(([state, task]) => (
            <div key={state}>
              <dt>{state}</dt>
              <dd>{task}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
