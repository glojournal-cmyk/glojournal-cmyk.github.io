# GCSE Higher Maths Challenge Bank

Parent review copy. Options A–F and worked answers appear together.

## Indices

### SG-P1-G9-I01

For integer n with 1 ≤ n ≤ 8, let N=72^n·50^(9−n). Find the sum of the prime exponents in the HCF of all the values of N that are perfect cubes.

- **A** 27
- **B** 30
- **C** 33
- **D** 39
- **E** 21
- **F** 24

**Answer A** · 27

1. 2^(9+2n)·3^(2n)·5^(18−2n) is a cube exactly when n is a multiple of three.
2. The allowed values are 3 and 6.
3. Take the primewise minima 15, 6 and 6, giving 27.

**Concept family** · Prime valuations and HCF across cases

**Difficulty justification** · Combines congruence, an exhaustive domain check and an HCF across different cases.

### SG-P1-G9-I02

For x>1, x^(1/2)+x^(−1/2)=5. Find x²−x^(−2).

- **A** 125√21
- **B** 527
- **C** 23√21
- **D** 25√21
- **E** 105√21
- **F** 115√21

**Answer F** · 115√21

1. The reciprocal square roots have product 1.
2. Their positive difference is √21.
3. Multiplying the difference by their sum gives x−x^(−1)=5√21, while squaring their sum gives x+x^(−1)=23.
4. Multiply the two identities to obtain 115√21.

**Concept family** · Symmetric fractional powers with a sign constraint

**Difficulty justification** · The sign condition resolves a hidden radical, and two different symmetric identities must be combined to find the target.

### SG-P1-G9-I03

Find the least positive integer k for which both k·3⁵/2⁷ and k·2³/3³ are positive integer perfect squares.

- **A** 1152
- **B** 864
- **C** 216
- **D** 1728
- **E** 3456
- **F** 6912

**Answer E** · 3456

1. The exponent of 2 in k must be odd and at least 7, and that of 3 must be odd and at least 3.
2. All other primes can be absent.
3. The least value is 2⁷·3³=3456.

**Concept family** · Least multiplier for simultaneous squares

**Difficulty justification** · The least multiplier must satisfy integrality and even-exponent constraints simultaneously.

### SG-P1-G9-I04

A geometric sequence has a positive first term and a positive common ratio. The product of its first four terms is 2²⁰ and of its first eight terms is 2²⁴. Find the sum of all positive integers n for which the product of the first n terms is at least 2²⁴.

- **A** 14
- **B** 15
- **C** 18
- **D** 21
- **E** 28
- **F** 13

**Answer D** · 21

1. If the first term is a and ratio r, then a⁴r⁶=2²⁰ and a⁸r²⁸=2²⁴.
2. Divide the second by the square of the first to get r¹⁶=2⁻¹⁶, so r=1/2 and a=2^(13/2).
3. The n-term product is 2^[n(14−n)/2].
4. Hence (n−6)(n−8)≤0 and the sum is 6+7+8=21.

**Concept family** · Reverse finite geometric products

**Difficulty justification** · Requires reverse inference about a sequence, then a global quadratic threshold.

### SG-P1-G9-I05

For integer n, let M(n) be the largest of 2^(2n−3), 4^(8−n)/2 and 2^(n+3). What is n plus the minimum possible value of M(n), using the n that gives that minimum?

- **A** 69
- **B** 128
- **C** 132
- **D** 133
- **E** 261
- **F** 68

**Answer C** · 132

1. The exponents in base 2 are 2n−3, 15−2n, and n+3.
2. At n=4 their maximum is 7.
3. For n≤3 the second is at least 9, and for n≥5 the third is at least 8.
4. The unique minimum is 128 at n=4, giving 132.

**Concept family** · Integer minimax of powers

**Difficulty justification** · Requires proving a discrete minimax over competing powers rather than intersecting two supplied inequalities.

### SG-P1-G9-I06

Find the sum of all real values of k for which 4^n−k·2^n+64=0 has exactly two distinct positive integer solutions n.

- **A** 50
- **B** 54
- **C** 70
- **D** 16
- **E** 20
- **F** 34

**Answer B** · 54

1. With u=2^n the quadratic has two distinct powers of two as roots.
2. Their product 64 forces the exponents to sum to 6.
3. The unordered positive pairs are (1,5) and (2,4), since (3,3) repeats.
4. The sums of the roots give k=34 or 20, hence 54.

**Concept family** · Inverse construction of exponential roots

**Difficulty justification** · Works backwards from the required count of discrete roots to constrain a parameter.

### SG-P1-G9-I07

Positive a,b satisfy a^(1/2)b^(1/3)=12 and a^(1/3)b^(1/2)=18. Find (a/b)^(1/3)+(ab)^(5/6)/108.

- **A** 7/3
- **B** 22/9
- **C** 29/9
- **D** 17/4
- **E** 14/9
- **F** 20/9

**Answer B** · 22/9

1. Dividing gives (a/b)^(1/6)=2/3, so the first term is 4/9.
2. Multiplying gives (ab)^(5/6)=216, so the second term is 2.
3. Their sum is 22/9.

**Concept family** · Eliminate with fractional exponent combinations

