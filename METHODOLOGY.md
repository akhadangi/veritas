# VERITAS — Technical methodology (v0.9)

## 01 · Data, notation & scope

All indicators describe observed citation activity, not scientific quality. The publication portfolio and the annual graph are distinct data sources and may have different coverage.

### Notation and observation date

```text
Y = current UTC calendar year; t = a completed calendar year; cₜ = observed citations in year t; Cᵢ = lifetime citations of paper i; N = loaded papers with readable citation counts.
```

The latest completed year is Y−1, not necessarily the latest year present in the graph. The current year is partial and is excluded from historical rates, growth, momentum, acceleration and trend fits. Missing observations are unknown, not zero.

### Source and coverage

```text
N ≤ number of loaded publication rows
```

Scholar’s displayed lifetime total is read separately from its annual graph and loaded rows. A standard empty, unlinked Scholar citation anchor inside an otherwise empty citation cell is interpreted as zero; other blank or unreadable counts remain unknown. Numeric counts marked with an asterisk are included as displayed and flagged in exported rows; explicitly crossed-out counts are excluded. A visible numeric zero is valid. The loaded table may omit publications; use Show more; the dashboard updates automatically when new rows appear. Annual statistics use the profile or article graph, not the sum of loaded paper counts. No daily citation dates or field benchmarks are inferred.

## 02 · Signature VERITAS indices

Two complementary descriptive indicators: portfolio-scale age-adjusted influence and the recent change in citation activity.

### VERITAS V-index

```text
V = max {k ∈ ℕ₀ : #{i : rᵢ ≥ k} ≥ k}
rᵢ = Cᵢ / Tᵢ
```

Sort eligible lifetime rates rᵢ in descending order. V is the largest rank k whose rate is at least k citations/year. Example: rates 18, 12, 4, 2 give V = 3. Uses unrounded rates and the age policy in section 05. If no eligible rate exists, V is unavailable; if eligible rates exist but all are below 1, V = 0. Only loaded rows contribute; more papers may increase V. It can decrease as publications age. Not field- or career-length-normalized and not a measure of correctness.

### VERITAS Citation Momentum Index (CMI)

```text
Bₜ = (cₜ₋₁ + cₜ₋₂) / 2
CMIₜ = (cₜ + 5) / (Bₜ + 5)
```

The headline uses t = Y−1 and requires three consecutive completed annual counts. The constant 5 citations is an experimental smoothing choice, pulling low-count ratios toward 1 and avoiding division by zero. CMI > 1 indicates activity above the preceding two-year mean, CMI = 1 indicates equality, and CMI < 1 indicates activity below it. Example: 100, 150, 240 gives 245/130 = 1.88×. This is self-normalized, not a comparison with other researchers. The same formula is used for each point of the momentum history.

## 03 · Annual dynamics & citation fingerprint

### Annual citation velocity

```text
vₜ = cₜ citations/year
```

The headline is the count in Y−1. The curve displays all observed completed years. Counts represent Scholar-indexed citations attributed to calendar years, not the time each citation entered the index. The partial current-year count is displayed separately and as a hollow point in the fingerprint.

### Annual growth

```text
Gₜ = 100 × (cₜ − cₜ₋₁) / cₜ₋₁ %
```

Requires two consecutive completed years and a strictly positive previous-year count. If the denominator is zero or missing, growth is unavailable. Positive values indicate more citations than the previous year; negative values indicate fewer.

### Citation acceleration

```text
aₜ = (vₜ − vₜ₋₁) / (1 year) = cₜ − cₜ₋₁ citations/year²
```

Requires two consecutive completed years. This is the first difference of annual rates (the second difference of cumulative citations), not the second difference of annual counts. Zero means the annual rate is unchanged.

### Cumulative visible citations

```text
Sₜ = Σ cⱼ, over observed completed years j ≤ t
```

Running sum of the displayed completed-year observations. Missing years and earlier years not shown are not included. It is not necessarily the lifetime citation total. Gaps remain unconnected in the chart.

### Peak annual citations and retention

```text
P = max(cₜ) over observed completed years
Retention = 100 × c_last / P %
```

The last term is the latest observed completed year, even if Y−1 is missing. Retention is unavailable if no positive peak exists. A value of 100% means the latest observed count equals the observed peak.

