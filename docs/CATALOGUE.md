# Catalogue des formules

**167 formules** prévues, dont **152 sont écrites** (lots 1 à 4, 303 exercices, tout en `status: draft` tant que tu ne les as pas relues). Le lot 5 (université) reste à rédiger. Les formules sont aussi classées par **thèmes** (voir `docs/MODELES_ORGANISATION.md`).

## Vue d'ensemble

| Lot | Contenu | Niveaux | Formules | État |
|---|---|---|---|---|
| 1 | Socle toutes matières + 4 formules du starter | 1 à 7 | 45 | ✅ écrit |
| 2 | Fondamentaux primaire et collège | 1 à 3 | 22 | ✅ écrit |
| 3 | Lycée | 4 et 5 | 34 | ✅ écrit |
| 4 | Formulaire de référence (PDF) : formules qui manquaient | 3 à 6 | 51 | ✅ écrit (+ variantes ajoutées à 3 formules du lot 1) |
| 5 | Université | 6 et 7 | 15 | ⏳ à rédiger |

## Lot 1 — socle (écrit)

| # | id | Titre | Thème | Niv. | Diff. | Formule | Exos |
|---|---|---|---|---|---|---|---|
| 1 | `commutativite` | Commutativité de l'addition et de la multiplication | `calcul-de-base` | 1 | 1 | `a + b = b + a \qquad a \times b = b \times a` | 3 |
| 2 | `perimetre-rectangle` | Périmètre d'un rectangle | `perimetres-aires-volumes` | 1 | 1 | `P = 2 \times (L + \ell)` | 3 |
| 3 | `division-euclidienne` | Division euclidienne | `calcul-de-base` | 2 | 2 | `a = b \times q + r \quad\text{avec}\quad 0 \leq r < b` | 3 |
| 4 | `pourcentage` | Calculer avec des pourcentages | `fractions-proportionnalite` | 2 | 2 | `V = \dfrac{p}{100} \times T` | 3 |
| 5 | `aire-rectangle` | Aire d'un rectangle | `perimetres-aires-volumes` | 2 | 1 | `A = L \times \ell` | 2 |
| 6 | `aire-triangle` | Aire d'un triangle | `perimetres-aires-volumes` | 2 | 2 | `A = \dfrac{b \times h}{2}` | 2 |
| 7 | `fonction-affine` | Fonction affine | `premier-degre` | 3 | 2 | `f(x) = ax + b` | 2 |
| 8 | `identites-remarquables` | Identités remarquables | `identites-developpements` | 3 | 2 | `(a + b)^{2} = a^{2} + 2ab + b^{2}` | 2 |
| 9 | `regles-puissances` | Règles de calcul sur les puissances | `puissances-racines` | 3 | 2 | `a^{m} \times a^{n} = a^{m+n}` | 2 |
| 10 | `aire-disque` | Aire d'un disque * | `perimetres-aires-volumes` | 3 | 1 | `A = \pi r^{2}` | 3 |
| 11 | `perimetre-cercle` | Périmètre d'un cercle | `perimetres-aires-volumes` | 3 | 1 | `P = 2 \pi r` | 2 |
| 12 | `pythagore` | Théorème de Pythagore * | `triangle-rectangle-trigo-base` | 3 | 2 | `a^{2} + b^{2} = c^{2}` | 4 |
| 13 | `volume-cylindre` | Volume d'un cylindre | `perimetres-aires-volumes` | 3 | 2 | `V = \pi r^{2} h` | 2 |
| 14 | `thales` | Théorème de Thalès | `geometrie-plane-classique` | 3 | 3 | `\dfrac{AM}{AB} = \dfrac{AN}{AC} = \dfrac{MN}{BC}` | 2 |
| 15 | `probabilite-equiprobable` | Probabilité dans une situation équiprobable | `probabilites` | 3 | 1 | `P(A) = \dfrac{\text{nombre de cas favorables}}{\text{nombre de cas possibles}}` | 2 |
| 16 | `moyenne-arithmetique` | Moyenne arithmétique | `statistiques-lois` | 3 | 1 | `\bar{x} = \dfrac{x_{1} + x_{2} + \dots + x_{n}}{n}` | 2 |
| 17 | `trigonometrie-triangle-rectangle` | Sinus, cosinus et tangente dans un triangle rectangle | `triangle-rectangle-trigo-base` | 3 | 2 | `\sin\alpha = \dfrac{\text{opposé}}{\text{hypoténuse}} \qquad \cos\alpha = \dfrac{\text{adjacent}}{\text{hypoténuse}} \qquad \tan\alpha = \dfrac{\text{opposé}}{\text{adjacent}}` | 2 |
| 18 | `discriminant-trinome` | Discriminant et racines d'un trinôme du second degré * | `second-degre` | 4 | 2 | `\Delta = b^{2} - 4ac` | 2 |
| 19 | `forme-canonique-trinome` | Forme canonique d'un trinôme du second degré | `second-degre` | 4 | 3 | `ax^{2} + bx + c = a\,(x - \alpha)^{2} + \beta` | 2 |
| 20 | `viete-somme-produit` | Somme et produit des racines | `second-degre` | 4 | 3 | `x_{1} + x_{2} = -\dfrac{b}{a} \qquad x_{1}\,x_{2} = \dfrac{c}{a}` | 2 |
| 21 | `derivees-usuelles` | Dérivées des fonctions usuelles | `derivees` | 4 | 2 | `(x^{n})^{\prime} = n\,x^{n-1}` | 3 |
| 22 | `suite-arithmetique` | Suite arithmétique | `suites-series` | 4 | 2 | `u_{n} = u_{0} + n \times r` | 3 |
| 23 | `suite-geometrique` | Suite géométrique | `suites-series` | 4 | 2 | `u_{n} = u_{0} \times q^{n}` | 2 |
| 24 | `derivee-produit-quotient` | Dérivée d'un produit et d'un quotient | `derivees` | 4 | 3 | `(uv)^{\prime} = u^{\prime}v + uv^{\prime}` | 2 |
| 25 | `nombre-derive` | Nombre dérivé et tangente | `derivees` | 4 | 3 | `f^{\prime}(a) = \lim_{h \to 0} \dfrac{f(a + h) - f(a)}{h}` | 2 |
| 26 | `somme-premiers-entiers` | Somme des premiers entiers | `suites-series` | 4 | 2 | `1 + 2 + 3 + \dots + n = \dfrac{n(n+1)}{2}` | 3 |
| 27 | `coefficient-binomial` | Coefficients binomiaux et triangle de Pascal | `denombrement` | 4 | 3 | `\binom{n}{k} = \dfrac{n!}{k!\,(n - k)!}` | 4 |
| 28 | `distance-plan` | Distance entre deux points du plan | `geometrie-analytique-plan` | 4 | 2 | `AB = \sqrt{(x_{B} - x_{A})^{2} + (y_{B} - y_{A})^{2}}` | 2 |
| 29 | `probabilite-conditionnelle` | Probabilité conditionnelle | `probabilites` | 4 | 3 | `P_{A}(B) = \dfrac{P(A \cap B)}{P(A)}` | 3 |
| 30 | `variance-ecart-type` | Variance et écart type | `statistiques-lois` | 4 | 3 | `V = \dfrac{1}{n}\sum_{i=1}^{n}\left(x_{i} - \bar{x}\right)^{2} \qquad \sigma = \sqrt{V}` | 2 |
| 31 | `identite-trigonometrique` | Relation fondamentale de la trigonométrie * | `trigonometrie-plane` | 4 | 2 | `\cos^{2}\theta + \sin^{2}\theta = 1` | 2 |
| 32 | `loi-des-cosinus` | Loi des cosinus (théorème d'Al-Kashi) | `triangle-quelconque` | 4 | 3 | `a^{2} = b^{2} + c^{2} - 2bc\cos A` | 3 |
| 33 | `binome-newton` | Formule du binôme de Newton | `identites-developpements` | 5 | 3 | `(a + b)^{n} = \sum_{k=0}^{n}\binom{n}{k}\,a^{\,n-k}\,b^{\,k}` | 2 |
| 34 | `euler-formule` | Formule d'Euler | `nombres-complexes` | 5 | 3 | `e^{i\theta} = \cos\theta + i\sin\theta` | 2 |
| 35 | `exponentielle-proprietes` | Fonction exponentielle et ses propriétés | `exponentielles-logarithmes` | 5 | 2 | `e^{a + b} = e^{a} \times e^{b}` | 4 |
| 36 | `logarithme-proprietes` | Logarithme népérien et ses propriétés | `exponentielles-logarithmes` | 5 | 2 | `\ln(ab) = \ln a + \ln b` | 2 |
| 37 | `theoreme-fondamental-analyse` | Théorème fondamental de l'analyse | `calcul-integral` | 5 | 3 | `\int_{a}^{b} f(x)\,dx = F(b) - F(a)` | 2 |
| 38 | `integration-par-parties` | Intégration par parties | `calcul-integral` | 5 | 4 | `\int_{a}^{b} u(x)\,v^{\prime}(x)\,dx = \Big[u(x)\,v(x)\Big]_{a}^{b} - \int_{a}^{b} u^{\prime}(x)\,v(x)\,dx` | 2 |
| 39 | `determinant-inverse-2x2` | Déterminant et inverse d'une matrice 2×2 | `matrices-determinants` | 5 | 2 | `\det\begin{pmatrix} a & b \\ c & d \end{pmatrix} = ad - bc` | 3 |
| 40 | `loi-binomiale` | Loi binomiale | `statistiques-lois` | 5 | 3 | `P(X = k) = \binom{n}{k}\,p^{k}\,(1 - p)^{n-k}` | 2 |
| 41 | `theoreme-de-bayes` | Théorème de Bayes | `probabilites` | 5 | 3 | `P_{B}(A) = \dfrac{P_{A}(B)\,P(A)}{P(B)}` | 2 |
| 42 | `serie-geometrique` | Série géométrique | `suites-series` | 6 | 3 | `\sum_{k=0}^{\infty} q^{k} = \dfrac{1}{1 - q} \quad (\|q\| < 1)` | 2 |
| 43 | `taylor` | Formule de Taylor | `analyse-avancee` | 6 | 4 | `f(x) = \sum_{k=0}^{n}\dfrac{f^{(k)}(a)}{k!}\,(x - a)^{k} + R_{n}(x)` | 2 |
| 44 | `produit-matriciel` | Produit matriciel | `matrices-determinants` | 6 | 3 | `(AB)_{ij} = \sum_{k=1}^{n} a_{ik}\,b_{kj}` | 2 |
| 45 | `integrale-gaussienne` | Intégrale de Gauss et loi normale | `analyse-avancee` | 7 | 4 | `\int_{-\infty}^{+\infty} e^{-x^{2}}\,dx = \sqrt{\pi}` | 2 |

\* formule du starter.

## Lot 2 — fondamentaux, niveaux 1 à 3 (écrit)

| # | id | Titre | Thème | Niv. | Diff. | Formule | Exos |
|---|---|---|---|---|---|---|---|
| 1 | `relation-addition-soustraction` | Addition et soustraction, des opérations inverses | `calcul-de-base` | 1 | 1 | `a + b = c \iff c - b = a \iff c - a = b` | 2 |
| 2 | `associativite` | Associativité de l'addition et de la multiplication | `calcul-de-base` | 1 | 2 | `(a + b) + c = a + (b + c) \qquad (a \times b) \times c = a \times (b \times c)` | 2 |
| 3 | `perimetre-polygone` | Périmètre d'un polygone | `perimetres-aires-volumes` | 1 | 1 | `P = a_{1} + a_{2} + \dots + a_{n}` | 2 |
| 4 | `distributivite` | Distributivité de la multiplication | `calcul-de-base` | 2 | 2 | `k \times (a + b) = k \times a + k \times b` | 2 |
| 5 | `aire-parallelogramme` | Aire d'un parallélogramme | `perimetres-aires-volumes` | 2 | 2 | `A = b \times h` | 2 |
| 6 | `volume-pave` | Volume d'un pavé droit et d'un cube | `perimetres-aires-volumes` | 2 | 2 | `V = L \times \ell \times h` | 2 |
| 7 | `equation-premier-degre` | Résoudre une équation du premier degré | `premier-degre` | 3 | 1 | `ax + b = 0 \iff x = -\dfrac{b}{a} \quad (a \neq 0)` | 2 |
| 8 | `double-distributivite` | Double distributivité | `identites-developpements` | 3 | 2 | `(a + b)(c + d) = ac + ad + bc + bd` | 2 |
| 9 | `racine-carree-regles` | Règles de calcul sur les racines carrées | `puissances-racines` | 3 | 2 | `\sqrt{a \times b} = \sqrt{a} \times \sqrt{b} \quad (a \geq 0,\ b \geq 0)` | 2 |
| 10 | `fractions-equivalentes` | Fractions égales et simplification | `fractions-proportionnalite` | 3 | 1 | `\dfrac{a}{b} = \dfrac{k \times a}{k \times b} \quad (b \neq 0,\ k \neq 0)` | 2 |
| 11 | `vitesse-moyenne` | Vitesse moyenne | `fractions-proportionnalite` | 3 | 1 | `v = \dfrac{d}{t}` | 2 |
| 12 | `evolution-pourcentage` | Évolution en pourcentage | `fractions-proportionnalite` | 3 | 2 | `V_{f} = V_{i} \times \left(1 + \dfrac{t}{100}\right)` | 2 |
| 13 | `notation-scientifique` | Notation scientifique | `calcul-de-base` | 3 | 2 | `x = a \times 10^{n} \quad (1 \leq a < 10,\ n \in \mathbb{Z})` | 2 |
| 14 | `operations-fractions` | Additionner, multiplier et diviser des fractions | `fractions-proportionnalite` | 3 | 2 | `\dfrac{a}{b} + \dfrac{c}{d} = \dfrac{a \times d + c \times b}{b \times d}` | 2 |
| 15 | `produit-en-croix` | Produit en croix et règle de trois | `fractions-proportionnalite` | 3 | 2 | `\dfrac{a}{b} = \dfrac{c}{d} \iff a \times d = b \times c \quad (b \neq 0,\ d \neq 0)` | 2 |
| 16 | `aire-losange` | Aire d'un losange | `perimetres-aires-volumes` | 3 | 1 | `A = \dfrac{D \times d}{2}` | 2 |
| 17 | `somme-angles-triangle` | Somme des angles d'un triangle | `geometrie-plane-classique` | 3 | 1 | `\widehat{A} + \widehat{B} + \widehat{C} = 180^{\circ}` | 2 |
| 18 | `aire-trapeze` | Aire d'un trapèze | `perimetres-aires-volumes` | 3 | 2 | `A = \dfrac{(B + b) \times h}{2}` | 2 |
| 19 | `somme-angles-polygone` | Somme des angles d'un polygone convexe | `geometrie-plane-classique` | 3 | 2 | `S = (n - 2) \times 180^{\circ}` | 2 |
| 20 | `volume-cone-pyramide` | Volume d'un cône et d'une pyramide | `perimetres-aires-volumes` | 3 | 3 | `V = \dfrac{1}{3} \times B \times h` | 2 |
| 21 | `volume-sphere` | Volume et aire d'une sphère | `perimetres-aires-volumes` | 3 | 3 | `V = \dfrac{4}{3}\,\pi r^{3}` | 2 |
| 22 | `frequence` | Fréquence d'une valeur | `statistiques-lois` | 3 | 1 | `f = \dfrac{n}{N}` | 2 |

## Lot 3 — lycée, niveaux 4 et 5 (écrit)

| # | id | Titre | Thème | Niv. | Diff. | Formule | Exos |
|---|---|---|---|---|---|---|---|
| 1 | `arrangements-permutations` | Arrangements et permutations | `denombrement` | 4 | 2 | `A_{n}^{k} = \dfrac{n!}{(n - k)!}` | 2 |
| 2 | `inclusion-exclusion` | Cardinal d'une réunion (principe d'inclusion-exclusion) | `denombrement` | 4 | 2 | `\lvert A \cup B \rvert = \lvert A \rvert + \lvert B \rvert - \lvert A \cap B \rvert` | 2 |
| 3 | `somme-carres` | Somme des carrés des premiers entiers | `suites-series` | 4 | 3 | `1^{2} + 2^{2} + \dots + n^{2} = \dfrac{n(n + 1)(2n + 1)}{6}` | 2 |
| 4 | `milieu-segment` | Coordonnées du milieu d'un segment | `geometrie-analytique-plan` | 4 | 1 | `x_{M} = \dfrac{x_{A} + x_{B}}{2} \qquad y_{M} = \dfrac{y_{A} + y_{B}}{2}` | 2 |
| 5 | `colinearite-vecteurs` | Colinéarité de deux vecteurs | `geometrie-analytique-plan` | 4 | 2 | `x\,y^{\prime} - x^{\prime}\,y = 0` | 3 |
| 6 | `equation-cercle` | Équation d'un cercle | `geometrie-analytique-plan` | 4 | 2 | `(x - a)^{2} + (y - b)^{2} = r^{2}` | 2 |
| 7 | `equation-droite-cartesienne` | Équation cartésienne d'une droite | `geometrie-analytique-plan` | 4 | 2 | `a\,x + b\,y + c = 0 \quad ((a\,;\,b) \neq (0\,;\,0))` | 2 |
| 8 | `longueur-arc-aire-secteur` | Longueur d'un arc et aire d'un secteur | `geometrie-plane-classique` | 4 | 2 | `L = r\,\theta \qquad A = \dfrac{1}{2}\,r^{2}\,\theta` | 2 |
| 9 | `aire-triangle-sinus` | Aire d'un triangle avec un sinus | `triangle-quelconque` | 4 | 3 | `A = \dfrac{1}{2}\,a\,b\,\sin C` | 2 |
| 10 | `formule-heron` | Formule de Héron | `triangle-quelconque` | 4 | 3 | `A = \sqrt{p\,(p - a)\,(p - b)\,(p - c)} \quad\text{avec}\quad p = \dfrac{a + b + c}{2}` | 2 |
| 11 | `produit-scalaire` | Produit scalaire | `geometrie-analytique-plan` | 4 | 3 | `\vec{u} \cdot \vec{v} = \lVert\vec{u}\rVert \times \lVert\vec{v}\rVert \times \cos\theta = x\,x^{\prime} + y\,y^{\prime}` | 2 |
| 12 | `pgcd-euclide` | Algorithme d'Euclide (PGCD) | `arithmetique-nombres` | 4 | 2 | `\gcd(a,\,b) = \gcd(b,\ a \bmod b)` | 2 |
| 13 | `probabilite-reunion` | Probabilité d'une réunion | `probabilites` | 4 | 2 | `P(A \cup B) = P(A) + P(B) - P(A \cap B)` | 2 |
| 14 | `conversion-radians-degres` | Radians et degrés | `trigonometrie-plane` | 4 | 1 | `\alpha_{\text{rad}} = \alpha_{\text{deg}} \times \dfrac{\pi}{180}` | 2 |
| 15 | `angles-remarquables` | Valeurs remarquables du sinus et du cosinus | `trigonometrie-plane` | 4 | 2 | `\sin\dfrac{\pi}{6} = \dfrac{1}{2} \quad \sin\dfrac{\pi}{4} = \dfrac{\sqrt{2}}{2} \quad \sin\dfrac{\pi}{3} = \dfrac{\sqrt{3}}{2}` | 3 |
| 16 | `formules-addition-trigo` | Formules d'addition du cosinus et du sinus | `trigonometrie-plane` | 4 | 3 | `\cos(a + b) = \cos a \cos b - \sin a \sin b` | 2 |
| 17 | `formules-duplication` | Formules de duplication | `trigonometrie-plane` | 4 | 3 | `\cos 2a = \cos^{2} a - \sin^{2} a = 2\cos^{2} a - 1 = 1 - 2\sin^{2} a` | 2 |
| 18 | `loi-des-sinus` | Loi des sinus | `triangle-quelconque` | 4 | 3 | `\dfrac{a}{\sin A} = \dfrac{b}{\sin B} = \dfrac{c}{\sin C}` | 2 |
| 19 | `module-complexe` | Module et conjugué d'un nombre complexe | `nombres-complexes` | 5 | 2 | `\lvert z \rvert^{2} = a^{2} + b^{2} = z\,\bar{z} \quad (z = a + ib)` | 2 |
| 20 | `forme-trigonometrique-moivre` | Forme trigonométrique et formule de Moivre | `nombres-complexes` | 5 | 3 | `(\cos\theta + i\sin\theta)^{n} = \cos(n\theta) + i\sin(n\theta)` | 2 |
| 21 | `racines-nieme-unite` | Racines n-ièmes de l'unité | `nombres-complexes` | 5 | 4 | `z_{k} = e^{\,2ik\pi / n} \quad (k = 0,\,1,\,\dots,\,n - 1)` | 2 |
| 22 | `derivees-exp-ln-trigo` | Dérivées de exp, ln, sin et cos | `derivees` | 5 | 2 | `(e^{x})^{\prime} = e^{x} \quad (\ln x)^{\prime} = \dfrac{1}{x} \quad (\sin x)^{\prime} = \cos x \quad (\cos x)^{\prime} = -\sin x` | 2 |
| 23 | `limite-suite-geometrique` | Limite d'une suite géométrique | `suites-series` | 5 | 2 | `q^{n} \xrightarrow[n \to +\infty]{} 0 \quad\text{si}\quad -1 < q < 1` | 2 |
| 24 | `primitives-usuelles` | Primitives usuelles | `calcul-integral` | 5 | 2 | `\int e^{x}\,dx = e^{x} + C` | 2 |
| 25 | `derivee-composee` | Dérivée d'une fonction composée | `derivees` | 5 | 3 | `(g \circ f)^{\prime}(x) = f^{\prime}(x) \times g^{\prime}\bigl(f(x)\bigr)` | 2 |
| 26 | `equation-differentielle-ordre-1` | Équation différentielle y' = ay + b | `analyse-avancee` | 5 | 3 | `y^{\prime} = a\,y + b \iff y(x) = C\,e^{ax} - \dfrac{b}{a} \quad (a \neq 0)` | 2 |
| 27 | `limites-usuelles` | Limites usuelles et croissances comparées | `limites-continuite` | 5 | 3 | `\lim_{x \to +\infty} \dfrac{e^{x}}{x^{n}} = +\infty \qquad \lim_{x \to +\infty} \dfrac{\ln x}{x^{n}} = 0 \quad (n \geq 1)` | 2 |
| 28 | `valeur-moyenne` | Valeur moyenne d'une fonction | `calcul-integral` | 5 | 3 | `\mu = \dfrac{1}{b - a}\int_{a}^{b} f(x)\,dx` | 2 |
| 29 | `distance-point-droite` | Distance d'un point à une droite | `geometrie-analytique-plan` | 5 | 3 | `d(M, \mathcal{D}) = \dfrac{\lvert a\,x_{0} + b\,y_{0} + c \rvert}{\sqrt{a^{2} + b^{2}}}` | 2 |
| 30 | `congruences` | Congruences modulo n | `arithmetique-nombres` | 5 | 3 | `a \equiv b \pmod{n} \iff n \mid (a - b)` | 2 |
| 31 | `identite-bezout` | Identité de Bézout | `arithmetique-nombres` | 5 | 3 | `a\,u + b\,v = \gcd(a,\,b)` | 2 |
| 32 | `esperance-variance-discrete` | Espérance et variance d'une variable aléatoire | `statistiques-lois` | 5 | 3 | `E(X) = \sum_{i=1}^{n} x_{i}\,p_{i}` | 2 |
| 33 | `loi-uniforme-exponentielle` | Lois uniforme et exponentielle | `statistiques-lois` | 5 | 3 | `P(X \leq t) = 1 - e^{-\lambda t} \quad (t \geq 0)` | 2 |
| 34 | `intervalle-fluctuation` | Intervalle de fluctuation et intervalle de confiance | `statistiques-lois` | 5 | 3 | `I = \left[\,p - \dfrac{1}{\sqrt{n}}\ ;\ p + \dfrac{1}{\sqrt{n}}\,\right]` | 2 |

