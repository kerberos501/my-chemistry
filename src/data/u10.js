// Part 10 — Quantitative Work and Solution Concentrations (College Chemistry I pilot).
// Three original lessons (10.1–10.3) with one reusable interactive model (src/model-u10a.js, powered by src/quant.js).
// Replicate and calibration data are synthetic teaching data and are labelled as such. Aqueous NaCl densities at 20 °C
// are measured values from the CRC Handbook of Chemistry and Physics, 86th ed. (2005), Concentrative Properties of
// Aqueous Solutions. Every calculation keeps full precision and rounds only the reported value.

// Small helpers so that each calc recomputes its answer from the question's own data.
const avg = xs => xs.reduce((a, x) => a + x, 0) / xs.length;
const sd = xs => { const m = avg(xs); return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / (xs.length - 1)); };
const ols = (xs, ys) => {
  const xb = avg(xs), yb = avg(ys);
  const m = xs.reduce((a, x, i) => a + (x - xb) * (ys[i] - yb), 0) / xs.reduce((a, x) => a + (x - xb) ** 2, 0);
  return { m, b: yb - m * xb };
};
const FE_C = [1.00, 2.00, 3.00, 4.00, 5.00], FE_A = [0.214, 0.409, 0.606, 0.801, 0.995];
const TEAM_A = [24.62, 24.64, 24.61, 24.65], TEAM_B = [24.85, 25.18, 24.91, 25.10];
const M_NACL = 58.44, M_WATER = 18.015;

