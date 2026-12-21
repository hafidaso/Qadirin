import { terms } from '../utils/terms';

export interface Province {
  regionCode: string;
  nameFr: string;
  nameAr: string;
}

// The 75 provinces and prefectures: region, French, Arabic, then the other spellings found in the data.gov.ma files.
const ROWS: [region: string, fr: string, ar: string, ...others: string[]][] = [
  ['TTA', 'Tanger-Assilah', 'طنجة-أصيلة', 'Tanger-Assila'],
  ['TTA', 'M’diq-Fnideq', 'المضيق-الفنيدق', 'Mdiq-Fnideq', 'Mdiq-Fnidq'],
  ['TTA', 'Tétouan', 'تطوان'],
  ['TTA', 'Fahs-Anjra', 'الفحص-أنجرة'],
  ['TTA', 'Larache', 'العرائش'],
  ['TTA', 'Al Hoceïma', 'الحسيمة'],
  ['TTA', 'Chefchaouen', 'شفشاون'],
  ['TTA', 'Ouezzane', 'وزان'],
  ['ORI', 'Oujda-Angad', 'وجدة-أنجاد', 'وجدة'],
  ['ORI', 'Nador', 'الناظور', 'الناضور'],
  ['ORI', 'Driouch', 'الدريوش'],
  ['ORI', 'Jerada', 'جرادة'],
  ['ORI', 'Berkane', 'بركان'],
  ['ORI', 'Taourirt', 'تاوريرت', 'تاوريريت'],
  ['ORI', 'Guercif', 'جرسيف'],
  ['ORI', 'Figuig', 'فجيج', 'فجيج- بوعرفة', 'فكيك'],
  ['FMK', 'Fès', 'فاس'],
  ['FMK', 'Meknès', 'مكناس'],
  ['FMK', 'El Hajeb', 'الحاجب'],
  ['FMK', 'Ifrane', 'إفران', 'يفرن'],
  ['FMK', 'Moulay Yacoub', 'مولاي يعقوب', 'م,يعقوب'],
  ['FMK', 'Sefrou', 'صفرو'],
  ['FMK', 'Boulemane', 'بولمان'],
  ['FMK', 'Taounate', 'تاونات'],
  ['FMK', 'Taza', 'تازة'],
  ['RSK', 'Rabat', 'الرباط', 'د.المستقلة تواكة'],
  ['RSK', 'Salé', 'سلا'],
  ['RSK', 'Skhirate-Témara', 'الصخيرات-تمارة', 'Skhirate- Tém'],
  ['RSK', 'Kénitra', 'القنيطرة'],
  ['RSK', 'Khémisset', 'الخميسات'],
  ['RSK', 'Sidi Kacem', 'سيدي قاسم'],
  ['RSK', 'Sidi Slimane', 'سيدي سليمان'],
  ['BMK', 'Béni Mellal', 'بني ملال'],
  ['BMK', 'Azilal', 'أزيلال'],
  ['BMK', 'Fquih Ben Salah', 'الفقيه بن صالح', 'الفقيه بنصالح', 'Fkih Ben Saleh'],
  ['BMK', 'Khénifra', 'خنيفرة'],
  ['BMK', 'Khouribga', 'خريبكة'],
  ['CAS', 'Casablanca', 'الدار البيضاء',
    'الحي الحسني', 'الفداء - مرس السلطان', 'عين السبع الحي المحمدي', 'سيدي البرنوصي', 'انفا', 'بنمسيك', 'عين الشق', 'مولاي رشيد',
    'س.البرنوصي زناتة', 'ابن مسيك مولاي رشيد', 'عين الشق الحي الحسني', 'الدار البيضاء آنفا',
    'Casablanca Anfa', 'Al Fida-Mers Sultan', 'Aïn Sebaâ-Hay Mohammadi', 'Hay Hassani', 'Aïn Chok', 'Sidi Bernoussi', 'Ben Msick', 'Moulay Rachid',
    'Préf. d’Arr. Casablanca A', 'Préf. d’Arr. Al Fida-Mers', 'Préf. d’Arr. Aïn Sebaâ-Ha', 'Préf. d’Arr. Aïn Chock', 'Préf. d’Arr. Hay Hassani'],
  ['CAS', 'Mohammadia', 'المحمدية', 'Mohammedia'],
  ['CAS', 'El Jadida', 'الجديدة'],
  ['CAS', 'Nouaceur', 'النواصر'],
  ['CAS', 'Médiouna', 'مديونة'],
  ['CAS', 'Benslimane', 'بنسليمان', 'ابن سليمان'],
  ['CAS', 'Berrechid', 'برشيد'],
  ['CAS', 'Settat', 'سطات', 'El Borouj / Settat', 'Ben Ahmed / Settat'],
  ['CAS', 'Sidi Bennour', 'سيدي بنور'],
  ['MSF', 'Marrakech', 'مراكش'],
  ['MSF', 'Chichaoua', 'شيشاوة'],
  ['MSF', 'Al Haouz', 'الحوز'],
  ['MSF', 'El Kelâa des Sraghna', 'قلعة السراغنة', 'El Kelâa des S'],
  ['MSF', 'Essaouira', 'الصويرة'],
  ['MSF', 'Rehamna', 'الرحامنة', 'Rehamena'],
  ['MSF', 'Safi', 'آسفي'],
  ['MSF', 'Youssoufia', 'اليوسفية'],
  ['DRT', 'Errachidia', 'الرشيدية'],
  ['DRT', 'Ouarzazate', 'ورزازات'],
  ['DRT', 'Midelt', 'ميدلت'],
  ['DRT', 'Tinghir', 'تنغير'],
  ['DRT', 'Zagora', 'زاكورة'],
  ['SMS', 'Agadir Ida-Ou-Tanane', 'أكادير إداوتنان', 'أكادير', 'Agadir-Ida -O'],
  ['SMS', 'Inezgane-Aït Melloul', 'إنزكان-أيت ملول'],
  ['SMS', 'Chtouka-Aït Baha', 'اشتوكة-أيت باها'],
  ['SMS', 'Taroudant', 'تارودانت', 'Taroudannt'],
  ['SMS', 'Tiznit', 'تيزنيت', 'تزنيت'],
  ['SMS', 'Tata', 'طاطا'],
  ['GON', 'Guelmim', 'كلميم'],
  ['GON', 'Assa-Zag', 'أسا-الزاك', 'أسا', 'Zag'],
  ['GON', 'Tan-Tan', 'طانطان'],
  ['GON', 'Sidi Ifni', 'سيدي إفني', 'سيدي ايفني'],
  ['LSH', 'Laâyoune', 'العيون'],
  ['LSH', 'Boujdour', 'بوجدور'],
  ['LSH', 'Tarfaya', 'طرفاية'],
  ['LSH', 'Es-Semara', 'السمارة', 'Smara'],
  ['DOD', 'Oued Ed-Dahab', 'وادي الذهب', 'الداخلة'],
  ['DOD', 'Aousserd', 'أوسرد'],
];

export const PROVINCES: Province[] = ROWS.map(([regionCode, nameFr, nameAr]) => ({ regionCode, nameFr, nameAr }));

const bySpelling = new Map(ROWS.flatMap(([, ...names], i) => names.map((name) => [terms(name), PROVINCES[i]] as const)));

/** The official province behind any spelling used in the files. */
export function provinceOf(place: { province: string }): Province | undefined {
  return bySpelling.get(terms(place.province));
}
