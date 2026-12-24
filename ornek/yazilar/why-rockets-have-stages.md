---
baslik: "Why Rockets Have Stages"
tur: "ders"
olgunluk: "tohum"
etiketler: ["physics"]
olusturma: "2026-12-24T00:09:34.488Z"
---

A rocket carries most of its weight only to carry its fuel.

## The Tsiolkovsky equation

The gain in speed is $\Delta v = v_e \ln(m_0/m_1)$.

```chart
title: The gain shrinks as the mass ratio grows
x: mass ratio 1..20
y: gain in speed (km/s)
line "methane engine": 3.4*ln(x)
reference "low orbit": 9.4
```

To reach orbit with a single stage, the mass ratio must be 16.

%% chart: payload fraction by number of stages, 1 to 3 stages, roughly %%

%% figure: something to try by hand, like the flow around the wing; planets turning on a device with arms %%

%% question: what delta-v does a trip to the Moon need? %%
