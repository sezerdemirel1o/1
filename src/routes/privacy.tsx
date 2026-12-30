import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Gizlilik Politikası | SEÇ Atlas" },
      { name: "description", content: "SEÇ Atlas mobil uygulamasının topladığı bilgiler, kullanım amaçları ve üyelik silme adımları." },
      { property: "og:title", content: "Gizlilik Politikası | SEÇ Atlas" },
      { property: "og:description", content: "SEÇ Atlas mobil uygulamasının topladığı bilgiler, kullanım amaçları ve üyelik silme adımları." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Privacy,
});

const UPDATED = "30 Aralık 2026";

const sections: { id: string; title: string; body: string[] }[] = [
  {
    id: "kimiz",
    title: "Kimiz?",
    body: [
      "SEÇ Atlas, Sezer Demirel tarafından sunulan iş sağlığı ve güvenliği (İSG) danışmanlık hizmetlerinin mobil uygulamasıdır. Uygulamanın geliştiricisi ve topladığı bilgilerin sorumlusu Sezer Demirel'dir.",
      "Bu sayfa, SEÇ Atlas uygulamasını ve bu web sitesini kullanırken hangi bilgilerinizin toplandığını, ne için kullanıldığını ve nasıl silebileceğinizi açıklar.",
    ],
  },
  {
    id: "toplanan-bilgiler",
    title: "Topladığımız bilgiler",
    body: [
      "Üyelik oluştururken: adınız soyadınız, e-posta adresiniz ve şifreniz (şifreniz okunamaz biçimde saklanır). İsterseniz telefon numaranızı ve firma adınızı da ekleyebilirsiniz.",
      "Sipariş ve ödeme bildirimi gönderirken: seçtiğiniz hizmetler ve paketler, bunlar için yazdığınız detaylar ve istediğiniz teslim süresi, notunuz, adınız soyadınız, telefon numaranız ve sipariş tutarı.",
      "Uygulama; konumunuzu, rehberinizi, kameranızı, mikrofonunuzu, fotoğraflarınızı veya kart bilgilerinizi toplamaz. Fotoğraf seçme özelliği yalnızca yönetici panelinde, hizmet ve profil görseli eklemek için kullanılır; üyelerden fotoğraf istenmez.",
      "Ödemeler banka havalesi/EFT ile uygulamanın dışında, kendi bankanız üzerinden yapılır. Uygulama banka veya kart bilgilerinizi görmez ve saklamaz.",
      "Uygulamada reklam ve reklam amaçlı izleme yoktur.",
    ],
  },
  {
    id: "kullanim",
    title: "Bilgilerinizi ne için kullanıyoruz?",
    body: [
      "Üyeliğinizi oluşturmak ve giriş yapmanızı sağlamak, şifrenizi unuttuğunuzda e-posta adresinize şifre yenileme bağlantısı göndermek, siparişinizi ve ödeme bildiriminizi almak, ödemenizi kontrol etmek, hizmeti hazırlayıp size teslim etmek ve gerektiğinde sizinle iletişime geçmek için.",
      "Bilgileriniz reklam amacıyla kullanılmaz ve satılmaz.",
    ],
  },
  {
    id: "paylasim",
    title: "Bilgileriniz kimlerle paylaşılır?",
    body: [
      "Üyelik ve sipariş bilgilerinizi yalnızca hizmet sahibi Sezer Demirel görür. Diğer üyeler bilgilerinizi göremez.",
      "Ödeme bildirimi gönderdiğinizde, sipariş özetinizi (adınız soyadınız, telefon numaranız, seçtiğiniz hizmetler ve tutar) içeren hazır bir WhatsApp mesajı açılır. Bu mesajı siz gönderirsiniz; mesaj WhatsApp üzerinden iletilir ve WhatsApp'ın kendi gizlilik koşullarına tabidir.",
      "Yasal bir zorunluluk olmadıkça bilgileriniz başka kişi veya kurumlarla paylaşılmaz.",
    ],
  },
  {
    id: "uyelik-silme",
    title: "Üyeliğinizi ve bilgilerinizi silme",
    body: [
      "Uygulamada Hesabım sekmesini açın, Üyelik bilgilerim ekranına girin ve “Üyeliğimi sil” seçeneğine dokunun. Üyeliğiniz, e-posta adresiniz, şifreniz ve üyelik bilgileriniz (telefon, firma adı) kalıcı olarak silinir.",
      "Daha önce gönderdiğiniz ödeme bildirimleri; sipariş içeriği, tutar ve o bildirimde yazdığınız ad soyad ile telefon numarasıyla birlikte, muhasebe ve yasal saklama yükümlülükleri nedeniyle üyeliğinizle bağlantısı kaldırılarak saklanır. Bu kayıtların da silinmesini isterseniz aşağıdaki e-posta adresinden veya numaradan bize ulaşabilirsiniz.",
      "Uygulamaya giremiyorsanız veya uygulamayı kaldırdıysanız, üyeliğinizin ve bilgilerinizin silinmesini secatlasisgdanismanlik@gmail.com adresine e-posta göndererek veya WhatsApp üzerinden +90 545 913 05 28 numarasına yazarak isteyebilirsiniz. Mesajınızda üyelikte kullandığınız e-posta adresini belirtin.",
    ],
  },
  {
    id: "web-sitesi",
    title: "Bu web sitesi",
    body: [
      "Bu web sitesinde (gizlilik politikası ve şifre yenileme sayfaları) Lovable'ın ziyaret istatistikleri kullanılır. Bu istatistikler çerez kullanmaz, cihazınızda hiçbir şey saklamaz, IP adresinizi tutmaz ve sizi tanımlamaz. Bu verileri bizim adımıza Lovable toplar; verileri nasıl işlediği Lovable'ın gizlilik politikasında açıklanır: https://lovable.dev/privacy",
      "Kaydedilenler: ziyaret edilen sayfalar, ziyaretçinin hangi siteden geldiği, ülkesi, tarayıcısı, işletim sistemi ve cihaz türü, sayfada kalma süresi, sayfaların açılma hızı, hatalar ve tıklanan düğme ile bağlantılar. Ayrıntılı veriler 90 gün, günlük özetler bir yıl saklanır.",
      "Tıklamaları ve diğer işlemleri, tarayıcınız Global Privacy Control sinyali göndermediği sürece her ziyaretçi için kaydederiz. Temel ziyaret istatistiklerini her ziyaretçi için sayarız: ziyaret edilen sayfalar, sayfada kalma süresi, sayfa hızı ve hatalar. Bunun için çerez kullanılmaz ve kimliğiniz belirlenmez.",
      "Barındırma sağlayıcımız, kesinlikle gerekli olan tek bir çerez yerleştirir. Bu çerez, açtığınız her sayfanın sitenin aynı sürümünden gelmesini sağlar. Sizinle ilgili hiçbir bilgi içermez ve en geç 7 gün içinde sona erer.",
    ],
  },
  {
    id: "degisiklikler",
    title: "Bu politikadaki değişiklikler",
    body: [
      "Bu politika değiştiğinde güncel metin bu sayfada yayımlanır ve sayfanın başındaki tarih güncellenir.",
    ],
  },
  {
    id: "iletisim",
    title: "Haklarınız ve iletişim",
    body: [
      "6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında; hakkınızda hangi bilgilerin tutulduğunu öğrenme, bunların düzeltilmesini veya silinmesini isteme haklarına sahipsiniz.",
      "Gizlilikle ilgili sorularınız ve talepleriniz için: Sezer Demirel, e-posta secatlasisgdanismanlik@gmail.com veya WhatsApp +90 545 913 05 28.",
    ],
  },
];

const linkPattern = /(https:\/\/\S+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/;

function Privacy() {
  return (
    <main className="min-h-screen bg-white text-[#0F2A43]">
      <header className="bg-[#0F2A43] px-6 py-10 text-white">
        <div className="mx-auto max-w-2xl">
          <p className="text-sm font-semibold text-[#34D399]">SEÇ Atlas</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Gizlilik Politikası</h1>
          <p className="mt-3 text-sm text-white/80">SEÇ Atlas mobil uygulaması · Son güncelleme: {UPDATED}</p>
        </div>
      </header>
      <div className="mx-auto max-w-2xl space-y-8 px-6 py-10">
        {sections.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-6">
            <h2 className="text-xl font-bold">{section.title}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="mt-3 text-base leading-7 text-[#0F2A43]/85">
                {paragraph.split(linkPattern).map((part) =>
                  linkPattern.test(part) ? (
                    <a key={part} href={part.includes("@") ? `mailto:${part}` : part} className="font-semibold underline" rel="noopener noreferrer">
                      {part}
                    </a>
                  ) : (
                    part
                  ),
                )}
              </p>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
