# Full galera division layout

Written division in X9 and X10 uses Spain's _galera_ (`dividendo | divisor`, `cociente` under the divisor) with the **full layout (_con resta escrita_)**: each partial product is written under the partial dividend with a minus sign (`−`), a line, and the subtraction down to the partial remainder before bringing down the next digit (_bajar la cifra siguiente_).

Following the same principle as ADR 0003 (Regrouping-only subtraction), we teach one transparent, step-by-step method rather than showing both the full and abbreviated (_división directa_) layouts. Written subtractions map directly onto place-value sharing and let mistake diagnosis distinguish a wrong multiplication fact from a subtraction slip, a forgotten bring-down, or a remainder ≥ divisor.

## Specific rules

- **Cero al cociente:** When bringing down a digit leaves a partial dividend smaller than the divisor, write `0` in the quotient and bring down the next digit directly without writing a redundant `− 0` subtraction row. This matches Spanish primaria textbooks, keeps the galera compact on landscape phones (`844×390`), and allows diagnosing `forgotten-zero` (e.g. `13` instead of `103`).
- **Grouping arc (_el arco_):** When the first digit of the dividend is smaller than the divisor, draw a Rough.js grouping arc over the initial digits on Demo and Guided Steps, fading it out on Independent Steps.
- **Interaction & fading:** Lessons (Explore → Guided → Independent) use interactive step-by-step galera cells (quotient digit → product/remainder → bring down next digit). Paper Steps and Reto fade to notebook + compact entry: inexact Reto problems ask for both `cociente` and `resto`, while explicitly exact Reto problems ask only for `cociente`.
- **Check (_prueba de la división_):** Worked explanations and feedback always show `cociente × divisor + resto = dividendo`, matching GLOSSARY's **Remainder** order.