## Lot 4 — formulaire de référence (écrit)

| # | id | Titre | Thème | Niv. | Diff. | Formule | Exos |
|---|---|---|---|---|---|---|---|
| 1 | `intersections-axes` | Intersections d'une courbe avec les axes | `etude-de-fonctions` | 3 | 1 | `C_{f} \cap Ox : f(x) = 0 \qquad C_{f} \cap Oy : \bigl(0\,;\,f(0)\bigr)` | 2 |
| 2 | `conditions-existence` | Conditions d'existence | `etude-de-fonctions` | 3 | 2 | `f(x) = \dfrac{g(x)}{h(x)} \Rightarrow h(x) \neq 0 \qquad f(x) = \sqrt{g(x)} \Rightarrow g(x) \geq 0` | 2 |
| 3 | `aires-solides` | Aires latérale et totale des solides usuels | `perimetres-aires-volumes` | 3 | 2 | `A_{\text{lat}} = 2h\,(L + \ell) \qquad A_{\text{tot}} = 2\,(L\ell + Lh + \ell h)` | 2 |
| 4 | `volume-prisme` | Volume et aire d'un prisme droit | `perimetres-aires-volumes` | 3 | 2 | `V = A_{\text{base}} \times h` | 2 |
| 5 | `discriminant-reduit` | Discriminant réduit | `second-degre` | 4 | 2 | `\Delta^{\prime} = (b^{\prime})^{2} - a c \qquad x_{1,2} = \dfrac{-b^{\prime} \pm \sqrt{\Delta^{\prime}}}{a} \quad (b = 2b^{\prime})` | 2 |
| 6 | `factorisation-trinome` | Factorisation d'un trinôme du second degré | `second-degre` | 4 | 2 | `a x^{2} + b x + c = a\,(x - x_{1})(x - x_{2})` | 2 |
| 7 | `identites-cubes` | Identités remarquables du troisième degré | `identites-developpements` | 4 | 2 | `a^{3} + b^{3} = (a + b)(a^{2} - ab + b^{2})` | 2 |
| 8 | `parite-fonction` | Parité d'une fonction | `etude-de-fonctions` | 4 | 2 | `f \text{ paire} \iff f(-x) = f(x) \qquad f \text{ impaire} \iff f(-x) = -f(x)` | 2 |
| 9 | `periodicite-fonction` | Périodicité d'une fonction | `etude-de-fonctions` | 4 | 2 | `f(x + p) = f(x) \quad \text{pour tout } x \text{ du domaine}` | 2 |
| 10 | `puissances-fractionnaires` | Puissances à exposant fractionnaire | `puissances-racines` | 4 | 2 | `a^{n/p} = \sqrt[p]{a^{n}} \quad (a > 0)` | 2 |
| 11 | `signe-binome-trinome` | Signe d'un binôme et d'un trinôme | `second-degre` | 4 | 2 | `a x + b > 0 \iff x > -\dfrac{b}{a} \quad (a > 0)` | 2 |
| 12 | `valeur-absolue-racine-carree` | Valeur absolue et racine d'un carré | `puissances-racines` | 4 | 2 | `\sqrt{a^{2}} = \lvert a \rvert = \begin{cases} a & \text{si } a \geq 0 \\ -a & \text{si } a < 0 \end{cases}` | 2 |
| 13 | `vecteur-coordonnees-norme` | Coordonnées et norme d'un vecteur | `geometrie-analytique-plan` | 4 | 1 | `\overrightarrow{AB}\begin{pmatrix} x_{B} - x_{A} \\ y_{B} - y_{A} \end{pmatrix} \qquad \lVert\vec{u}\rVert = \sqrt{x_{u}^{2} + y_{u}^{2}}` | 2 |
| 14 | `centre-gravite-triangle` | Centre de gravité d'un triangle | `triangle-quelconque` | 4 | 2 | `G\left(\dfrac{x_{A} + x_{B} + x_{C}}{3}\ ;\ \dfrac{y_{A} + y_{B} + y_{C}}{3}\right)` | 2 |
| 15 | `droites-paralleles-perpendiculaires` | Droites parallèles et perpendiculaires | `geometrie-analytique-plan` | 4 | 2 | `d_{1} \parallel d_{2} \iff m_{1} = m_{2} \qquad d_{1} \perp d_{2} \iff m_{1}\,m_{2} = -1` | 2 |
| 16 | `equations-droite-plan` | Équations d'une droite du plan | `geometrie-analytique-plan` | 4 | 2 | `\overrightarrow{AX} = k\,\vec{u} \quad (k \in \mathbb{R})` | 2 |
| 17 | `evenements-independants` | Événements indépendants | `probabilites` | 4 | 2 | `P(A \cap B) = P(A)\,P(B) \iff P_{B}(A) = P(A)` | 2 |
| 18 | `relations-tangente-cotangente` | Tangente, cotangente, sécante et cosécante | `trigonometrie-plane` | 4 | 2 | `\tan x = \dfrac{\sin x}{\cos x} \qquad \cot x = \dfrac{\cos x}{\sin x} = \dfrac{1}{\tan x}` | 2 |
| 19 | `formules-addition-tangente` | Formules d'addition de la tangente | `trigonometrie-plane` | 4 | 3 | `\tan(x + y) = \dfrac{\tan x + \tan y}{1 - \tan x \tan y}` | 2 |
| 20 | `forme-polaire-conversion` | Passer de la forme algébrique à la forme trigonométrique | `nombres-complexes` | 5 | 2 | `z = a + b\,i = \rho\,(\cos\theta + i\sin\theta) \quad \rho = \sqrt{a^{2} + b^{2}} \quad \cos\theta = \dfrac{a}{\rho} \quad \sin\theta = \dfrac{b}{\rho}` | 2 |
| 21 | `produit-quotient-complexes` | Produit et quotient de nombres complexes en forme trigonométrique | `nombres-complexes` | 5 | 3 | `z_{1}z_{2} = \rho_{1}\rho_{2}\,\operatorname{cis}(\theta_{1} + \theta_{2}) \qquad \dfrac{z_{1}}{z_{2}} = \dfrac{\rho_{1}}{\rho_{2}}\,\operatorname{cis}(\theta_{1} - \theta_{2})` | 2 |
| 22 | `asymptotes-verticale-horizontale` | Asymptotes verticale et horizontale | `limites-continuite` | 5 | 2 | `x = a \text{ asymptote verticale} \iff \lim_{x \to a} f(x) = \pm\infty \qquad y = b \text{ asymptote horizontale} \iff \lim_{x \to \pm\infty} f(x) = b` | 2 |
| 23 | `logarithmes-base-a` | Logarithmes en base a et changement de base | `exponentielles-logarithmes` | 5 | 2 | `a^{\log_{a} x} = x \qquad \log_{a}(a^{x}) = x` | 2 |
| 24 | `aire-volume-integrales` | Aire entre deux courbes et volume de révolution | `calcul-integral` | 5 | 3 | `A = \int_{a}^{b} \lvert f(x) - g(x) \rvert\,dx \qquad V = \pi \int_{a}^{b} \bigl(f(x)\bigr)^{2}\,dx` | 2 |
| 25 | `asymptote-oblique` | Asymptote oblique | `limites-continuite` | 5 | 3 | `y = a\,x + b \quad\text{avec}\quad a = \lim_{x \to \pm\infty}\dfrac{f(x)}{x} \quad\text{et}\quad b = \lim_{x \to \pm\infty}\bigl(f(x) - a\,x\bigr)` | 2 |
| 26 | `continuite-derivabilite-point` | Continuité et dérivabilité en un point | `limites-continuite` | 5 | 3 | `f \text{ continue en } a \iff \lim_{x \to a^{-}} f(x) = \lim_{x \to a^{+}} f(x) = f(a)` | 2 |
| 27 | `derivees-base-a` | Dérivées de a^x et de log en base a | `derivees` | 5 | 3 | `(a^{x})^{\prime} = a^{x}\ln a \qquad (\log_{a} x)^{\prime} = \dfrac{1}{x\ln a}` | 2 |
| 28 | `integration-quasi-immediate` | Intégration quasi immédiate | `calcul-integral` | 5 | 3 | `\int f^{\prime}(x)\,\bigl(f(x)\bigr)^{n}\,dx = \dfrac{\bigl(f(x)\bigr)^{n+1}}{n+1} + C \quad (n \neq -1)` | 2 |
| 29 | `limites-definissant-e` | Limites qui définissent le nombre e | `exponentielles-logarithmes` | 5 | 3 | `\lim_{x \to 0}(1 + x)^{1/x} = e \qquad \lim_{x \to +\infty}\left(1 + \dfrac{1}{x}\right)^{x} = e` | 2 |
| 30 | `combinaisons-avec-repetition` | Combinaisons avec répétition | `denombrement` | 5 | 3 | `D_{n}^{p} = \dbinom{n + p - 1}{p} = \dfrac{(n + p - 1)!}{p!\,(n - 1)!}` | 2 |
| 31 | `aire-triangle-coordonnees` | Aire d'un triangle avec les coordonnées | `geometrie-analytique-plan` | 5 | 3 | `A = \dfrac{1}{2}\,\bigl\lvert \det\bigl(\overrightarrow{AB},\,\overrightarrow{AC}\bigr) \bigr\rvert` | 2 |
| 32 | `distance-point-plan` | Distance d'un point à un plan | `geometrie-espace` | 5 | 3 | `\operatorname{dist}(M, \mathcal{P}) = \dfrac{\lvert a\,x_{M} + b\,y_{M} + c\,z_{M} + d \rvert}{\sqrt{a^{2} + b^{2} + c^{2}}}` | 2 |
| 33 | `equations-droite-espace` | Équations d'une droite de l'espace | `geometrie-espace` | 5 | 3 | `\overrightarrow{AX} = k\,\vec{u} \iff \begin{cases} x = x_{A} + k\,x_{u} \\ y = y_{A} + k\,y_{u} \\ z = z_{A} + k\,z_{u} \end{cases}` | 2 |
| 34 | `equations-plan-espace` | Équations d'un plan de l'espace | `geometrie-espace` | 5 | 3 | `a\,x + b\,y + c\,z + d = 0 \quad ((a\,;\,b\,;\,c) \neq (0\,;\,0\,;\,0))` | 2 |
| 35 | `produit-scalaire-norme-espace` | Produit scalaire, norme et distance dans l'espace | `geometrie-espace` | 5 | 3 | `\vec{u} \cdot \vec{v} = x_{u}x_{v} + y_{u}y_{v} + z_{u}z_{v} = \lVert\vec{u}\rVert\,\lVert\vec{v}\rVert\cos\theta` | 2 |
| 36 | `volume-tetraedre` | Volume d'un tétraèdre | `perimetres-aires-volumes` | 5 | 3 | `V = \dfrac{1}{6}\,\bigl\lVert \overrightarrow{AB} \wedge \overrightarrow{AC} \bigr\rVert \times h` | 2 |
| 37 | `determinant-3x3-sarrus` | Déterminant d'une matrice 3×3 (règle de Sarrus) | `matrices-determinants` | 5 | 3 | `\det A = (a_{11}a_{22}a_{33} + a_{12}a_{23}a_{31} + a_{13}a_{21}a_{32}) - (a_{31}a_{22}a_{13} + a_{32}a_{23}a_{11} + a_{33}a_{21}a_{12})` | 2 |
| 38 | `produit-vectoriel` | Produit vectoriel | `geometrie-espace` | 5 | 3 | `\vec{u} \wedge \vec{v} = \begin{pmatrix} y_{u}z_{v} - z_{u}y_{v} \\ z_{u}x_{v} - x_{u}z_{v} \\ x_{u}y_{v} - y_{u}x_{v} \end{pmatrix}` | 2 |
| 39 | `regle-de-cramer` | Règle de Cramer | `matrices-determinants` | 5 | 3 | `x_{i} = \dfrac{\det A_{i}}{\det A} \quad (\det A \neq 0)` | 2 |
| 40 | `fonction-repartition` | Fonction de répartition d'une variable discrète | `statistiques-lois` | 5 | 2 | `F(x) = P(X \leq x) = \sum_{x_{i} \leq x} P(X = x_{i})` | 2 |
| 41 | `regle-trois-sigmas` | Règle des trois sigmas (loi normale) | `statistiques-lois` | 5 | 2 | `P(\mu - \sigma < X < \mu + \sigma) \approx 68\,\% \quad P(\mu - 2\sigma < X < \mu + 2\sigma) \approx 95\,\% \quad P(\mu - 3\sigma < X < \mu + 3\sigma) \approx 99{,}7\,\%` | 2 |
| 42 | `lois-continues-densite` | Lois continues et densité de probabilité | `statistiques-lois` | 5 | 3 | `\int_{-\infty}^{+\infty} f(t)\,dt = 1 \quad (f \geq 0) \qquad P(a \leq X \leq b) = \int_{a}^{b} f(t)\,dt` | 2 |
| 43 | `formules-angle-moitie` | Formules de l'angle moitié | `trigonometrie-plane` | 5 | 3 | `t = \tan\dfrac{x}{2} \Rightarrow \cos x = \dfrac{1 - t^{2}}{1 + t^{2}} \quad \sin x = \dfrac{2t}{1 + t^{2}} \quad \tan x = \dfrac{2t}{1 - t^{2}}` | 2 |
| 44 | `formules-simpson` | Formules de Simpson (somme en produit et produit en somme) | `trigonometrie-plane` | 5 | 3 | `\sin p + \sin q = 2\sin\dfrac{p + q}{2}\cos\dfrac{p - q}{2}` | 2 |
| 45 | `formules-triplication` | Formules de l'angle triple | `trigonometrie-plane` | 5 | 3 | `\sin 3x = 3\sin x - 4\sin^{3} x \qquad \cos 3x = 4\cos^{3} x - 3\cos x` | 2 |
| 46 | `derivees-trigo-inverses` | Dérivées des fonctions trigonométriques réciproques | `derivees` | 6 | 3 | `(\arcsin x)^{\prime} = \dfrac{1}{\sqrt{1 - x^{2}}} \qquad (\arccos x)^{\prime} = -\dfrac{1}{\sqrt{1 - x^{2}}} \qquad (\arctan x)^{\prime} = \dfrac{1}{1 + x^{2}}` | 2 |
| 47 | `primitives-complementaires` | Primitives complémentaires | `calcul-integral` | 6 | 3 | `\int a^{x}\,dx = \dfrac{a^{x}}{\ln a} + C \quad (a > 0,\ a \neq 1)` | 2 |
| 48 | `regle-hopital` | Règle de l'Hôpital | `limites-continuite` | 6 | 3 | `\lim_{x \to a}\dfrac{f(x)}{g(x)} = \lim_{x \to a}\dfrac{f^{\prime}(x)}{g^{\prime}(x)} \quad \text{si } \dfrac{0}{0} \text{ ou } \dfrac{\infty}{\infty}` | 2 |
| 49 | `distance-point-droite-espace` | Distance d'un point à une droite de l'espace | `geometrie-espace` | 6 | 3 | `\operatorname{dist}(P, d) = \dfrac{\lVert \overrightarrow{AP} \wedge \vec{u} \rVert}{\lVert \vec{u} \rVert}` | 2 |
| 50 | `distance-deux-droites-gauches` | Distance entre deux droites non coplanaires | `geometrie-espace` | 6 | 4 | `\operatorname{dist}(d_{1}, d_{2}) = \dfrac{\bigl\lvert \overrightarrow{A_{1}A_{2}} \cdot (\vec{u}_{1} \wedge \vec{u}_{2}) \bigr\rvert}{\lVert \vec{u}_{1} \wedge \vec{u}_{2} \rVert}` | 2 |
| 51 | `inverse-matrice-adjointe` | Inverse d'une matrice par l'adjointe | `matrices-determinants` | 6 | 3 | `A^{-1} = \dfrac{1}{\det A}\,\operatorname{Adj}(A) \quad (\det A \neq 0)` | 2 |

