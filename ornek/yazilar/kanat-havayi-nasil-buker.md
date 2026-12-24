---
baslik: "Kanat Havayı Nasıl Büker"
tur: "ders"
olgunluk: "ağaç"
etiketler: ["aerodinamik","akışkanlar"]
dizi: "Akışkanlar"
sira: 1
olusturma: "2026-12-24T00:07:40.208Z"
yayin: "2026-12-24T00:07:40.212Z"
---

Bir kanat havayı aşağı iter, hava da kanadı yukarı iter. Bu yazıda önce akışı görüyor, sonra matematiğini topluyoruz.

![[figur:kanat-akisi|Açıyı artırdıkça üstteki hava hızlanır, kaldırma büyür.|520]]

## Katsayı

Kaldırma, hızın karesiyle, kanat alanıyla ve boyutsuz bir katsayıyla büyür:

$$
L = \tfrac{1}{2}\,\rho V^2 S\, C_L, \qquad C_L \approx 2\pi\alpha
$$

```grafik
başlık: Kuram nerede gerçekten ayrılır?
x: hücum açısı (derece) 0..18
y: C_L
çizgi "ince kanat kuramı": 0.1097x
çizgi "temsili gerçek kanat": 0 0; 4 0.42; 8 0.82; 11 1.08; 13 1.18; 14 1.2; 15 1.12; 16 0.95; 18 0.8
referans "en çok": 1.2
```

Hız iki katına çıkarsa kuvvet dört katına çıkar. Tutunma kaybını dizinin ikinci yazısında anlatacağım: [[Tutunma Kaybı]].
