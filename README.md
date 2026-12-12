<div align="center">
  <img src="public/icon.svg" alt="Dama Logo" width="84" height="84" />
  <h1>Dama</h1>
  <p>
    <strong>Sade, modern, yapay zekâ ve gerçek zamanlı online destekli Türk Daması PWA uygulaması</strong>
  </p>

  <p>
    <a href="https://sauth-09.github.io/Dama/">
      <img src="https://img.shields.io/badge/Canlı_Uygulama-sauth--09.github.io%2FDama-FBBF24?style=for-the-badge&logo=githubpages&logoColor=12151A" alt="Canlı Uygulama" />
    </a>
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/Lisans-GPL--3.0-blue?style=for-the-badge" alt="GPL-3.0 Lisansı" />
    </a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5.7-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 6" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Firebase-Firestore_%26_Auth-FFCA28?style=flat-square&logo=firebase&logoColor=black" alt="Firebase" />
    <img src="https://img.shields.io/badge/PWA-Çevrimdışı_Destek-8B5CF6?style=flat-square" alt="PWA" />
  </p>
</div>

---

## Genel Bakış

**Dama**, geleneksel **Türk Daması** kurallarını esas alan; masaüstünde, mobilde ve Android APK'da akıcı çalışan; dahili **Negamax + Alfa-Beta** yapay zekâya karşı oynayabileceğiniz, aynı cihazda 2 kişilik maç yapabileceğiniz ve **Firebase** altyapısı üzerinden arkadaşlarınızla gerçek zamanlı online karşılaşmalar düzenleyebileceğiniz modern bir web ve **PWA** uygulamasıdır.

**Oyun Sayfası:** [https://sauth-09.github.io/Dama/](https://sauth-09.github.io/Dama/)

---

## Öne Çıkan Özellikler

### Türk Daması Kuralları ve Seçenekler
- **Resmî Kurallar:** 16'şar taşlı dizilim (2-3 ve 6-7. sıralar), yatay/dikey hareket, arka sıraya ulaşmada otomatik Dama terfisi, çoklu yemede anında taş eksiltme ve 180° geriye dönüş yasağı.
- **Seçilebilir Yeme Kuralı:** Oyun kurarken veya ayarlardan **En Çok Taş Yeme Zorunlu** veya **Serbest Zorunlu Yeme** seçilebilir.
- **4 Zorluk Seviyesi:** `Kolay (1100)` · `Orta (1500)` · `Zor (1900)` · `Usta (2200)`
- **Online Çok Oyunculu:** Tek tıkla oda oluşturma, `?oda=...` bağlantısı ile davet, 6 haneli arkadaş kodu, canlı saat, beraberlik/rövanş istekleri ve maç içi sohbet.
- **Aynı Ekran (2 Kişilik):** Tek cihazda karşılıklı oynama ve otomatik tahta çevirme seçeneği.

### Arayüz, Özelleştirme ve PWA
- **Özel Dama Pulları ve Temalar:** 5 farklı pul seti ve 8 farklı tahta teması.
- **Konum Analizi ve İstatistik:** Canlı değerlendirme, aday hamle yolları, hamle geçmişi ve birleşik yerel + online maç istatistikleri.
- **Kurulabilir PWA & Android APK:** Çevrimdışı çalışma desteği ve Capacitor Android derleme akışı.

---

## Kurulum ve Geliştirme

Projeyi yerel ortamınızda çalıştırmak için **Node.js 20+** (önerilen: Node 22) gereklidir.

```bash
git clone https://github.com/Sauth-09/Dama.git
cd Dama
npm install
npm run dev
```

---

## Dağıtım (GitHub Pages)

Depodaki `.github/workflows/deploy.yml` iş akışı sayesinde `main` dalına yapılan her gönderimde uygulama otomatik olarak depo adına uygun `VITE_BASE_PATH` yapılandırmasıyla derlenir ve **GitHub Pages** üzerine yayınlanır.

---

## Lisans

Bu proje **GNU General Public License v3.0 (GPL-3.0)** altında lisanslanmıştır. Ayrıntılar için [`LICENSE`](LICENSE) dosyasına bakabilirsiniz.

<div align="center">
  <sub>Powered by <strong>S.ERKUT</strong></sub>
</div>
