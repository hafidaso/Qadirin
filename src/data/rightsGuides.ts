import { procedureTitle } from './guideLabels';
import type { Demarche, Lang } from '../types';

type Text = Record<Lang, string>;

/** Plain-language help written by Qadirin. Official documents, delays and laws come from demarche_details.json. */
export interface RightsGuide {
  ids: string[];
  gives: Text;
  who: Text;
  steps: Text[];
  tip?: Text;
  /** These two replace the 2021 file when a newer official page says otherwise. */
  deposit?: Text;
  free?: true;
  /** Something that changed or is not open yet. */
  notice?: Text;
  /** Documents, when idarati.ma has no page for this procedure. */
  docs?: Text[];
  sources?: { label: Text; url: string }[];
  /** Name of the .mp4 in /public/media/droits; the cover (.jpg) and captions (.ar.vtt) share it. */
  video?: string;
}

const SOCIAL_SECURITY_LAW = 'https://adala.justice.gov.ma/api/uploads/2025/12/02/' + encodeURIComponent('ظهير شريف بمثابة قانون رقم 1.72.184 المتعلق بنظام الضمان الاجتماعي-1764670644526.pdf');
const DEVICES_GUIDE = 'https://social.gov.ma/wp-content/uploads/2024/04/' + encodeURIComponent('المعينات-التقنية-والأجهزة-الأخرى-نسخة-محينة-لدليل-المساطر-.pdf');
const PROJECTS_GUIDE = 'https://social.gov.ma/wp-content/uploads/2024/10/' + encodeURIComponent('نسخة-محينة-لدليل-المساطر-2-1.pdf');
const CARD_DECREE = 'https://social.gov.ma/wp-content/uploads/2025/02/' + encodeURIComponent('مرسوم-البطاقة-الجريدة-الرسمية.pdf');

