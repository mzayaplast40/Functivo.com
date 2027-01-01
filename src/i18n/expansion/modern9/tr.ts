import type { ModernPhase9Bundle } from "@/i18n/expansion/modern9/types";

export const MODERN9_TR: ModernPhase9Bundle = {
  "roiCagr": {
    "navName": "Yatırım Getirisi ROI ve CAGR",
    "shortDesc": "Basit ROI, yıllık bileşik büyüme oranı (CAGR), düzensiz nakit akışları için XIRR ve zaman ağırlıklı getiri (TWR) hesaplayın.",
    "seoTitle": "ROI ve CAGR Hesaplayıcı — Yıllık Bileşik Getiri",
    "seoDescription": "Yatırım getirisi ROI, yıllık bileşik büyüme CAGR, XIRR ve zaman ağırlıklı getiriyi enflasyon, A/B analizi ve CSV ile hesaplayın.",
    "badge": "Yatırım ve Getiri • Yıllık Büyüme",
    "heading": "ROI, CAGR ve Yıllık Bileşik Getiri Hesaplayıcı",
    "subtitle": "Basit getiri, yıllık bileşik büyüme hızı ve nakit akışları için XIRR oranını enflasyon etkisini arındırarak hesaplayın.",
    "longSeoDesc": "Yatırımlarınızın net getirisini bileşik büyüme formülleri ve nakit akışlarıyla profesyonel standartlarda hesaplayın.",
    "howToTitle": "ROI, CAGR ve XIRR nasıl hesaplanır",
    "howToSteps": [
      "Başlangıç sermayesini, nihai değeri, masrafları ve süreyi yıl, ay veya gün olarak girin.",
      "Yıllık bileşik büyüme oranını (CAGR), sermaye katını (MOIC) ve enflasyondan arındırılmış reel getiriyi inceleyin.",
      "Farklı tarihlerde para yatırma ve çekme varsa XIRR sekmesine nakit akışlarını ekleyin.",
      "Portföy yöneticisi başarısını nakit giriş-çıkışlarından bağımsız ölçmek için TWR sekmesini kullanın."
    ],
    "faqTitle": "ROI ve CAGR hakkında sıkça sorulan sorular",
    "faqs": [
      {
        "q": "Basit ROI ile CAGR arasındaki fark nedir?",
        "a": "ROI tüm dönemin toplam yüzdesel kazancını ölçerken, CAGR bu kazancı yıllık sabit bileşik orana dönüştürür."
      },
      {
        "q": "Ne zaman CAGR yerine XIRR kullanmalıyım?",
        "a": "Tek seferlik sabit yatırımlar için CAGR; ara dönemlerde para ekleme veya çekme varsa XIRR kullanılmalıdır."
      },
      {
        "q": "Zaman ağırlıklı getiri (TWR) nedir?",
        "a": "TWR, nakit giriş ve çıkışlarının zamanlama etkisini nötralize ederek portföyün saf performansını gösterir."
      },
      {
        "q": "Enflasyon CAGR getirisini nasıl etkiler?",
        "a": "Nominal CAGR para birimi cinsinden artışı gösterir; Fisher formülü ile hesaplanan reel CAGR satın alma gücü artışını verir."
      },
      {
        "q": "Zarar durumunda CAGR hesaplanabilir mi?",
        "a": "Evet, nihai değer başlangıçtan düşükse CAGR negatif çıkar. Değer sıfırlanırsa CAGR tam olarak %-100 olur."
      }
    ],
    "tabs": {
      "roiCagr": "ROI ve CAGR",
      "xirr": "Nakit Akışları (XIRR)",
      "twr": "Zaman Ağırlıklı (TWR)",
      "compare": "A/B Karşılaştırma"
    },
    "sections": {
      "singleInvestment": "Tek Seferlik Yatırım",
      "cashFlows": "Tarihli Nakit Akışları",
      "subPeriods": "Alt Dönem Getirileri (TWR)",
      "compare": "Senaryo Karşılaştırma",
      "results": "Temel Göstergeler",
      "charts": "Büyüme Grafiği",
      "presets": "Örnek Senaryolar",
      "targetTools": "Hedef Hesaplama"
    },
    "labels": {
      "currency": "Para Birimi",
      "initialInvestment": "Başlangıç yatırımı",
      "endingValue": "Nihai portföy değeri",
      "additionalCosts": "Ek ücret ve masraflar",
      "dividendsIncome": "Elde edilen temettü ve gelirler",
      "periodMode": "Süre türü",
      "years": "Yatırım süresi (Yıl)",
      "months": "Yatırım süresi (Ay)",
      "days": "Yatırım süresi (Gün)",
      "startDate": "Başlangıç tarihi",
      "endDate": "Bitiş tarihi",
      "dayCount": "Gün sayım kuralı",
      "inflationRate": "Yıllık beklenen enflasyon (%)",
      "targetValue": "Hedeflenen portföy değeri",
      "targetYears": "Hedefe kalan yıl",
      "targetCagr": "Gereken yıllık CAGR (%)",
      "cashFlowDate": "İşlem tarihi",
      "cashFlowAmount": "Miktar (+ giriş / − çıkış)",
      "cashFlowNote": "Açıklama",
      "addRow": "+ Akış Ekle",
      "removeRow": "Sil",
      "pasteSpreadsheet": "Tablodan Yapıştır",
      "pastePlaceholder": "2023-01-01, -10000\n2025-01-01, 15400",
      "importPasted": "İçe Aktar",
      "subPeriodName": "Dönem Adı",
      "subPeriodReturn": "Dönem Getirisi (%)",
      "subPeriodMonths": "Ay Sayısı",
      "addSubPeriod": "+ Alt Dönem Ekle",
      "copySummary": "Özeti Kopyala",
      "copied": "Kopyalandı!",
      "clearSaved": "Verileri Temizle",
      "scenarioA": "Senaryo A",
      "scenarioB": "Senaryo B",
      "copyAToB": "A'yı B'ye Kopyala",
      "reset": "Sıfırla",
      "smoothCagrWarning": "CAGR sabit bir bileşik büyüme varsayar; dalgalı ve ara para girişli yatırımlarda XIRR tercih edin.",
      "extrapolatedWarning": "1 yıldan kısa sürelerde yıllık oran teorik bir projeksiyondur.",
      "multipleIrrsWarning": "Art arda işaret değiştiren nakit akışları birden çok iç verim oranı oluşturabilir.",
      "twrExplainer": "TWR nakit giriş ve çıkışlarını dışarıda tutarak varlık yöneticisinin saf getirisini gösterir.",
      "showDataTable": "Veri tablosunu göster",
      "hideDataTable": "Veri tablosunu gizle",
      "planningDisclaimer": "Bu araç eğitim ve analiz amaçlıdır, yatırım tavsiyesi niteliği taşımaz.",
      "privacyNote": "Tüm hesaplamalar tarayıcınızda yerel ve gizli olarak çalışır.",
      "formulaNote": "CAGR = (Nihai / Başlangıç)^(1 / Yıl) − 1"
    },
    "options": {
      "yearsMode": "Yıl",
      "monthsMode": "Ay",
      "daysMode": "Gün",
      "datesMode": "Net Tarihler",
      "actual365": "Gerçek / 365 Gün",
      "months12": "Ay / 12"
    },
    "outputs": {
      "roi": "Toplam Getiri (ROI)",
      "annualizedRoi": "Basit Yıllık ROI",
      "cagr": "Yıllık Bileşik Büyüme (CAGR)",
      "realCagr": "Reel CAGR (Net)",
      "moic": "Sermaye Katı (MOIC)",
      "netGain": "Net Kazanç / Zarar",
      "doublingTime": "Sermayeyi İkiye Katlama Süresi",
      "ruleOf72": "72 Kuralı Tahmini",
      "xirr": "İç Verim Oranı (XIRR)",
      "twrCumulative": "Kümülatif TWR Getirisi",
      "twrAnnualized": "Yıllıklandırılmış TWR",
      "totalInvested": "Toplam Yatırılan Tutar",
      "totalReceived": "Toplam Alınan Tutar",
      "requiredCagr": "Hedef İçin Gereken CAGR",
      "requiredEndingValue": "Gereken Nihai Tutar",
      "yearsSuffix": "yıl",
      "monthsSuffix": "ay",
      "daysSuffix": "gün",
      "notApplicable": "—"
    },
    "presets": {
      "investmentAvsB": "Yatırım A vs Yatırım B",
      "holding3Vs5": "3 Yıl vs 5 Yıl Vade",
      "withVsWithoutFees": "Masraflı vs Masrafsız",
      "lumpVsMonthly": "Toplu Para vs Aylık Yatırım",
      "nominalVsReal": "Nominal vs %3 Enflasyonlu Reel"
    },
    "charts": {
      "trajectoryTitle": "Yıllara Göre Sermaye Gelişimi",
      "comparisonBarTitle": "Getiri Göstergeleri Karşılaştırması",
      "capitalDonutTitle": "Portföy Bileşimi",
      "cagrPathSeries": "Bileşik Büyüme Yolu",
      "realPathSeries": "Reel Satın Alma Gücü",
      "targetLine": "Hedef Değer",
      "metricRoi": "Toplam ROI",
      "metricCagr": "Yıllık CAGR",
      "metricXirr": "XIRR Oranı",
      "metricTwr": "Yıllık TWR",
      "initialCapitalSlice": "Başlangıç Sermayesi",
      "contributionsSlice": "Ekstra Katkılar",
      "growthSlice": "Toplam Kazanç",
      "xYears": "Yıl",
      "yAmount": "Tutar",
      "colYear": "Yıl",
      "colImpliedValue": "Öngörülen Değer",
      "colRealValue": "Reel Değer"
    },
    "compare": {
      "title": "Yatırım Karşılaştırması",
      "deltaTitle": "Senaryo B vs A Farkı",
      "metricCol": "Gösterge",
      "deltaCol": "Fark",
      "pctCol": "% Değişim",
      "statusCol": "Durum",
      "better": "Daha İyi",
      "worse": "Daha Kötü",
      "same": "Eşit"
    },
    "csv": {
      "exportLabel": "Yatırım Raporunu CSV İndir",
      "sectionSummary": "GETİRİ VE KAZANÇ ÖZETİ",
      "sectionCashFlows": "NAKİT AKIŞLARI TABLOSU",
      "sectionTrajectory": "YILLIK BÜYÜME PROJEKSİYONU"
    },
    "errors": {
      "invalidInitial": "Başlangıç yatırımı sıfırdan büyük olmalıdır.",
      "invalidFinal": "Nihai değer sıfır veya pozitif olmalıdır.",
      "invalidPeriod": "Yatırım süresi sıfırdan büyük olmalıdır.",
      "insufficientFlows": "XIRR hesabı için en az iki tarihli nakit akışı gerekir.",
      "noSignChange": "Nakit akışları en az bir pozitif ve bir negatif değer içermelidir.",
      "noSolution": "Girilen verilerle tutarlı bir getiri oranı bulunamadı.",
      "convergenceFailed": "İç verim oranı hesaplaması yakınsamadı."
    }
  },
  "currencyConverter": {
    "navName": "Döviz Çevirici",
    "shortDesc": "Avrupa Merkez Bankası resmi kurlarıyla 45+ döviz çevirin ve gizli banka komisyonlarını tespit edin.",
    "seoTitle": "Döviz Çevirici — Canlı Kur ve Gizli Banka Farkı",
    "seoDescription": "Resmi piyasa kuru ile döviz çevirin, çoklu kur tablosu, geçmiş trendler ve gizli banka komisyonunu hesaplayın.",
    "badge": "Canlı Kurlar • Avrupa Merkez Bankası",
    "heading": "Döviz Çevirici ve Banka Komisyonu Hesaplayıcı",
    "subtitle": "Resmi ECB gösterge kurları ile anlık döviz çevirisi yapın ve bankaların kur farkı gizli maliyetini görün.",
    "longSeoDesc": "Uluslararası piyasa kurlarını baz alarak döviz dönüşümü yapın ve banka ya da kart komisyonlarının gerçek maliyetini hesaplayın.",
    "howToTitle": "Döviz nasıl çevrilir ve kur farkı nasıl hesaplanır",
    "howToSteps": [
      "Çevirmek istediğiniz tutarı girin ve kaynak ile hedef para birimlerini seçin.",
      "Resmi piyasa kurunu ve elinize geçecek net tutarı görüntüleyin.",
      "Banka veya aracı kurumun teklif ettiği kuru girerek gizli kur farkı maliyetini inceleyin.",
      "Aynı anda 10 farklı para biriminde karşılığını görmek için çoklu kur tablosunu açın."
    ],
    "faqTitle": "Döviz işlemleri hakkında sıkça sorulan sorular",
    "faqs": [
      {
        "q": "Piyasa orta kuru (Mid-market rate) nedir?",
        "a": "Bankalararası toptan piyasalarda alım ve satım fiyatlarının tam ortasında yer alan en adil gösterge kurdur."
      },
      {
        "q": "Kurlar anlık mı güncelleniyor?",
        "a": "Avrupa Merkez Bankası'nın (ECB) günlük resmi gösterge kurlarını temel alıyoruz."
      },
      {
        "q": "Bankalar kur farkını nasıl gizler?",
        "a": "Bankalar resmi piyasa kurunun üzerine yüzde ekleyerek komisyonsuz işlem yaptıklarını iddia edebilirler."
      },
      {
        "q": "Hangi para birimlerinde kuruş / sent yoktur?",
        "a": "Japon Yeni (JPY) ve Kore Wonu (KRW) sıfır basamaklıdır; Kuveyt Dinarı (KWD) ise 3 basamaklıdır."
      },
      {
        "q": "İnternet bağlantısı kesilirse çalışır mı?",
        "a": "Evet, çevrimdışı durumda sistem en son kayıtlı resmi gösterge kurlarını kullanarak kesintisiz çalışır."
      }
    ],
    "tabs": {
      "convert": "Döviz Çevirici",
      "multiTarget": "Çoklu Kur Tablosu",
      "history": "Geçmiş Trendler",
      "markupCheck": "Banka Farkı ve Komisyon",
      "compare": "A/B Karşılaştırma"
    },
    "sections": {
      "calculator": "Hızlı Çeviri",
      "multiResults": "Çoklu Karşılıklar",
      "historyStats": "Dönem İstatistikleri",
      "bankMarkup": "Banka Komisyon Analizi",
      "charts": "Kur Grafiği",
      "presets": "Örnek Döviz İşlemleri"
    },
    "labels": {
      "amount": "Çevrilecek Tutar",
      "fromCurrency": "Kaynak Para Birimi",
      "toCurrency": "Hedef Para Birimi",
      "swap": "Para Birimlerini Değiştir",
      "modeDirection": "Çeviri Yönü",
      "sourceToTarget": "Elimdeki tutarı çevir (Kaynak → Hedef)",
      "targetToSource": "Hedef tutara göre kaynak hesapla (Hedef → Kaynak)",
      "targetNeeded": "İstenen net hedef tutar",
      "providerSpreadPct": "Kur farkı marjı (%)",
      "fixedFee": "Sabit transfer ücreti",
      "offeredRate": "Bankanın teklif ettiği kur",
      "ratesDateLabel": "ECB Resmi Referans Tarihi",
      "statusFresh": "Güncel Kur",
      "statusCached": "Önbellekte",
      "statusOffline": "Çevrimdışı Mod",
      "statusManual": "Manuel Kur",
      "manualRate": "Özel kur gir",
      "useManualRate": "Özel kur kullan",
      "searchCurrency": "Para birimi ara...",
      "popularCurrencies": "Popüler Para Birimleri",
      "allCurrencies": "Tüm Para Birimleri",
      "sameCurrencyNotice": "Kaynak ve hedef para birimleri aynı.",
      "midMarketDisclaimer": "Gösterge kurlarıdır. Ticari bankalar ek komisyon ve marj uygulayabilir.",
      "financialDisclaimer": "Bu araç bilgilendirme amaçlıdır; finansal işlem garantisi vermez.",
      "copyResult": "Sonucu Kopyala",
      "copied": "Kopyalandı!",
      "clearSaved": "Geçmişi Temizle",
      "scenarioA": "Senaryo A",
      "scenarioB": "Senaryo B",
      "copyAToB": "A'yı B'ye Kopyala",
      "reset": "Sıfırla",
      "manageMultiCurrencies": "Çoklu Tabloyu Düzenle",
      "range7D": "7 Gün",
      "range1M": "1 Ay",
      "range3M": "3 Ay",
      "range1Y": "1 Yıl",
      "range5Y": "5 Yıl"
    },
    "outputs": {
      "netReceived": "Ele Geçecek Net Tutar",
      "sourceRequired": "Gereken Gönderim Tutarı",
      "midMarketRate": "Resmi Orta Piyasa Kuru",
      "inverseRate": "Ters Kur Değeri",
      "grossValue": "Komisyonsuz Brüt Tutar",
      "spreadFeeCost": "Toplam Kur Farkı ve Masraf",
      "effectiveRate": "Gerçekleşen Efektif Kur",
      "markupPct": "Gizli Banka Komisyonu",
      "extraCostTarget": "Hedef Para Cinsinden Ekstra Kayıp",
      "extraCostSource": "Kaynak Para Cinsinden Ekstra Kayıp",
      "totalCostWithFee": "Toplam Maliyet (Fark + Ücret)",
      "historyMin": "Dönem En Düşük",
      "historyMax": "Dönem En Yüksek",
      "historyAvg": "Dönem Ortalaması",
      "historyChange": "Dönem Değişimi",
      "historyVolatility": "Günlük Volatilite (Standart Sapma)",
      "noHistoryData": "Bu parite için geçmiş veri bulunamadı."
    },
    "presets": {
      "eurVsGbp": "EUR'dan GBP ve USD'ye",
      "usdVsJpySpread": "%1.5 fark ile USD/JPY",
      "sendVsReceive": "1.000 Gönder vs 1.000 Net Al",
      "bankVsMidMarket": "Banka Teklifi vs Resmi Kur",
      "travelVsRemittance": "Tatil Parası vs Uluslararası Transfer"
    },
    "charts": {
      "historyTitle": "Tarihsel Kur Değişimi",
      "scenarioALine": "Senaryo A Kuru",
      "scenarioBLine": "Senaryo B Kuru",
      "xDate": "Tarih",
      "yRate": "Döviz Kuru",
      "colCurrency": "Para Birimi",
      "colRate": "Orta Kur",
      "colConverted": "Çevrilen Tutar"
    },
    "compare": {
      "title": "Döviz Senaryo Karşılaştırması",
      "deltaTitle": "Senaryo B vs A Farkı",
      "metricCol": "Gösterge",
      "deltaCol": "Fark",
      "pctCol": "% Değişim",
      "statusCol": "Durum",
      "better": "Avantajlı",
      "worse": "Dezavantajlı",
      "same": "Eşit"
    },
    "csv": {
      "exportLabel": "Döviz Analizini CSV İndir",
      "sectionSummary": "DÖVİZ VE KOMİSYON ÖZETİ",
      "sectionRates": "KULLANILAN RESMİ KURLAR",
      "sectionMulti": "ÇOKLU KUR LİSTESİ",
      "sectionHistory": "TARİHSEL KURLAR"
    },
    "errors": {
      "invalidAmount": "Tutar sıfırdan büyük olmalıdır.",
      "unsupportedPair": "Seçilen para birimi çifti desteklenmiyor.",
      "networkError": "Canlı kurlar alınamadı; yerel yedek kurlar kullanılıyor."
    }
  }
};