**Difficulty justification** · The target hides two independent invariants and cannot be read from either equation alone.

### SG-P1-G9-I08

A right-angled triangle has legs 3·2^a and 2^b and hypotenuse 5·2^c, where a,b,c are positive integers. Its perimeter is 96. Find a+b+c.

- **A** 11
- **B** 12
- **C** 14
- **D** 8
- **E** 9
- **F** 10

**Answer A** · 11

1. Pythagoras gives 9·2^(2a)+2^(2b)=25·2^(2c).
2. If a=b the left is 10·2^(2a), which has odd power of 2, unlike the right.
3. If b<a then c=b and 9·2^[2(a−b)]=24 is impossible.
4. If a<b then c=a and 2^[2(b−a)]=16, so b=a+2.
5. The perimeter is 12·2^a=96, so (a,b,c)=(3,5,3).

**Concept family** · Pythagoras with prime valuation

**Difficulty justification** · Requires valuation and proof by cases before using the geometric constraint.

### SG-P1-G9-I09

For 1≤n≤20, n integer, set A=2^n(2^(n+1)−1). Find the sum of n for which A is divisible by 96 and 7 but is not divisible by 2¹⁵.

- **A** 22
- **B** 27
- **C** 33
- **D** 11
- **E** 15
- **F** 16

**Answer F** · 16

1. The bracket is odd, so 5≤n≤14.
2. Powers of 2 return to remainder 1 every 2 steps modulo 3 and every 3 steps modulo 7.
3. Thus n+1 is a multiple of 6.
4. The only n in range are 5 and 11.

**Concept family** · Intersect divisibility and period restrictions

**Difficulty justification** · Uses exact power-of-two divisibility and two interacting odd-prime cycles.

### SG-P1-G9-I10

Distinct positive integers a<b<c satisfy 2^a·2^b·2^c=2¹⁵ and 2^a+2^c=5·2^(b−1). Find 2^c−2^a.

- **A** 64
- **B** 24
- **C** 32
- **D** 40
- **E** 48
- **F** 60

**Answer E** · 48

1. Factor the sum as 2^a(1+2^(c−a)).
2. The bracket is odd, so a=b−1 and the bracket is 5.
3. Hence c=a+2.
4. Now 3a+3=15, yielding a=4 and c=6.
5. Their powers differ by 48.

**Concept family** · Recover indices from a weighted sum and product

**Difficulty justification** · Requires recovering an exponent from parity before reconciling a separate product constraint.

## Standard Form

### SG-P1-G9-S01

A counter displays 4.2×10⁶ items to 2 significant figures. The actual numbers of passes and fails are in the exact ratio 5:2. Exactly 2.4×10⁵ passes are returned and cannot be packed. Cartons hold 1.2×10⁴ items each. How many full cartons are guaranteed from the remaining passes?

- **A** 232
- **B** 247
- **C** 226
- **D** 227
- **E** 228
- **F** 230

**Answer D** · 227

1. The least admissible total is the smallest multiple of 7 at or above 4,150,000, namely 4,150,006.
2. Its pass count is 2,964,290.
3. After returns, 2,724,290 gives 227 full cartons, with a remainder of 290.

**Concept family** · Guaranteed discrete yield from rounded counts

**Difficulty justification** · Combines measurement bounds, integer feasibility, a ratio and an exact guarantee.

### SG-P1-G9-S02

A positive quantity is p×10^n in standard form. After 1.164×10⁻⁴ is added, the standard-form exponent is n+2 and the coefficient is p/3. What was the original quantity?

- **A** 1.2×10⁻⁶
- **B** 3.6×10⁻⁷
- **C** 3.6×10⁻⁶
- **D** 3.6×10⁻⁵
- **E** 1.164×10⁻⁶
- **F** 1.2×10⁻⁴

**Answer C** · 3.6×10⁻⁶

1. Write the original as X.
2. The new value is (100/3)X, so (97/3)X=1.164×10⁻⁴ and X=3.6×10⁻⁶.
3. The new value 1.2×10⁻⁴ verifies both normalisation conditions.

**Concept family** · Reverse a change of standard-form normalisation

**Difficulty justification** · The named coefficient and exponent changes jointly determine a multiplier that must be checked.

### SG-P1-G9-S03

A sphere of surface area 3.6×10⁻³ m² is remoulded without loss into 27 equal spheres. Eight small spheres are discarded. Coating the others uses 2.5×10⁻² kg per m², and 5% of any coating purchased is wasted. What minimum mass must be purchased?

- **A** 6.0×10⁻⁴
- **B** 1.9×10⁻⁴
- **C** 2.0×10⁻⁴
- **D** 2.1×10⁻⁴
- **E** 1.0×10⁻⁴
- **F** 2.7×10⁻⁴

**Answer C** · 2.0×10⁻⁴

1. Each radius is one third, so each area is one ninth of the original.
2. Nineteen areas total 7.6×10⁻³ m².
3. Usable mass is 1.9×10⁻⁴ kg, and dividing by 0.95 gives 2.0×10⁻⁴ kg.

**Concept family** · Equal-volume fragmentation, surface area and coating loss

