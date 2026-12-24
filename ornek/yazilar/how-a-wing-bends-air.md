---
baslik: "How a Wing Bends Air"
tur: "ders"
olgunluk: "ağaç"
etiketler: ["aerodynamics","fluids"]
dizi: "Fluids"
sira: 1
olusturma: "2026-12-24T00:07:40.208Z"
yayin: "2026-12-24T00:07:40.208Z"
---

A wing pushes air down, and the air pushes the wing up. In this post we look at the flow first, then gather the maths.

![[figure:wing-flow|As the angle grows, the air above speeds up and lift increases.|520]]

## The coefficient

Lift grows with the square of speed, with wing area and with a dimensionless coefficient:

$$
L = \tfrac{1}{2}\,\rho V^2 S\, C_L, \qquad C_L \approx 2\pi\alpha
$$

```chart
title: Where does theory really break?
x: angle of attack (deg) 0..18
y: C_L
line "thin airfoil theory": 0.1097x
line "illustrative real wing": 0 0; 4 0.42; 8 0.82; 11 1.08; 13 1.18; 14 1.2; 15 1.12; 16 0.95; 18 0.8
reference "maximum": 1.2
```

Double the speed and the force grows four times. I will cover the stall in the second post of this series: [[The Stall]].
