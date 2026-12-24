---
baslik: "A Small Simulation"
tur: "not"
olgunluk: "tohum"
etiketler: ["measurement","python"]
olusturma: "2026-12-24T00:07:41.317Z"
yayin: "2026-12-24T00:07:41.317Z"
---

I worked out how coffee cools with Newton's law, in ten lines.

```python
def cool(T, room=21.0, k=0.045, minutes=40):
    """Newton's law of cooling, in one-minute steps."""
    path = [T]
    for _ in range(minutes):
        T += -k * (T - room)
        path.append(T)
    return path

print(round(cool(88)[10], 1))  # 63.3
```

```chart
title: When is the coffee ready to drink?
x: time (minutes) 0..40
y: temperature (°C)
line "cup": 21 + 67*exp(-0.046x)
reference "drinking temperature": 60
```

The experiment is here: [[Three Brews, One Cup]].
