import type { LocaleCode } from "@/i18n/translations";

type ExtraLocale = Exclude<LocaleCode, "en" | "ar" | "it" | "bn" | "id">;
type CalcTuple = Record<ExtraLocale, [name: string, desc: string]>;
type LocaleText = Record<ExtraLocale, string>;

export const TECH_EXTRA_CALC: Record<string, CalcTuple> = {
  "download-time-bandwidth": {
    es: [
      "Tiempo de descarga y transferencia",
      "Calcula el tiempo exacto de descarga o subida según tamaño (MB/GB/TB), velocidad (Mbps/Gbps) y eficiencia.",
    ],
    fr: [
      "Temps de téléchargement et débit",
      "Calculez la durée exacte de transfert (MB/GB/TB) selon votre débit (Mbps/Gbps) et l'efficacité réseau.",
    ],
    de: [
      "Downloadzeit- & Bandbreitenrechner",
      "Berechnet die genaue Übertragungsdauer aus Dateigröße (MB/GB/TB), Leitung (Mbps/Gbps) und Effizienz.",
    ],
    pt: [
      "Tempo de download e largura de banda",
      "Calcule o tempo exato para baixar ou enviar arquivos (MB/GB/TB) conforme a velocidade e eficiência.",
    ],
    "pt-pt": [
      "Tempo de transferência e largura de banda",
      "Calcule a duração exata de transferência (MB/GB/TB) segundo a velocidade (Mbps/Gbps) e eficiência.",
    ],
    tr: [
      "İndirme Süresi ve Bant Genişliği",
      "Dosya boyutu (MB/GB/TB), internet hızı (Mbps/Gbps) ve ağ verimliliğine göre tam aktarım süresini bulun.",
    ],
    zh: [
      "下载速度与文件传输时间计算器",
      "按文件大小（MB/GB/TB）、带宽（Mbps/Gbps）与实际网络效率精确测算下载或上传耗时。",
    ],
    ru: [
      "Время загрузки и пропускная способность",
      "Точный расчёт времени скачивания или отправки (МБ/ГБ/ТБ) по скорости канала и КПД сети.",
    ],
    hi: [
      "डाउनलोड समय और बैंडविड्थ कैलकुलेटर",
      "फ़ाइल आकार (MB/GB/TB), इंटरनेट स्पीड (Mbps/Gbps) और नेटवर्क दक्षता से सटीक ट्रांसफ़र समय निकालें।",
    ],
    ja: [
      "ダウンロード時間・転送速度計算",
      "ファイル容量(MB/GB/TB)・回線速度(Mbps/Gbps)・実効効率から正確な転送時間を算出。",
    ],
    ko: [
      "다운로드 시간·대역폭 계산기",
      "파일 크기(MB/GB/TB), 인터넷 속도(Mbps/Gbps), 네트워크 효율로 정확한 전송 시간을 계산합니다.",
    ],
  },
  "cctv-storage-bandwidth": {
    es: [
      "Almacenamiento CCTV y ancho de banda",
      "Calcula TB de disco duro, Mbps y número de unidades según cámaras, resolución, FPS, H.264/H.265 y días.",
    ],
    fr: [
      "Stockage CCTV et bande passante",
      "Estimez la capacité disque (To), le débit (Mbps) et le nombre de disques selon caméras, FPS et codec.",
    ],
    de: [
      "CCTV-Speicher- & Bandbreitenrechner",
      "Berechnet benötigten Festplattenspeicher (TB), Datenrate und Laufwerke nach Kameras, FPS und H.265.",
    ],
    pt: [
      "Armazenamento CFTV e largura de banda",
      "Estime espaço em HD (TB), taxa em Mbps e discos conforme câmeras, resolução, FPS, codec e dias.",
    ],
    "pt-pt": [
      "Armazenamento CCTV e largura de banda",
      "Estime espaço em disco (TB), Mbps e número de discos conforme câmaras, resolução, FPS e codec.",
    ],
    tr: [
      "CCTV Depolama ve Bant Genişliği",
      "Kamera sayısı, çözünürlük, FPS, H.264/H.265 ve gün sayısına göre gereken TB ve disk adedini bulun.",
    ],
    zh: [
      "监控摄像头存储与带宽计算器",
      "按摄像头数量、分辨率、帧率 FPS、H.264/H.265 编码与保存天数计算所需硬盘 TB 及带宽。",
    ],
    ru: [
      "Расчёт архива и трафика CCTV",
      "Определите объём диска (ТБ), полосу (Мбит/с) и число HDD по камерам, разрешению, FPS и кодеку.",
    ],
    hi: [
      "CCTV स्टोरेज और बैंडविड्थ कैलकुलेटर",
      "कैमरा संख्या, रेज़ोल्यूशन, FPS, H.264/H.265 और रिकॉर्डिंग दिनों से आवश्यक TB व HDD निकालें।",
    ],
    ja: [
      "防犯カメラ(CCTV)容量・帯域計算",
      "台数・解像度・FPS・H.264/H.265・保存日数から必要なHDD容量(TB)と帯域(Mbps)を算出。",
    ],
    ko: [
      "CCTV 저장 용량·대역폭 계산기",
      "카메라 수, 해상도, FPS, H.264/H.265, 보존 일수에 따라 필요한 HDD(TB)와 대역폭을 계산합니다.",
    ],
  },
};

