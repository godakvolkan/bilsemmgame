import { Palette, Sparkles, Shapes, Search, Puzzle, Loader, Hand } from 'lucide-react';
import { GameDefinition } from './types';

// JSON Structure instructions for the AI
const JSON_INSTRUCTION = `
YANITIN SADECE GEÇERLİ BİR JSON OLMALIDIR. Markdown, kod bloğu veya ek açıklama EKLEME.
JSON Formatı:
{
  "type": "selection" (veya "pattern", "difference", "wheel"),
  "questionAudio": "Çocuğa sesli söylenecek soru cümlesi",
  "questionDisplay": "Ekrana çizilecek ana emoji veya örüntü",
  "options": ["Emoji1", "Emoji2", "Emoji3", "Emoji4"],
  "correctIndex": 0,
  "feedbackSuccess": "Tebrik cümlesi",
  "feedbackError": "Cesaretlendirme cümlesi"
}
`;

export const PROMPTS: Record<string, string> = {
  coloring: `Sen 5 yaşındaki çocuklar için RENK ve NESNE oyunu üreten bir motorsun.
GÖREV: Çeşitli nesneler seç (Doğa, Araçlar, Meyveler) ve renklerini sor.
SADECE EMOJİ KULLAN.
ÖRNEK SENARYOLAR:
1. Soru: "Ayçiçeği ne renktir?" -> Seçenekler: ["🌻", "🌹", "🍆", "💨"] (Burada renkleri temsil eden emojiler veya direkt o renkteki nesneler) -> VEYA Direkt Renk Kutuları: ["🟨", "🟥", "🟦", "🟩"].
DAHA İYİ ÖRNEK:
Soru Görseli: "🌻" (Ayçiçeği)
Soru Sesi: "Ayçiçeği hangi renktir?"
Seçenekler: ["🟨", "🟥", "🟦", "⬛"] (Sarı doğru)

SENARYO 2:
Soru Görseli: "🚒" (İtfaiye)
Soru Sesi: "İtfaiye arabası ne renktir?"
Seçenekler: ["🟥", "🟩", "🟨", "🟦"] (Kırmızı doğru)

SENARYO 3:
Soru Görseli: "☁️" (Bulut)
Soru Sesi: "Bulutlar ne renktir?"
Seçenekler: ["⬜", "⬛", "🟩", "🟥"] (Beyaz doğru)

JSON Formatında "type": "selection" kullan.
${JSON_INSTRUCTION}`,

  pattern: `Sen 5 yaşındaki çocuklar için ÖRÜNTÜ oyunu üreten bir motorsun.
GÖREV: Basit bir emoji dizisi oluştur ve eksik olanı sor.
ÖRNEKLER:
- 🐱 🐶 🐱 ❓ (Cevap: 🐶)
- 🍎 🍎 🍌 🍎 🍎 ❓ (Cevap: 🍌)
JSON Formatında "type": "pattern" kullan.
${JSON_INSTRUCTION}`,

  hidden: `Sen 5 yaşındaki çocuklar için FARKLI OLANI BUL oyunu üreten bir motorsun.
GÖREV: 4 seçenek üret. 3 tanesi AYNI kategori veya aynısı olsun, 1 tanesi FARKLI olsun.
ÖRNEK:
- Options: ["🐶", "🐶", "🐱", "🐶"] (Kedi farklı)
JSON Formatında "type": "difference" kullan.
${JSON_INSTRUCTION}`,

  puzzle: `Sen 5 yaşındaki çocuklar için ŞEKİL EŞLEŞTİRME oyunu üreten bir motorsun.
GÖREV: Bir ana şekil veya hayvan ver, seçeneklerde onunla ilişkili olanı veya aynısını sor.
JSON Formatında "type": "selection" kullan.
${JSON_INSTRUCTION}`,

  body: `Sen 5 yaşındaki çocuklar için VÜCUDUMUZU TANIYALIM oyunu üreten bir motorsun.
GÖREV: Vücut parçaları (El, Ayak, Yüz, Ağız, Göz, Kulak) ve temel organlar (Kalp, Beyin) hakkında sorular sor.
SORU TİPLERİ:
1. İşlev Sorusu: "Hangisi ile alkış yaparız?" (Cevap: 👏), "Hangisi ile yürürüz?" (Cevap: 🦶), "Hangisi ile yemek yeriz?" (Cevap: 👄)
2. Duyu Sorusu: "Hangisi ile görürüz?" (Cevap: 👁️), "Hangisi ile koklarız?" (Cevap: 👃)
3. Organ Sorusu: "Kalbin nerede?" (Cevap: ❤️), "Düşünmemizi sağlayan hangisi?" (Cevap: 🧠)

SEÇENEKLER SADECE EMOJİ OLMALI.
JSON Formatında "type": "selection" kullan.
${JSON_INSTRUCTION}`,

  wheel: `Sen çocuklar için HAYVANLAR ALEMİ Çarkıfelek oyunu hazırlıyorsun.
GÖREV: Çarkıfelek için 6 veya 8 farklı hayvan seç.
ÖNEMLİ: Hayvan ve çıkardığı ses KESİNLİKLE EŞLEŞMELİDİR. Aslan miyavlamaz, Kedi kükremez.
Her hayvan için:
1. Emojisi
2. Adı
3. Çıkardığı ses (Onomatopoeia olarak).

JSON Formatı ŞU ŞEKİLDE OLMALI:
{
  "type": "wheel",
  "questionAudio": "Çarkı çevir bakalım hangi hayvan gelecek?",
  "wheelItems": [
    { "emoji": "🐘", "name": "Fil", "soundText": "Fuuu! Ben kocaman bir Filim!" },
    { "emoji": "🐝", "name": "Arı", "soundText": "Vızzz! Bal yaparım." },
    { "emoji": "🦁", "name": "Aslan", "soundText": "Roarrr! Ben ormanlar kralıyım!" },
    { "emoji": "🐸", "name": "Kurbağa", "soundText": "Vrak vrak! Sinek yakalarım." },
    { "emoji": "🐮", "name": "İnek", "soundText": "Möööö! Süt veririm." },
    { "emoji": "🐍", "name": "Yılan", "soundText": "Tıssss! Ben sessizce sürünürüm." }
  ]
}
SADECE JSON DÖNDÜR.
`
};