### Active citation years and persistence

```text
A = #{t : cₜ > 0}; O = #{observed completed years}
Persistence = 100 × A / O %
```

The denominator includes observed zeros, but excludes missing years and the incomplete year. Undefined when O = 0. This measures the frequency of active observed years, not the duration of a career.

### First visible citation lag (article view)

```text
L = min{t : cₜ > 0, t < Y} − publication year
```

In years, using the earliest positive observed completed year. Requires a known publication year and nonnegative lag. It is not necessarily the actual time to first citation: earlier observations may be absent.

## 04 · Citation Dynamics & acceleration spectrum

### Multi-horizon and career acceleration

$$
\widehat{\beta}_1=\frac{\sum_i(t_i-\bar t)(v_i-\bar v)}{\sum_i(t_i-\bar t)^2},\qquad CA_W=\widehat{\beta}_1
$$

Annual acceleration is the last two completed-year rates' difference. Fixed 3-, 5-, and 10-year horizons require exactly that many consecutive completed observations ending at Y−1. Career acceleration uses all observed completed years, even across gaps, with their actual year coordinates. At least two distinct observed years are required. No partial-year observations or imputed missing data are used. Units: citations/year². A career-wide slope may conceal a recent reversal.

### Linear fit and goodness of fit

$$
\hat v(t)=\bar v+\widehat{\beta}_1(t-\bar t),\qquad R^2=1-\frac{\sum_i(v_i-\hat v(t_i))^2}{\sum_i(v_i-\bar v)^2}
$$

Fit with an intercept. Constant velocity gives undefined R². Nonconstant two-point fits mechanically give 1. The fitted line stays within the selected horizon's observed span. R² describes in-sample fit, not scientific quality or predictive validity.

### Citation jerk

$$
j_t=\frac{a_t-a_{t-1}}{1\,\mathrm{year}}
$$

Numerically, jₜ = cₜ − 2cₜ₋₁ + cₜ₋₂ in citations/year³. Requires three consecutive completed annual counts. Jerk is the first difference of acceleration and is especially noise-sensitive.

### Centered quadratic derivatives

Fit an ordinary least-squares quadratic to the five consecutive completed years centered at t, with year offsets d = −2, −1, 0, 1, 2.

$$
\hat v(t+d)=\beta_0+\beta_1d+\beta_2d^2,\qquad \hat a_t=\beta_1,\qquad \hat j_t=2\beta_2
$$

Closed-form coefficients in annual units:

$$
\hat a_t=\frac{-2c_{t-2}-c_{t-1}+c_{t+1}+2c_{t+2}}{10}
$$

$$
\hat j_t=\frac{2c_{t-2}-c_{t-1}-2c_t-c_{t+1}+2c_{t+2}}{7}
$$

These reproduce the derivatives of a quadratic annual-velocity sequence exactly apart from rounding. Windows containing gaps are omitted. No edge extrapolation; this is a centered historical smoother, not a forecast.

### Peak and turning points

Peak is the maximum observed completed-year count; all tied peak years are retained. The Dynamics peak retention uses the latest completed-year count divided by this maximum (when available and positive). A positive-to-negative transition of consecutive smoothed acceleration estimates indicates an estimated local velocity maximum; negative-to-positive indicates a local minimum. For adjacent opposite-sign estimates, the estimated crossing year is:

$$
t_{\mathrm{turn}}=t+\frac{\hat a_t}{\hat a_t-\hat a_{t+1}}
$$

An exact zero plateau bounded by opposite signs is shown as a turning interval. Gaps, boundaries and unconfirmed plateaus do not produce a turning point. Turning points are exploratory estimates, not evidence of causation.

## 05 · Publication age & lifetime rates

### Age in days and years

```text
Dᵢ = (observation time − publication time) / 86,400,000 ms
Tᵢ = Dᵢ / 365.2425
```

When a valid YYYY-MM-DD or YYYY/MM/DD date is displayed, use its UTC midnight. Otherwise use the midpoint of the displayed publication year, bounded by the observation date for the current year. Unknown or invalid years and unreadable counts are ineligible. Current-year year-only rates and rates for papers under 30 days old are withheld. An exact displayed date is not a guarantee of the true first publication date.