export const TECH_EXTRA_FIELD_LABELS: Record<ExtraLocale, Record<string, string>> = {
  es: {
    transferFileSize: "Tamaño del archivo",
    transferSizeUnit: "Unidad de tamaño",
    linkSpeedVal: "Velocidad de conexión",
    linkSpeedUnit: "Unidad de velocidad",
    networkEfficiencyPct: "Eficiencia de red (%)",
    cctvCameraCount: "Número de cámaras",
    cctvResolution: "Resolución de video",
    cctvFps: "Cuadros por segundo (FPS)",
    cctvCodec: "Códec de compresión",
    cctvMotionMode: "Horario de grabación",
    cctvDays: "Días de retención",
    cctvDriveSizeTb: "Capacidad por disco (TB)",
  },
  fr: {
    transferFileSize: "Taille du fichier",
    transferSizeUnit: "Unité de taille",
    linkSpeedVal: "Vitesse de connexion",
    linkSpeedUnit: "Unité de débit",
    networkEfficiencyPct: "Efficacité réseau (%)",
    cctvCameraCount: "Nombre de caméras",
    cctvResolution: "Résolution vidéo",
    cctvFps: "Images par seconde (FPS)",
    cctvCodec: "Codec de compression",
    cctvMotionMode: "Planning d'enregistrement",
    cctvDays: "Jours de conservation",
    cctvDriveSizeTb: "Capacité par disque (To)",
  },
  de: {
    transferFileSize: "Dateigröße",
    transferSizeUnit: "Größeneinheit",
    linkSpeedVal: "Internetgeschwindigkeit",
    linkSpeedUnit: "Geschwindigkeitseinheit",
    networkEfficiencyPct: "Netzeffizienz (%)",
    cctvCameraCount: "Anzahl Kameras",
    cctvResolution: "Videoauflösung",
    cctvFps: "Bildrate (FPS)",
    cctvCodec: "Videokomprimierung",
    cctvMotionMode: "Aufnahmeplan",
    cctvDays: "Speicherdauer (Tage)",
    cctvDriveSizeTb: "Festplattengröße (TB)",
  },
  pt: {
    transferFileSize: "Tamanho do arquivo",
    transferSizeUnit: "Unidade de tamanho",
    linkSpeedVal: "Velocidade da internet",
    linkSpeedUnit: "Unidade de velocidade",
    networkEfficiencyPct: "Eficiência da rede (%)",
    cctvCameraCount: "Número de câmeras",
    cctvResolution: "Resolução de vídeo",
    cctvFps: "Quadros por segundo (FPS)",
    cctvCodec: "Codec de compressão",
    cctvMotionMode: "Agenda de gravação",
    cctvDays: "Dias de gravação",
    cctvDriveSizeTb: "Tamanho por disco (TB)",
  },
  "pt-pt": {
    transferFileSize: "Tamanho do ficheiro",
    transferSizeUnit: "Unidade de tamanho",
    linkSpeedVal: "Velocidade de ligação",
    linkSpeedUnit: "Unidade de velocidade",
    networkEfficiencyPct: "Eficiência da rede (%)",
    cctvCameraCount: "Número de câmaras",
    cctvResolution: "Resolução de vídeo",
    cctvFps: "Fotogramas por segundo (FPS)",
    cctvCodec: "Codec de compressão",
    cctvMotionMode: "Modo de gravação",
    cctvDays: "Dias de retenção",
    cctvDriveSizeTb: "Tamanho do disco (TB)",
  },
  tr: {
    transferFileSize: "Dosya Boyutu",
    transferSizeUnit: "Boyut Birimi",
    linkSpeedVal: "İnternet Hızı",
    linkSpeedUnit: "Hız Birimi",
    networkEfficiencyPct: "Ağ Verimliliği (%)",
    cctvCameraCount: "Kamera Sayısı",
    cctvResolution: "Video Çözünürlüğü",
    cctvFps: "Kare Hızı (FPS)",
    cctvCodec: "Sıkıştırma Codec",
    cctvMotionMode: "Kayıt Düzeni",
    cctvDays: "Kayıt Süresi (Gün)",
    cctvDriveSizeTb: "Disk Kapasitesi (TB)",
  },
  zh: {
    transferFileSize: "文件大小",
    transferSizeUnit: "容量单位",
    linkSpeedVal: "网络带宽速度",
    linkSpeedUnit: "速度单位",
    networkEfficiencyPct: "实际网络效率 (%)",
    cctvCameraCount: "摄像头数量",
    cctvResolution: "视频分辨率",
    cctvFps: "帧率 (FPS)",
    cctvCodec: "视频压缩编码",
    cctvMotionMode: "录像时间策略",
    cctvDays: "录像保留天数",
    cctvDriveSizeTb: "单块硬盘容量 (TB)",
  },
  ru: {
    transferFileSize: "Размер файла",
    transferSizeUnit: "Единица размера",
    linkSpeedVal: "Скорость канала",
    linkSpeedUnit: "Единица скорости",
    networkEfficiencyPct: "КПД сети (%)",
    cctvCameraCount: "Количество камер",
    cctvResolution: "Разрешение видео",
    cctvFps: "Кадры в секунду (FPS)",
    cctvCodec: "Кодек сжатия",
    cctvMotionMode: "Режим записи",
    cctvDays: "Срок хранения (дней)",
    cctvDriveSizeTb: "Объём одного диска (ТБ)",
  },
  hi: {
    transferFileSize: "फ़ाइल आकार",
    transferSizeUnit: "आकार इकाई",
    linkSpeedVal: "इंटरनेट स्पीड",
    linkSpeedUnit: "स्पीड इकाई",
    networkEfficiencyPct: "नेटवर्क दक्षता (%)",
    cctvCameraCount: "कैमरों की संख्या",
    cctvResolution: "वीडियो रेज़ोल्यूशन",
    cctvFps: "फ़्रेम रेट (FPS)",
    cctvCodec: "कम्प्रेशन कोडेक",
    cctvMotionMode: "रिकॉर्डिंग शेड्यूल",
    cctvDays: "रिकॉर्डिंग दिन",
    cctvDriveSizeTb: "हार्ड ड्राइव आकार (TB)",
  },
  ja: {
    transferFileSize: "ファイルサイズ",
    transferSizeUnit: "容量単位",
    linkSpeedVal: "回線速度",
    linkSpeedUnit: "速度単位",
    networkEfficiencyPct: "実効ネットワーク効率 (%)",
    cctvCameraCount: "カメラ台数",
    cctvResolution: "動画解像度",
    cctvFps: "フレームレート (FPS)",
    cctvCodec: "圧縮コーデック",
    cctvMotionMode: "録画スケジュール",
    cctvDays: "保存日数",
    cctvDriveSizeTb: "HDD 1台の容量 (TB)",
  },
  ko: {
    transferFileSize: "파일 크기",
    transferSizeUnit: "용량 단위",
    linkSpeedVal: "회선 속도",
    linkSpeedUnit: "속도 단위",
    networkEfficiencyPct: "네트워크 효율 (%)",
    cctvCameraCount: "카메라 대수",
    cctvResolution: "영상 해상도",
    cctvFps: "초당 프레임 (FPS)",
    cctvCodec: "압축 코덱",
    cctvMotionMode: "녹화 스케줄",
    cctvDays: "보존 일수",
    cctvDriveSizeTb: "HDD 1개 용량 (TB)",
  },
};