## Lot 5 — université, niveaux 6 et 7 (à rédiger)

| # | id | Titre | Domaine | Niv. | Diff. | Formule |
|---|---|---|---|---|---|---|
| 1 | `equation-differentielle-ordre-2` | Équation différentielle linéaire d'ordre 2 | Analyse | 6 | 3 | `r^2+pr+q=0` |
| 2 | `gradient` | Gradient et dérivées partielles | Analyse | 6 | 3 | `\nabla f=\left(\tfrac{\partial f}{\partial x},\tfrac{\partial f}{\partial y}\right)` |
| 3 | `inegalite-triangulaire` | Inégalité triangulaire | Algèbre linéaire | 6 | 3 | `\lVert u+v\rVert\le\lVert u\rVert+\lVert v\rVert` |
| 4 | `cauchy-schwarz` | Inégalité de Cauchy-Schwarz | Algèbre linéaire | 6 | 4 | `\lvert\langle u,v\rangle\rvert\le\lVert u\rVert\lVert v\rVert` |
| 5 | `valeurs-propres` | Valeurs propres et polynôme caractéristique | Algèbre linéaire | 6 | 4 | `\det(A-\lambda I)=0` |
| 6 | `petit-theoreme-fermat` | Petit théorème de Fermat | Théorie des nombres | 6 | 4 | `a^{p-1}\equiv 1\ [p]` |
| 7 | `inegalite-tchebychev` | Inégalité de Bienaymé-Tchebychev | Probabilités | 6 | 3 | `P(\lvert X-E(X)\rvert\ge a)\le\dfrac{V(X)}{a^2}` |
| 8 | `loi-grands-nombres` | Loi des grands nombres | Probabilités | 6 | 4 | `\bar X_n\longrightarrow E(X)` |
| 9 | `changement-variables-jacobien` | Changement de variables dans une intégrale double | Analyse | 7 | 4 | `dx\,dy=\lvert J\rvert\,du\,dv` |
| 10 | `fonction-gamma` | Fonction Gamma | Analyse | 7 | 4 | `\Gamma(n)=(n-1)!` |
| 11 | `formule-stirling` | Formule de Stirling | Analyse | 7 | 4 | `n!\sim\sqrt{2\pi n}\left(\tfrac{n}{e}\right)^n` |
| 12 | `serie-fourier` | Série de Fourier | Analyse | 7 | 4 | `f(x)=\sum_{n}c_n e^{inx}` |
| 13 | `theoreme-du-rang` | Théorème du rang | Algèbre linéaire | 7 | 4 | `\dim E=\dim\ker f+\operatorname{rg} f` |
| 14 | `theoreme-euler-indicatrice` | Théorème d'Euler et indicatrice | Théorie des nombres | 7 | 4 | `a^{\varphi(n)}\equiv 1\ [n]` |
| 15 | `theoreme-central-limite` | Théorème central limite | Probabilités | 7 | 4 | `\dfrac{\bar X_n-\mu}{\sigma/\sqrt n}\to\mathcal N(0,1)` |