**Difficulty justification** · Coordinates volume-to-length inversion, exposed area and reverse percentage.

### SG-P1-G9-S04

A meter converts readings r to true values by T=kr+c, k>0. Two readings are 3.6×10⁻⁴ and 4.8×10⁻⁴. Their true difference is 1.5×10⁻⁴ and their true sum is 1.12×10⁻³. Find the true value for reading 1.0×10⁻³.

- **A** 1.215×10⁻³
- **B** 1.285×10⁻³
- **C** 1.32×10⁻³
- **D** 1.07×10⁻³
- **E** 1.12×10⁻³
- **F** 1.25×10⁻³

**Answer B** · 1.285×10⁻³

1. The difference eliminates c, giving k=1.25.
2. The sum gives 2c=1.12×10⁻³−1.25(8.4×10⁻⁴)=7×10⁻⁵.
3. The target is 1.25×10⁻³+3.5×10⁻⁵.

**Concept family** · Recover a common affine calibration

**Difficulty justification** · Requires using sum and difference differently to reconstruct and then apply a hidden scale and offset.

### SG-P1-G9-S05

Factory A makes 2.4×10⁵ parts per batch and B makes 3.5×10⁵. Together they make exactly 1.144×10⁷ parts in whole batches with at least one batch at each factory. Choose the allocation with the greatest number of B batches. A loses exactly one sixth of its parts and B loses 12.5%. How many parts remain?

- **A** 1.0×10⁷
- **B** 1.04×10⁷
- **C** 1.12×10⁷
- **D** 9.65×10⁶
- **E** 1.02×10⁷
- **F** 9.8×10⁶

**Answer A** · 1.0×10⁷

1. In units of 10⁴, 24a+35b=1144.
2. Modulo 24, 11b≡16, so b≡8.
3. The allowed positive b are 8 and 32.
4. At b=32, a=1.
5. The survivors total 2.0×10⁵+0.875·1.12×10⁷=1.0×10⁷.

**Concept family** · Integer batch optimisation and yield

**Difficulty justification** · Combines divisibility, optimisation over whole batches, and two different yield rates.

### SG-P1-G9-S06

A processor tests every unordered pair of distinct samples once. Excluding 1.5×10³ samples reduces the number of tests by 1.687425×10⁷. How many tests remain?

- **A** 7.1994×10⁷
- **B** 1.102395×10⁸
- **C** 5.5125×10⁷
- **D** 1.574925×10⁷
- **E** 1.687425×10⁷
- **F** 5.511975×10⁷

**Answer F** · 5.511975×10⁷

1. With N original samples, removed pairs number 1500(N−1500)+1500·1499/2.
2. Equating to 16,874,250 gives N=12,000.
3. Remaining pairs number 10500·10499/2=55,119,750.

**Concept family** · Reverse unordered-pair scaling

**Difficulty justification** · The solver must reverse a quadratic counting rule while avoiding double-counting pairs of excluded samples.

### SG-P1-G9-S07

Of 2.5×10⁶ inspections, exactly 4×10⁻⁴ of items are defective. Stage 1 alerts on 90% of defective items and a fraction f of nondefective items. Stage 2 retains three quarters of the true alerts and one fifth of the false alerts. If the expected retained false alerts may be at most half the expected retained true alerts, find the largest f to 3 significant figures in standard form.

- **A** 1.35×10⁻³
- **B** 6.75×10⁻³
- **C** 1.35×10⁻⁴
- **D** 3.38×10⁻⁴
- **E** 6.75×10⁻⁴
- **F** 7.20×10⁻⁴

**Answer E** · 6.75×10⁻⁴

1. There are 1000 defective items and 2,499,000 nondefective items.
2. Expected retained true alerts number 675.
3. Thus 2,499,000f/5≤337.5.
4. Dividing gives about 6.7527×10⁻⁴, or 6.75×10⁻⁴.

**Concept family** · Two-stage expected false-alert bound

**Difficulty justification** · The bound depends on composing unequal rates against the correct base population.

### SG-P1-G9-S08

A compressed dataset with 40% of payload removed occupies 1.28×10⁸ bytes including fixed overhead. With 55% removed it occupies 9.8×10⁷ bytes including the same overhead. A new format removes 75% of payload and doubles the overhead. It is stored in whole blocks of 2.5×10⁶ bytes. What is the minimum allocated capacity?

- **A** 5.8×10⁷
- **B** 6.5×10⁷
- **C** 6.6×10⁷
- **D** 6.75×10⁷
- **E** 7.0×10⁷
- **F** 5.0×10⁷

**Answer D** · 6.75×10⁷

1. The difference 3×10⁷ is 15% of the original payload, so payload is 2×10⁸ and overhead is 8×10⁶.
2. The new total is 6.6×10⁷.
3. It needs 27 blocks because 26 hold only 6.5×10⁷, giving 6.75×10⁷.

**Concept family** · Reverse shared overhead and quantised allocation

**Difficulty justification** · Requires eliminating common overhead, rebuilding a new model and rounding capacity in the correct direction.

### SG-P1-G9-S09

