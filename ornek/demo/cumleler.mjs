// The sentences of the "Change a sentence" page. `soz` is what is said, `tarif` the recipe sentences that change with it.
// The code that follows is in cumleler/<id>.patch. araclar/demo.mjs runs each one through workshop, check, candidate and accept.
const cizgi = { en: "**Rake lines.** Thin, horizontal, evenly spaced lines from one side to the other, about forty-five on a wide screen. Near a stone, the lines above it bend upwards and those below it bend downwards; they go around the stone and softly straighten as they leave it. Lines never cross each other and never pass through a stone.",
  tr: "**Tırmık çizgileri.** Baştan sona uzanan ince, yatay, eşit aralıklı çizgiler; geniş ekranda kırk beş kadar. Bir taşa yaklaşınca üstünden geçen çizgiler yukarı, altından geçenler aşağı kıvrılıp taşın çevresinden dolaşır, taştan uzaklaştıkça yumuşakça düzleşir. Çizgiler birbirini kesmez ve taşın içinden geçmez." };
const yosun = { en: "**Moss.** A stone gathers moss as its post matures. A seed's stone is bare, a sprout's has pale moss, a tree's has clear moss. The moss is a round cushion on the top face of the stone, a little above the middle; it is about three fifths as wide as the stone and shaped like it; it sits near the top edge but touches no edge, so stone always shows around it.",
  tr: "**Yosun.** Taş, yazı olgunlaştıkça yosun tutar. Tohumun taşı çıplaktır, filizinkinde soluk, ağacınkinde belirgin bir yosun vardır. Yosun taşın üst yüzünde, ortanın biraz yukarısında duran yuvarlak bir yastıktır; eni taşın eninin beşte üçü kadardır, biçimi taşınkine benzer; üst kenara yakındır ama hiçbir kenara değmez, çevresinde hep taş görünür." };
const giris = { en: "The page opens with a dry garden; the posts are its stones.", tr: "Sayfa bir kuru bahçeyle açılır; yazılar bahçenin taşlarıdır." }, cakil = { en: "A stone is a flat, rounded, slightly irregular pebble.", tr: "Taş yassı, köşesiz, hafif düzensiz bir çakıldır." };
const boy = { en: "on a wide screen a stone is between three and seven percent of the garden's width, on a phone between a tenth and a fifth.", tr: "geniş ekranda bir taşın eni bahçenin eninin yüzde üçüyle yedisi arasındadır, telefonda onda biriyle beşte biri." };