export const TECH_EXTRA_SCHEDULE_AR: Record<string, string> = {
  "Link Speed": "سرعة الاتصال",
  "Effective MB/s": "السرعة الفعلية MB/s",
  "Transfer Time": "وقت النقل",
  Seconds: "الثواني",
  Retention: "مدة الحفظ",
  "HDDs Needed": "عدد الأقراص",
};

export const TECH_EXTRA_SCHEDULE_EXTRA: Record<string, LocaleText> = {
  "Link Speed": { es: "Velocidad", fr: "Débit", de: "Bandbreite", pt: "Velocidade", "pt-pt": "Velocidade", tr: "Bağlantı Hızı", zh: "带宽", ru: "Скорость", hi: "लिंक स्पीड", ja: "回線速度", ko: "회선 속도" },
  "Effective MB/s": { es: "MB/s real", fr: "Mo/s réel", de: "Eff. MB/s", pt: "MB/s real", "pt-pt": "MB/s real", tr: "Gerçek MB/sn", zh: "实效 MB/s", ru: "Факт. МБ/с", hi: "वास्तविक MB/s", ja: "実効 MB/s", ko: "실효 MB/s" },
  "Transfer Time": { es: "Tiempo", fr: "Durée", de: "Dauer", pt: "Tempo", "pt-pt": "Duração", tr: "Süre", zh: "耗时", ru: "Время", hi: "समय", ja: "転送時間", ko: "전송 시간" },
  Seconds: { es: "Segundos", fr: "Secondes", de: "Sekunden", pt: "Segundos", "pt-pt": "Segundos", tr: "Saniye", zh: "秒数", ru: "Секунды", hi: "सेकंड", ja: "秒", ko: "초" },
  Retention: { es: "Retención", fr: "Rétention", de: "Dauer", pt: "Retenção", "pt-pt": "Retenção", tr: "Saklama", zh: "保留天数", ru: "Хранение", hi: "अवधि", ja: "保存期間", ko: "보존 기간" },
  "HDDs Needed": { es: "Discos req.", fr: "Disques", de: "Laufwerke", pt: "Discos", "pt-pt": "Discos", tr: "Disk Adedi", zh: "所需硬盘", ru: "Диски", hi: "HDD संख्या", ja: "必要台数", ko: "필요 HDD 수" },
};

