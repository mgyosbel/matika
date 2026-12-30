# Matika

A Spanish-language math learning app for children aged 7+, where progress is driven by demonstrated skill rather than school year. Terms are English in code; the Spanish UI word is given where it differs.

## People

**Learner**:
The child using the app. Each Learner has their own progress on a shared device.
_Avoid_: User, kid, student, child

**Learner profile**:
A Learner's name and avatar on a device, chosen from a picker. No password.
_Avoid_: Account, user

**Parent**:
The adult who manages Learners and their settings in the Zona de mayores.
_Avoid_: Admin, teacher, user

## Content

**Topic** (UI: Tema):
A broad area of math, such as Números or Suma y resta.
_Avoid_: Subject, course

**Unit** (UI: Unidad):
A coherent skill within a Topic; the unit of mastery.
_Avoid_: Module, chapter, skill

**Place** (UI: unidades, decenas, centenas, unidades de millar, unidades de millón):
A digit's position in a number, counted from the right. In the UI, "unidades" (the ones place) is not a Unit ("Unidad"); in code, call it the units place, never a Unit. The thousands and millions places are feminine like the others: «unidades de millar» (UM), «decenas de millar» (DM), «centenas de millar» (CM), «unidades de millón» (UMM), «decenas de millón» (DMM), «centenas de millón» (CMM) («¿Cuántas unidades de millón…?»). «Millar» names the block (a thousand cube, «hacer un millar»), not the place; cardinal *mil* and *millón/millones* stay masculine («un millón», «dos millones», «doscientos mil», «veintiún mil»). Column subtraction still says «millares».
_Avoid_: Column (except in written column work)

**Big numbers** (Activity `big-numbers`, UI: Grandes números):
The Activity for N8: numbers up to 999 999 999 grouped in threes from the right with a narrow no-break space (U+202F, ADR 0001) across three periods (*Millones*, *Millares*, *Unidades*). Uses a nine-column place-value table (`CMM DMM UMM | CM DM UM | C D U`), live grouped digit entry, Spanish readings with apocopation (*un millón*, *veintiún millones*, *cien mil*), expanded decomposition, comparison (`<`, `=`, `>`) and ordering. Answers are JSON strings (ADR 0004).

**Lesson** (UI: Lección):
A 5–10 minute sequence of Steps within a Unit.
_Avoid_: Session, activity

**Step**:
One screen with one interaction. Either an Explore Step (show and play, not graded) or a Practice Step (graded answer).
_Avoid_: Slide, card, question

**Support level**:
How much a Practice Step helps with the written method: Guided (each mark prompted and required), Independent (marks optional), or Paper.
_Avoid_: Difficulty, scaffolding mode

**Paper Step** (UI: En tu cuaderno):
A Practice Step solved in the Learner's real notebook; only the final answer is entered in the app.
_Avoid_: Offline exercise, homework

**Marks**:
What the Learner writes while Regrouping: the crossed-out digit and the reduced digit above it.
_Avoid_: Annotations, notes

**Widget**:
An interactive tool a Step is built on, such as base-10 blocks or column arithmetic.
_Avoid_: Component, manipulative

**Activity**:
One problem kind (such as column subtraction) and everything the engine needs to teach it: its problems and Problem templates, its Widgets, grading, Diagnosed mistakes, hints per Support level, Worked explanation, Refuerzo and Check-in. Every Unit's Steps use one Activity.
_Avoid_: Exercise type, game, mode

**Problem template**:
A rule that generates fresh problems within constraints, and recognises Diagnosed mistakes.
_Avoid_: Question bank, generator

**Diagnosed mistake**:
A known wrong-answer pattern (e.g. forgot to carry) that triggers a targeted hint.
_Avoid_: Error, misconception

**Worked explanation**:
The full solution shown after a Learner fails a Practice Step twice.
_Avoid_: Solution, answer reveal

**Regrouping** (UI: desagrupar / llevarse):
Exchanging one unit of a place value for ten of the next lower one, written by crossing out the digit and writing the reduced digit above. The small lent 1 is optional.
_Avoid_: Borrowing by compensation, pedir prestado

