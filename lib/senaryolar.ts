// 11. sınıf 1. dönem 1. yazılı senaryoları.
// Kaynak: BAL Yazılı Takvimi ve 11. sınıf konu soru dağılım tabloları (2026–2027).
export type SenaryoOutcome = {
  code: string;
  description: string;
  unit: string;
  topic: string;
  count: number;
};

export type SenaryoSubject = {
  slug: string;
  name: string;
  elective: boolean;
  date: string;
  day: string;
  scenario: number;
  outcomes: readonly SenaryoOutcome[];
  total: number;
};

const subjectSeeds = [
  {
    slug: "biyoloji",
    name: "Biyoloji",
    elective: true,
    date: "03.11.2026",
    day: "Salı",
    scenario: 3,
    outcomes: [
      {
        code: "BİY.11.1.1.",
        description: "Farklı canlıların uyaranlara karşı oluşturduğu tepki mekanizmaları ile ilgili tümevarımsal akıl yürütebilme",
        unit: "TEPKİ",
        topic: "Farklı Canlıların Uyaranlara Karşı Oluşturduğu Tepkiler",
        count: 1,
      },
      {
        code: "BİY.11.1.2.",
        description: "Bitkisel hormonların etkileri hakkında akıl yürütebilme",
        unit: "TEPKİ",
        topic: "Bitkisel Hormonlar, Bitkilerde Tepki Mekanizmaları (Tropizma, Nasti)",
        count: 2,
      },
      {
        code: "BİY.11.1.3.",
        description: "Bitkilerdeki tepki mekanizmalarını sınıflandırabilme",
        unit: "TEPKİ",
        topic: "Bitkisel Hormonlar, Bitkilerde Tepki Mekanizmaları (Tropizma, Nasti)",
        count: 1,
      },
      {
        code: "BİY.11.1.4.",
        description: "Bitkilerde yönelme hareketlerini gözlemleyebileceği deney yapabilme",
        unit: "TEPKİ",
        topic: "Bitkisel Hormonlar, Bitkilerde Tepki Mekanizmaları (Tropizma, Nasti)",
        count: 1,
      },
      {
        code: "BİY.11.1.5.",
        description: "Duyu reseptörlerini ve duyu reseptörlerinin bulunduğu duyu organlarını sınıflandırabilme",
        unit: "TEPKİ",
        topic: "Uyartıların Alınması (Reseptörler, Uyaran Çeşitleri), Nöronların Yapısı, Nöronlarda Sinyal İletimi ve Sinaps, Duyu Organları",
        count: 1,
      },
    ],
  },
  {
    slug: "kimya",
    name: "Kimya",
    elective: true,
    date: "04.11.2026",
    day: "Çarşamba",
    scenario: 3,
    outcomes: [
      {
        code: "KİM.11.1.1.",
        description: "Fiziksel ve kimyasal olaylardaki enerji değişimine ilişkin deney yapabilme",
        unit: "ETKİLEŞİM",
        topic: "Enerji",
        count: 1,
      },
      {
        code: "KİM.11.1.2.",
        description: "Maddelerin enerji kaynağı olma potansiyeline ilişkin hipotezler oluşturabilme",
        unit: "ETKİLEŞİM",
        topic: "Enerji",
        count: 1,
      },
      {
        code: "KİM.11.1.3.",
        description: "Bağ enerjileri temelinde tepkimelerin entalpi değişimine ilişkin tümevarımsal akıl yürütebilme",
        unit: "ETKİLEŞİM",
        topic: "Enerji",
        count: 1,
      },
      {
        code: "KİM.11.1.4.",
        description: "Kimyasal tepkimelerin standart tepkime entalpilerini standart oluşum entalpi verilerini kullanarak tahmin edebilme",
        unit: "ETKİLEŞİM",
        topic: "Enerji",
        count: 3,
      },
      {
        code: "KİM.11.1.5.",
        description: "Kimyasal tepkimelerin gerçekleşme şartlarını açıklamak için kanıt kullanabilme",
        unit: "ETKİLEŞİM",
        topic: "Kimyasal Tepkimelerde Hız",
        count: 1,
      },
    ],
  },
  {
    slug: "tarih",
    name: "Tarih",
    elective: false,
    date: "04.11.2026",
    day: "Çarşamba",
    scenario: 6,
    outcomes: [
      {
        code: "TAR.11.1.1.",
        description: "Osmanlı Devleti’nin 1683-1789 yılları arasındaki siyasi ve askerî mücadelelerini sonuçları açısından değerlendirebilme",
        unit: "1. ÜNİTE: DEĞİŞEN DÜNYADA OSMANLI (1683-1789)",
        topic: "Osmanlı Devleti’nin 1683-1789 Yılları Arasındaki Siyasi ve Askerî Mücadeleleri",
        count: 3,
      },
      {
        code: "TAR.11.1.2.",
        description: "Lale Devri’nde Osmanlı devlet ve toplum hayatında meydana gelen değişimi tarihsel bağlamı içerisinde yorumlayabilme",
        unit: "1. ÜNİTE: DEĞİŞEN DÜNYADA OSMANLI (1683-1789)",
        topic: "Lale Devri’nin Devlet ve Toplum Hayatına Etkileri",
        count: 3,
      },
    ],
  },
  {
    slug: "matematik",
    name: "Matematik",
    elective: true,
    date: "05.11.2026",
    day: "Perşembe",
    scenario: 2,
    outcomes: [
      {
        code: "MAT.11.1.1.",
        description: "İki nicel değişkenli veri ile çalışabilme ve iki nicel değişken arasındaki ilişkililiğe dayalı karar verebilme",
        unit: "İSTATİSTİKSEL ARAŞTIRMA SÜRECİ",
        topic: "İki Nicel Değişkenli Veriler",
        count: 3,
      },
      {
        code: "MAT.11.1.2.",
        description: "Başkaları tarafından oluşturulan iki nicel değişkenli verilerin ilişkililiğine dayalı istatistiksel sonuç veya yorumları tartışabilme",
        unit: "İSTATİSTİKSEL ARAŞTIRMA SÜRECİ",
        topic: "Başkaları Tarafından Oluşturulan İki Nicel Değişkenli Verileri İnceleme",
        count: 1,
      },
      {
        code: "MAT.11.2.1.",
        description: "Üçgenlerde açı, benzerlik ve alan özelliklerinden yola çıkarak dörtgenlerin açı, kenar, köşegen, simetri ve alan özelliklerine ilişkin muhakeme yapabilme",
        unit: "GEOMETRİK ŞEKİLLER",
        topic: "Dörtgenlerin Özellikleri",
        count: 4,
      },
    ],
  },
  {
    slug: "felsefe",
    name: "Felsefe",
    elective: false,
    date: "06.11.2026",
    day: "Cuma",
    scenario: 1,
    outcomes: [
      {
        code: "FEL.11.1.1.",
        description: "Çevre ile ilgili felsefi soru ve problemleri anlayabilme",
        unit: "1. ÜNİTE: ÇEVRE SORUNLARI VE FELSEFE",
        topic: "Çevre ve İnsan İlişkisi, Çevre Etiği (İnsan Merkezci Etik, Canlı Merkezci Etik, Çevre Merkezci Etik)",
        count: 2,
      },
      {
        code: "FEL.11.1.2.",
        description: "Çevre sorunlarıyla ilgili felsefi düşünce ortaya koyabilme",
        unit: "1. ÜNİTE: ÇEVRE SORUNLARI VE FELSEFE",
        topic: "Çevre ve İnsan İlişkisi, Çevre Etiği (İnsan Merkezci Etik, Canlı Merkezci Etik, Çevre Merkezci Etik)",
        count: 2,
      },
      {
        code: "FEL.11.2.1.",
        description: "Teknoloji ile ilgili felsefi soru ve problemleri anlayabilme",
        unit: "2. ÜNİTE: TEKNOLOJİ VE HAYAT",
        topic: "Teknoloji ve İnsan Hayatı, Teknoloji Bağlamında Ontolojik Problemler (Ontolojik Anlam Kaybı, Yabancılaşma), Teknoloji Bağlamında Aksiyolojik Problemler (Güvenlik Sorunları, Değerlerin Tahribatı, Ahlaki Eylemin İmkânı)",
        count: 2,
      },
    ],
  },
  {
    slug: "fizik",
    name: "Fizik",
    elective: true,
    date: "06.11.2026",
    day: "Cuma",
    scenario: 3,
    outcomes: [
      {
        code: "FİZ.11.1.1.",
        description: "Serbest düşme hareketi yapan cisimlerin ivmesine yönelik tümevarımsal akıl yürütebilme",
        unit: "KUVVET VE HAREKET",
        topic: "Serbest Düşme",
        count: 1,
      },
      {
        code: "FİZ.11.1.3.",
        description: "İki boyutta sabit ivmeli hareket ile ilgili tümevarımsal akıl yürütebilme",
        unit: "KUVVET VE HAREKET",
        topic: "İki Boyutta Sabit İvmeli Hareket",
        count: 2,
      },
      {
        code: "FİZ.11.1.4.",
        description: "Newton’ın Hareket Yasaları ile ilgili tümevarımsal akıl yürütebilme",
        unit: "KUVVET VE HAREKET",
        topic: "Newton’ın Hareket Yasaları",
        count: 2,
      },
      {
        code: "FİZ.11.1.5.",
        description: "Newton’ın Hareket Yasalarını serbest cisim diyagramını kullanarak yorumlayabilme",
        unit: "KUVVET VE HAREKET",
        topic: "Newton’ın Hareket Yasaları",
        count: 1,
      },
    ],
  },
  {
    slug: "din-kulturu",
    name: "Din Kültürü ve Ahlak Bilgisi",
    elective: false,
    date: "11.11.2026",
    day: "Çarşamba",
    scenario: 3,
    outcomes: [
      {
        code: "DKAB.11.1.1.",
        description: "Kader ve kaderle ilgili kavramları yapılandırabilme",
        unit: "KADER, İRADE VE SORUMLULUK",
        topic: "İnsan ve Kader",
        count: 1,
      },
      {
        code: "DKAB.11.1.2.",
        description: "İnsan, akıl, irade ve sorumluluk kavramları arasındaki ilişki hakkında eleştirel düşünebilme",
        unit: "KADER, İRADE VE SORUMLULUK",
        topic: "Akıl, İrade ve Sorumluluk Sahibi Bir Varlık Olarak İnsan",
        count: 3,
      },
      {
        code: "DKAB.11.1.3.",
        description: "Bakara suresinin 286. ayetinin mesajlarını anlamak için Kur’an-ı Kerim meallerine başvurabilme",
        unit: "KADER, İRADE VE SORUMLULUK",
        topic: "Kur’an’dan Mesajlar",
        count: 1,
      },
      {
        code: "DKAB.11.2.1.",
        description: "Din tanımlarını ve farklı disiplinlerin dine yaklaşımları arasında mukayese yapabilme",
        unit: "DİN, FELSEFE, BİLİM VE SANAT",
        topic: "Din",
        count: 1,
      },
    ],
  },
  {
    slug: "turk-dili-ve-edebiyati",
    name: "Türk Dili ve Edebiyatı",
    elective: false,
    date: "11.11.2026",
    day: "Çarşamba",
    scenario: 3,
    outcomes: [
      {
        code: "TDE2.2.",
        description: "“Bir Diyeceğim Var!” temasında ele alınan metinlerde anlam oluşturabilme",
        unit: "1. TEMA: BİR DİYECEĞİM VAR!",
        topic: "OKUMA: Tema içeriğine uygun bir Karagöz oyunu, bir mektup; ara metin olarak bir dilekçe",
        count: 2,
      },
      {
        code: "TDE2.3.",
        description: "“Bir Diyeceğim Var!” temasında ele alınan metinleri çözümleyebilme",
        unit: "1. TEMA: BİR DİYECEĞİM VAR!",
        topic: "OKUMA: Tema içeriğine uygun bir Karagöz oyunu, bir mektup; ara metin olarak bir dilekçe",
        count: 2,
      },
      {
        code: "TDE2.4.",
        description: "“Bir Diyeceğim Var!” temasında ele alınan metinlerden hareketle okuma sürecini değerlendirebilme",
        unit: "1. TEMA: BİR DİYECEĞİM VAR!",
        topic: "OKUMA: Tema içeriğine uygun bir Karagöz oyunu, bir mektup; ara metin olarak bir dilekçe",
        count: 1,
      },
      {
        code: "TDE4.3.",
        description: "Günlük hayatta karşılaşılan durumlara ilişkin duygu ve düşüncelerini etkili kullanacağı yazısı için kural uygulayabilme",
        unit: "1. TEMA: BİR DİYECEĞİM VAR!",
        topic: "YAZMA: e-posta yazabilme",
        count: 1,
      },
    ],
  },
] satisfies ReadonlyArray<Omit<SenaryoSubject, "total">>;

export const grade11Senaryolari: readonly SenaryoSubject[] = subjectSeeds.map((subject) => ({
  ...subject,
  total: subject.outcomes.reduce((sum, outcome) => sum + outcome.count, 0),
}));

export const totalQuestionCount = grade11Senaryolari.reduce((sum, subject) => sum + subject.total, 0);