### Lifetime citations per year and per 30 days

```text
rᵢ = 365.2425 × Cᵢ / Dᵢ
rᵢ,30 = 30 × Cᵢ / Dᵢ
```

The second rate is shown on article pages. Both are lifetime averages, not a rolling recent rate. The year-midpoint approximation makes older-paper ages less relatively uncertain than very recent ones. For year-only records the internal age calculation also returns lower/upper rate estimates using earliest/latest possible publication dates when available; the V-index uses the midpoint estimate.

### Median lifetime rate

```text
median(r₁, …, rₘ)
```

Use only eligible rates, including explicit zeros. Sort ascending; for odd m take the middle rate, for even m average the two middle rates. Undefined for m = 0. The number of eligible papers is reported.

## 06 · Portfolio distribution & conventional indices

### Known counts and total

```text
N = #{i : Cᵢ is readable}; S = Σ Cᵢ
```

Calculations in this section use loaded rows with known counts only. Missing counts are excluded, not interpreted as zero. The lifetime total shown in the header/overview is Scholar’s separate displayed value.

### h-index and g-index

```text
h = max {k : C₍ₖ₎ ≥ k}
g = max {k : Σⱼ₌₁ᵏ C₍ⱼ₎ ≥ k²}
```

C₍ⱼ₎ denotes the j-th largest known citation count. Both indices are restricted to k ≤ N, with 0 if no rank qualifies. The loaded-row results need not equal Scholar’s own h-index; when no counts are known the rank calculation returns 0 but has no evidential coverage.

### Effective cited papers (entropy breadth)

```text
pᵢ = Cᵢ / S; H = −Σᵢ:pᵢ>0 pᵢ ln(pᵢ)
N_eff = exp(H)
```

If S > 0, the effective number ranges from 1 to the number of cited papers. Equal positive citation shares give the actual number of cited papers; concentration reduces the effective number. Zero shares contribute 0 to entropy. Undefined when S = 0. Example: 800, 50, 50, 50, 50 gives approximately 2.18 effective papers; five equal shares give 5.

### Top-decile citation concentration

```text
k = ceil(0.10 × N)
Q₁₀ = 100 × (Σⱼ₌₁ᵏ C₍ⱼ₎) / S %
```

At least one paper is included when N > 0. Undefined when S = 0. For a small portfolio, the rounded-up top decile can represent more than 10% of papers. Higher values indicate greater concentration, not necessarily lower quality.

### Cited publication share

```text
100 × #{i : Cᵢ > 0} / N %
```

The denominator excludes unreadable counts. Undefined when N = 0.

### Recent-cohort mean and publication cohort curve

```text
R = {i : Y−3 ≤ publication yearᵢ < Y, Cᵢ readable}
Mean_recent = Σᵢ∈R Cᵢ / |R|
Mean_cohort(y) = Σᵢ:yearᵢ=y Cᵢ / Nᵧ
```

Recent-cohort mean uses the last three completed publication-year cohorts; it measures their lifetime counts, not citations received in the last three years. The cohort plot groups known counts by publication year, including current-year papers when available. Empty cohorts have no mean. Older cohorts have had more opportunity to accumulate citations. Each cohort is a separate scatter observation, with size indicating the number of eligible papers (capped for readability). The separate cohort trend selector defaults to linear regression. Its linear or quadratic least-squares fit weights each observed cohort equally and spans their observed year range, including gaps; it does not assign values to absent cohorts. A minimum of 3 or 5 observed cohorts is required, respectively.

### Rank and cumulative concentration curves

```text
Rank curve: (k, C₍ₖ₎)
Concentration curve: (k, 100 × Σⱼ₌₁ᵏ C₍ⱼ₎ / S)
```

Sort known counts from largest to smallest. The second curve ends at 100% if S > 0; otherwise it is unavailable. These are portfolio distributions, not time series, and no statistical trend is fitted.

## 07 · Statistical trendlines

Observed points and shaded segments remain visible. Gold lines summarize historical shape, not future performance. Trend selection is shared between the header and the Curves tab.

### Centered moving averages

```text
mₜ = (1 / |Wₜ|) × Σⱼ∈Wₜ cⱼ
Wₜ = observed years in [t−h, t+h] within the same contiguous run; h = 1 or 2
```