Each year a stock is multiplied by the same positive factor and then reduced by the same fixed amount. The first three end-of-year stocks are 2.0×10⁵, 2.3×10⁵ and 2.72×10⁵. Find the first end-of-year stock above 4.0×10⁵ if the rule continues.

- **A** 3.308×10⁵
- **B** 4.0×10⁵
- **C** 4.0812×10⁵
- **D** 4.1312×10⁵
- **E** 4.308×10⁵
- **F** 5.1312×10⁵

**Answer D** · 4.1312×10⁵

1. Successive differences 30,000 and 42,000 have ratio 1.4, the multiplier.
2. The deduction is 50,000.
3. The following stocks are 330,800 and 413,120, with the second the first above threshold.

**Concept family** · Reverse a repeated multiplier with a fixed deduction

**Difficulty justification** · Infers both undisclosed recurrence parameters before testing a threshold.

### SG-P1-G9-S10

A point P lies strictly between emitters A and B. The intensities they contribute at P are (1.8×10⁸)/a² and (8.0×10⁷)/b², where a and b are distances in metres. The contribution from A is four times that from B and their total is 49/9. Find the distance from A to B in standard form.

- **A** 9.0×10³
- **B** 1.2×10⁴
- **C** 1.5×10⁴
- **D** 2.1×10⁴
- **E** 3.0×10⁴
- **F** 6.0×10³

**Answer C** · 1.5×10⁴

1. The contributions are 196/45 and 49/45.
2. Invert the squared-distance laws to obtain a=45,000/7 and b=60,000/7.
3. They add to 15,000 m because P is between the emitters.

**Concept family** · Inverse-square superposition with an unknown separation

**Difficulty justification** · Requires separating combined intensities before reversing two inverse-square models.

## Changing the Subject

### SG-P1-G9-C01

Let a>0 and x>a. If y=[√(x+a)−√(x−a)]/[√(x+a)+√(x−a)], make x the subject.

- **A** a(1+y²)/y
- **B** a(1+y²)/(2y)
- **C** a(1−y²)/(2y)
- **D** 2ay/(1+y²)
- **E** a(1+y)/(2y)
- **F** a/(2y)

**Answer B** · a(1+y²)/(2y)

1. The ratio of the two radicals is (1+y)/(1−y), with 0<y<1.
2. Squaring gives (x+a)/(x−a)=[(1+y)/(1−y)]².
3. Cross-multiply, collect x and simplify to a(1+y²)/(2y).

**Concept family** · Invert a ratio of radical sum and difference

**Difficulty justification** · A hidden ratio and a domain check are needed before collecting the subject.

### SG-P1-G9-C02

Let b>0 and y>a+2√b. If y=(x²−ax+b)/(x−a), make x the subject for the larger real solution.

- **A** (a+y+√((y−a)²−4b))/2
- **B** (a+y−√((y−a)²−4b))/2
- **C** (a+y+√((y−a)²+4b))/2
- **D** (y−a+√((y−a)²−4b))/2
- **E** (a+y+√((y+a)²+4b))/2
- **F** (a+y+√((y−a)²−4b))/4

**Answer A** · (a+y+√((y−a)²−4b))/2

1. Multiplying by x−a gives x²−(a+y)x+ay+b=0.
2. Its discriminant is (y−a)²−4b>0 and at x=a the polynomial equals b.
3. Thus both roots are defined and the plus sign gives the larger.

**Concept family** · Parameterised reciprocal inverse with two branches

**Difficulty justification** · Collecting terms creates a parameterised quadratic whose discriminant and excluded point must both be checked.

### SG-P1-G9-C03

Two circles are concentric with inner radius x>0. Two parallel chords of the outer circle lie on the same side of its centre. The nearer chord, of length y, is tangent to the inner circle. The farther chord, of length z, is w units from the nearer chord, with w>0. Make x the subject.

- **A** (y²−z²)/(8w)+w/2
- **B** (y²+z²)/(8w)−w/2
- **C** (z²−y²)/(8w)−w/2
- **D** (y²−z²)/(8w)−w
- **E** (y²−z²)/(2w)−w/2
- **F** (y²−z²)/(8w)−w/2

**Answer F** · (y²−z²)/(8w)−w/2

1. The perpendicular from the centre bisects each chord.
2. The outer radius squared is both x²+y²/4 and (x+w)²+z²/4.
3. Eliminate the radius and cancel x² to get 2wx=(y²−z²)/4−w².

**Concept family** · Eliminate the outer radius from two chord constraints

**Difficulty justification** · The solver must derive two geometric expressions for an unobserved radius and eliminate it before rearranging.

### SG-P1-G9-C04

For x>1, y=2/(√x−1)+3/(√x+1). Make x the subject.

- **A** ((5+√(4y²+4y+25))/(2y))²
- **B** (5+√(4y²−4y+25))/(2y)
- **C** ((5+√(4y²−4y+25))/y)²
- **D** ((1+√(4y²−4y+1))/(2y))²
- **E** ((5+√(4y²−4y+25))/(2y))²
- **F** ((5−√(4y²−4y+25))/(2y))²

**Answer E** · ((5+√(4y²−4y+25))/(2y))²

