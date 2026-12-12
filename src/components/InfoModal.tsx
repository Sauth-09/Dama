import React from 'react';
import { X } from 'lucide-react';

export type InfoTopic = 'rules' | 'notation' | 'license' | null;

interface InfoModalProps {
  topic: InfoTopic;
  onClose: () => void;
}

export const InfoModal: React.FC<InfoModalProps> = ({ topic, onClose }) => {
  if (!topic) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg bg-[#1C2129] border border-white/10 rounded-t-2xl sm:rounded-xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[88dvh]"
      >
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-white/10 shrink-0">
          <h2 className="font-display text-lg sm:text-xl font-semibold text-gray-100">
            {topic === 'rules' && 'Türk Daması Kuralları'}
            {topic === 'notation' && 'Dama Notasyonu'}
            {topic === 'license' && 'Lisans ve Motor Bilgisi'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-100 hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-6 text-sm text-gray-300 leading-relaxed space-y-3 flex-1 overflow-y-auto">
          {topic === 'rules' && (
            <>
              <p>
                Türk Daması 8×8 kareli tahtada, her iki oyuncunun 2. ve 3. (Siyah için 6. ve 7.) yatay sıralarına dizilen <strong>16&apos;şar taş</strong> ile oynanır; tüm hareketler yatay ve dikey yöndedir (çapraz hareket yoktur).
              </p>
              <ul className="space-y-1.5 text-gray-300 list-disc pl-5">
                <li>
                  <strong>Normal Taş (Pul):</strong> İleri, sağa ve sola bir kare ilerler; geriye gidemez. Önündeki veya yanındaki rakip taşın arkası boşsa üzerinden atlayarak taş yer.
                </li>
                <li>
                  <strong>Dama:</strong> Tahtanın karşı son yatayına ulaşan pul (hamle sonunda durursa) Dama olur. Dama dört yönde de boş kareler boyunca dilediği kadar kayabilir ve aynı çizgideki tek rakip taşın arkasındaki herhangi bir boş kareye konarak taş yiyebilir.
                </li>
                <li>
                  <strong>Çoklu Yeme &amp; Zorunluluk:</strong> Taş yeme zorunludur ve aynı hamlede zincirleme yeme devam ediyorsa sürdürülmelidir. Atlanan taşlar anında tahtadan kaldırılır ve Dama zincir içinde doğrudan 180 derece geri dönemez.
                </li>
                <li>
                  <strong>Yeme Kuralı Seçeneği:</strong> <em>En Çok Taş Yeme</em> kuralında en fazla taş alan zincir zorunludur; <em>Serbest Yeme</em> kuralında ise yeme zorunlu olsa da oyuncu dilediği yeme yolunu seçebilir.
                </li>
              </ul>
              <p>
                Rakibin tüm taşlarını bitiren veya hamle yapamaz hale getiren taraf kazanır; iki tarafta da birer taş kaldığında veya 40 hamle taş yenmeden/ilerlenmeden geçerse maç berabere biter.
              </p>
            </>
          )}

          {topic === 'notation' && (
            <>
              <p>
                Kareler satrançta olduğu gibi dikeyde{' '}
                <span className="font-mono-tabular text-gray-100">a–h</span>, yatayda{' '}
                <span className="font-mono-tabular text-gray-100">1–8</span> koordinatlarıyla gösterilir.
              </p>
              <ul className="space-y-1.5 text-gray-300 list-disc pl-5">
                <li>
                  <span className="font-mono-tabular text-gray-100">d3-d4</span> normal bir ilerleme veya yana geçiş hamlesini ifade eder.
                </li>
                <li>
                  <span className="font-mono-tabular text-gray-100">d3xd5</span> tek taş yemeyi,{' '}
                  <span className="font-mono-tabular text-gray-100">d3xd5xf5</span> zincirleme çoklu yemeyi gösterir.
                </li>
                <li>
                  Hamle sonundaki <span className="font-mono-tabular text-gray-100">=D</span> işareti taşın son yataya ulaşarak Dama&apos;ya terfi ettiğini belirtir.
                </li>
              </ul>
              <p>
                Çoklu yemede taşınıza dokunduktan sonra kare kare ara duraklara tıklayabileceğiniz gibi, tek yol varsa doğrudan hedef kareye de dokunabilirsiniz.
              </p>
            </>
          )}

          {topic === 'license' && (
            <>
              <p>
                Bu uygulama, özgür yazılım ilkeleri doğrultusunda GPLv3 lisansıyla sunulmaktadır ve mevcut hesabınızla tüm özellikler senkronize şekilde çalışır.
              </p>
              <p>
                Yapay zekâ motoru, Türk Daması kurallarına özel olarak geliştirilmiş Alpha-Beta budamalı ve zorunlu yeme derinleştirmeli arama motoru ile doğrudan cihazınızda çevrimdışı çalışır.
              </p>
            </>
          )}
        </div>

        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-t border-white/10 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 text-sm font-semibold text-[#12151A] bg-amber-400 hover:bg-amber-300 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