The formula applies to whichever metric is plotted (not just annual counts). The 3-year mode needs at least 3 consecutive eligible observations and the 5-year mode at least 5. Windows shorten at the edges of each run. These are centered descriptive averages using observations on both sides when available.

### Linear and quadratic regression

```text
z = (t − t_mid) / s, with s = (t_max − t_min)/2
ŷ(t) = β₀ + β₁z [+ β₂z² for quadratic]
β̂ = arg min_β Σ (yₜ − ŷ(t))²
```

Ordinary least squares on scaled year coordinates, solved through the normal equations with pivoting. Linear requires 3 consecutive eligible observations and quadratic requires 5. Fits are computed separately for each contiguous run, rendered only across its observed domain. The incomplete year in the citation fingerprint is excluded. The cohort scatter plot is an exception: its independent regression uses all observed cohort means, even across gaps, and may include the current publication-year cohort. Its fitted line is a descriptive model, not an interpolation of missing observations. Fits can overshoot, including negative values for intrinsically nonnegative metrics; these are mathematical fits, not negative citation observations. No forecasts, confidence bands or imputed missing data.

### Observed-only mode

```text
ŷ(t) not calculated
```

No fitted line is shown. Rank, concentration and snapshot plots do not receive time-series fits in any mode.

## 08 · Snapshots & observed changes

### Snapshot count and net index change

```text
K = number of stored snapshots
ΔC = C_last − C_first
```

A snapshot is saved by explicit request, one per UTC date, keeping up to 120 most recent entries for the current profile or paper. Repeated saves on the same UTC date replace that day’s value. The first and last saved totals define the comparison. Net change may be negative because of Scholar index corrections.

### Net change per 30 days

```text
Δd = (time_last − time_first) / 86,400,000 ms
R₃₀ = 30 × ΔC / Δd
```

Both change metrics require at least 7 elapsed days and valid first/last totals. The snapshot plot connects observations in snapshot order; it is not a daily history or an exact count of new citations. Automatic dashboard updates do not save a snapshot.

## 09 · Interpretation & limitations

### Availability and responsible use

```text
Unavailable observations are shown as —
```

These are proposed descriptive indicators, not validated measures of scientific merit. Field differences, coauthorship, citation intent, self-citations, indexing errors and career interruptions are not controlled. Exact historical daily citation arrivals and verified independence cannot be inferred from this interface. The smoothing constant, thresholds and age approximation are design choices requiring empirical validation.


## 10. Citation independence and matched-dataset metrics

For each captured citing–cited relationship assign exactly one provisional category: direct self (S), other cited-paper author (A), observed earlier collaborator (K), apparent independence (E), unresolved (U). Positive name matches can be detected even on truncated lists. Missing/truncated nonmatches remain unresolved; the collaboration network is limited to loaded papers with publication year strictly before the citing year. Linked Scholar identities take precedence when both are available. Name matching and imports are not verification.