1. Set t=√x>1.
2. Combine the fractions to give y=(5t−1)/(t²−1).
3. The quadratic yt²−5t+1−y has value −4 at t=1 and opens upwards, so exactly its larger root exceeds 1.
4. Square that root.

**Concept family** · Quadratic inverse in a radical variable

**Difficulty justification** · The solver must find the radical substitution and prove which quadratic root lies in the domain.

### SG-P1-G9-C05

Let a>0 and y>3a. If y=abs(2x−a)−abs(x+a), what are the two possible expressions for x?

- **A** 2a−y and y−2a
- **B** −y/3 and y+2a
- **C** −y/3 and 2a−y
- **D** (y+a)/2 and (a−y)/2
- **E** 2a−y and y+2a
- **F** y−2a and y+2a

**Answer E** · 2a−y and y+2a

1. Split at x=−a and x=a/2.
2. The outer regions give y=2a−x and y=x−2a, respectively.
3. The middle gives y=−3x≤3a and is excluded.
4. Both outer inverse expressions lie in their required regions.

**Concept family** · Piecewise inverse with two attainable branches

**Difficulty justification** · Requires deriving all piecewise inverses and using the range to exclude a plausible branch.

### SG-P1-G9-C06

For x>a>0, p=√(x+a)−√(x−a). Let u be the positive fourth root of x²−a² and let r=u−1/u. Make x the subject using p and r only.

- **A** (p²+r²+r√(r²+4))/2
- **B** (p²+r²+2+r√(r²+4))/4
- **C** (p²+r²+2+√(r²+4))/2
- **D** (p²+r²+2+r√(r²+4))/2
- **E** (p²+r²+2−r√(r²+4))/2
- **F** (p²+r²+2+r√(r²+2))/2

**Answer D** · (p²+r²+2+r√(r²+4))/2

1. Squaring p gives p²=2x−2u².
2. Also u+1/u=√(r²+4), so u²+1/u²=r²+2 and u²−1/u²=r√(r²+4).
3. Add these to obtain 2u² and substitute into x=p²/2+u².

**Concept family** · Eliminate a nuisance parameter between roots

**Difficulty justification** · Requires creating two complementary identities to eliminate a hidden radical without finding a.

### SG-P1-G9-C07

Let y>1 and 2√y<z<y+1. The equation √(1+1/x)+y/√(1+1/x)=z has two positive solutions. Make the smaller x the subject.

- **A** 1/(((z+√(z²+4y))/2)²−1)
- **B** 1/(((z+√(z²−4y))/2)²)
- **C** 1/(((z+√(z²−4y))/2)²−1)
- **D** 1/(((z−√(z²−4y))/2)²−1)
- **E** 1/(((z+√(z²−4y))/2)²+1)
- **F** 1/(((z+√(z²−4y))/2)−1)

**Answer C** · 1/(((z+√(z²−4y))/2)²−1)

1. Set t=√(1+1/x)>1.
2. Then t²−zt+y=0.
3. Its vertex is to the right of 1 and below zero, while the value at 1 is positive.
4. Hence both roots exceed 1.
5. Since x=1/(t²−1) decreases as t increases, use the larger t root.

**Concept family** · Reverse order through a nested inverse

**Difficulty justification** · Combines an inner substitution, proof of domain eligibility and a reversal of root ordering.

### SG-P1-G9-C08

For x>1, y=(x+1/x−2)/(x+1/x+2). Make x the subject.

- **A** (1+√y)/(√y−1)
- **B** (1+√y)/(1−√y)
- **C** (1−√y)/(1+√y)
- **D** (1+y)/(1−y)
- **E** (1+√y)/(1+ y)
- **F** (1+y)/(1−√y)

**Answer B** · (1+√y)/(1−√y)

1. Multiplying numerator and denominator by x gives y=((x−1)/(x+1))².
2. Since x>1, take the positive root, then solve √y(x+1)=x−1.

**Concept family** · Expose a hidden squared Möbius ratio

**Difficulty justification** · A symmetric reciprocal expression conceals a square and an inverse sign constraint.

### SG-P1-G9-C09

Let p>q>0, y=p+q, z=pq and x=(2p+q)/(p−q). Set d=√(y²−4z). Make x the subject in terms of y and d.

- **A** (3y+d)/(2d)
- **B** (3y−d)/(2d)
- **C** (3y+d)/d
- **D** (2y+d)/(2d)
- **E** (3d+y)/(2d)
- **F** (3y+2d)/(2d)

**Answer A** · (3y+d)/(2d)

1. The order implies p−q=d.
2. Hence p=(y+d)/2 and q=(y−d)/2.
3. The numerator becomes (3y+d)/2, and dividing by d gives (3y+d)/(2d).

**Concept family** · Recover an ordered ratio from sum and product

**Difficulty justification** · The order resolves a hidden sign and enables the subject to be written from symmetric data.

### SG-P1-G9-C10

A right triangle has a leg of length x and hypotenuse x+b, where b>0. Its perimeter is y>2b. Write s=y−b. Make x the subject in terms of s and b.

- **A** (2s+b+√(4sb+5b²))/4
- **B** (2s−b−√(4sb+5b²))/4
- **C** (2s+b−√(4sb+b²))/4
- **D** (2s+b−√(4sb+5b²))/2
- **E** (2s−b+√(4sb+5b²))/4
- **F** (2s+b−√(4sb+5b²))/4