export const TECH_EXTRA_BREAKDOWN_AR: Record<string, string> = {
  "Pure Transfer Time": "وقت النقل الصافي",
  "Network Overhead": "فاقد كفاءة الشبكة",
  "Active Video Data": "مساحة تسجيل الفيديو",
  "Safety Buffer (15%)": "هامش الأمان (15%)",
};

export const TECH_EXTRA_BREAKDOWN_EXTRA: Record<string, LocaleText> = {
  "Pure Transfer Time": { es: "Transferencia pura", fr: "Transfert pur", de: "Reine Transferzeit", pt: "Transferência pura", "pt-pt": "Transferência pura", tr: "Saf Aktarım", zh: "理论传输时间", ru: "Чистая загрузка", hi: "शुद्ध ट्रांसफ़र समय", ja: "理論転送時間", ko: "이론 전송 시간" },
  "Network Overhead": { es: "Sobrecarga red", fr: "Surcharge réseau", de: "Netzwerk-Overhead", pt: "Sobrecarga rede", "pt-pt": "Sobrecarga rede", tr: "Ağ Kaybı", zh: "协议与网络损耗", ru: "Накладные расходы", hi: "नेटवर्क ओवरहेड", ja: "オーバーヘッド", ko: "네트워크 오버헤드" },
  "Active Video Data": { es: "Datos de video", fr: "Données vidéo", de: "Videodaten", pt: "Dados de vídeo", "pt-pt": "Dados de vídeo", tr: "Video Verisi", zh: "录像实际容量", ru: "Видеоданные", hi: "वीडियो डेटा", ja: "録画データ", ko: "영상 데이터" },
  "Safety Buffer (15%)": { es: "Margen (15%)", fr: "Marge (15 %)", de: "Puffer (15 %)", pt: "Margem (15%)", "pt-pt": "Margem (15%)", tr: "Güvenlik Payı (%15)", zh: "安全冗余 (15%)", ru: "Буфер (15%)", hi: "सुरक्षा बफ़र (15%)", ja: "予備容量 (15%)", ko: "안전 여유 (15%)" },
};