export const RIGHTS_GUIDES: Record<string, RightsGuide> = {
  certificat: {
    ids: ['idarati-2033'],
    video: 'certificat',
    gives: {
      fr: 'Un document médical qui prouve votre situation de mobilité réduite. Il sert de base à d’autres demandes.',
      ar: 'وثيقة طبية تثبت وضعية الاحتياجات الخاصة، وتحتاجها في طلبات أخرى.',
      en: 'A medical document that proves your disability. Other applications rely on it.',
    },
    who: { fr: 'Toute personne à mobilité réduite, enfant ou adulte.', ar: 'كل شخص من ذوي الاحتياجات الخاصة، طفلًا كان أو راشدًا.', en: 'Any person with a disability, child or adult.' },
    steps: [
      { fr: 'Demandez le formulaire « handicap » à l’Entraide nationale.', ar: 'اطلب استمارة الإعاقة من التعاون الوطني.', en: 'Ask Entraide Nationale for the “disability” form.' },
      { fr: 'Apportez le formulaire, votre CNI et votre dossier médical à l’hôpital provincial ou régional.', ar: 'خذ الاستمارة وبطاقتك الوطنية وملفك الطبي إلى المستشفى الإقليمي أو الجهوي.', en: 'Take the form, your ID card and your medical file to the provincial or regional hospital.' },
      { fr: 'Retirez le certificat au même endroit.', ar: 'تسلّم الشهادة من المكان نفسه.', en: 'Collect the certificate at the same place.' },
    ],
    tip: { fr: 'Gardez l’original et faites plusieurs copies.', ar: 'احتفظ بالأصل واصنع عدة نسخ.', en: 'Keep the original and make several copies.' },
  },
  carte: {
    ids: ['sp-626'],
    deposit: { fr: 'Plateforme numérique du ministère (ouverture à confirmer)', ar: 'المنصة الرقمية للوزارة (تأكد من فتحها أولًا)', en: 'The ministry’s online platform (check that it is open)' },
    notice: {
      fr: 'La nouvelle carte n’est pas encore ouverte à tous, d’après la presse du 11 décembre 2026 : un essai de deux mois est annoncé à Rabat, sans date. Avant de vous déplacer, demandez à l’Entraide nationale.',
      ar: 'البطاقة الجديدة لم تُفتح للجميع بعد، حسب الصحافة يوم 11 دجنبر 2026: أُعلن عن تجربة لمدة شهرين بالرباط دون تاريخ محدد. اسأل التعاون الوطني قبل التنقل.',
      en: 'The new card is not open to everyone yet, according to the press on 11 December 2026: a two-month trial in Rabat is announced, with no date. Ask Entraide Nationale before you travel.',
    },
    gives: {
      fr: 'Une carte officielle, valable 7 ans et renouvelable, qui reconnaît la situation de mobilité réduite.',
      ar: 'بطاقة رسمية تعترف بوضعية الاحتياجات الخاصة، صالحة لسبع سنوات وقابلة للتجديد.',
      en: 'An official card, valid for 7 years and renewable, that recognises the disability.',
    },
    who: {
      fr: 'Toute personne dont la mobilité réduite est confirmée par une évaluation médicale et sociale.',
      ar: 'كل شخص ثبتت احتياجاته الخاصة بعد تقييم طبي واجتماعي.',
      en: 'Anyone whose disability is confirmed by a medical and social assessment.',
    },
    steps: [
      { fr: 'Remplissez la demande sur la plateforme et joignez les documents.', ar: 'املأ الطلب على المنصة وأرفق الوثائق.', en: 'Fill in the application on the platform and attach the documents.' },
      { fr: 'Une commission médicale évalue vos capacités.', ar: 'تقيّم لجنة طبية قدراتك.', en: 'A medical board assesses your abilities.' },
      { fr: 'Un assistant social évalue votre vie quotidienne. L’invitation arrive au plus tard un mois après l’étape médicale.', ar: 'يقيّم مساعد اجتماعي حياتك اليومية. تصلك الدعوة خلال شهر على الأكثر بعد المرحلة الطبية.', en: 'A social worker assesses your daily life. The invitation comes at most one month after the medical step.' },
      { fr: 'La commission provinciale donne son avis, puis le ministère décide et vous informe.', ar: 'تبدي اللجنة الإقليمية رأيها، ثم تقرر الوزارة وتخبرك.', en: 'The provincial board gives its opinion, then the ministry decides and informs you.' },
    ],
    docs: [
      { fr: 'Copie de la CNI', ar: 'نسخة من البطاقة الوطنية للتعريف', en: 'Copy of the national ID card' },
      { fr: 'Pour un mineur : acte de naissance et copie de la CNI du représentant légal', ar: 'بالنسبة للقاصر: عقد الازدياد ونسخة من بطاقة نائبه الشرعي', en: 'For a minor: birth certificate and copy of the legal representative’s ID card' },
      { fr: 'Titre de séjour pour les étrangers', ar: 'سند الإقامة بالنسبة للأجانب', en: 'Residence permit for foreigners' },
      { fr: 'Photo récente', ar: 'صورة فوتوغرافية حديثة', en: 'Recent photo' },
      { fr: 'Preuve d’inscription au Registre national de la population', ar: 'وثيقة تثبت التقييد في السجل الوطني للسكان', en: 'Proof of registration in the National Population Register' },
      { fr: 'Copie d’un rapport médical expliquant votre état de santé', ar: 'نسخة من تقرير طبي يوضح الحالة الصحية', en: 'Copy of a medical report explaining your health condition' },
    ],
    tip: { fr: 'Pour renouveler la carte, faites la demande au moins deux mois avant sa fin.', ar: 'لتجديد البطاقة، قدّم الطلب قبل انتهائها بشهرين على الأقل.', en: 'To renew the card, apply at least two months before it expires.' },
    sources: [
      { label: { fr: 'Décret 2.22.1075, Bulletin officiel n° 7376', ar: 'المرسوم 2.22.1075، الجريدة الرسمية عدد 7376', en: 'Decree 2.22.1075, Official Gazette no. 7376' }, url: CARD_DECREE },
      { label: { fr: 'État de la carte au 11/12/2026 (Marayana, presse)', ar: 'وضع البطاقة يوم 11/12/2026 (مرايانا، صحافة)', en: 'Card status on 11/12/2026 (Marayana, press)' }, url: 'https://marayana.com/laune/2026/12/11/98587/' },
    ],
  },
  aides: {
    ids: ['sp-625'],
    video: 'aides',
    free: true,
    deposit: { fr: 'Coordination régionale ou délégation provinciale de l’Entraide nationale', ar: 'المنسقية الجهوية أو المندوبية الإقليمية للتعاون الوطني', en: 'Regional or provincial office of Entraide Nationale' },
    gives: {
      fr: 'Des aides techniques gratuites : fauteuil roulant, canne, appareil auditif, prothèse…',
      ar: 'معينات تقنية مجانية: كرسي متحرك، عكاز، آلة سمع، جهاز تعويضي…',
      en: 'Free assistive devices: wheelchair, cane, hearing aid, prosthesis…',
    },
    who: {
      fr: 'Les personnes à mobilité réduite inscrites à l’AMO-Tadamon, ou dont le revenu ne dépasse pas 3 000 DH par mois.',
      ar: 'الأشخاص من ذوي الاحتياجات الخاصة المسجلون في «أمو تضامن»، أو الذين لا يتجاوز دخلهم 3000 درهم في الشهر.',
      en: 'People with disabilities registered with AMO-Tadamon, or earning no more than MAD 3,000 a month.',
    },
    steps: [
      { fr: 'Demandez au médecin un certificat qui précise la mobilité réduite et l’aide technique nécessaire.', ar: 'اطلب من الطبيب شهادة تبين نوع الاحتياجات والجهاز المطلوب.', en: 'Ask the doctor for a certificate stating the disability and the device you need.' },
      { fr: 'Déposez la demande à la délégation de l’Entraide nationale. Une association peut le faire pour vous.', ar: 'ضع الطلب في مندوبية التعاون الوطني. يمكن لجمعية أن تقدمه عنك.', en: 'Submit the application to the Entraide Nationale office. An association can do it for you.' },
      { fr: 'Recevez l’aide au centre d’orientation. Si vous ne pouvez pas vous déplacer, une livraison à domicile est possible.', ar: 'تسلّم الجهاز في مركز التوجيه. إذا تعذر عليك التنقل، يمكن توصيله إلى منزلك.', en: 'Collect the device at the guidance centre. If you cannot travel, home delivery is possible.' },
    ],
    tip: {
      fr: 'On peut redemander le même type d’aide après 2 ans, ou 3 ans pour un appareil auditif. Un autre programme finance un projet individuel jusqu’à 60 000 DH, dès 18 ans et sans diplôme demandé.',
      ar: 'يمكن طلب النوع نفسه من الأجهزة بعد سنتين، وبعد 3 سنوات لآلة السمع. وهناك برنامج آخر يدعم مشروعًا فرديًا بما يصل إلى 60.000 درهم، ابتداءً من 18 سنة ودون شرط الدبلوم.',
      en: 'You can ask for the same type of device again after 2 years, or 3 years for a hearing aid. Another programme funds an individual project up to MAD 60,000, from age 18 with no diploma required.',
    },
    sources: [
      { label: { fr: 'Guide des aides techniques, ministère de la Solidarité', ar: 'دليل المعينات التقنية، وزارة التضامن', en: 'Assistive devices guide, Ministry of Solidarity' }, url: DEVICES_GUIDE },
      { label: { fr: 'Guide de l’aide aux projets, ministère de la Solidarité', ar: 'دليل دعم المشاريع، وزارة التضامن', en: 'Project funding guide, Ministry of Solidarity' }, url: PROJECTS_GUIDE },
    ],
  },
  amo_enfant: {
    ids: ['idarati-808'],
    notice: {
      fr: 'La loi 54-23 confie cette gestion à la CNSS à partir du 1er février 2027. Après cette date, vérifiez où déposer le dossier.',
      ar: 'ينقل القانون 54.23 هذا التدبير إلى CNSS ابتداءً من فاتح فبراير 2027. بعد هذا التاريخ، تأكد من مكان وضع الملف.',
      en: 'Law 54-23 moves this service to CNSS from 1 February 2027. After that date, check where to submit the file.',
    },
    gives: { fr: 'L’enfant à mobilité réduite reste couvert par l’assurance maladie de son parent.', ar: 'يستمر الطفل من ذوي الاحتياجات الخاصة في الاستفادة من التأمين الصحي لوالده أو والدته.', en: 'A disabled child stays covered by a parent’s health insurance.' },
    who: { fr: 'L’enfant à charge d’un assuré CNOPS, si sa mobilité réduite l’empêche totalement et définitivement de travailler.', ar: 'الابن المتكفل به من طرف مؤمَّن لدى CNOPS، إذا كانت حالته الصحية تمنعه كليًا ونهائيًا من العمل.', en: 'A child supported by someone insured with CNOPS, if the disability fully and permanently prevents them from working.' },
    steps: [
      { fr: 'Demandez au spécialiste un rapport détaillé, daté, signé, avec son numéro INPE.', ar: 'اطلب من الطبيب المختص تقريرًا مفصلًا، مؤرخًا وموقعًا، وفيه رقم INPE.', en: 'Ask the specialist for a detailed report, dated, signed, with their INPE number.' },
      { fr: 'Choisissez la liste de documents qui correspond à votre cas : assuré, tuteur ou mère assurée.', ar: 'اختر لائحة الوثائق المناسبة لحالتك: مؤمَّن، أو وصي، أو أم مؤمَّنة.', en: 'Choose the document list for your case: insured person, guardian or insured mother.' },
      { fr: 'Déposez le dossier à la délégation régionale. La caisse fait un contrôle médical et administratif.', ar: 'ضع الملف في المندوبية الجهوية. يجري الصندوق مراقبة طبية وإدارية.', en: 'Submit the file to the regional office. The fund carries out a medical and administrative check.' },
    ],
    sources: [{ label: { fr: 'Loi 54-23 : ce qui change (Médias24, presse)', ar: 'القانون 54.23: ما الذي يتغير (Médias24، صحافة)', en: 'Law 54-23: what changes (Médias24, press)' }, url: 'https://medias24.com/2026/02/03/transfert-de-la-cnops-a-la-cnss-publiee-au-bo-voici-les-principales-dispositions-de-la-loi-54-23-1621903/' }],
  },
  ticket: {
    ids: ['idarati-816'],
    gives: { fr: 'La part des soins qui reste à votre charge est réduite ou supprimée.', ar: 'تخفيض أو إلغاء الجزء الذي تدفعه أنت من مصاريف العلاج.', en: 'The share of care costs you pay is reduced or removed.' },
    who: { fr: 'Les assurés CNOPS et leurs ayants droit, pour une maladie grave ou une maladie qui entraîne une incapacité.', ar: 'المؤمَّنون لدى CNOPS وذوو حقوقهم، في حالة مرض خطير أو مرض يسبب عجزًا.', en: 'People insured with CNOPS and their dependants, for a serious illness or one that causes incapacity.' },
    steps: [
      { fr: 'Demandez à votre médecin de remplir le dossier « maladie chronique ».', ar: 'اطلب من طبيبك ملء ملف المرض المزمن.', en: 'Ask your doctor to complete the “chronic illness” file.' },
      { fr: 'Ajoutez son rapport et les résultats des examens.', ar: 'أضف تقريره ونتائج الفحوصات.', en: 'Add their report and the test results.' },
      { fr: 'Déposez le dossier à la délégation régionale.', ar: 'ضع الملف في المندوبية الجهوية.', en: 'Submit the file to the regional office.' },
    ],
    tip: { fr: 'La liste des maladies concernées est fixée par l’arrêté 2518-05. Demandez à la caisse si la vôtre y figure.', ar: 'لائحة الأمراض المعنية محددة في القرار 2518.05. اسأل الصندوق هل مرضك ضمنها.', en: 'The list of illnesses is set by order 2518-05. Ask the fund whether yours is on it.' },
  },
  accompagnant: {
    ids: ['idarati-353', 'idarati-405', 'idarati-469', 'idarati-526', 'idarati-583', 'idarati-628', 'idarati-736', 'idarati-772', 'idarati-2387'],
    video: 'accompagnant',
    gives: { fr: 'L’autorisation de venir avec une personne qui vous aide, par exemple pour écrire pendant les examens.', ar: 'ترخيص باصطحاب شخص يساعدك، مثلًا في الكتابة أثناء الامتحانات.', en: 'Permission to bring someone who helps you, for example with writing during exams.' },
    who: { fr: 'Les étudiants à mobilité réduite de cette université.', ar: 'الطلبة من ذوي الاحتياجات الخاصة بهذه الجامعة.', en: 'Students with disabilities at this university.' },
    steps: [
      { fr: 'Choisissez la personne qui vous accompagnera et réunissez les documents.', ar: 'اختر الشخص الذي سيرافقك واجمع الوثائق.', en: 'Choose the person who will help you and gather the documents.' },
      { fr: 'Déposez la demande à votre faculté ou école.', ar: 'ضع الطلب في كليتك أو مدرستك.', en: 'Submit the request to your faculty or school.' },
      { fr: 'Gardez l’autorisation avec vous le jour de l’examen.', ar: 'احمل الترخيص معك يوم الامتحان.', en: 'Keep the permission with you on exam day.' },
    ],
    tip: { fr: 'Les documents et les délais changent d’une université à l’autre : de 2 à 60 jours. Faites la demande dès le début du semestre.', ar: 'تختلف الوثائق والآجال من جامعة إلى أخرى: من يومين إلى 60 يومًا. قدّم الطلب منذ بداية الفصل.', en: 'Documents and delays differ between universities: from 2 to 60 days. Apply at the start of the semester.' },
  },
  vehicule: {
    ids: ['idarati-96', 'idarati-1130', 'idarati-1782'],
    gives: { fr: 'L’exonération du droit d’importation sur une voiture aménagée. La TVA reste à payer.', ar: 'الإعفاء من رسم الاستيراد على سيارة مهيأة. وتبقى الضريبة على القيمة المضافة واجبة.', en: 'Exemption from import duty on an adapted car. VAT is still due.' },
    who: { fr: 'Une personne avec une mobilité réduite, titulaire du permis B qui mentionne les aménagements nécessaires.', ar: 'شخص من ذوي الاحتياجات الحركية، له رخصة سياقة صنف «ب» تذكر التجهيزات اللازمة.', en: 'A person with a physical disability who holds a category B licence listing the adaptations needed.' },
    steps: [
      { fr: 'Faites homologuer le véhicule aménagé auprès de la NARSA.', ar: 'صادق على السيارة المهيأة لدى الوكالة الوطنية للسلامة الطرقية (نارسا).', en: 'Have the adapted vehicle approved by NARSA.' },
      { fr: 'Faites viser votre demande par le ministère de la Solidarité.', ar: 'احصل على تأشير وزارة التضامن على طلبك.', en: 'Have your request stamped by the Ministry of Solidarity.' },
      { fr: 'Déposez le dossier complet à la douane.', ar: 'ضع الملف الكامل لدى إدارة الجمارك.', en: 'Submit the full file to customs.' },
    ],
    tip: { fr: 'Avant d’acheter, vérifiez les limites du guide 2026 pour les Marocains résidant à l’étranger : 2 000 cm³ (essence) ou 2 400 cm³ (diesel), ABS, airbag. La voiture ne peut pas être cédée sans accord de la douane.', ar: 'قبل الشراء، تحقق من الشروط الواردة في دليل 2026 لمغاربة العالم: 2000 سم³ للبنزين أو 2400 سم³ للديزل، مع ABS ووسادة هوائية. لا يمكن التنازل عن السيارة دون موافقة الجمارك.', en: 'Before buying, check the limits in the 2026 guide for Moroccans living abroad: 2,000 cc (petrol) or 2,400 cc (diesel), ABS, airbag. The car cannot be transferred without customs approval.' },
    sources: [{ label: { fr: 'Guide douanier 2026 des Marocains du monde', ar: 'الدليل الجمركي 2026 لمغاربة العالم', en: '2026 customs guide for Moroccans abroad' }, url: 'https://casainvest.ma/sites/default/files/Guide%20Douanes%20MDM%202026.pdf' }],
  },
  fauteuil: {
    ids: ['idarati-1934'],
    gives: { fr: 'L’exonération des droits et taxes de douane sur un fauteuil importé pour une personne à mobilité réduite.', ar: 'الإعفاء من الرسوم والمكوس الجمركية على كرسي مستورد لشخص من ذوي الاحتياجات الخاصة.', en: 'Exemption from customs duties and taxes on a chair imported for a disabled person.' },
    who: { fr: 'Les personnes à mobilité réduite qui importent leur fauteuil.', ar: 'الأشخاص من ذوي الاحتياجات الخاصة الذين يستوردون كرسيهم.', en: 'People with disabilities who import their chair.' },
    steps: [
      { fr: 'Demandez le certificat médical.', ar: 'اطلب الشهادة الطبية.', en: 'Get the medical certificate.' },
      { fr: 'Demandez l’autorisation de la Direction du médicament et de la pharmacie.', ar: 'اطلب ترخيص مديرية الأدوية والصيدلة.', en: 'Request authorisation from the Medicines and Pharmacy Directorate.' },
      { fr: 'Déposez la demande au bureau des douanes.', ar: 'ضع الطلب في مكتب الجمارك.', en: 'Submit the request to the customs office.' },
    ],
    tip: { fr: 'Avant d’importer, demandez un fauteuil gratuit à l’Entraide nationale.', ar: 'قبل الاستيراد، اسأل التعاون الوطني عن كرسي مجاني.', en: 'Before importing, ask Entraide Nationale about a free wheelchair.' },
  },
  dons: {
    ids: ['idarati-1429'],
    gives: { fr: 'L’exonération des droits et taxes de douane sur du matériel reçu en don de l’étranger.', ar: 'الإعفاء من الرسوم والمكوس الجمركية على معدات تصل كهبة من الخارج.', en: 'Exemption from customs duties and taxes on equipment donated from abroad.' },
    who: { fr: 'L’État, les collectivités, les établissements publics et les associations reconnues d’utilité publique. Cette démarche n’est pas ouverte aux particuliers.', ar: 'الدولة والجماعات والمؤسسات العمومية والجمعيات المعترف لها بصفة المنفعة العامة. هذه المسطرة ليست للأفراد.', en: 'The State, local authorities, public bodies and associations recognised as serving the public interest. Individuals cannot use this procedure.' },
    steps: [
      { fr: 'Préparez la demande avec la liste du matériel reçu.', ar: 'حضّر الطلب مع لائحة المعدات.', en: 'Prepare the request with the list of donated equipment.' },
      { fr: 'Déposez-la à la direction provinciale des douanes.', ar: 'ضعه في المديرية الإقليمية للجمارك.', en: 'Submit it to the provincial customs office.' },
    ],
  },
  allocations: {
    ids: ['idarati-216'],
    gives: { fr: 'Les allocations familiales de la CNSS pour vos enfants.', ar: 'التعويضات العائلية من CNSS عن أطفالك.', en: 'CNSS family allowances for your children.' },
    who: { fr: 'L’assuré(e) CNSS avec une incapacité physique permanente reconnue par un jugement (70 % au moins).', ar: 'المؤمَّن له لدى CNSS المصاب بعجز بدني مستمر أثبته حكم قضائي (70% على الأقل).', en: 'Someone insured with CNSS whose permanent physical incapacity is confirmed by a court ruling (at least 70%).' },
    steps: [
      { fr: 'Réunissez le jugement, les actes de naissance et les certificats de scolarité.', ar: 'اجمع الحكم القضائي وعقود الازدياد والشهادات المدرسية.', en: 'Gather the court ruling, birth certificates and school certificates.' },
      { fr: 'Remplissez le formulaire 311-1-14.', ar: 'املأ الاستمارة 311-1-14.', en: 'Fill in form 311-1-14.' },
      { fr: 'Déposez le dossier à une agence CNSS.', ar: 'ضع الملف في وكالة CNSS.', en: 'Submit the file to a CNSS office.' },
    ],
    tip: { fr: 'Un enfant à besoins spécifiques demande des documents en plus : ils sont dans la liste.', ar: 'الطفل ذو الاحتياجات الخاصة يحتاج إلى وثائق إضافية، وهي مذكورة في اللائحة.', en: 'A child with special needs requires extra documents: they are in the list.' },
  },
  accident: {
    ids: ['idarati-1289', 'idarati-2364'],
    gives: { fr: 'Une rente à vie si l’incapacité permanente est de 10 % ou plus, ou un capital si elle est inférieure à 10 %.', ar: 'إيراد مدى الحياة إذا كان العجز الدائم 10% أو أكثر، أو رأسمال إذا كان أقل من 10%.', en: 'An annuity for life if the permanent incapacity is 10% or more, or a lump sum if it is below 10%.' },
    who: { fr: 'La victime d’un accident du travail ou d’une maladie professionnelle, ou sa famille en cas de décès.', ar: 'المصاب بحادثة شغل أو مرض مهني، أو أسرته في حالة الوفاة.', en: 'The victim of a work accident or occupational illness, or the family in case of death.' },
    steps: [
      { fr: 'Prévenez l’employeur tout de suite et gardez une copie de la déclaration.', ar: 'أخبر المشغّل فورًا واحتفظ بنسخة من التصريح.', en: 'Tell the employer straight away and keep a copy of the report.' },
      { fr: 'Conservez tous les certificats médicaux, jusqu’à celui qui fixe le taux d’incapacité.', ar: 'احتفظ بكل الشهادات الطبية، إلى غاية الشهادة التي تحدد نسبة العجز.', en: 'Keep every medical certificate, up to the one that sets the incapacity rate.' },
      { fr: 'Déposez le dossier au ministère chargé de l’Emploi.', ar: 'ضع الملف لدى الوزارة المكلفة بالشغل.', en: 'Submit the file to the ministry in charge of employment.' },
    ],
    tip: { fr: 'La liste couvre plusieurs cas : les actes de décès et d’hérédité ne concernent que la famille d’une victime décédée. Dans le secteur privé, demandez d’abord à l’inspection du travail quel est votre circuit.', ar: 'تغطي اللائحة عدة حالات: شهادة الوفاة وعقد الإراثة يخصان أسرة المتوفى فقط. في القطاع الخاص، اسأل أولًا مفتشية الشغل عن المسار المناسب لك.', en: 'The list covers several cases: death and inheritance documents only concern the family of someone who died. In the private sector, first ask the labour inspectorate which route applies to you.' },
  },
  invalidite: {
    ids: ['sp-297'],
    free: true,
    gives: { fr: 'Une pension mensuelle de 50 % à 70 % du salaire moyen cotisé, avec 10 % en plus si vous avez besoin de l’aide constante d’une personne.', ar: 'راتب شهري بين 50% و70% من متوسط الأجر المصرح به، مع زيادة 10% إذا كنت تحتاج إلى مساعدة مستمرة من شخص آخر.', en: 'A monthly pension of 50% to 70% of your average insured salary, plus 10% if you need constant help from another person.' },
    who: { fr: 'L’assuré(e) CNSS qui n’a pas l’âge de la retraite, totalement incapable de travailler, avec 1 080 jours cotisés dont 108 dans les 12 derniers mois. Après un accident hors travail, cette durée n’est pas demandée.', ar: 'المؤمَّن له لدى CNSS قبل سن التقاعد، العاجز كليًا عن العمل، وله 1080 يومًا من التأمين، منها 108 أيام في آخر 12 شهرًا. لا تُطلب هذه المدة إذا نتج العجز عن حادثة خارج الشغل.', en: 'Someone insured with CNSS, below pension age, fully unable to work, with 1,080 insured days including 108 in the last 12 months. This period is not required after a non-work accident.' },
    steps: [
      { fr: 'Remplissez le formulaire 314-1-04 et faites signer le formulaire de subrogation par l’employeur.', ar: 'املأ الاستمارة 314-1-04، واطلب من المشغّل توقيع استمارة الحلول.', en: 'Fill in form 314-1-04 and have the employer sign the subrogation form.' },
      { fr: 'Déposez le dossier à une agence CNSS.', ar: 'ضع الملف في وكالة CNSS.', en: 'Submit the file to a CNSS office.' },
      { fr: 'Un médecin de la CNSS confirme l’incapacité.', ar: 'يؤكد طبيب CNSS العجز.', en: 'A CNSS doctor confirms the incapacity.' },
    ],
    tip: { fr: 'Faites la demande dans les 6 mois après la fin des indemnités journalières ou la stabilisation de votre état. Plus tard, la pension ne commence qu’au mois suivant la demande.', ar: 'قدّم الطلب خلال 6 أشهر بعد توقف التعويضات اليومية أو استقرار حالتك. بعد هذا الأجل، يبدأ الراتب من الشهر الموالي للطلب فقط.', en: 'Apply within 6 months of the end of daily allowances or of your condition becoming stable. After that, the pension only starts the month after you apply.' },
    sources: [{ label: { fr: 'Dahir 1-72-184, articles 47 à 52', ar: 'الظهير 1.72.184، الفصول 47 إلى 52', en: 'Dahir 1-72-184, articles 47 to 52' }, url: SOCIAL_SECURITY_LAW }],
  },
  controle: {
    ids: ['sp-299', 'sp-300'],
    gives: { fr: 'La CNSS vérifie régulièrement que la personne qui reçoit la pension est en vie. La pension continue ensuite.', ar: 'تتحقق CNSS دوريًا من أن المستفيد من المعاش على قيد الحياة، ليستمر صرفه.', en: 'CNSS regularly checks that the pension holder is alive so that payments continue.' },
    who: { fr: 'Les personnes qui reçoivent déjà une pension de la CNSS.', ar: 'الأشخاص الذين يتلقون معاشًا من CNSS.', en: 'People who already receive a CNSS pension.' },
    steps: [{ fr: 'Demandez à votre agence CNSS la date du prochain contrôle et les documents à apporter.', ar: 'اسأل وكالة CNSS عن تاريخ المراقبة المقبلة والوثائق المطلوبة.', en: 'Ask your CNSS office for the date of the next check and what to bring.' }],
    notice: { fr: 'Nous n’avons pas trouvé de liste officielle des documents. Le fichier public date de 2021.', ar: 'لم نجد لائحة رسمية للوثائق. الملف العمومي يعود إلى سنة 2021.', en: 'We found no official list of documents. The public file dates from 2021.' },
  },
  conventions: {
    ids: ['idarati-1077', 'idarati-1086', 'idarati-1195', 'idarati-1268', 'idarati-1275', 'idarati-1453', 'idarati-1473', 'idarati-1506', 'idarati-1532', 'idarati-1546', 'idarati-1553', 'idarati-1557', 'idarati-1569'],
    gives: { fr: 'Une pension d’invalidité demandée dans le cadre de l’accord de sécurité sociale entre le Maroc et ce pays.', ar: 'راتب العجز في إطار اتفاقية الضمان الاجتماعي بين المغرب وهذا البلد.', en: 'An invalidity pension requested under the social security agreement between Morocco and this country.' },
    who: { fr: 'Les personnes inscrites à la CNSS et à la caisse de ce pays.', ar: 'الأشخاص المسجلون في CNSS وفي صندوق هذا البلد.', en: 'People registered with both CNSS and that country’s fund.' },
    steps: [
      { fr: 'Demandez à la CNSS le formulaire propre à ce pays : son numéro est dans la liste.', ar: 'اطلب من CNSS الاستمارة الخاصة بهذا البلد: رقمها في اللائحة.', en: 'Ask CNSS for the form for that country: its number is in the list.' },
      { fr: 'Faites valider les certificats du spécialiste par la commission médicale provinciale.', ar: 'صادق على شهادات الطبيب المختص لدى اللجنة الطبية الإقليمية.', en: 'Have the specialist’s certificates approved by the provincial medical board.' },
      { fr: 'Déposez le dossier à une agence CNSS.', ar: 'ضع الملف في وكالة CNSS.', en: 'Submit the file to a CNSS office.' },
    ],
  },
};

export const guideFor = (id: string) => Object.values(RIGHTS_GUIDES).find((g) => g.ids.includes(id));

/** What the Listen button reads: the title, then the guide, as two recordings. */
export const titleSpeech = (d: Demarche, lang: Lang) => procedureTitle(d, lang).replace(/\s*\([^)]*khadamaty[^)]*\)/, '');
export const guideSpeech = (g: RightsGuide, lang: Lang) => [g.notice, g.gives, g.who, ...g.steps].flatMap((x) => (x ? [x[lang]] : [])).join(' ');