**Answer F** · (2s+b−√(4sb+5b²))/4

1. The other leg is s−2x>0.
2. Pythagoras gives (s−2x)²=2bx+b², or 4x²−(4s+2b)x+s²−b²=0.
3. The polynomial is positive at 0 and negative at s/2, so only the smaller root is inside (0,s/2).

**Concept family** · Use the triangle domain to choose an inverse branch

**Difficulty justification** · A geometric positivity constraint must be used to discard one valid algebraic root.

## Graphs

### SG-P1-G9-G01

A line through (2,3) meets both positive coordinate axes. The triangle formed by the line and the axes has area 24. There are two such lines. Find the sum of their x-intercepts.

- **A** 24
- **B** 32
- **C** 8
- **D** 12
- **E** 14
- **F** 16

**Answer F** · 16

1. Let the intercepts be a,b.
2. Then ab=48, and 2/a+3/b=1.
3. Substitution gives a²−16a+32=0.
4. Both roots are positive and give positive b, so their sum is 16.

**Concept family** · Reverse axis intercepts from a fixed area

**Difficulty justification** · Builds a simultaneous area and incidence model, then uses the two admissible roots together.

### SG-P1-G9-G02

Two lines are tangent to y=x²−6x+11 and both pass through (0,2). Together with x=4 they enclose a triangle. Find its area.

- **A** 192
- **B** 24
- **C** 48
- **D** 72
- **E** 96
- **F** 144

**Answer E** · 96

1. For line y=mx+2 the intersection polynomial is x²−(6+m)x+9.
2. Tangency gives (6+m)²=36, hence m=0 or −12.
3. Their vertical separation at x=4 is 48 and the horizontal altitude is 4.
4. Area is 96.

**Concept family** · Two tangents through a fixed point

**Difficulty justification** · Tangency must be translated to a repeated-root condition twice and then used in an area calculation.

### SG-P1-G9-G03

Find the area of the region satisfying 0≤x≤8, 1≤y≤5, y≥3−2x, y≥x−3 and x+y≤10.

- **A** 25
- **B** 79/4
- **C** 81/4
- **D** 83/4
- **E** 85/4
- **F** 23

**Answer D** · 83/4

1. Ignoring the last inequality, the area is 32−1−8=23 from a rectangle and two bottom triangles.
2. The top boundary changes at x=5.
3. The last inequality meets the rising lower boundary at x=6.5.
4. It removes two triangles, each with base and height 1.5, including the entire feasible strip to the right of x=6.5.
5. Subtract 9/4 to get 83/4.

**Concept family** · Area of a region under competing linear constraints

**Difficulty justification** · Requires determining successive active boundaries and accounting for the terminating strip.

### SG-P1-G9-G04

Let f(x)=x²−6x+7 and g(x)=−f(2−x)+k. Choose k so the graphs meet exactly once. If they meet at (x,y), find k+y.

- **A** 4
- **B** 5
- **C** 6
- **D** 7
- **E** 8
- **F** 2

**Answer C** · 6

1. Equality gives k=f(x)+f(2−x)=2(x−1)²+4.
2. One intersection requires k=4 and x=1.
3. Then y=f(1)=2 and k+y=6.

**Concept family** · Tangency under reflection and translation

**Difficulty justification** · Combines coordinate transformations and an exact intersection count using the vertex.

### SG-P1-G9-G05

A circle through A=(−1,3) and B=(5,5) has its centre on y=x. Find the length of the chord cut by the x-axis.

- **A** √5
- **B** 5
- **C** 5√2
- **D** 25/2
- **E** 25
- **F** 5/2

**Answer B** · 5

1. The perpendicular bisector of AB through (2,4) has slope −3.
2. It meets y=x at (5/2,5/2).
3. Radius squared is 25/2.
4. The x-axis is 5/2 from the centre, giving half-chord √(25/2−25/4)=5/2.

**Concept family** · Circle centre from a chord and axis chord length

**Difficulty justification** · Inverts the centre constraint and then transfers radius information to a different chord.

### SG-P1-G9-G06

Two perpendicular lines through (2,3) cut the x-axis at two positive points 10 units apart. Find the sum of their x-coordinates.

- **A** 12
- **B** 13
- **C** 14
- **D** 8
- **E** 10
- **F** 11

**Answer A** · 12

1. Write the slopes as m and −1/m with m>0.
2. The intercepts are 2−3/m and 2+3m.
3. Their difference gives 3m²−10m+3=0, so m=3 or 1/3.
4. Only m=3 gives both positive, yielding 1+11=12.

**Concept family** · Perpendicular intercepts with an admissibility screen

**Difficulty justification** · The geometry yields two parameter roots and positivity selects the valid configuration.

### SG-P1-G9-G07

A=(−2,1), B=(4,3), and P=(t,2t) with 0<t<4. Given PA²=2PB², find the area of triangle ABP.

- **A** 15−5√7
- **B** 15+5√7
- **C** 20−5√7
- **D** 25−5√7
- **E** 30−10√7
- **F** 5√7−10