export default [
  { id: "pond", hedef: "home",
    en: { soz: "Turn the garden into a still pond. Every post is a lily pad, and it flowers as it matures.", tarif: [[giris.en, "The page opens with a still pond; the posts are its lily pads."],
      [cizgi.en, "**Ripples.** Thin, flat rings spread from every lily pad and fade as they grow, as if a drop had just fallen. Rings from two pads may cross. The water is a quiet blue made from the site's second series colour and the page's ground."],
      [cakil.en, "A stone is a lily pad: a flat, round, green leaf with one narrow notch cut to its middle."],
      [yosun.en, "**Flower.** A lily pad blooms as its post matures. A seed's leaf is bare, a sprout's has a pale flower, a tree's a deeper one, with eight petals. The flower sits in the middle of the leaf and takes the site's first series colour, lightened."]] },
    tr: { soz: "Bahçe durgun bir gölet olsun. Her yazı bir nilüfer yaprağı, olgunlaştıkça çiçek açsın.", tarif: [[giris.tr, "Sayfa durgun bir göletle açılır; yazılar göletin nilüfer yapraklarıdır."],
      [cizgi.tr, "**Dalgalar.** Her yapraktan ince, yassı halkalar yayılır ve büyüdükçe silinir; az önce bir damla düşmüş gibi. İki yaprağın halkaları kesişebilir. Su, sitenin ikinci seri rengiyle sayfanın zemininden yapılmış sakin bir mavidir."],
      [cakil.tr, "Taş bir nilüfer yaprağıdır: yassı, yuvarlak, yeşil, ortasına kadar inen dar bir yarığı vardır."],
      [yosun.tr, "**Çiçek.** Yaprak, yazı olgunlaştıkça çiçek açar. Tohumun yaprağı çıplaktır, filizinkinde soluk, ağacınkinde daha koyu, sekiz taç yapraklı bir çiçek vardır. Çiçek yaprağın ortasında durur, rengi sitenin birinci seri renginin açığıdır."]] } },
  { id: "stars", hedef: "home",
    en: { soz: "Make it a night sky. Posts are stars, joined into one constellation.", tarif: [[giris.en, "The page opens with a night sky; the posts are its stars."],
      ["Its ground is the page's ground.", "Its ground is a night sky: the dark one of the page's two main colours, text or ground. Names take the light one."],
      [cizgi.en, "**Constellation.** Thin straight lines join the stars into one constellation, always by the shortest way, and stop a little before each star. Around them lies a dust of tiny, faint stars."],
      [cakil.en, "A stone is a star with four long, thin points."], [boy.en, "on a wide screen a stone is between three and six percent of the garden's width, on a phone up to a fifth."],
      ["A small, flat shadow lies at the lower right.", "There are no shadows."],
      [yosun.en, "**Light.** A star grows brighter as its post matures. A seed's star is dim, a sprout's is clear, a tree's is full and has a soft halo."]] },
    tr: { soz: "Gece göğü olsun. Yazılar, tek bir takımyıldızda birleşen yıldızlar olsun.", tarif: [[giris.tr, "Sayfa bir gece göğüyle açılır; yazılar göğün yıldızlarıdır."],
      ["Zemini sayfanın zeminidir.", "Zemini gece göğüdür: sayfanın iki ana renginden, metin ile zeminden, koyu olanı. Adlar açık olanını alır."],
      [cizgi.tr, "**Takımyıldız.** İnce düz çizgiler yıldızları hep en kısa yoldan tek bir takımyıldızda birleştirir ve her yıldızdan biraz önce durur. Çevrelerinde minik, soluk yıldızlardan bir toz vardır."],
      [cakil.tr, "Taş, dört uzun ve ince ucu olan bir yıldızdır."], [boy.tr, "geniş ekranda bir taşın eni bahçenin eninin yüzde üçüyle altısı arasındadır, telefonda en çok beşte biri."],
      ["Sağ altında küçük, düz bir gölge vardır.", "Gölge yoktur."],
      [yosun.tr, "**Işık.** Yıldız, yazı olgunlaştıkça parlar. Tohumun yıldızı sönük, filizinki belirgindir; ağacınki tam parlar ve çevresinde yumuşak bir hale vardır."]] } },
  { id: "rings", hedef: "home",
    en: { soz: "Rake three closed rings around each stone.", tarif: [["Lines never cross each other and never pass through a stone.", "Around each stone the rake has drawn three closed rings that follow its shape; the straight lines end at the outermost ring. Lines never pass through a stone."]] },
    tr: { soz: "Her taşın çevresine üç halka tırmıkla.", tarif: [["Çizgiler birbirini kesmez ve taşın içinden geçmez.", "Tırmık her taşın çevresine, biçimine uyan üç kapalı halka çizmiştir; düz çizgiler en dıştaki halkada biter. Çizgiler taşın içinden geçmez."]] } },
  { id: "autumn", hedef: "site",
    en: { soz: "Make it an autumn afternoon: straw ground, pomegranate links.", tarif: [["pale grey-green sand ground #dfe1dc, a slightly lighter surface #eceeea, almost black text #20292b, moss green accent and links #3f6425.", "an autumn afternoon: pale straw ground #f0dfc0, a lighter surface #f8ecd6, dark brown text #33211a, pomegranate accent and links #8c2430. The stones are warm brown and their moss is the orange of fallen leaves."]] },
    tr: { soz: "Bir sonbahar ikindisi olsun: saman zemin, nar rengi bağlantılar.", tarif: [["soluk gri-yeşil kum zemin #dfe1dc, biraz açığı yüzey #eceeea, neredeyse siyah metin #20292b, vurgu ve bağlantılar yosun yeşili #3f6425.", "bir sonbahar ikindisi: soluk saman zemin #f0dfc0, daha açık yüzey #f8ecd6, koyu kahve metin #33211a, vurgu ve bağlantılar nar rengi #8c2430. Taşlar sıcak kahverengi, yosunları dökülen yaprakların turuncusudur."]] } },
  { id: "cards", hedef: "home", ayri: true,
    en: { soz: "Show recent posts as two columns of cards, with a photo on top if there is one.", tarif: [["title, short summary, date, maturity. A thin line between them; the same rows as on the list pages.", "as cards in two columns, one column on a phone. A card has the post's first photo on top if there is one, then title, short summary, date, maturity."]] },
    tr: { soz: "Son yazılar iki sütun kart olsun, varsa üstünde fotoğrafı dursun.", tarif: [["başlık, kısa özet, tarih, olgunluk. Aralarında ince çizgi; liste sayfalarındakiyle aynı satırlar.", "iki sütun kart halinde, telefonda tek sütun. Kartın üstünde varsa yazının ilk fotoğrafı, altında başlık, kısa özet, tarih ve olgunluk durur."]] } },
  { id: "bigger", hedef: "home",
    en: { soz: "Make the stones a good deal bigger.", tarif: [[boy.en, "on a wide screen a stone is between five and eleven percent of the garden's width, on a phone between an eighth and a quarter."]] },
    tr: { soz: "Taşlar epey büyüsün.", tarif: [[boy.tr, "geniş ekranda bir taşın eni bahçenin eninin yüzde beşiyle on biri arasındadır, telefonda sekizde biriyle dörtte biri."]] } },
];