- N = E + S + A + K + U.
- VII = 100 E/(N − U), undefined if N = U. Classification coverage = 100(N − U)/N.
- Unknown-inclusive captured bounds = [100 E/N, 100(E+U)/N], assuming assigned classes are correct; not confidence intervals and not population bounds.
- Independent V-index: r_i = E_i/T_i; V_ind = max{k : # {i : r_i ≥ k} ≥ k}. Compare with the same captured targets using N_i/T_i, not Scholar’s lifetime counts. Apply the same substitution to h, g and effective cited papers.
- Let e_t = captured apparent-independent edges with citing publication year t. Independent CMI_t = (e_t+5)/[(e_(t−1)+e_(t−2))/2+5]. Annual acceleration is e_t−e_(t−1), with identical calendar-year dynamics and smoothing policies as above. Unknown dates are excluded. Observed years with captured edges but zero independent edges are zeros for this subset only. Years with no captured edges are unknown. Current partial year is excluded from historical dynamics.
- Capture vs Scholar compares deduplicated captured relationships with reported citations on audited targets with readable positive totals. A ratio is a coverage diagnostic, not a proof of exhaustive capture.

All metrics describe captured data, not verified or complete independent influence.


## 11 · Optional SerpApi retrieval & coverage

- **Page estimate:** $B=\sum_{i=1}^{m}\lceil\min(C_i,1000)/20\rceil$ for known counts. This assumes full 20-result pages and the implemented offset cap; unknown totals and additional detail searches are separate. Actual accessible pages and costs differ.
- **Budget:** $R_{new}\leq B_{user}$ (1–250 new attempts per run). One attempt is reserved before each uncached search, including target details. Cached pages require no new search. Free account checks precede uncached calls; no automatic retries. Bibliography link requests are separately authorized one-search operations.
- **Coverage-oriented retrieval:** rotate through selected publications in descending citation order, following available pagination. This is not a probability sample. Independent trajectories describe only captured records, and coverage can vary by year. The original dashboard remains separate.
- **Author recovery:** Scholar article detail results require exact normalized title match and matching cluster when present. SerpApi structured author arrays may themselves be incomplete; visible truncation is retained. Bibliography export links may expire; import a verified matching BibTeX record manually.
- **Privacy:** Key is stored in extension-origin IndexedDB (not encrypted), never in exports. SerpApi receives authorized Scholar identifiers and request parameters. Cache stores normalized pages, author metadata and target details. Cached evidence may be stale; clear the cache to request fresh pages, and separately clear captured audit records if needed.


## v0.11.1 — Author evidence diagnostics

Separate direct, other target author and earlier collaborator evidence axes report positive name/ID matches, no visible match, or unresolved. Missing year does not block direct or other-target assessment. Earlier collaborators use loaded earlier publication rows only. Positive overlap in truncated lists does not establish absence of other higher-priority overlaps; the original mutually exclusive classification remains conservative. Same-result full author-list reuse requires stable ID, matching title and year, ordered compatible visible names and no conflicting complete candidates. New SerpApi records retain the publication summary and structured author names/IDs; extra structured names never prove completeness. Existing normalized cache entries cannot reconstruct previously discarded response fields. All diagnostics are computed locally from captured evidence.


## 13. Intelligent author recovery (v0.12)

For a unique citing result identifier i, let U_i be the number of currently unresolved captured citing–cited edges that involve that identifier. Define potential resolution yield ARY_i = U_i / B_i, where B_i = 1 planned new Cite API request. This is potential coverage, not an expectation or observed success rate. Resolve matching local author evidence and cached Cite results first; then order remaining eligible result IDs by descending U_i (stable identifier tie-break). A separately authorized cap limits new attempts, and a response that fails validation is cached instead of retried silently.

Cite formatted references are parsed conservatively. At least one MLA/Chicago full-name list and one APA/Harvard surname-and-initials list must agree in ordered author names, publication title and year. Parseable additional formats, including Vancouver, must not contradict this agreement. The response engine and requested result ID must match, and any prior known year must agree. A long explicitly truncated title may match an unambiguous normalized prefix within that result ID. Preserve old linked IDs only with a unique ordered compatible mapping. An author list marked complete after parsing means the available bibliographic formats appear complete; it does not prove complete authorship or independently verified identity. All formats derive from the same metadata. Rejected or truncated formats remain unresolved; user-supplied BibTeX is the manual fallback.

For comparable audited papers let C be the sum of displayed citation counts, N the captured relationships, K the classifiable relationships and E the apparent-independent relationships. Retrieval coverage = N/C; classification coverage = K/N; overall classifiable coverage = K/C. Conditional portfolio bounds are E/C <= q <= (C - (K - E))/C, only when every captured target has a positive readable displayed count and each captured count does not exceed it. These are logical bounds assuming comparable counts, correct classifications and deduplication, not confidence intervals and not protection against identity errors. The same captured-record bounds from earlier versions remain. Annual classification coverage = (N_t - U_t)/N_t by citing-publication year; varying retrieval coverage can bias the apparent trends. No career extrapolation is made.

### Recovery cache and year-only evidence (v0.12.1)
An unsuccessful parsing attempt is not evidence that a work is independent. A failed cached response can be reprocessed from saved citation-format snippets; a new request requires an explicitly enabled retry and available budget. If the result identifier matches and two formatted citations agree on a year and matching title, the missing year may be filled without changing the existing author list. Full author-list recovery retains the previous conservative validation. The formats are multiple representations of the same Scholar source, not independent confirmations.