**Answer A** · 15−5√7

1. The squared distances are 5t²+5 and 5t²−20t+25.
2. Their relation reduces to t²−8t+9=0, and t=4−√7 is the only root in range.
3. The coordinate area is abs(10t−10)/2=15−5√7.

**Concept family** · Reverse a distance ratio and recover a coordinate area

**Difficulty justification** · Integrates a geometric distance constraint, a quadratic branch and a signed-area calculation.

### SG-P1-G9-G08

A line of gradient 2 meets y=x² at distinct A and B. If AB=6√5, find the area of triangle OAB, where O is the origin.

- **A** 30
- **B** 36
- **C** 48
- **D** 12
- **E** 18
- **F** 24

**Answer F** · 24

1. The slope implies horizontal separation 6.
2. The sum of the intersection abscissas is 2 from x²−2x−c=0, so they are −2 and 4.
3. Thus A and B have ordinates 4 and 16.
4. The triangle area is abs(−2·16−4·4)/2=24.

**Concept family** · Reverse the length of a parabola chord

**Difficulty justification** · Combines metric information, root structure and coordinate area.

### SG-P1-G9-G09

Endpoints L and R are 48 km apart. A leaves L at 12 km/h. B leaves R at 18 km/h, starting d hours after A, where 0<d<1. Both continue at constant speed and turn instantly at each endpoint. Their second meeting is 5 hours after A starts. How far from L was their first meeting?

- **A** 27.6 km
- **B** 40.8 km
- **C** 19.2 km
- **D** 20.4 km
- **E** 21.6 km
- **F** 24.0 km

**Answer E** · 21.6 km

1. By 5 hours A has turned at R and B at L, so their positions from L are 96−12t and 18(t−d)−48.
2. Equating at t=5 gives d=1/3.
3. For the first meeting use 12t=48−18(t−1/3), giving t=1.8 hours and 21.6 km.
4. This is before either turn.

**Concept family** · Infer a delayed start from a second meeting

**Difficulty justification** · Requires constructing both branches of a distance–time graph and working backward from the later crossing.

### SG-P1-G9-G10

A line cuts y=12/x in two distinct points with midpoint (1,−2). Find the square of the chord length.

- **A** 56
- **B** 84
- **C** 112
- **D** 140
- **E** 168
- **F** 28

**Answer D** · 140

1. A line y=mx+c gives mx²+cx−12=0.
2. A vertical line cannot meet the curve twice, and m cannot be zero.
3. The mean of the roots implies c=−2m, while the midpoint on the line gives c=−2−m.
4. Thus m=2, c=−4, and the roots are 1±√7.
5. Squared separation is (2√7)²(1+2²)=140.

**Concept family** · Infer a reciprocal chord from its midpoint

**Difficulty justification** · The midpoint determines the hidden linear parameters before the quadratic and metric calculation.

## Simultaneous Equations

### SG-P1-G9-E01

Forty prizes cost £104 in total. The counts of prizes costing £1, £3 and £5 are a, b and c respectively. All are positive integers, c is a perfect square and b>a. Find the minimum possible b.

- **A** 18
- **B** 22
- **C** 24
- **D** 28
- **E** 30
- **F** 14

**Answer C** · 24

1. Subtract the total count from the cost equation to get b+2c=32.
2. Hence b=32−2c and a=8+c.
3. The inequality implies c<8.
4. Positive squares are 1 and 4, so the smaller b is 24.

**Concept family** · Integer inventory with square and inequality constraints

**Difficulty justification** · The system is underdetermined until an integer shape constraint and a strict inequality are combined.

### SG-P1-G9-E02

Positive x,y satisfy x²+y²=52 and (x+2)(y+2)=48. Find x³+y³.

- **A** 260
- **B** 280
- **C** 296
- **D** 320
- **E** 352
- **F** 224

**Answer B** · 280

1. Let S=x+y and P=xy.
2. Then P+2S=44 and S²−2P=52, so S²+4S−140=0.
3. Positivity gives S=10 and P=24.
4. The numbers are 4 and 6, whose cubes sum to 280.

**Concept family** · Shifted product with symmetric cubic target

**Difficulty justification** · Uses two symmetric invariants to eliminate nonlinear variables and enforce the sign of a root.

### SG-P1-G9-E03

Tank A starts at 20% salt and B at 60%, with unknown volumes. Ten litres are drawn from each of the uniform solutions and the portions are exchanged. With additive volumes, A becomes 28% and B 44%. If all the final contents are combined, what fraction of the mixture is salt?

- **A** 8/25
- **B** 1/3
- **C** 9/25
- **D** 2/5
- **E** 11/25
- **F** 7/25

**Answer B** · 1/3

1. A gains 4 litres of salt equivalent while B loses 4.
2. Thus 0.08A=4 and 0.16B=4, giving 50 and 25 litres.
3. Total salt equivalent is conserved at 0.2·50+0.6·25=25 out of 75 litres.

**Concept family** · Reverse a swap of saline solutions

**Difficulty justification** · The two percentages have hidden distinct denominators determined by a common transfer.

### SG-P1-G9-E04

