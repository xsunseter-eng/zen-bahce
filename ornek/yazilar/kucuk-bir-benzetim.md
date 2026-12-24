---
baslik: "Küçük Bir Benzetim"
tur: "not"
olgunluk: "tohum"
etiketler: ["ölçüm","python"]
olusturma: "2026-12-24T00:07:41.317Z"
yayin: "2026-12-24T00:07:41.320Z"
---

Kahvenin soğumasını Newton yasasıyla on satırda hesapladım.

```python
def sogu(T, ortam=21.0, k=0.045, dakika=40):
    """Newton'un soğuma yasası, birer dakikalık adımlarla."""
    yol = [T]
    for _ in range(dakika):
        T += -k * (T - ortam)
        yol.append(T)
    return yol

print(round(sogu(88)[10], 1))  # 63.3
```

```grafik
başlık: Kahve ne zaman içilir?
x: süre (dakika) 0..40
y: sıcaklık (°C)
çizgi "fincan": 21 + 67*exp(-0.046x)
referans "içme sıcaklığı": 60
```

Deney burada: [[Bir Fincanda Üç Yöntem]].