## Formules par thème

| Ordre | Thème | Formules |
|---|---|---|
| 1 | `calcul-de-base` — Calcul de base et propriétés des opérations | 6 |
| 2 | `fractions-proportionnalite` — Fractions, pourcentages et proportionnalité (PDF §2) | 6 |
| 3 | `perimetres-aires-volumes` — Périmètres, aires et volumes (PDF §1) | 16 |
| 4 | `geometrie-plane-classique` — Géométrie plane : angles, Thalès, arcs | 4 |
| 5 | `identites-developpements` — Identités remarquables et développements (PDF §3) | 4 |
| 6 | `puissances-racines` — Puissances, racines et valeur absolue (PDF §4) | 4 |
| 7 | `suites-series` — Suites et séries (PDF §6) | 6 |
| 8 | `geometrie-analytique-plan` — Géométrie analytique du plan (PDF §7) | 11 |
| 9 | `triangle-rectangle-trigo-base` — Triangle rectangle et trigonométrie de base (PDF §8) | 2 |
| 10 | `triangle-quelconque` — Triangle quelconque (PDF §9) | 5 |
| 11 | `trigonometrie-plane` — Trigonométrie plane (PDF §10) | 10 |
| 12 | `premier-degre` — Premier degré (PDF §11) | 2 |
| 13 | `second-degre` — Second degré (PDF §12) | 6 |
| 14 | `etude-de-fonctions` — Étude de fonctions : domaine, axes, parité, périodicité | 4 |
| 15 | `limites-continuite` — Limites, asymptotes et continuité (PDF §17) | 5 |
| 16 | `derivees` — Dérivation (PDF §19) | 7 |
| 17 | `matrices-determinants` — Matrices et déterminants (PDF §20) | 5 |
| 18 | `geometrie-espace` — Géométrie dans l'espace (PDF §21) | 7 |
| 19 | `exponentielles-logarithmes` — Exponentielles et logarithmes (PDF §22) | 4 |
| 20 | `probabilites` — Probabilités (PDF §23) | 5 |
| 21 | `denombrement` — Analyse combinatoire (PDF §24) | 4 |
| 22 | `statistiques-lois` — Statistiques et lois de probabilité (PDF §25) | 10 |
| 23 | `nombres-complexes` — Nombres complexes (PDF §26) | 6 |
| 24 | `calcul-integral` — Calcul intégral, aires et volumes (PDF §27) | 7 |
| 25 | `analyse-avancee` — Analyse avancée | 3 |
| 26 | `arithmetique-nombres` — Arithmétique : PGCD, Bézout, congruences | 3 |

## Règles

- Identifiant en kebab-case ASCII, en français ; il ne change plus une fois publié.
- Les prérequis ont un niveau inférieur ou égal à la formule (`npm run audit:content`).
- Toute formule appartient à **un seul thème principal** (`npm run audit:structure`).
- Les lots se publient dans l'ordre : le lot 3 s'appuie sur le lot 2, et le lot 4 sur les lots 1 à 3.