Solve the simultaneous conditions abs(x)+abs(y)=8 and x−2y=1 geometrically or algebraically. Find the squared distance between the two solution points.

- **A** 1280/9
- **B** 160
- **C** 256
- **D** 256/9
- **E** 512/9
- **F** 1024/9

**Answer A** · 1280/9

1. On the line y=(x−1)/2, split at x=0 and 1.
2. The same-sign regions give (−5,−3) and (17/3,7/3).
3. Between 0 and 1 the absolute sum is at most 1, so there is no other solution.
4. The squared separation is (32/3)²+(16/3)².

**Concept family** · Absolute-value system and distance

**Difficulty justification** · Requires accounting for all sign regions and then using the geometry of the two intersections.

### SG-P1-G9-E05

Groups A and B share a fixed number of pupils. Moving five pupils from A to B would give an A:B ratio of 1:2. Instead, moving three from B to A would give 3:4. Starting from the original groups, what is the smallest whole number to move from B to A so A has strictly more than 60% of all pupils?

- **A** 21
- **B** 24
- **C** 10
- **D** 15
- **E** 17
- **F** 18

**Answer F** · 18

1. With total N and original A count a, a−5=N/3 and a+3=3N/7.
2. Their difference gives N=84 and a=33.
3. Require 33+t>50.4, so t≥18.

**Concept family** · Reverse two transfers and an integer threshold

**Difficulty justification** · Requires encoding two hypothetical transfers against the same total and applying a discrete target afterward.

### SG-P1-G9-E06

For integer 0≤k≤8, the parabola y=x² and line y=2kx−k²+1 intersect. Find the sum of those k for which exactly one intersection has x>0 and 4<y≤25.

- **A** 20
- **B** 10
- **C** 12
- **D** 14
- **E** 16
- **F** 18

**Answer E** · 16

1. Equating gives (x−k)²=1.
2. For integer abscissas the required region has x=3,4,5.
3. Exactly one of k−1 and k+1 lies in this set for k=2,3,5,6.
4. Their sum is 16.

**Concept family** · Parameterised intersections in a restricted region

**Difficulty justification** · The count depends on translating a geometric region into root constraints and excluding the double match.

### SG-P1-G9-E07

For each positive integer k, consider 2x+3y=36 and x−ky=3. Find the sum of the x-values over all k giving positive integer solution pairs (x,y).

- **A** 9
- **B** 15
- **C** 20
- **D** 24
- **E** 30
- **F** 36

**Answer D** · 24

1. Substitute x=3+ky to get (2k+3)y=30.
2. The possible odd divisors of 30 at least 5 are 5 and 15.
3. Thus (k,y,x) is (1,6,9) or (6,2,15), giving 24.

**Concept family** · Integer linear-system solutions from divisors

**Difficulty justification** · Requires using the eliminated coefficient as a divisor to prove the integer solution set is exhaustive.

### SG-P1-G9-E08

A bag contains 12 coins, each either £1 or 50p. When two are drawn without replacement, the probability of equal denominations is 17/33. The original mean coin value exceeds 75p. Given that the drawn coins match, what is the probability that both are £1?

- **A** 2/3
- **B** 8/11
- **C** 14/17
- **D** 17/22
- **E** 3/17
- **F** 7/17

**Answer C** · 14/17

1. There are 66 unordered pairs, 34 matching.
2. Thus the number of mixed pairs is 32.
3. If the counts sum to 12 and multiply to 32 they are 8 and 4.
4. The higher mean makes 8 the £1 count.
5. Of the 34 matching pairs, 28 are both £1, giving 14/17.

**Concept family** · Reverse pair probabilities to identify a composition

**Difficulty justification** · Infers the hidden counts from a without-replacement event, resolves the labels, and conditions on a restricted sample space.

### SG-P1-G9-E09

Positive integers x,y make exactly two of x+y=10, 2x−y=5 and xy=21 true. Over all such ordered pairs, find the sum of (x−y)².

- **A** 16
- **B** 24
- **C** 32
- **D** 36
- **E** 48
- **F** 0

**Answer C** · 32

1. The first two equations give (5,5), which fails the third.
2. The first and third give (3,7),(7,3), both failing the second.
3. The factor pairs for xy=21 have x=1,3,7,21, and none gives 2x−y=5.
4. The total is 0+16+16.

**Concept family** · Exactly two true equations

**Difficulty justification** · Requires exhausting simultaneous subsystems and checking that the omitted equation genuinely fails.

### SG-P1-G9-E10

A circle of radius 5 has centre (t,t) with t>0. The line x+2y=10 cuts a chord of length 6. Find the sum of all possible values of t.

- **A** 5
- **B** 20/3
- **C** 8√5/3
- **D** 10
- **E** 10/3
- **F** 4√5/3

**Answer B** · 20/3

1. Half the chord is 3, so its perpendicular distance from the centre is 4.
2. The distance to x+2y=10 is abs(3t−10)/√5.
3. Thus t=(10±4√5)/3.
4. Both are positive and their sum is 20/3.

**Concept family** · Recover circle centres from a chord and a line constraint

**Difficulty justification** · Reverses a circle chord relation, converts it to a linear-distance condition and proves both branches admissible.