**Carry** (UI: llevarse una, la llevada):
In a sum, ten units of a column changed for one ten of the next column, written as a small 1 above that column (S5: 25 + 38, the 5 + 8 = 13 writes 3 and carries 1 above the tens). In the code `carries`; in ColumnSum the carry row.
_Avoid_: Borrow (that is subtraction's Regrouping)

**Multiple regrouping** (UI: varias llevadas):
Regrouping in more than one column of the same subtraction. A column may lend and then receive ten. Only the single reduced digit is written; the received ten is implied (432 − 178: the 3 is crossed and 2 written above; it works as 12).
_Avoid_: Double borrow, carry twice

**Place-value colours**:
The fixed colours every Widget uses for place value: units blue, tens red, hundreds green.
_Avoid_: Column colours, theme colours

**Base-ten blocks** (UI: cubo, barra, placa):
A unit cube, a tens rod and a hundreds flat. They differ in shape as well as colour, so Step text names the shape, never the colour alone.
_Avoid_: Square, stick (except in paper drawings)

**Chained regrouping**:
Regrouping where a column must first receive ten from its left before it can lend to its right, as across a zero (403 − 158: the 0 becomes 9).
_Avoid_: Double borrow, borrowing across zero

**Hundred chart** (UI: tabla del 100):
The numbers 1 to 100 in ten rows of ten, so each row is a ten. Used to find, complete and count numbers.
_Avoid_: Number grid, 100 square

**Place-value chart** (UI: tabla de valores):
One column per place, headed CM, DM, UM, C, D, U, one digit per cell. × 10, 100 or 1000 moves every digit 1, 2 or 3 places left and : moves them right; the zeros at the end only fill the places left empty.
_Avoid_: Adding zeros (as the rule), place-value table

**Tally table** (UI: tabla de palotes):
One row per category (a picture and its name), with a tally mark (palote) for each object counted. Marks go in groups of 5: four upright and the fifth crossing them. In code, what a table records (fruit, farm animals, weather) is a Survey, never a Topic.
_Avoid_: Frequency table, chart

**Survey** (UI: the table's title, such as «La fruta del recreo»):
What a Tally table records: its categories (each a name with a hand-drawn icon) and how to ask about them. Code-only word; a Survey is not a Topic.
_Avoid_: Topic, dataset

**Pictogram** (UI: pictograma):
A Survey drawn as rows of icons, one row per category. Its key (UI: «Cada dibujo vale 2») says what one icon is worth: 1 or 2. When 1 icon = 2, an odd count ends with half an icon, worth 1.
_Avoid_: Picture graph, icon chart

**Bar chart** (UI: gráfico de barras):
A Survey drawn as vertical bars on a squared grid. The axis starts at 0 with a gridline at every 1, numbered on every line or every other line. Each bar has its icon and name underneath, never colour alone.
_Avoid_: Histogram, column graph

**Clock hands** (UI: aguja corta, aguja larga):
The hour hand is short and thick, the minute hand long and thin, so they differ by more than colour. As on a real clock, the hour hand moves on with the minutes: at y media it sits between two numbers. Times are said the Spanish way, 12-hour: «la una», «las dos»; «en punto», «y cuarto», «y media», and «menos cuarto» with the next hour (3:45 is «las cuatro menos cuarto»). In code, an answer is the `Hands`, in degrees from the 12.
_Avoid_: Needle, arrow, big/little hand

**Money** (UI: monedas, billetes, céntimos, euros):
Euro coins (1, 2, 5, 10, 20 and 50 céntimos; 1 and 2 euros) and notes (5, 10, 20 and 50 euros), drawn by hand with their value printed on them. Coins differ by size, rim and printed value, never by colour alone. Amounts are written the Spain way (ADR 0001): «2,50 €», «1 €», and «50 céntimos» or «1 céntimo» under a euro. In code, every amount and every money answer is a whole number of céntimos. A *Monedero* is a purse of coins to compare. To make an amount, any combination of coins with the right total is correct.

**Change** (UI: la vuelta):
What a shopper gets back: the amount paid minus the price. M7 finds it by *counting up* (UI: contar desde el precio): from the price to the next round amount (10 céntimos, 50 céntimos, 1 €, 5 €…) and on to the amount paid, one coin or note per hop, drawn on an empty number line. Without zeros to cross it is also a subtraction in columns: whole euros when both amounts are whole, céntimos under céntimos otherwise. To pay a price, any exact payment is correct; only where *the fewest pieces* (UI: las menos monedas y billetes) are asked must the count be the optimum, found by search. On paying and change problems the money answer is the pieces tapped.

**Number line** (UI: recta numérica):
A line with evenly spaced ticks, numbers growing to the right; each tick is a rayita.
_Avoid_: Ruler, scale

**Rounding** (Activity `round`, UI: redondear a la decena / a la centena):
Replacing a number by the nearest ten or hundred, shown on a Number line between the two. Only the next digit down decides (the units for a ten, the tens for a hundred); a 5 rounds up, as taught in Spain, and the text says so.
_Avoid_: Truncating, approximating

**Roman numeral** (Activity `roman`, UI: números romanos):
Numbers from I (1) to M (1000) written with the seven uppercase symbols (I, V, X, L, C, D, M), using additive order, repetition rules (I, X, C, M up to 3 times; never V, L, D) and the six subtractive pairs (IV, IX, XL, XC, CD, CM). In Spain they appear in centuries (*siglo XXI*, read «siglo veintiuno») and book chapters (*capítulo IX*, read «capítulo nueve»). Answers are stored as JSON strings (digits, uppercase Roman numerals, or the Spanish reading).
_Avoid_: Latin numbers

**Negative numbers** (Activity `negative`, UI: números negativos, bajo cero, nivel del mar, sótano):
Signed integers below 0 written with a true minus sign `−` (U+2212), compared with 0 and positive integers (`+`). Contexts are the thermometer (`−3 °C`, no-break space before `°C`), sea level (`−20 m` *bajo el nivel del mar*, `0 m` *nivel del mar*), building basements (*sótano −1*, *−2*), and the horizontal Number line extending left of 0. Zero carries no sign.
_Avoid_: Hyphen-minus `-` in the UI, «menos grande» for smaller negative numbers

**Estimate** (UI: estimar, más o menos, ≈):
A sum or difference worked with each number rounded first (38 + 51 ≈ 40 + 50 = 90). Used to check a result.
_Avoid_: Guess

**Skip counting** (UI: contar de 2 en 2, de 5 en 5, de 10 en 10):
Counting by adding the same step each time (2, 4, 6…). A series may start on any number, even an odd one (1, 3, 5…).
_Avoid_: Jumping, sequences

**Even / odd** (UI: par / impar):
A number is even when its objects make pairs with none left over, and odd when one is left over. Even numbers end in 0, 2, 4, 6 or 8.
_Avoid_: Pair number

**Ten-frame** (UI: marco de diez):
Two rows of five boxes. A sum within 10 fills it in two colours; its empty boxes show what is missing to make 10.
_Avoid_: Ten grid

**Counting on** (UI: contar hacia delante):
Adding by starting at the bigger number, without counting it again, and counting the other one forward (2 + 7: 8, 9).
_Avoid_: Counting up

**Number bond of 10** (UI: amigos del 10):
Two numbers that make 10 together (3 and 7). Found as the empty boxes of a Ten-frame.
_Avoid_: Friends of ten, complements

**Making ten** (UI: completar la decena):
Adding across 10 by completing the ten from the bigger number first, then adding what is left of the other (8 + 5 = 8 + 2 + 3 = 13). Subtracting back across 10 goes down to 10 first (UI: bajar al 10): 13 − 5 = 13 − 3 − 2 = 8. Shown on two Ten-frames.
_Avoid_: Bridging, puentear

**Near-double** (UI: casi un doble):
A sum of two numbers one apart, worked from the double of the smaller (6 + 7 = 6 + 6 + 1).

**To 20** (Activity `to20`, UI: Hasta 20, pasando la decena):
The Activity for S3. It hands each problem to `add` or `sub10`, so it has no Diagnosed mistakes of its own.

**Column addition and subtraction** (Activity `column`, UI: sumas y restas en columnas):
The Activity for S4: a two-digit number plus or minus a one- or two-digit number, written units under units under a D / U header, and answered units first. In S4 no column needs Regrouping (sin llevar). S5 (Sumas llevando) reuses it for sums whose units Carry, with a carry row above the tens and its own Diagnosed mistakes (`column:forgot-carry`, `column:units-two-digits`, `column:carry-wrong-column`).
_Avoid_: Vertical sum

**Mental calculation** (Activity `mental`, UI: Cálculo mental, calcula de cabeza):
The Activity for S8: sums and differences within 100 worked without columns, each by a named strategy (tens, bridging through a ten, Compensation, doubles and halves, splitting, Counting on to a difference). Each strategy is drawn as Jumps on an Empty number line. No timers.
_Avoid_: Quick maths, speed drill

**Empty number line / jump** (UI: recta vacía, salto):
A number line with only the numbers a calculation lands on, and an arrowed arc for each jump labelled with its signed size (+2, −1). A jump that turns back (Compensation) is drawn below the line.
_Avoid_: Hops, arrows

**Compensation** (UI: sumar 10 y quitar 1):
Adding or subtracting 9, 19 or 29 by using the next ten and then putting 1 right: 47 + 9 = 47 + 10 − 1, and 53 − 9 = 53 − 10 + 1. Compensating the wrong way (`mental:compensate-wrong-way`) is 47 + 9 → 57 + 1.
_Avoid_: Rounding (that is N6)

**Misaligned columns** (Diagnosed mistake `column:misaligned`):
Writing a one-digit number under the tens (34 + 5 = 84), or a whole ten's digit under the units (34 + 20 = 36).

**Side / vertex** (UI: lado / vértice):
A side is a straight edge of a flat shape; a vertex is a corner where two sides meet (children call it a pico). A polygon has as many vertices as sides; a circle and an oval have none.
_Avoid_: Edge, corner, esquina (for the vertex)

**Solid** (UI: cuerpo geométrico, cuerpo):
A 3D shape you can hold: cube, prism, pyramid, cylinder, cone, sphere. Drawn in an oblique view with hidden edges dashed. A cube is a prism. Not a flat shape: a cube is not a square.
_Avoid_: Figura (for a solid), 3D figure

**Romboide** (code `paralelogramo`; UI: romboide):
A four-sided shape whose opposite sides are parallel, with no square corners and unequal neighbouring sides. In G5 it is the shape with no line of symmetry: folding it along a diagonal or through the middle never lays one half on the other.
_Avoid_: Paralelogramo (in the UI)

**Face / curved surface** (UI: cara / superficie curva):
A face is a flat surface of a Solid; a curved surface is not a face. A cylinder has 2 faces (circles) and 1 curved surface; a sphere has no faces. A Solid rolls when it has a curved surface. Counting faces, edges and vertices is G12.
_Avoid_: Cara curva

**Edge / vertex** (of a Solid, Activity `solid-parts`, UI: arista / vértice):
An edge is the straight segment where two flat faces of a polyhedron meet; a vertex is the corner (pico) where edges meet. Every polyhedron in G12 satisfies Euler's rule: caras + vértices − aristas = 2. Hidden edges are drawn dashed in oblique views.
_Avoid_: Lado (for a Solid's edge), esquina (for a vertex)

**Volume** (Activity `solid-parts`, UI: volumen, cubos):
How many equal unit cubes fill a Solid (G12). Stacks are always full rectangular layers (`largo × ancho × alto`), with no hidden gaps, so Learners can count one layer and multiply by the number of equal layers.
_Avoid_: Capacidad (that is liquid measure, M1/M8)

**Line** (Activity `lines`, UI: línea recta / curva / poligonal; abierta / cerrada):
The Activity for G4. A straight line never bends; a curved line bends smoothly, without corners; a poligonal line is made of straight pieces joined at corners. A closed line returns to where it started and encloses a region; an open one has two loose ends. A closed poligonal line is a polygon.
_Avoid_: Quebrada (in code), zigzag

**Parallel / perpendicular / secant** (UI: paralelas / perpendiculares / ni paralelas ni perpendiculares (secantes)):
Parallel lines never meet, however far they are extended: they stay the same distance apart. Perpendicular lines meet making a square corner (marked with a small square), whatever way they are turned; being upright is not what makes them perpendicular. In G4, secant means meeting, or meeting once extended, without a square corner, so a pair is exactly one of the three. Short segments that would meet if extended are not parallel. Sides are masculine (lados paralelos), lines feminine (rectas paralelas).
_Avoid_: Vertical (for perpendicular), cruzadas

**Square name** (Activity `grid`, UI: casilla B3; columna, fila; pista):
The Activity for G10. A square of a 5 × 5 grid is named letter then number, «B3»: the letter names the column, counted from the left (A–E), and the number names the row, counted from the bottom (1–5), like x then y (ADR 0001). A move (pista) says how many squares and which way, «2 casillas a la derecha»; the starting square never counts. G10 uses square names only, not number pairs.
_Avoid_: Coordinate pair, (x, y) (until a Unit adds pairs)

**Area** (Activity `area`, UI: área, superficie interior; `cm²`, `m²`):
The Activity for G11: the interior surface of a shape, contrasted with perimeter (the border). Measured by counting unit squares on a grid (including exact 45° diagonal half squares where two halves make one whole square), `base × altura` for a rectangle, `lado × lado` for a square, and `(base × altura) : 2` for a triangle inside its enclosing rectangle (using Spain's colon `:`, ADR 0001). Written in the UI with superscript `cm²` / `m²` and read aloud in words («centímetros cuadrados», «metros cuadrados»), never raw superscript in TTS text.
_Avoid_: Superficie alone (used in M12 for unit conversions), `÷`

**Odd one out** (UI: ¿Cuál es distinta? / ¿Cuál es distinto? for Solids):
Four shapes where three are the same kind, drawn at different sizes and turns, and one is another kind. A turned shape is still the same shape.
_Avoid_: Intruder

**Series** (UI: serie):
A row of items that follows a rule. It is either a repeating series, where a Core repeats (circle, square, circle, square…), or a number series, where each number changes by the same Step (3, 5, 7, 9…).
_Avoid_: Sequence, pattern (in code)

**Core** (UI: el trozo que se repite):
The shortest part of a repeating series that repeats, written by letters (AB, ABB, AAB, ABC). A series always shows its Core at least twice, so only one item can come next or fill a gap.
_Avoid_: Unit, period, motif

**Tile** (UI: figura):
One item of a repeating series: a shape in a colour. In shape series each shape keeps its own colour. In colour series every Tile is a circle and only the colour changes. Colour series never use green, because red and green look alike to many colour-blind Learners.
_Avoid_: Item, element, token

**Step** (of a series) (UI: de 2 en 2; the rule: ¿de cuánto en cuánto?):
How much a number series changes from each number to the next, with its direction: +2 goes up by 2 and −1 goes down by 1. Finding the Step is finding the rule. Not to be confused with a Lesson Step.
_Avoid_: Jump size, increment, rule (in code)

**Measure** (Activity `measure`, UI: Medir y comparar):
The Activity for comparing and measuring without standard units (M1): longer/shorter, taller/shorter, heavier/lighter and holds more/less. Lengths compared by eye always start at a common start line, except on the Steps that teach exactly that mistake.
_Avoid_: Measurement game, size activity

**Measuring unit** (UI: unidad de medida: clip, cubito, palmo, paso):
An everyday thing used to measure a length by laying copies end to end, without gaps or overlaps, and counting them. In code it is `MeasuringUnit`, never "unit" alone, which means a Unit of the curriculum. Smaller measuring units need more copies.
_Avoid_: Unit (alone), measure

**Ruler** (Activity `ruler`, UI: Longitud; la regla):
The Activity for length in cm and m (M2): why palmos give different answers, reading a ruler, the metre as 100 cm, choosing cm or m, estimating then measuring, adding and comparing lengths. An estimate is accepted when it is within about a third of the length (at least 2 cm), and the next Step measures the same thing. The ruler always starts at 0 and a length is read where the thing ends. Things start at 0 on the ruler, except on Steps flagged «¡Más difícil!», where the Learner counts from the start to the end.
_Avoid_: Measuring tape, scale

**Tira** (UI: tira de 10 cm):
A 10 cm strip; ten of them make 1 m. Used to count to 100 cm by tens.
_Avoid_: Bar, segment

**Balanza** (UI: balanza):
A two-pan balance: the pan that goes down holds the heavier thing. Weight is compared only with a balanza, never by how big a thing looks.
_Avoid_: Scale, weighing machine

**Container / capacity** (UI: recipiente; cabe más / cabe menos):
A container (botella, jarra, cubo) and how much water it holds, counted as the equal vasos it fills.
_Avoid_: Volume (for M1), vessel

**Duration** (Activity `duration`, UI: Duración; hora, minuto, segundo):
The Activity for M10: how long things last (1 h = 60 min, 1 min = 60 s), elapsed time between two clock times by counting on (whole hours first, then 5 minutes at a time) on an empty time line, start and end times from a duration, and changing units. Times are 12-hour, from 1:00 to 11:55, so nothing crosses noon or midnight; every duration is computed in minutes. Durations are written «45 min», «1 h», «1 h y 30 min» (from 60 minutes on, always hours and minutes, so one duration has one label) and read aloud in words, «1 hora y 30 minutos».

**Mass** (Activity `mass`, UI: Masa y capacidad; kilo, gramo, litro):
The Activity for M8: heavier or lighter on a balanza, 1 kg = 1000 g, medio kilo and cuarto de kilo, reading a Báscula, choosing g or kg, then litros with medio and cuarto de litro on a marked jarra and cubo. Which thing is heavier comes only from its weight, never from how big it is drawn. No ml (M9).
_Avoid_: Weight (as the Activity name), volume

**Báscula** (UI: báscula):
A kitchen scale with a needle. Its gram dial has a mark every 100 g up to 1000 g, numbered at 0, 500 and 1000; its kilo dial a mark every medio kilo up to 5 kg, numbered at each kilo. The reading is the mark the needle's angle points at, computed, never typed by hand.
_Avoid_: Scale (in the UI), weighing machine

**Unit conversion** (Activity `unit-convert`, UI: Cambio de unidades; escalera de unidades):
The Activity for M9: whole-number metric conversions across length (km, m, cm, mm), mass (kg, g) and capacity (l, ml), plus mixed-to-simple conversions (2 m y 35 cm = 235 cm), using ×10, ×100, ×1000 and :10, :100, :1000 (X11). No decimals (M11). Shown on a hand-drawn Rough.js *escalera de unidades* on Explore and Guided Steps, hidden on Independent, Paper and Reto.
_Avoid_: Adding zeros (as the rule), hm/dam/dm (until introduced)

**Chance** (Activity `chance`, UI: seguro, posible, imposible; más probable, menos probable):
The Activity for E4. Everyday events come from a small reviewed list, never generated text. Drawing one ball from a bag without looking: seguro only when every ball has the colour, imposible only when none does, otherwise posible. «Más/menos probable» compares two colours in one bag whose counts differ by 2 or more. Balls carry a letter and a fill pattern as well as a colour. No numeric probabilities (E5).
_Avoid_: Probability, likely (as a number), random

**Combinations** (Activity `combinations`, UI: contar posibilidades, diagrama de árbol, tabla):
The Activity for E7. Every problem counts ordered pairs with clearly distinct roles (camiseta + pantalón, primer plato + postre, bebida + pieza, or bola de abajo + bola de arriba en un cucurucho). For ice-cream cones, order matters (fresa abajo and chocolate arriba differs from chocolate abajo and fresa arriba) and flavours may repeat, so every count is computed by enumerating the Cartesian product `A × B`, never hand-typed. Totals stay ≤ 24. Items differ by silhouette/pattern and text label, never colour alone.
_Avoid_: Permutations, unordered combinations (for E7)

## Progression

**Prerequisite**:
A Unit that must be Completed (or Mastered, where marked) before another Unit unlocks. For now, a Prerequisite whose Unit is not built yet counts as met, so built Units can unlock.
_Avoid_: Dependency, requirement

**Skill tree**:
The map of all Units and their Prerequisites. In code, `skillTree()` derives one Learner's view of it: each Unit's status and what to do next.
_Avoid_: Roadmap, course map

**Completed**:
A Lesson or Unit whose content the Learner has finished.
_Avoid_: Done, passed

**Mastered**:
A Unit the Learner has shown they can recall after a delay, by passing its Check-in.
_Avoid_: Learned, passed, completed

**Needs review**:
A previously Mastered Unit that the Learner failed in a later Check-in, or did not re-confirm in time. Nothing is re-locked.
_Avoid_: Lost, failed, decayed

**Re-confirmation**:
The Unit Check-in a Mastered Unit asks for about a week after it was passed. Left undone for another week, the Unit fades to Needs review.
_Avoid_: Retest, refresh

**Sticker** (UI: pegatina):
The reward shown when a Learner passes a Unit Check-in and the Unit becomes Mastered.
_Avoid_: Badge, trophy, medal

**Continue** (UI: Seguir):
The Home button that opens the most useful next thing: a ready Check-in first, then the next Lesson.
_Avoid_: Resume, play

**Check-in** (UI: Reto):
A retrieval session without teaching or hints. Scoped as a Unit Check-in, Topic Check-in, or Mixed Check-in.
_Avoid_: Exam, test, quiz

**Mixed Check-in** (UI: Calentamiento):
A short daily Check-in mixing recent and fading Units across Topics. Maintains mastery but never grants it.
_Avoid_: Review, daily quiz

**Placement** (UI: Reto inicial):
An adaptive Check-in at Learner setup that marks already-known Units as Mastered.
_Avoid_: Onboarding test, diagnostic

**Test-out** (UI: Pruébalo):
Taking a Unit Check-in immediately, without the Lessons, to master an already-known Unit.
_Avoid_: Skip

**Refuerzo**:
A concrete-stage remedial Step or Prerequisite suggestion offered when a Learner keeps struggling.
_Avoid_: Remediation, help mode

**Manual unlock** (UI: desbloquear a mano):
A Unit the Parent opens for one Learner in the Zona de mayores, whatever its Prerequisites.
_Avoid_: Override, skip

**Parent PIN**:
The 4-digit code that opens the Zona de mayores, kept on the device as a salted hash and never in a Backup. A forgotten PIN is wiped (only the PIN) after the adult check.
_Avoid_: Password

**Pass mark**:
The fraction of correct answers needed to pass a Check-in, set per Learner by the Parent.
_Avoid_: Threshold, score

## Records

**Attempt**:
One graded answer to a Practice Step, logged with its Learner, Unit, Lesson, Step, answer, correctness, Diagnosed mistake and time. The answer is whatever JSON value its Activity uses: a whole number for most, clock hands for La hora (ADR 0004).
_Avoid_: Try, submission, event

**Bookmark**:
Where a Learner left a Lesson mid-way, saved from their first Attempt on. Resumes at the same Step within 24 hours (a Refuerzo Step resumes at the Practice Step it reinforces); after that the Lesson restarts.
_Avoid_: Save, checkpoint, session

**Backup** (UI: copia):
A versioned JSON file with all Learner profiles and progress on the device, for export and import.
_Avoid_: Dump, sync, save file

**Bar model** (UI: barras, modelo de barras):
A hand-drawn picture of a word problem (S9), roughly to scale. Part–part–whole: the whole bar on top and its two parts below, ending together. Comparison: one named bar per side, the shorter one followed by the dashed difference, so both rows end together. Every bar carries a number or the unknown, «?». Story kinds: juntar, quitar, parte que falta, comparar.
_Avoid_: Tape diagram, strip diagram

**Two-step problem** (UI: problema de dos pasos):
A word problem (S10) with three numbers, solved in two steps: step 1 works out an intermediate result from the first two, step 2 uses it with the third. Drawn as two linked Bar models, «Paso 1» and «Paso 2»; the intermediate result is the «?» of the first and a known bar of the second.
_Avoid_: Multi-step, compound problem

**Hidden question** (UI: pregunta escondida):
In a Two-step problem, what step 1 finds: the question the story does not ask but that must be answered first.
_Avoid_: Sub-question, intermediate question

**Equal groups** (UI: grupos iguales):
Groups with the same number of items each (X1). `a × b`, read «a por b», always means a groups of b («4 × 3» = 4 grupos de 3 = 3 + 3 + 3 + 3 = «4 veces 3»); in an array, a rows of b (filas). Order never makes a product wrong: 4 × 3 = 3 × 4, shown by turning the same array. Groups that are not equal are only ever shown clearly unequal (one group off by 2 or more).
_Avoid_: Sets, lots of, «multiplicado por» as the main reading

**Table** (UI: tabla, «la tabla del 5»):
The products of one number from ×1 to ×10, written as equal groups of it: the table of 5 is 1 × 5, 2 × 5 … 10 × 5 (X2). ×0 is explained, not practised, in X2.
_Avoid_: Times table drills, speed rounds

**Table strategy** (code: `Plan`, such as `9-ten`):
A harder table worked out from known ones, drawn by splitting each group in its picture (X3, X4): ×4 doubles ×2, ×6 doubles ×3 or is ×5 and 1 more, ×7 is ×5 and ×2, ×8 doubles three times, and ×9 is ×10 less one group (one from each group of 10, so 7 × 9 = 70 − 7, never 70 − 1).

**Division** (UI: dividir, «12 : 3», read «12 entre 3»):
Exact division, written with «:» (ADR 0001), never «÷». It has two meanings, Sharing and Grouping, always named and kept apart (X5). The link to the tables follows Equal groups: 12 : 3 = 4 because 4 × 3 = 12 (4 grupos de 3). No remainders until X6.
_Avoid_: ÷, «dividido por» as the main reading

**Remainder** (UI: resto, «sobran»):
What is left over when a division is not exact (X6): too few to go round again, so always less than the divisor. Written in words, «17 : 5 = 3 y sobran 2» («sobra 1»), never «R». Its parts are the dividendo (17), divisor (5), cociente (3) and resto (2), checked as cociente × divisor + resto = dividendo (3 × 5 + 2 = 17, 3 grupos de 5 y 2 más), the one order used everywhere. When everything must be kept, one more container holds the remainder (17 huevos en cajas de 5 → hacen falta 4 cajas).

**Sharing** (UI: reparto, repartir):
The number of shares is known and we find how many each gets (12 galletas entre 3 niños → 4 para cada niño). Dealt one at a time, by turns; 3 niños con 4 cada uno is 3 × 4.
_Avoid_: Partition (in the UI)

**Grouping** (UI: agrupamiento, hacer grupos):
The size of each group is known and we find how many groups (12 huevos en cajas de 3 → 4 cajas), 4 × 3. Gives the same number as Sharing with the same numbers.
_Avoid_: Quotition, measurement division (in the UI)

**Long multiplication** (Activity `long-multiplication`, UI: multiplicar por una cifra, «la multiplicación en columna»):
The Activity for X7: b × a, with a of two or three digits and b from 2 to 9 (b groups of a, as Equal groups), the product at most 9999. In columns, a goes on top and b under its units, after a «×»; each column writes one digit and the carry (always a single digit, 1 to 8) goes small above the next column, the S5 carry row. It is added after multiplying that column. The last column is written whole. Its Diagnosed mistakes are simulated over the child's digits, in a fixed precedence: forgot-carry, carry-before-multiply, carry-written, units-only, lost-zeros, a wrong table fact by column, wrong-op. X8 (UI: multiplicar por varias cifras) extends it to a two-digit b: two Partial products, the second shifted one place left with its units blank (ADR 0001), then their sum with S5's carries; the carry row shows only the carries of the row being written. Its ids are appended and checked first: not-shifted, units-twice, carries-reused, partials-added-wrong; X7's per-row mistakes are simulated over each row.
_Avoid_: «x» or «*» for times, «multiplicado por» as the main reading

**Partial product** (UI: producto parcial, fila):
In X8, a × one digit of b: the first row is a × b's units, the second a × b's tens, written one place left because it counts tens.

**Multiple** (UI: múltiplo, «28 es múltiplo de 4»):
A number in the table of another, from × 1 on: the multiples of 4 are 4, 8, 12… In X13 the «pick all» lists stay within the table (up to 10 × n). The same fact is said three ways, always with the multiple first or last as here: «28 es múltiplo de 4», «4 es divisor de 28», «28 es divisible entre 4».
_Avoid_: «28 es divisible por 4» as the main reading

**Divisor** (UI: divisor, «4 es divisor de 28»):
A number that divides another exactly (resto 0, X6). Found as the pairs that multiply to it, drawn as rectangles of squares (12: 1 × 12, 2 × 6, 3 × 4). Not to be confused with the divisor of a single division (Remainder), which need not divide exactly.

**Divisibility rule** (UI: regla del 2, del 3…):
By 2, 5 and 10 the last digit decides; by 3, the sum of all the digits. The rule of 9 is not taught in X13.

**Prime** (UI: número primo) and **Composite** (UI: número compuesto):
A prime has exactly 2 divisors, 1 and itself, so its squares make only one rectangle; a composite has more. 1 is neither (it has only 1 divisor) and is never asked as either; it may appear in a «pick the primes» list, where picking it is a Diagnosed mistake. 2 is the only even prime.

**Power** (Activity `powers`, UI: potencia; base, exponente):
The Activity for X14: a base multiplied by itself as many times as the exponent says, 4² = 4 × 4 = 16. Written with a real superscript exponent (ADR 0001) and read «cuatro al cuadrado», «dos al cubo», «tres a la cuarta», «dos a la quinta»; that reading is its accessible label, and every spoken text says «4 al cuadrado», never a superscript character. Squares are drawn as square arrays of dots, cubes as layers of cubes. Scope: squares up to 10², cubes up to 5³, 2⁴, 2⁵, 3⁴ and 10² to 10⁴ (X11's place value); exponents from 2 to 5. The child types the value or the missing exponent on the Keypad, or picks how a power is read from the same four readings. Its Diagnosed mistakes, in this precedence: base-times-exponent (4² = 8, which is also 4 + 4: repeated addition of the base is base × exponent), swapped (2³ = 9), factor-off (one factor too many or too few), added (4² = 6), misread.
_Avoid_: «elevado a» as the main reading, «4^2», «4**2»

**Equal parts** (Activity `equal-parts`, UI: partes iguales; mitad, tercio, cuarto):
The Activity for F1: splitting a shape (circle, square, rectangle, bar) into 2 (mitad), 3 (tercio) or 4 (cuarto) parts of the same size. Pieces of different sizes are never mitades, tercios or cuartos (3 unequal pieces are not tercios). Finding la mitad, un tercio or un cuarto of a small collection of objects links directly to X5's exact division with Spain's colon («8 : 2 = 4», «12 : 3 = 4», «20 : 4 = 5»).
_Avoid_: «÷», calling unequal pieces tercios/cuartos/mitades

**Fraction** (Activity `fractions`, UI: fracción; numerador, denominador):
The Activity for F2: proper fractions with denominators 2 to 10 (numerator 1 to denominator) on circles, rectangles, fraction bars and countable sets. Always drawn vertically (numerator above a horizontal bar above denominator) and read aloud in Spain Spanish («un medio», «tres cuartos», «dos quintos», «un octavo», «cinco décimos»), never as a raw slash. The **numerador** counts the shaded or marked parts; the **denominador** counts all equal parts in the whole or set. When numerator equals denominator, it is *la unidad completa*. In code, a written fraction answer is `{ num, den }`.
_Avoid_: «3/4» in UI/TTS/aria-labels, «÷», calling unequal pieces a fraction

**Decimal** (Activity `decimals`, UI: décimas y centésimas; coma decimal):
The Activity for F8: tenths (décimas, 1/10 = 0,1) on a 10-bar, hundredths (centésimas, 1/100 = 0,01) on a 10×10 grid, the place-value table `U, d c`, reading aloud in Spanish words («tres décimas», «una unidad y veinticinco centésimas» / «uno coma veinticinco»), and locating tenths on a number line between integers. Always written with Spain's decimal comma (ADR 0001), never a decimal point. In code, every decimal value is stored as an integer `value100` (hundredths) to avoid floating-point errors.
_Avoid_: Decimal point «0.3», floats in code

**Long division** (UI: división en galera, *con resta escrita*, *cero al cociente*, *bajar la cifra*):
Spain's written division layout (`dividendo | divisor`, `cociente` under the divisor) used in X9 and X10. Always uses the **full layout (*con resta escrita*)** per ADR 0005: each partial product is subtracted explicitly under the partial dividend before bringing down the next digit (*bajar la cifra siguiente*). When bringing down a digit yields a partial dividend smaller than the divisor, write `0` in the quotient (*cero al cociente*) and bring down the next digit directly without a `− 0` row. Feedback always includes the check (*prueba de la división*): `cociente × divisor + resto = dividendo`.
_Avoid_: Abbreviated *división directa* layout, `÷`, «R» for remainder

**Mean, Mode and Range** (UI: media, moda, rango):
The three summary statistics taught in E3 on small datasets (4–7 whole numbers). The **media** is the sum divided by the count of values (always an exact whole number in E3). The **moda** is the value that appears most often (always unique, no ties). The **rango** is the difference between the largest and smallest values (`máximo − mínimo`).
_Avoid_: Decimal or repeating means, multimodal ties in E3

**Inverse operations / Fact family** (Activity `inverse`, UI: operaciones inversas, familia de operaciones):
Two operations that undo each other: addition ↔ subtraction (`8 + 5 = 13`, `13 − 5 = 8`, `13 − 8 = 5`, including two-digit sums/differences matching S6) and multiplication ↔ exact division (`4 × 6 = 24`, `24 : 4 = 6`, `24 : 6 = 4`, always using Spain's colon `:` notation per ADR 0001). Used in P3 to draw fact-family triangles and linked part–part–whole bars, to check answers (*prueba de la resta*: resultado + sustraendo = minuendo; *prueba de la división*: cociente × divisor = dividendo), and to find a missing number (`? + 7 = 15`, `? × 4 = 24`).
_Avoid_: ÷, «operación opuesta» (for inverse)

**Instructions / Loop** (Activity `instructions`, UI: instrucciones paso a paso, bucle, «Repetir N veces»):
Ordered directional moves (*arriba*, *abajo*, *izquierda*, *derecha* drawn as inline SVG arrows, never device emoji) executed on a 5 × 5 grid with start `S`, goal `M` and hatched obstacles `×`. Independent of G10 coordinates (P4 requires only G1), so Learners tap cells directly. A **loop** (*bucle*) repeats a short block of arrows (*Repetir 3 veces: → ↑*). Includes tracing sequences, choosing obstacle-free paths, compressing repeated arrows into loops, predicting loop outputs, and finding a single wrong step (debugging).
_Avoid_: Algorithm jargon in UI, emoji arrows, coordinate pairs/names before G10