export default {
  id: 'u10',
  n: 10,
  title: 'Quantitative Work and Solution Concentrations',
  exam: 'E10',
  blurb: 'How to report a measured result honestly: replicate spread and the uncertainty of a mean, propagating uncertainty, reading a calibration line and its residuals, and moving between mass percent, molality, mole fraction, and molarity. Instructors may assign this part early in College Chemistry I, right after lessons 1.2, 1.9, and 2.7.',
  lessons: [
    {
      id: '10.1',
      title: 'Uncertainty, accuracy, and precision',
      head: 'Reporting measured values and their limits',
      classify: { ap: [], content: 'college-extension' },
      figure: 'Interactive replicate bench: choose a synthetic replicate set or enter four values, then compare the accepted value, the mean, the spread of single results (±s), and the standard uncertainty of the mean (±$s/\\sqrt{n}$), with uncertainty rounded to 1 significant figure or by the leading-1 convention',
      why: 'Lesson 1.2 used significant figures as a shorthand for how well a number is known. A laboratory result needs more than that: a stated uncertainty, an honest separation between scatter and bias, and a rule for combining the uncertainties of several measurements into the uncertainty of a calculated result.',
      idea: [
        'Every measurement carries a measurement uncertainty. Repeating a measurement shows its random error: results scatter on both sides of their mean. A systematic error shifts every result the same way, so repeating the measurement never reveals it; only comparison with an accepted value or an independent method does. Results that agree closely with each other are precise; a mean that agrees with the accepted value is accurate.',
        'Two different numbers describe replicates. The sample standard deviation s describes the spread of single results: how far one more measurement would typically fall from the mean. The standard uncertainty of the mean, $s/\\sqrt{n}$, describes how well the average of n results is known. Averaging four results halves the uncertainty of the mean, but it does not shrink s and it does nothing to a systematic error.',
      ],
      eq: {
        sym: '$$s = \\sqrt{\\dfrac{\\sum (x_i - \\text{x̄})^2}{n - 1}} \\qquad u(\\text{x̄}) = \\dfrac{s}{\\sqrt{n}} \\qquad \\dfrac{u(q)}{|q|} = \\sqrt{\\left(\\dfrac{u(a)}{a}\\right)^2 + \\left(\\dfrac{u(b)}{b}\\right)^2}$$',
        words: 's is the spread of single results; s divided by the square root of the number of results is the standard uncertainty of their mean; for a product or quotient q of uncorrelated quantities, the relative standard uncertainties add in quadrature (for a sum or difference the absolute ones do)',
      },
      info: [
        'Mean: $\\text{x̄} = \\sum x_i / n$. Percent error of a mean: $100\\% \\times (\\text{x̄} - x_{\\text{accepted}}) / x_{\\text{accepted}}$, signed (negative means low).',
        'Relative standard deviation: %RSD = 100% × s / x̄. It compares spreads of data sets with different sizes of value.',
        'Reporting rule used in this book: round the uncertainty to 1 significant figure, then round the value to the same decimal place (24.630 ± 0.009 mL). Calculations use unrounded values.',
        'Leading-1 convention: when the first digit of the uncertainty is 1, many laboratories keep 2 significant figures (0.013 rather than 0.01), because rounding 0.0129 to 0.01 changes it by more than 20%. Either way, the value follows the uncertainty’s last decimal place.',
        'Sum or difference of uncorrelated quantities: $u(a \\pm b) = \\sqrt{u(a)^2 + u(b)^2}$. Product or quotient: relative uncertainties add in quadrature. Adding the uncertainties directly gives a worst-case upper bound, not the standard uncertainty.',
      ],
      teach: {
        measurementUncertainty: ['measurement uncertainty', 'A stated range around a measured value within which the true value is expected to lie; it is reported with the value, as in 24.630 ± 0.009 mL.'],
        systematicError: ['systematic error', 'An error that shifts every result in the same direction by a similar amount (for example, a miscalibrated pipet); repeating the measurement does not reveal or reduce it.'],
        randomError: ['random error', 'Unpredictable scatter that makes repeated results fall on both sides of their mean; it is estimated from replicates and reduced by averaging.'],
        sampleStdDev: ['sample standard deviation', 'The spread of single results about their mean, s = $\\sqrt{Σ(xᵢ − x̄)² \\div (n − 1)}$, with n − 1 because the mean was calculated from the same data.'],
        uncertaintyOfMean: ['standard uncertainty of the mean', 'The uncertainty of an average of n replicate results from random error alone, s ÷ $\\sqrt{n.}$'],
        percentError: ['percent error', 'The signed difference between a result and an accepted value, as a percentage of the accepted value.'],
        quadrature: ['quadrature', 'Combining uncorrelated standard uncertainties as the square root of the sum of their squares, as the sides of a right triangle combine into its hypotenuse.'],
        leadingOne: ['leading-1 convention', 'The common practice of keeping two significant figures in an uncertainty whose first digit is 1, instead of the usual one.'],
      },
      needs: ['sigFigs', 'conversionFactor', 'dimensionalAnalysis', 'sciNotation'],
      predict: {
        q: 'Team A’s four deliveries from a 25.00 mL pipet are 24.62, 24.64, 24.61, and 24.65 mL. Team B’s are 24.85, 25.18, 24.91, and 25.10 mL. Which statement is right?',
        opts: [
          'Team A is precise but not accurate; Team B is accurate on average but not precise',
          'Team A is accurate because its results agree with each other',
          'Team B is precise because its mean is close to 25.00 mL',
          'Both teams have the same kind of error because both are within 0.4 mL of 25.00 mL',
        ],
        a: 0,
      },
      explain: 'Team A’s results agree within a few hundredths of a millilitre (precise), yet all sit about 0.37 mL low: a systematic error. Team B’s mean is close to 25.00 mL (accurate on average), but single results scatter by more than 0.3 mL: random error. Agreement among results and agreement with the accepted value are different questions.',
      worked: {
        q: 'Synthetic data. Two teams check a 25.00 mL volumetric pipet by weighing four delivered portions of water at 20.0 °C and converting each mass to a volume. Team A: 24.62, 24.64, 24.61, 24.65 mL. Team B: 24.85, 25.18, 24.91, 25.10 mL. For each team find the mean, the sample standard deviation s, the standard uncertainty of the mean $s/\\sqrt{n}$, the reported result, and the percent error of the mean.',
        steps: [
          'Team A. Mean = 98.52 ÷ 4 = 24.630 mL. Deviations −0.01, +0.01, −0.02, +0.02 mL; Σ(deviation²) = 0.0010 mL²; s = $\\sqrt{0.0010 \\div 3}$ = 0.01826 mL (spread of single results, %RSD 0.074%).',
          'Team A. $s/\\sqrt{n}$ = 0.01826 ÷ $\\sqrt{4}$ = 0.00913 mL, rounded to 1 significant figure: 0.009 mL. Reported result: 24.630 ± 0.009 mL. Percent error = (24.630 − 25.00) ÷ 25.00 × 100% = −1.48%. The mean sits about 40 standard uncertainties below the accepted value: a systematic error.',
          'Team B. Mean = 100.04 ÷ 4 = 25.010 mL. Deviations −0.16, +0.17, −0.10, +0.09 mL; Σ(deviation²) = 0.0726 mL²; s = $\\sqrt{0.0726 \\div 3}$ = 0.1556 mL (%RSD 0.62%).',
          'Team B. $s/\\sqrt{n}$ = 0.1556 ÷ 2 = 0.0778 mL → 0.08 mL, so the mean is reported to two decimal places: 25.01 ± 0.08 mL. Percent error = (25.010 − 25.00) ÷ 25.00 × 100% = +0.04%, the same whether you use the unrounded 25.010 or the displayed 25.01. Random error dominates.',
        ],
        ans: 'Team A: 24.630 ± 0.009 mL (s = 0.018 mL), percent error −1.48%, systematic error. Team B: 25.01 ± 0.08 mL (s = 0.16 mL), percent error +0.04%, random error',
        val: 25.01, sf: 4,
        calc: () => avg(TEAM_B),
      },
      try: {
        q: 'Synthetic data. Four replicate titration volumes from one buret are 18.42, 18.48, 18.44, and 18.46 mL. Calculate the sample standard deviation s in mL (with n − 1 in the denominator), to two significant figures.',
        val: 0.026, unit: 'mL', sf: 2,
        calc: () => sd([18.42, 18.48, 18.44, 18.46]),
        hint: 'The mean is 18.45 mL. Square each deviation, add them, divide by n − 1 = 3, then take the square root. This is the spread of one titration; the uncertainty of the mean is s ÷ $\\sqrt{4}$ = 0.013 mL, reported as 18.45 ± 0.01 mL (or 18.450 ± 0.013 mL by the leading-1 convention).',
      },
      obj: [
        'Distinguish accuracy (a mean close to the accepted value) from precision (results close to each other), and connect them to systematic and random error.',
        'Calculate the mean, the sample standard deviation, %RSD, and the percent error of a mean from replicate data.',
        'Distinguish the spread of single results, s, from the standard uncertainty of the mean, s/$\\sqrt{n.}$',
        'Report a result as value ± uncertainty, rounding the uncertainty to 1 significant figure (or 2 under the leading-1 convention) and the value to the same decimal place.',
        'Combine uncorrelated standard uncertainties in quadrature for sums, differences, products, and quotients.',
      ],
      forward: [],
      traps: [
        'Reporting s as the uncertainty of a mean of several results; s describes one result, $s/\\sqrt{n}$ describes the mean.',
        'Calculating the percent error from one rounded value and displaying a different rounded mean, so the two do not agree.',
        'Rounding intermediate values, then propagating the rounding errors into the final result.',
        'Believing that more replicates remove a systematic error.',
        'Adding uncertainties directly when they are independent; that gives a worst-case bound, larger than the standard uncertainty.',
      ],
      ask: [
        'Why does averaging more results shrink $s/\\sqrt{n}$ but not s?',
        'What experiment would expose a systematic error that replicates cannot?',
        'When is it reasonable to keep two significant figures in an uncertainty?',
      ],
      sections: [
        {
          title: 'Spread of results versus uncertainty of the mean',
          body: [
            'The sample standard deviation answers the question “if I made one more measurement, how far from the mean would it typically land?” That spread belongs to the method and does not shrink as you collect more data; with more results your estimate of s simply becomes more reliable.',
            'The mean of n results is known better than any single result. Its standard uncertainty from random error is $s/\\sqrt{n}$: four results halve it, sixteen quarter it. Report the mean with $s/\\sqrt{n}$, and state s separately when the reader needs to know how repeatable a single measurement is. Neither number includes a systematic error, which must be found by calibration against an accepted value.',
          ],
        },
        {
          title: 'Rounding and reporting',
          body: [
            'Keep every digit while you calculate. At the end, round the uncertainty to 1 significant figure and round the value to the same decimal place, so that the last digit of the value is the uncertain one: 25.01 ± 0.08 mL, not 25.010 ± 0.08 mL and not 25.0 ± 0.08 mL.',
            'If the uncertainty begins with 1, rounding to one figure can change it by up to a third (0.0149 → 0.01). Many laboratories therefore keep two figures in that case, the leading-1 convention: 18.450 ± 0.013 mL rather than 18.45 ± 0.01 mL. State which convention you use, and quote a percent error that matches the mean you display.',
          ],
        },
        {
          title: 'Propagating uncertainty in quadrature',
          body: [
            'When independent measurements are combined, their random errors partly cancel, so their standard uncertainties do not simply add. For a sum or difference, the absolute uncertainties add in quadrature: a mass by difference of two weighings each ± 0.002 g has u = $\\sqrt{0.002² + 0.002²}$ = 0.0028 g, not 0.004 g. For a product or quotient, the relative uncertainties add in quadrature.',
            'This replaces the significant-figure shorthand of lesson 1.2 with an explicit number. The shorthand is still a useful check: a quotient of 12.50 g and 10.00 mL keeps four figures (1.250 g mL⁻¹), and the propagated ± 0.008 g mL⁻¹ shows that the last figure is indeed uncertain.',
          ],
        },
      ],
      tables: [
        {
          title: 'Two kinds of error and how to detect them',
          head: ['Aspect', 'Random error', 'Systematic error'],
          rows: [
            ['Effect on replicates', 'Scatter on both sides of the mean', 'Every result shifted the same way'],
            ['What reveals it', 'The spread of replicate results (s)', 'Comparison with an accepted value or another method'],
            ['What reduces it', 'Averaging more results ($s/\\sqrt{n}$ falls)', 'Recalibration or a corrected procedure'],
            ['Property affected', 'Precision', 'Accuracy'],
          ],
          source: 'Standard terminology of measurement uncertainty for introductory analytical chemistry.',
        },
      ],
      examples: [
        {
          q: 'A density is found from m = 12.50 ± 0.05 g and V = 10.00 ± 0.05 mL (standard uncertainties, uncorrelated). Report ρ = m/V with its uncertainty.',
          steps: [
            'ρ = 12.50 ÷ 10.00 = 1.250 g mL⁻¹ (unrounded).',
            'Relative uncertainties: 0.05 ÷ 12.50 = 0.0040 and 0.05 ÷ 10.00 = 0.0050.',
            'u(ρ)/ρ = $\\sqrt{0.0040² + 0.0050²}$ = 0.00640, so u(ρ) = 1.250 × 0.00640 = 0.0080 g mL⁻¹ → 0.008 g mL⁻¹.',
          ],
          ans: 'ρ = 1.250 ± 0.008 g mL⁻¹',
          val: 0.008, sf: 1,
          calc: () => 1.250 * Math.sqrt((0.05 / 12.50) ** 2 + (0.05 / 10.00) ** 2),
          meaning: 'Adding the relative uncertainties directly (0.0090) would give ± 0.011 g mL⁻¹, a worst-case bound rather than the standard uncertainty.',
        },
        {
          q: 'A mass by difference: a beaker weighs 50.112 ± 0.002 g empty and 62.614 ± 0.002 g with solid. Report the mass of solid with its standard uncertainty.',
          steps: [
            'Mass = 62.614 − 50.112 = 12.502 g.',
            'For a difference, absolute uncertainties add in quadrature: u = $\\sqrt{0.002² + 0.002²}$ = 0.00283 g → 0.003 g.',
          ],
          ans: '12.502 ± 0.003 g',
          val: 0.003, sf: 1,
          calc: () => Math.sqrt(0.002 ** 2 + 0.002 ** 2),
          meaning: 'Quadrature gives 0.003 g rather than 0.004 g because the two weighing errors are independent and partly cancel.',
        },
      ],
      misconceptions: [
        { wrong: 'A small standard deviation proves a result is correct.', right: 'A small s shows precision only. Team A’s s is 0.018 mL, yet its mean is 1.48% low because of a systematic error.' },
        { wrong: 's is the uncertainty of the mean.', right: 's is the spread of single results. The mean of n results has standard uncertainty s/$\\sqrt{n.}$' },
        { wrong: 'Uncertainties always add.', right: 'Independent standard uncertainties add in quadrature; direct addition is a worst-case bound.' },
      ],
      practice: [
        {
          q: 'A student reports the mean of four results as 25.0 ± 0.2 mL and its percent error as +0.04%. What is wrong?',
          opts: [
            'The ± 0.2 mL is the spread s, not $s/\\sqrt{n}$, and a mean displayed as 25.0 mL implies 0% error, not +0.04%',
            'Nothing: s is always the uncertainty of the mean',
            'The percent error must be calculated from a rounded value',
            'The uncertainty should be given to four significant figures',
          ],
          a: 0,
          why: [
            'Correct: report 25.01 ± 0.08 mL ($s/\\sqrt{n}$), which matches the +0.04% percent error.',
            'Wrong: s describes single results; the mean of four has uncertainty s/$\\sqrt{4.}$',
            'Wrong: calculate from unrounded values, then make sure the displayed mean agrees with the quoted error.',
            'Wrong: an uncertainty is rounded to 1 significant figure (2 if it begins with 1).',
          ],
          explain: 'With s = 0.1556 mL, s/$\\sqrt{4}$ = 0.078 mL → 0.08 mL, so the mean is shown as 25.01 mL; (25.01 − 25.00) ÷ 25.00 = +0.04%, consistent with the unrounded mean 25.010 mL.',
        },
        {
          q: 'Synthetic data. Replicate masses of a precipitate are 0.4521, 0.4527, 0.4519, and 0.4525 g. Find the standard uncertainty of the mean, $s/\\sqrt{n}$, in g, to one significant figure.',
          val: 0.0002, unit: 'g', sf: 1,
          calc: () => sd([0.4521, 0.4527, 0.4519, 0.4525]) / 2,
          hint: 'Mean 0.4523 g; deviations −0.0002, +0.0004, −0.0004, +0.0002 g. Find s, then divide by $\\sqrt{4.}$',
          explain: 's = $\\sqrt{4.0 \\times  10⁻⁷ \\div 3}$ = 0.000365 g; s/$\\sqrt{4}$ = 0.000183 g → 0.0002 g. Reported: 0.4523 ± 0.0002 g.',
        },
        {
          q: 'Which change reduces the standard uncertainty of a mean but leaves a systematic error unchanged?',
          opts: ['Averaging more replicate results', 'Recalibrating the pipet against a weighed delivery', 'Using a different, independent method', 'Correcting a known bias in the procedure'],
          a: 0,
          why: [
            'Correct: $s/\\sqrt{n}$ falls as n rises, but every result keeps the same shift.',
            'Wrong: recalibration addresses the systematic error itself.',
            'Wrong: an independent method can reveal a systematic error.',
            'Wrong: correcting a known bias removes the systematic error.',
          ],
          explain: 'Random error averages away as 1/$\\sqrt{n}$; systematic error is the same in every result, so averaging cannot reveal or reduce it.',
        },
        {
          q: 'Two masses, 5.000 ± 0.003 g and 2.000 ± 0.004 g (uncorrelated standard uncertainties), are added. What is the standard uncertainty of the total, in g, to one significant figure?',
          val: 0.005, unit: 'g', sf: 1,
          calc: () => Math.sqrt(0.003 ** 2 + 0.004 ** 2),
          hint: 'For a sum, add the absolute uncertainties in quadrature.',
          explain: 'u = $\\sqrt{0.003² + 0.004²}$ = 0.005 g, so the total is 7.000 ± 0.005 g. Direct addition would give the worst-case 0.007 g.',
        },
        {
          q: 'A standard uncertainty is calculated as 0.0137 mL for a mean of 10.2486 mL. How is it reported by the 1-significant-figure rule and by the leading-1 convention?',
          opts: [
            '10.25 ± 0.01 mL by the 1-figure rule; 10.249 ± 0.014 mL by the leading-1 convention',
            '10.2486 ± 0.0137 mL by both rules',
            '10.2 ± 0.01 mL by the 1-figure rule; 10.25 ± 0.014 mL by the leading-1 convention',
            '10.25 ± 0.014 mL by both rules',
          ],
          a: 0,
          why: [
            'Correct: the value always ends at the uncertainty’s last decimal place.',
            'Wrong: an uncertainty is not reported to three figures.',
            'Wrong: the value and the uncertainty must end at the same decimal place.',
            'Wrong: the value must be rounded to the uncertainty’s third decimal place when 0.014 is kept.',
          ],
          explain: 'Rounded to one figure, 0.0137 becomes 0.01 (two decimal places), so the mean is 10.25. Under the leading-1 convention it becomes 0.014 (three decimal places), so the mean is 10.249.',
        },
      ],
      summary: [
        'Precision is agreement among results (limited by random error); accuracy is agreement of the mean with the accepted value (limited by systematic error).',
        's is the spread of single results; $s/\\sqrt{n}$ is the standard uncertainty of the mean. Averaging reduces $s/\\sqrt{n}$, never a systematic error.',
        'Round the uncertainty to 1 significant figure (2 if it begins with 1, by the leading-1 convention) and the value to the same place; calculate with unrounded values.',
        'Uncorrelated standard uncertainties add in quadrature: absolute for sums and differences, relative for products and quotients.',
      ],
    },

    {
      id: '10.2',
      title: 'Calibration curves and residuals',
      head: 'Slopes, intercepts, and what residuals reveal',
      classify: { ap: [], content: 'college-extension' },
      figure: 'Interactive calibration analyser: choose a synthetic calibration set, compare a free least-squares line, the same slope with the intercept dropped, and a separate refit through the origin, include or exclude standards, read the residual plot, and back-calculate a diluted unknown with a range check',
      why: 'Lesson 2.7 drew a Beer–Lambert calibration line through the origin. Real calibration data rarely pass exactly through zero: a reagent blank or a stray absorbance adds an intercept, and at high absorbance the line bends. Fitting a straight line properly, giving its slope and intercept units, and looking at what is left over tells you whether the line can be trusted.',
      idea: [
        'A least-squares line y = mx + b is the straight line that makes the sum of squared vertical misses as small as possible. Its slope m is the sensitivity, with units of y per unit of x (absorbance per mg L⁻¹, that is L mg⁻¹); its intercept b has the units of y and represents the signal at zero concentration, such as an uncorrected blank. An unknown concentration comes from the line run backwards: x = (y − b)/m, then multiplied by any dilution factor.',
        'Dropping a real intercept can be done in two different ways, and they give different answers. Keeping the free-fit slope and ignoring b treats the whole signal as analyte. Refitting through the origin finds a new slope m₀ = Σxy/Σx², which tilts the line to pass through zero. A residual, measured minus fitted, shows how well any line fits: small residuals with no pattern support the line; a run of signs (an arch) shows curvature even when R² is above 0.99.',
      ],
      eq: {
        sym: '$$m = \\dfrac{\\sum (x_i - \\text{x̄})(y_i - \\text{ȳ})}{\\sum (x_i - \\text{x̄})^2} \\qquad b = \\text{ȳ} - m\\text{x̄} \\qquad r_i = y_i - (m x_i + b) \\qquad x_{\\text{unk}} = \\dfrac{y_{\\text{unk}} - b}{m}$$',
        words: 'the least-squares slope and intercept, the residual of each standard (measured minus fitted signal), and the concentration of an unknown read back from its signal',
      },
      info: [
        'Units: if A is unitless and c is in mg L⁻¹, m is in L mg⁻¹ and b is an absorbance (unitless). Dividing m by the path length (1.00 cm here) gives an absorptivity in L mg⁻¹ cm⁻¹.',
        'Refit through the origin: m₀ = Σxᵢyᵢ / Σxᵢ². It is a different line from the free fit, not the free fit with b erased.',
        'R² measures how much of the variation in y the line accounts for. It can exceed 0.99 for curved data, so always look at the residuals.',
        'Interpolation (between the lowest and highest standards) is supported by the data; extrapolation beyond them is not. Dilute a sample that reads above the top standard.',
        'Dilution factor = final volume ÷ aliquot volume. Multiply the concentration found in the measured solution by it to get the original concentration.',
      ],
      teach: {
        leastSquaresLine: ['least-squares line', 'The straight line through a set of points that minimizes the sum of the squared vertical distances from the points to the line.'],
        calibrationSlope: ['calibration slope', 'The slope m of a calibration line: the change in signal per unit concentration (the method’s sensitivity), with units of signal per concentration.'],
        calibrationIntercept: ['calibration intercept', 'The intercept b of a calibration line: the signal predicted at zero concentration, in the units of the signal, often caused by a blank.'],
        residualPlot: ['residual plot', 'A graph of each point’s residual (measured minus fitted value) against x; a good straight-line fit shows small residuals scattered without pattern around zero.'],
        fitOrigin: ['fit through the origin', 'A least-squares line refitted with its intercept fixed at zero, y = m₀x with m₀ = Σxy/Σx²; its slope differs from the free fit’s whenever the data have a real intercept.'],
      },
      needs: ['graph', 'algebra', 'calibrationCurve', 'beerLambert', 'absorbance', 'molarAbsorptivity', 'dilution', 'measurementUncertainty'],
      predict: {
        q: 'Two calibration lines both have R² = 0.99. The residuals of line 1 alternate in sign without pattern; those of line 2 run − − + + + + −. Which line supports reading an unknown from it?',
        opts: ['Line 1', 'Line 2', 'Both equally, because R² is the same', 'Neither, because R² must equal 1'],
        a: 0,
      },
      explain: 'Line 1. The arch in line 2’s residuals shows that the data curve: the straight line is too low in the middle of the range and too high at the ends, so concentrations read from it are biased. R² alone cannot show that.',
      worked: {
        q: 'Synthetic data. Five iron standards are measured at 510 nm in a 1.00 cm cell with a slight uncorrected reagent blank: c = 1.00, 2.00, 3.00, 4.00, 5.00 mg L⁻¹; A = 0.214, 0.409, 0.606, 0.801, 0.995. (a) Find the least-squares line A = mc + b with units, and its residuals. (b) A well-water sample is diluted 10.00 mL to 50.00 mL and gives A = 0.510. Find the iron concentration of the original well water. (c) Compare dropping b at the same slope with refitting through the origin.',
        steps: [
          'c̄ = 3.00 mg L⁻¹, Ā = 0.6050. Σ(c − c̄)² = 10.00 (mg L⁻¹)²; Σ(c − c̄)(A − Ā) = 1.9540 mg L⁻¹. m = 1.9540 ÷ 10.00 = 0.1954 L mg⁻¹; b = 0.6050 − 0.1954 × 3.00 = 0.0188 (unitless). R² = 0.999994.',
          'Residuals A − Â: −0.0002, −0.0006, +0.0010, +0.0006, −0.0008. None is bigger than the last recorded digit of A, so the line describes 1.00–5.00 mg L⁻¹ well.',
          'Diluted sample: c = (0.510 − 0.0188) ÷ 0.1954 = 2.514 mg L⁻¹, inside the standards (interpolation). Dilution factor = 50.00 ÷ 10.00 = 5.000, so the original is 2.514 × 5.000 = 12.57 mg L⁻¹ → 12.6 mg L⁻¹.',
          'Drop b, keep m = 0.1954: c = 0.510 ÷ 0.1954 × 5.000 = 13.05 mg L⁻¹ → 13.1 mg L⁻¹ (+3.8% high, because the blank’s absorbance is counted as iron).',
          'Refit through the origin: m₀ = ΣcA ÷ Σc² = 11.029 ÷ 55.00 = 0.20053 L mg⁻¹, so c = 0.510 ÷ 0.20053 × 5.000 = 12.72 mg L⁻¹ → 12.7 mg L⁻¹ (+1.2%). The refit tilts the line to pass through zero, and its residuals now drift from +0.014 to −0.008: the pattern shows the intercept is real.',
        ],
        ans: '(a) A = (0.1954 L mg⁻¹)c + 0.0188. (b) 12.6 mg L⁻¹ in the well water. (c) Dropping b at the same slope gives 13.1 mg L⁻¹; refitting through the origin gives 12.7 mg L⁻¹; both are biased high',
        val: 12.6, sf: 3,
        calc: () => { const f = ols(FE_C, FE_A); return ((0.510 - f.b) / f.m) * (50.00 / 10.00); },
      },
      try: {
        q: 'A verified linear calibration from 0.50 to 5.00 mg L⁻¹ is A = (0.184 L mg⁻¹)c + 0.016. A 25.00 mL portion of an unknown is diluted to 100.0 mL and gives A = 0.476. What is the concentration of the original, undiluted solution in mg L⁻¹?',
        val: 10.0, unit: 'mg/L', sf: 3,
        calc: () => ((0.476 - 0.016) / 0.184) * (100.0 / 25.00),
        hint: 'Find c in the diluted solution from (A − b) ÷ m, check that it lies inside 0.50–5.00 mg L⁻¹, then multiply by 100.0 ÷ 25.00.',
      },
      obj: [
        'Write a least-squares calibration line y = mx + b and state the units and meaning of its slope and intercept.',
        'Back-calculate an unknown concentration from its signal, including a dilution factor, and check that it lies inside the calibrated range.',
        'Distinguish dropping the intercept at a fixed slope from refitting a line through the origin, and estimate the bias each causes.',
        'Use residuals to tell random scatter from curvature or a single faulty standard, even when R² is high.',
      ],
      forward: [],
      traps: [
        'Treating "drop b" and "refit through the origin" as the same thing; they use different slopes and give different answers.',
        'Accepting a line because R² > 0.99 without looking at the residuals.',
        'Forgetting the dilution factor, or dividing by it instead of multiplying.',
        'Reading an unknown that lies above the highest standard and trusting the extrapolated value.',
        'Giving a slope without units, or giving the intercept the units of concentration.',
      ],
      ask: [
        'What could cause a positive intercept on an absorbance calibration line?',
        'Why does refitting through the origin change the slope as well as the intercept?',
        'What would a single mis-made standard look like on a residual plot?',
      ],
      sections: [
        {
          title: 'Units and meaning of slope and intercept',
          body: [
            'The slope converts a change in concentration into a change in signal, so its units are signal per concentration. For absorbance (unitless) against mg L⁻¹, the slope is in L mg⁻¹; divided by the path length it is an absorptivity like the ε of lesson 2.7, but per mass concentration.',
            'The intercept is a signal, in the signal’s own units. A positive intercept often means the blank was not fully subtracted: the reagents or the cell absorb a little on their own. The free fit accounts for that offset automatically; ignoring it counts the blank’s signal as analyte.',
          ],
        },
        {
          title: 'Dropping the intercept versus refitting through the origin',
          body: [
            'Suppose a line has a real intercept b. Ignoring b while keeping the same slope reads x = y/m: every concentration comes out high by b/m. For the iron data that adds 0.0188 ÷ 0.1954 = 0.096 mg L⁻¹ to every diluted reading, 3.8% at A = 0.510.',
            'Refitting through the origin is a different calculation: least squares with b fixed at 0 gives m₀ = Σxy/Σx² = 0.20053 L mg⁻¹, steeper than the free slope. The refit line is too high at low concentration and too low at high concentration, and its residuals show a steady drift from positive to negative. For the same unknown it reads 1.2% high. Force a line through the origin only when the blank has been properly subtracted and the residuals confirm it.',
          ],
        },
        {
          title: 'What the residuals reveal',
          body: [
            'Extend the iron series with standards at 8.00 and 10.00 mg L⁻¹ (A = 1.440 and 1.660, synthetic). The free fit still gives R² = 0.9895, but the residuals read −0.059, −0.026, +0.009, +0.042, +0.074, +0.033, −0.071: negative at both ends and positive in the middle, an arch. At high absorbance the response bends below a straight line, the Beer–Lambert limit of lesson 2.7. The remedy is to restrict the line to the linear range and dilute samples into it.',
            'A single standard far off the line (for example, one mis-made by pipetting) shows up as one large residual among small ones. Check the preparation record before excluding it; an excluded standard should be reported, not hidden.',
          ],
        },
      ],
      tables: [
        {
          title: 'The iron unknown (A = 0.510, diluted 10.00 → 50.00 mL) read three ways',
          head: ['Line used', 'Slope (L mg⁻¹)', 'Intercept', 'Original concentration (mg L⁻¹)', 'Relative to the free fit'],
          rows: [
            ['Free least-squares fit', '0.1954', '0.0188', '12.6', 'reference'],
            ['Same slope, intercept dropped', '0.1954', '0 (ignored)', '13.1', '+3.8%'],
            ['Separate refit through the origin', '0.20053', '0 (fitted)', '12.7', '+1.2%'],
          ],
          source: 'Calculated in this lesson from its synthetic calibration data; checked independently in test/part10-quant.test.mjs.',
        },
      ],
      examples: [
        {
          q: 'Synthetic data. Using the iron standards, the five residuals of the free fit are −0.0002, −0.0006, +0.0010, +0.0006, −0.0008. A student instead fits the extended set including 8.00 and 10.00 mg L⁻¹ and gets R² = 0.9895. How should the student decide which range to use?',
          steps: [
            'Look at the residuals of the extended fit: −0.059, −0.026, +0.009, +0.042, +0.074, +0.033, −0.071.',
            'They form an arch (negative, positive, negative) about 60 times larger than the scatter of the 1.00–5.00 mg L⁻¹ fit: the data curve at high concentration.',
            'Use the 1.00–5.00 mg L⁻¹ standards, where the residuals are patternless, and dilute any sample that reads above 5.00 mg L⁻¹.',
          ],
          ans: 'Use the 1.00–5.00 mg L⁻¹ line; the extended fit’s residuals arch despite R² = 0.9895',
          meaning: 'A high R² describes how much variation a line explains, not whether a straight line is the right shape.',
        },
        {
          q: 'A calibration line is A = (0.2010 L mg⁻¹)c + 0.0120 over 0.50–6.00 mg L⁻¹. A sample diluted 10.00 mL to 50.00 mL gives A = 0.6150. Find the original concentration.',
          steps: [
            'Diluted: c = (0.6150 − 0.0120) ÷ 0.2010 = 3.000 mg L⁻¹, inside 0.50–6.00 mg L⁻¹.',
            'Original: 3.000 × (50.00 ÷ 10.00) = 15.00 mg L⁻¹.',
          ],
          ans: '15.0 mg L⁻¹',
          val: 15.0, sf: 3,
          calc: () => ((0.6150 - 0.0120) / 0.2010) * (50.00 / 10.00),
          meaning: 'Subtract the intercept before dividing by the slope, then scale up by the dilution factor.',
        },
      ],
      misconceptions: [
        { wrong: 'R² above 0.99 proves the calibration is linear.', right: 'Curved data can give R² ≈ 0.99. Only a patternless residual plot supports a straight line.' },
        { wrong: 'Forcing a line through the origin is the same as ignoring its intercept.', right: 'Ignoring b keeps the free slope; refitting through the origin changes the slope to Σxy/Σx². The two give different concentrations.' },
        { wrong: 'An intercept is a concentration.', right: 'The intercept is a signal (here, an absorbance) at zero concentration, in the units of the signal.' },
      ],
      practice: [
        {
          q: 'A calibration of absorbance (unitless) against concentration in mol L⁻¹ gives A = 1520c + 0.008. What are the units of the slope and the intercept?',
          opts: ['Slope L mol⁻¹; intercept unitless', 'Slope mol L⁻¹; intercept mol L⁻¹', 'Slope unitless; intercept L mol⁻¹', 'Slope L mol⁻¹; intercept mol L⁻¹'],
          a: 0,
          why: [
            'Correct: the slope is absorbance per mol L⁻¹, and the intercept is an absorbance.',
            'Wrong: the slope converts concentration into absorbance, so it has inverse concentration units.',
            'Wrong: the slope has units; the intercept does not.',
            'Wrong: the intercept is a signal, not a concentration.',
          ],
          explain: 'm = ΔA/Δc has units of 1/(mol L⁻¹) = L mol⁻¹. The intercept is the absorbance at c = 0, which is unitless.',
        },
        {
          q: 'Synthetic data. For the iron standards (slope 0.1954 L mg⁻¹, intercept 0.0188), by how many mg L⁻¹ is every diluted reading too high if the intercept is ignored at the same slope? Give three significant figures.',
          val: 0.0962, unit: 'mg/L', sf: 3,
          calc: () => { const f = ols(FE_C, FE_A); return f.b / f.m; },
          hint: 'Compare y/m with (y − b)/m: the difference is b/m.',
          explain: 'y/m − (y − b)/m = b/m = 0.0188 ÷ 0.1954 = 0.0962 mg L⁻¹ for every reading, a larger percentage for small signals.',
        },
        {
          q: 'Synthetic data. For the iron standards (c = 1.00 to 5.00 mg L⁻¹; ΣcA = 11.029, Σc² = 55.00), what is the slope of the least-squares line refitted through the origin, in L mg⁻¹, to four significant figures?',
          val: 0.2005, unit: 'L/mg', sf: 4,
          calc: () => FE_C.reduce((a, c, i) => a + c * FE_A[i], 0) / FE_C.reduce((a, c) => a + c * c, 0),
          hint: 'With b fixed at zero, m₀ = Σxy ÷ Σx².',
          explain: 'm₀ = 11.029 ÷ 55.00 = 0.2005 L mg⁻¹, steeper than the free slope 0.1954 L mg⁻¹, so the refit is a different line, not the free line with b deleted.',
        },
        {
          q: 'A residual plot shows small residuals of mixed sign, except one standard whose residual is ten times larger than the rest. What is the most likely explanation?',
          opts: ['One standard was prepared or measured wrongly', 'The response curves at high concentration', 'The blank was not subtracted', 'The line should be refitted through the origin'],
          a: 0,
          why: [
            'Correct: a single large residual points to one faulty point; check its preparation record.',
            'Wrong: curvature gives a run of same-signed residuals across several standards.',
            'Wrong: an unsubtracted blank shifts the intercept, not one residual.',
            'Wrong: forcing the origin does not fix a single bad standard.',
          ],
          explain: 'Curvature produces a pattern across many residuals; one isolated large residual indicates one faulty standard.',
        },
        {
          q: 'An unknown gives a signal that, read from the line, corresponds to 7.2 mg L⁻¹; the standards run from 1.00 to 5.00 mg L⁻¹. What should the analyst do?',
          opts: ['Dilute the sample into the calibrated range and measure again', 'Report 7.2 mg L⁻¹ because R² is high', 'Refit the line through the origin', 'Remove the highest standard and refit'],
          a: 0,
          why: [
            'Correct: diluting brings the signal back into the range where the line was tested.',
            'Wrong: extrapolation beyond the standards is not supported by the data, whatever R² says.',
            'Wrong: forcing the origin does not extend the tested range.',
            'Wrong: removing a standard narrows the range further.',
          ],
          explain: 'A calibration line is supported only between its lowest and highest standards; read an unknown inside that range.',
        },
      ],
      summary: [
        'A least-squares line y = mx + b has a slope in signal per concentration and an intercept in signal units; $x_\\text{unk}$ = (y − b)/m, times any dilution factor.',
        'Ignoring b at the free slope and refitting through the origin are different calculations with different biases (+3.8% and +1.2% for the iron unknown).',
        'Residuals reveal what R² hides: patternless scatter supports a line, an arch shows curvature, and one large residual flags one faulty standard.',
        'Read unknowns only inside the calibrated range; dilute samples that read above the top standard.',
      ],
    },

    {
      id: '10.3',
      title: 'Concentration units and density',
      head: 'Molality, mass percent, mole fraction, and molarity',
      classify: { ap: [], content: 'college-extension' },
      figure: 'Interactive concentration converter: choose aqueous NaCl at 20 °C (5.0, 10.0, or 20.0% by mass, with measured densities) or a custom mass percent and density, see mass percent, molality, and mole fraction follow from molar masses alone, and watch the bridge to molarity lock when the density is hidden',
      why: 'Lesson 1.9 measured concentration as molarity, moles per litre of solution. Many tasks need other units: molality for boiling and freezing points, mole fraction for vapour pressures, mass percent for preparing solutions by weighing. Knowing which conversions need only molar masses and which need the density of the solution is the key to moving between them.',
      idea: [
        'Three concentration units are built only from masses and amounts: mass percent (mass of solute per mass of solution), molality m (moles of solute per kilogram of solvent), and mole fraction χ (moles of one component per total moles). They convert into one another with molar masses alone, and none of them changes when the solution is warmed, because masses and amounts do not change.',
        'Molarity M has a volume of solution in its denominator. Converting between molarity and any of the mass-based units needs the volume that a known mass of solution occupies, which is what its density supplies: V = mass of solution ÷ density. A density is not needed when molarity is already given and the task uses molarity directly; for example, the osmotic pressure Π = iMRT uses M as it stands.',
      ],
      eq: {
        sym: '$$w\\% = \\dfrac{m_{\\text{solute}}}{m_{\\text{solution}}} \\times 100\\% \\qquad m = \\dfrac{n_{\\text{solute}}}{m_{\\text{solvent}}\\,(\\text{kg})} \\qquad \\chi_i = \\dfrac{n_i}{n_{\\text{total}}} \\qquad M = \\dfrac{n_{\\text{solute}}}{V_{\\text{solution}}} = \\dfrac{n_{\\text{solute}}\\,\\rho}{m_{\\text{solution}}}$$',
        words: 'mass percent, molality, and mole fraction need only masses and molar masses; molarity needs the volume of solution, which comes from its mass divided by its density ρ',
      },
      info: [
        'Choose a basis that makes the given unit easy: 100 g of solution for mass percent, 1 kg of solvent for molality, 1 mol of particles for mole fraction, 1 L of solution for molarity.',
        'Density links mass and volume of the solution: V (mL) = mass of solution (g) ÷ ρ (g mL⁻¹). It is the only extra datum needed to reach molarity from a mass-based unit, or to leave molarity for one.',
        'Molarity falls slightly when a solution is warmed, because the volume expands while the amount of solute stays the same. Mass percent, molality, and mole fraction do not change.',
        'A density applies to one composition at one temperature. The NaCl densities used here are measured values at 20 °C from the CRC Handbook of Chemistry and Physics, 86th ed. (2005).',
        'Osmotic pressure Π = iMRT uses molarity directly. If M is supplied, no density is needed; a density is needed only to find M from a mass percent or molality first.',
      ],
      teach: {
        massPercentSolution: ['mass percent of a solution', 'The mass of solute divided by the total mass of solution, times 100%; also called percent by mass (w/w).'],
        molality: ['molality (m)', 'The amount of solute in moles per kilogram of solvent (mol kg⁻¹); it uses the mass of the solvent only, not of the solution.'],
        solutionDensity: ['density of a solution', 'The mass of a solution divided by its volume (g mL⁻¹) at a stated composition and temperature; it converts between mass-based units and molarity.'],
      },
      needs: ['mole', 'molarity', 'solute', 'solvent', 'moleFraction', 'conversionFactor', 'sigFigs', 'measurementUncertainty'],
      predict: {
        q: 'A sealed flask of aqueous NaCl is warmed from 20 °C to 45 °C with no evaporation. Which concentration changes?',
        opts: ['Molarity only', 'Molality only', 'Mass percent and mole fraction', 'None of them'],
        a: 0,
      },
      explain: 'Only molarity. The masses and amounts of NaCl and water do not change, so mass percent, molality, and mole fraction stay the same. The solution expands on warming, so the same amount of NaCl is spread through a larger volume and the molarity falls slightly.',
      worked: {
        q: 'Aqueous NaCl (58.44 g mol⁻¹; water 18.015 g mol⁻¹) is 20.0% NaCl by mass, with a measured density of 1.1478 g mL⁻¹ at 20 °C (CRC Handbook, 86th ed.). Find (a) its molality, (b) the mole fraction of NaCl, and (c) its molarity, and say which steps need the density.',
        steps: [
          'Basis: 100.0 g of solution = 20.0 g NaCl + 80.0 g water. n(NaCl) = 20.0 ÷ 58.44 = 0.34223 mol; n(water) = 80.0 ÷ 18.015 = 4.4407 mol.',
          '(a) Molality = 0.34223 mol ÷ 0.0800 kg = 4.278 mol kg⁻¹ → 4.28 mol kg⁻¹. No density needed.',
          '(b) χ(NaCl) = 0.34223 ÷ (0.34223 + 4.4407) = 0.07155 → 0.0716. No density needed.',
          '(c) Molarity needs the volume of the 100.0 g of solution: V = 100.0 g ÷ 1.1478 g mL⁻¹ = 87.12 mL = 0.08712 L. M = 0.34223 ÷ 0.08712 = 3.928 mol L⁻¹ → 3.93 M. This is the only step that uses the density.',
        ],
        ans: '(a) 4.28 mol kg⁻¹ and (b) χ = 0.0716, from molar masses alone; (c) 3.93 M, which needs the density',
        val: 3.93, sf: 3,
        calc: () => (20.0 / M_NACL) / (100.0 / 1.1478 / 1000),
      },
      try: {
        q: 'Aqueous potassium bromide (KBr, 119.00 g mol⁻¹) has a molality of 1.50 mol kg⁻¹. What is its mass percent of KBr?',
        val: 15.1, unit: '%', sf: 3,
        calc: () => (1.50 * 119.00) / (1000 + 1.50 * 119.00) * 100,
        hint: 'Take 1.000 kg of water as the basis: it holds 1.50 mol KBr = 178.5 g. The solution has a mass of 1000 g + 178.5 g. No density is needed.',
      },
      obj: [
        'Calculate mass percent, molality, and mole fraction, and distinguish their denominators from that of molarity.',
        'Explain why mass percent, molality, and mole fraction do not change on warming while molarity does.',
        'Convert among mass percent, molality, and mole fraction with molar masses alone, and use a density to convert to or from molarity.',
        'Recognize when a density is not needed, such as when a given molarity is used directly in Π = iMRT.',
        'Choose a convenient basis for each conversion and keep full precision until the final answer.',
      ],
      forward: ['freezingPointDepression', 'osmoticPressure'],
      traps: [
        'Dividing by the mass of solution instead of the mass of solvent when calculating molality.',
        'Using the density of water instead of the density of the solution to find its volume.',
        'Asking for a density to convert between mass percent and molality, which need only molar masses.',
        'Thinking a density is needed to use a molarity that is already given.',
        'Applying a density measured at one composition or temperature to another.',
      ],
      ask: [
        'Why is molality the natural unit for freezing-point and boiling-point measurements?',
        'Which single measurement would you add to a mass-percent label to let a user prepare a solution by volume?',
        'When might molality and molarity be close in value, and why should you still not assume they are equal?',
      ],
      sections: [
        {
          title: 'Four units, four denominators',
          body: [
            'Each unit divides the amount (or mass) of solute by something different: mass percent by the mass of solution, molality by the mass of solvent, mole fraction by the total amount of all components, and molarity by the volume of solution. Getting the denominator right is most of the work.',
            'Because the first three are built only from masses and amounts, any one of them can be turned into another with molar masses and a convenient basis. A 1.50 mol kg⁻¹ KBr solution, for instance, is 1.50 mol (178.5 g) KBr in 1000 g of water: 178.5 ÷ 1178.5 = 15.1% by mass. No volume is involved.',
          ],
        },
        {
          title: 'When the density is needed, and when it is not',
          body: [
            'To reach molarity from a mass-based unit you need the volume of a known mass of solution, and that is exactly what a density provides. Conversely, to leave molarity for a mass-based unit you need the mass of a litre of solution, again from the density. The density must be the solution’s own, measured at the stated composition and temperature: 10.0% NaCl at 20 °C has ρ = 1.0707 g mL⁻¹, not the 0.998 g mL⁻¹ of pure water.',
            'If a task gives molarity and uses molarity, no density is involved. Osmotic pressure is a good example: Π = iMRT for a 0.100 M NaCl solution at 298.15 K (i ≈ 2) is calculated directly from M. Only if the solution were described by its mass percent or molality would a density be needed first, to find M.',
          ],
        },
        {
          title: 'Why molarity changes with temperature',
          body: [
            'Warming a solution makes it expand a little, so a litre of warm solution holds slightly less solute than a litre of cool solution. Molarity therefore falls on warming and rises on cooling. Masses and amounts are unaffected, so mass percent, molality, and mole fraction are the same at any temperature. That is why molality is used when measurements sweep across temperature, as in freezing-point depression.',
          ],
        },
      ],
      tables: [
        {
          title: 'Aqueous NaCl at 20 °C: measured densities and the units they lead to',
          head: ['Mass percent NaCl', 'Density at 20 °C (g mL⁻¹)', 'Molality (mol kg⁻¹)', 'Mole fraction of NaCl', 'Molarity (mol L⁻¹)'],
          rows: [
            ['5.0%', '1.0340', '0.901', '0.0160', '0.885'],
            ['10.0%', '1.0707', '1.90', '0.0331', '1.83'],
            ['20.0%', '1.1478', '4.28', '0.0716', '3.93'],
          ],
          source: 'Densities: CRC Handbook of Chemistry and Physics, 86th ed. (D. R. Lide, ed., CRC Press, 2005), Concentrative Properties of Aqueous Solutions, aqueous NaCl at 20 °C. Other columns calculated here (NaCl 58.44 g mol⁻¹, water 18.015 g mol⁻¹).',
          notes: [
            'Molality and mole fraction come from the mass percent alone; only the molarity column uses the density.',
          ],
        },
      ],
      examples: [
        {
          q: 'Aqueous NaCl is 10.0% NaCl by mass, with density 1.0707 g mL⁻¹ at 20 °C. Find its molarity.',
          steps: [
            'Basis 100.0 g of solution: 10.0 g NaCl = 10.0 ÷ 58.44 = 0.17112 mol.',
            'Volume of the 100.0 g of solution: 100.0 ÷ 1.0707 = 93.40 mL = 0.09340 L.',
            'M = 0.17112 ÷ 0.09340 = 1.832 mol L⁻¹ → 1.83 M.',
          ],
          ans: '1.83 M',
          val: 1.83, sf: 3,
          calc: () => (10.0 / M_NACL) / (100.0 / 1.0707 / 1000),
          meaning: 'The density turned the 100.0 g basis into a volume; nothing else in the conversion needed it.',
        },
        {
          q: 'Aqueous NaCl has a mole fraction of NaCl of 0.0331. Find its molality.',
          steps: [
            'Basis 1.000 mol of particles: 0.0331 mol NaCl and 0.9669 mol water.',
            'Mass of water = 0.9669 × 18.015 = 17.419 g = 0.017419 kg.',
            'Molality = 0.0331 ÷ 0.017419 = 1.900 mol kg⁻¹ → 1.90 mol kg⁻¹. No density needed.',
          ],
          ans: '1.90 mol kg⁻¹',
          val: 1.90, sf: 3,
          calc: () => 0.0331 / ((1 - 0.0331) * M_WATER / 1000),
          meaning: 'Mole fraction and molality are both mass-based, so molar masses alone link them.',
        },
      ],
      misconceptions: [
        { wrong: 'Every concentration conversion needs the density.', right: 'Mass percent, molality, and mole fraction interconvert with molar masses alone. Only conversions to or from molarity need the density.' },
        { wrong: 'Molality divides by the mass of the solution.', right: 'Molality divides by the mass of the solvent in kilograms.' },
        { wrong: 'A given molarity must be converted with a density before it can be used in Π = iMRT.', right: 'Π = iMRT uses molarity directly. A density is needed only to find M from a mass-based unit.' },
      ],
      practice: [
        {
          q: 'Which conversion requires the density of the solution?',
          opts: ['Mass percent to molarity', 'Mass percent to molality', 'Molality to mole fraction', 'Mole fraction to mass percent'],
          a: 0,
          why: [
            'Correct: molarity needs the volume of solution, which comes from its mass and density.',
            'Wrong: a 100 g basis and molar masses are enough.',
            'Wrong: a 1 kg-of-solvent basis and molar masses are enough.',
            'Wrong: a 1 mol basis and molar masses are enough.',
          ],
          explain: 'Only crossings between molarity (a volume-based unit) and the mass-based units need the density.',
        },
        {
          q: 'Aqueous NaCl is 5.0% NaCl by mass (58.44 g mol⁻¹). What is its molality in mol kg⁻¹?',
          val: 0.901, unit: 'mol/kg', sf: 3,
          calc: () => (5.0 / M_NACL) / (95.0 / 1000),
          hint: 'Basis 100.0 g of solution: 5.0 g NaCl and 95.0 g water.',
          explain: 'n(NaCl) = 5.0 ÷ 58.44 = 0.08556 mol in 0.0950 kg of water: 0.901 mol kg⁻¹.',
        },
        {
          q: 'A 0.100 M aqueous glucose solution (i = 1) is at 298.15 K. What extra information is needed to calculate its osmotic pressure with Π = iMRT?',
          opts: ['None: M, i, R, and T are all given', 'The density of the solution', 'The molar mass of water', 'The mass percent of glucose'],
          a: 0,
          why: [
            'Correct: Π = (1)(0.100 mol L⁻¹)(0.082057 L atm mol⁻¹ K⁻¹)(298.15 K) = 2.45 atm.',
            'Wrong: the density is needed only to obtain M from a mass-based unit; here M is given.',
            'Wrong: the solvent’s molar mass is not part of Π = iMRT.',
            'Wrong: the mass percent is not needed when the molarity is known.',
          ],
          explain: 'Osmotic pressure uses molarity directly. With M supplied, no density or mass-based data are required.',
        },
        {
          q: 'Aqueous NaCl is 20.0% NaCl by mass. Without any density, which of these can you calculate?',
          opts: ['Molality and mole fraction', 'Molarity only', 'Molality and molarity', 'None of them'],
          a: 0,
          why: [
            'Correct: both follow from a 100 g basis and molar masses.',
            'Wrong: molarity is exactly the one that needs the density.',
            'Wrong: molarity needs the density.',
            'Wrong: the mass-based units need only molar masses.',
          ],
          explain: 'From 20.0 g NaCl and 80.0 g water: m = 4.28 mol kg⁻¹ and χ = 0.0716. Molarity needs ρ = 1.1478 g mL⁻¹.',
        },
        {
          q: 'A 10.0% NaCl solution at 20 °C (density 1.0707 g mL⁻¹) is warmed to 40 °C in a sealed flask. What happens to its molarity and molality?',
          opts: ['Molarity falls slightly; molality is unchanged', 'Both fall', 'Molality falls; molarity is unchanged', 'Both are unchanged'],
          a: 0,
          why: [
            'Correct: the volume expands, so moles per litre fall; moles per kilogram of solvent do not change.',
            'Wrong: molality uses masses, which do not change on warming.',
            'Wrong: it is the other way round.',
            'Wrong: the volume, and so the molarity, does change.',
          ],
          explain: 'Warming expands the solution (its density falls), so the same amount of NaCl occupies a larger volume: molarity falls. Mass-based units are unaffected.',
        },
      ],
      summary: [
        'Mass percent, molality, and mole fraction use masses and amounts only; they interconvert with molar masses and do not change on warming.',
        'Molarity uses the volume of solution; converting between molarity and a mass-based unit needs the solution’s density at that composition and temperature.',
        'When molarity is given and used directly, as in Π = iMRT, no density is needed.',
        'Pick a basis (100 g of solution, 1 kg of solvent, 1 mol, or 1 L) and keep full precision until the final answer.',
      ],
    },
  ],
};