export const GAMES: GameDefinition[] = [
  { 
    id: 'wheel', 
    name: 'Hayvan Çarkı', 
    icon: Loader,
    description: 'Çevir ve sesi dinle!',
    color: 'bg-indigo-500',
    promptKey: 'wheel'
  },
  { 
    id: 'body', 
    name: 'Vücudumuz', 
    icon: Hand, 
    description: 'El, ayak, yüz... Tanıyalım!',
    color: 'bg-rose-400',
    promptKey: 'body'
  },
  { 
    id: 'hidden', 
    name: 'Farkı Bul', 
    icon: Search, 
    description: 'Hangisi farklı?',
    color: 'bg-red-500',
    promptKey: 'hidden'
  },
  { 
    id: 'pattern', 
    name: 'Sıradaki Ne?', 
    icon: Sparkles, 
    description: 'Örüntüyü tamamla!',
    color: 'bg-blue-500',
    promptKey: 'pattern'
  },
  { 
    id: 'puzzle', 
    name: 'Eşleştirme', 
    icon: Puzzle, 
    description: 'Bunun eşi hangisi?',
    color: 'bg-orange-500',
    promptKey: 'puzzle'
  },
  { 
    id: 'coloring', 
    name: 'Renkler', 
    icon: Palette, 
    description: 'Rengi bul!',
    color: 'bg-purple-500',
    promptKey: 'coloring'
  }
];