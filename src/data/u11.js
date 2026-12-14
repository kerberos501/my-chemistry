// Part 11 — Solutions and Colligative Properties (College Chemistry I). Batch 11A: lessons 11.1–11.4; Batch 11B:
// lessons 11.5–11.9 (the Part 11 Review is in src/data/review.js).
// Models: src/model-u11a.js (11.1, 11.2), src/model-u11b.js (11.3–11.6) and src/model-u11c.js (11.7–11.9), on the
// engine src/solutions.js.
// Sources: Henry solubility constants from R. Sander (2023), Atmos. Chem. Phys. 23, 10901–12440 (HscpSI.f90, ref. 190);
// water's vapor pressure from IAPWS SR1-86(1992) (src/mixtures.js); n-hexane and n-heptane Antoine parameters from the
// NIST Chemistry WebBook (Willingham et al., J. Res. Natl. Bur. Stand. 35, 219–244, 1945). The nonideal mixtures in 11.4
// use illustrative pure-component pressures and are labelled as such. 11.5–11.9: Kb and Kf of water and benzene from
// OpenStax Chemistry 2e Table 11.2; ethanol's Kb and cyclohexane's Kf calculated from NIST Chemistry WebBook phase-change
// data; osmotic coefficients from NIST J. Phys. Chem. Ref. Data evaluations (Hamer and Wu 1972; Staples and Nuttall
// 1977, with Gibbard and Fong's freezing points; Archer 1992) and, for MgSO₄, the Archer and Rard model as printed by
// Miladinović, Ninković, Todorović and Rard (LLNL report, 2007). The 11.9 data are synthetic and labelled as such. Every calc keeps full precision.

const R = 8.314462618;                  // J mol⁻¹ K⁻¹ (CODATA 2018)
const ATM = 101325, TORR = 101325 / 760; // Pa
// Water's saturation vapor pressure (IAPWS SR1-86(1992), eq. 1), written out here so each calc recomputes it.
const psatW = T => { const t = 1 - T / 647.096, a = [-7.85951783, 1.84408259, -11.7866497, 22.6807411, -15.9618719, 1.80122502];
  return 22.064e6 * Math.exp((647.096 / T) * (a[0] * t + a[1] * t ** 1.5 + a[2] * t ** 3 + a[3] * t ** 3.5 + a[4] * t ** 4 + a[5] * t ** 7.5)); };
const mixS = (nA, nB) => { const n = nA + nB, x = nA / n; return -n * R * (x * Math.log(x) + (1 - x) * Math.log(1 - x)); };
const henry = (H, B, T) => H * Math.exp(B * (1 / T - 1 / 298.15));
const antoine = (A, B, C, T) => 10 ** (A - B / (T + C));   // bar
const HEX = [4.00266, 1171.53, -48.784], HEP = [4.02832, 1268.636, -56.199];
const yHex = (x, T) => { const a = x * antoine(...HEX, T), b = (1 - x) * antoine(...HEP, T); return a / (a + b); };
const M_W = 18.015;
const raoultP = (g, M, gw, T) => { const nw = gw / M_W, n = g / M; return (nw / (nw + n)) * psatW(T) / TORR; };

export default {
  id: 'u11',
  n: 11,
  title: 'Solutions and Colligative Properties',
  exam: 'E11',
  blurb: 'Why two liquids mix or separate into layers (11.1), how much gas water holds (11.2), how a dissolved solid lowers water’s vapor pressure (11.3), and how two volatile liquids share the vapor above them, the basis of distillation (11.4); then the colligative properties that count dissolved particles: a higher boiling point (11.5), a lower freezing point (11.6), osmotic pressure (11.7), what ions really contribute (11.8), and how all of these weigh an unknown molecule (11.9).',
  lessons: [
    {
      id: '11.1',
      title: 'Why solutions form',
      head: 'Miscibility and the thermodynamics of mixing',
      classify: {
        ap: [], content: 'college-extension',
        skills: [
          { skill: '5.F', evidence: 'worked, try, examples, practice: the entropy and Gibbs energy of mixing calculated from amounts and temperature, with units' },
          { skill: '4.C', evidence: 'idea, sections, model: the number of molecular arrangements (particulate) explains complete mixing and layer formation (macroscopic)' },
        ],
      },
      figure: 'Interactive mixing explorer: slide the composition of a two-liquid mixture and the temperature, watch the entropy and Gibbs energy of mixing for an ideal solution, then switch on unfavorable interactions (a regular solution) and see when the Gibbs energy curve develops two minima and the mixture splits into two liquid layers',
      why: 'Lesson 7.4 used ΔG = ΔH − TΔS to decide whether a change happens by itself. Mixing two liquids is such a change. Some pairs, like hexane and heptane, mix in any proportion; others, like oil and water, separate into layers. The same Gibbs energy balance explains both.',
      idea: [
        'When two liquids whose molecules attract each other about as strongly as they attract themselves are mixed, almost no heat is released or absorbed ($\\Delta H_\\text{mix}$ ≈ 0). They still mix completely, because the mixed state can be arranged in far more ways than the separated liquids: the entropy of mixing is positive. With $\\Delta H_\\text{mix}$ = 0 and $\\Delta S_\\text{mix}$ > 0, $\\Delta G_\\text{mix}$ = −T$\\Delta S_\\text{mix}$ is negative at every composition, so the liquids are miscible in all proportions. Such a mixture is called an ideal solution.',
        'If unlike molecules attract each other less than like molecules do, mixing costs energy ($\\Delta H_\\text{mix}$ > 0). A small cost is still outweighed by the entropy gain, but a large one is not: the Gibbs energy of mixing then develops two separate minima, and a mixture between them lowers its Gibbs energy by splitting into two liquid layers of different composition. Raising the temperature strengthens the entropy term −TΔS and can bring the layers back together.',
      ],
      eq: {
        sym: '$$\\Delta S_{\\text{mix}} = -nR\\,(x_A \\ln x_A + x_B \\ln x_B) \\qquad \\Delta G_{\\text{mix}} = \\Delta H_{\\text{mix}} - T\\Delta S_{\\text{mix}} = nRT\\,(x_A \\ln x_A + x_B \\ln x_B) \\quad (\\text{ideal: } \\Delta H_{\\text{mix}} = 0)$$',
        words: 'for an ideal solution of n moles in total with mole fractions $x_\\text{A}$ and $x_\\text{B}$, the entropy of mixing is positive and the Gibbs energy of mixing is negative at every composition, because each mole fraction is less than 1 and its logarithm is negative',
      },
      info: [
        'R = 8.314462618 J mol⁻¹ K⁻¹ (exact, CODATA 2018). Mole fractions are less than 1, so ln x is negative and $\\Delta S_\\text{mix}$ is positive.',
        'The entropy of mixing is largest for an equimolar mixture: for 1 mol in total, $\\Delta S_\\text{mix}$ = R ln 2 = 5.76 J/K.',
        'A regular solution keeps the ideal entropy of mixing but adds an energy of mixing, written per mole of mixture as A·RT·$x_\\text{A}$·$x_\\text{B}$. The model shows the Gibbs energy divided by RT; A is a dimensionless measure of how much less unlike molecules attract each other.',
        'With A above 2 the curve has two minima. Compositions between the common-tangent points (the binodal) separate into two layers; between the inflection points (the spinodal) even the smallest fluctuation grows.',
      ],
      teach: {
        miscible: ['miscibility', 'The ability of two liquids to mix in all proportions to form a single homogeneous liquid phase, as hexane and heptane do.'],
        idealSolution: ['ideal liquid solution', 'A solution whose components attract each other just as strongly as they attract themselves, so mixing releases or absorbs no heat ($\\Delta H_\\text{mix}$ = 0) and the entropy of mixing alone drives the process.'],
        entropyOfMixing: ['entropy of mixing', 'The entropy increase when separate substances are mixed, $\\Delta S_\\text{mix}$ = −nR($x_\\text{A}$ ln $x_\\text{A}$ + $x_\\text{B}$ ln $x_\\text{B}$) for an ideal solution; always positive.'],
        gibbsEnergyOfMixing: ['Gibbs energy of mixing', '$\\Delta G_\\text{mix}$ = $\\Delta H_\\text{mix}$ − T$\\Delta S_\\text{mix}$, the Gibbs energy change on forming a mixture from its separate components; a mixture forms by itself where $\\Delta G_\\text{mix}$ is negative.'],
        phaseSeparation: ['phase separation', 'The splitting of a liquid mixture into two layers of different composition, which happens when that lowers the total Gibbs energy.'],
      },
      needs: ['entropy', 'gibbsEnergy', 'spontaneousProcess', 'moleFraction', 'intermolecularForce', 'enthalpySolution', 'gasConstant', 'homogeneousMixture', 'solute', 'solvent'],
      predict: {
        q: 'Hexane and heptane are poured together. The liquids neither warm up nor cool down, yet they mix completely. What drives the mixing?',
        opts: [
          'The entropy increase: the mixed liquid can be arranged in many more ways than the two separate liquids',
          'Heat released as hexane molecules attract heptane molecules more strongly than their own kind',
          'Nothing drives it: mixing with no heat change cannot be spontaneous, so the liquids must have been stirred',
          'A decrease in entropy, which always accompanies the formation of a solution',
        ],
        a: 0,
      },
      explain: 'With no heat change, $\\Delta H_\\text{mix}$ ≈ 0, so $\\Delta G_\\text{mix}$ = −T$\\Delta S_\\text{mix}$. The mixed state has far more possible arrangements than the separate liquids, so $\\Delta S_\\text{mix}$ is positive and $\\Delta G_\\text{mix}$ is negative: mixing happens by itself. Stirring only speeds up a change that would happen anyway by diffusion.',
      worked: {
        q: 'Benzene (0.400 mol) and toluene (0.600 mol) form a nearly ideal solution at 298.15 K. Find $\\Delta S_\\text{mix}$ and $\\Delta G_\\text{mix}$ (R = 8.314462618 J mol⁻¹ K⁻¹).',
        steps: [
          'Total amount n = 1.000 mol; mole fractions x(benzene) = 0.400 and x(toluene) = 0.600.',
          'Sum: 0.400 ln 0.400 + 0.600 ln 0.600 = 0.400(−0.91629) + 0.600(−0.51083) = −0.36652 − 0.30650 = −0.67301.',
          '$\\Delta S_\\text{mix}$ = −nR × (−0.67301) = (1.000 mol)(8.314462618 J mol⁻¹ K⁻¹)(0.67301) = +5.5957 J/K → +5.60 J/K.',
          'For an ideal solution $\\Delta H_\\text{mix}$ = 0, so $\\Delta G_\\text{mix}$ = −T$\\Delta S_\\text{mix}$ = −(298.15 K)(5.5957 J/K) = −1668.4 J, which rounds to −1.67 kJ.',
        ],
        ans: '$\\Delta S_\\text{mix}$ = +5.60 J/K and $\\Delta G_\\text{mix}$ = −1.67 kJ: mixing is spontaneous, driven entirely by entropy',
        val: -1.67, sf: 3,
        calc: () => -298.15 * mixS(0.400, 0.600) / 1000,
      },
      try: {
        q: 'An ideal equimolar mixture is made from 0.500 mol of hexane and 0.500 mol of heptane at 300.0 K. Calculate $\\Delta G_\\text{mix}$ in kJ (R = 8.314462618 J mol⁻¹ K⁻¹).',
        val: -1.73, unit: 'kJ', sf: 3,
        calc: () => -300.0 * mixS(0.500, 0.500) / 1000,
        hint: 'With x = 0.500 for each liquid, x ln x + x ln x = ln 0.500 = −0.69315. $\\Delta G_\\text{mix}$ = nRT × (−0.69315), with n = 1.000 mol. The answer is negative.',
      },
      obj: [
        'Explain why two liquids with similar intermolecular forces mix completely even though no heat is released.',
        'Calculate the entropy and Gibbs energy of mixing of an ideal solution from the amounts and the temperature.',
        'Explain how unfavorable interactions between unlike molecules ($\\Delta H_\\text{mix}$ > 0) can make a mixture separate into two layers.',
        'Describe how raising the temperature strengthens the entropy term and can restore complete miscibility.',
      ],
      forward: [],
      traps: [
        'Thinking that a process with ΔH = 0 cannot be spontaneous; the entropy term alone can make ΔG negative.',
        'Forgetting the minus sign: because ln x is negative for x < 1, $\\Delta S_\\text{mix}$ is positive and $\\Delta G_\\text{mix}$ is negative.',
        'Using percentages or masses instead of mole fractions in x ln x.',
        'Assuming that liquids which separate into layers have $\\Delta S_\\text{mix}$ ≤ 0; their entropy of mixing is still positive, but a large positive $\\Delta H_\\text{mix}$ outweighs it.',
      ],
      ask: [
        'Why is the entropy of mixing largest for an equimolar mixture?',
        'Why does warming often make two partly miscible liquids mix completely?',
        'Which intermolecular forces would you expect to make water and hexane separate?',
      ],
      sections: [
        {
          title: 'Mixing as a spontaneous change',
          body: [
            'Picture a box divided in two, with one liquid on each side. Removing the divider lets each kind of molecule spread through the whole volume. Counting arrangements, as lesson 7.1 did for a gas, shows that the mixed state is overwhelmingly more probable. That is the entropy of mixing.',
            'In an ideal solution the attractions between unlike molecules equal the average of those between like molecules, so no energy is exchanged on mixing. Mixtures of chemically similar liquids, such as hexane with heptane or benzene with toluene, come close to this.',
          ],
        },
        {
          title: 'When mixing costs energy',
          body: [
            'Water molecules attract one another by hydrogen bonds. A hexane molecule cannot form them, so placing hexane among water molecules breaks hydrogen bonds without replacing them. Mixing would need a large positive $\\Delta H_\\text{mix}$, far more than −T$\\Delta S_\\text{mix}$ can offset, so the two liquids stay in separate layers.',
            'For a moderate energy cost the outcome depends on composition and temperature. The model’s regular-solution view shows the Gibbs energy of mixing per mole, divided by RT. Once the energy parameter A exceeds 2, the curve develops two minima: a mixture whose composition lies between the two common-tangent points (the binodal) lowers its Gibbs energy by splitting into two layers. Warming lowers A (it is an energy divided by RT), and the layers merge when A falls to 2.',
          ],
        },
      ],
      tables: [
        {
          title: 'Entropy and Gibbs energy of ideal mixing, 1.000 mol in total at 298.15 K',
          head: ['Mole fraction of A', '$\\Delta S_\\text{mix}$ (J/K)', '$\\Delta G_\\text{mix}$ (kJ)'],
          rows: [
            ['0.100', '+2.70', '−0.806'],
            ['0.250', '+4.68', '−1.39'],
            ['0.400', '+5.60', '−1.67'],
            ['0.500', '+5.76', '−1.72'],
          ],
          source: 'Calculated here from $\\Delta S_\\text{mix}$ = −nR($x_\\text{A}$ ln $x_\\text{A}$ + $x_\\text{B}$ ln $x_\\text{B}$) with R = 8.314462618 J mol⁻¹ K⁻¹ (CODATA 2018); $\\Delta G_\\text{mix}$ = −T$\\Delta S_\\text{mix}$.',
          notes: ['The values are symmetric: a mole fraction of 0.900 gives the same result as 0.100.'],
        },
      ],
      examples: [
        {
          q: 'Find $\\Delta S_\\text{mix}$ when 0.500 mol of each of two liquids form an ideal solution.',
          steps: [
            'x = 0.500 for each liquid, so $x_\\text{A}$ ln $x_\\text{A}$ + $x_\\text{B}$ ln $x_\\text{B}$ = ln 0.500 = −0.69315.',
            '$\\Delta S_\\text{mix}$ = −(1.000 mol)(8.314462618 J mol⁻¹ K⁻¹)(−0.69315) = +5.7631 J/K → +5.76 J/K, which is R ln 2.',
          ],
          ans: '+5.76 J/K',
          val: 5.76, sf: 3,
          calc: () => mixS(0.500, 0.500),
          meaning: 'No other composition gives a larger entropy of mixing for the same total amount.',
        },
      ],
      misconceptions: [
        { wrong: 'Liquids mix only when they attract each other more strongly than they attract themselves.', right: 'Liquids with equal attractions ($\\Delta H_\\text{mix}$ = 0) mix completely, driven by the entropy of mixing.' },
        { wrong: 'Oil and water separate because their entropy of mixing is negative.', right: 'Their entropy of mixing is positive, but mixing them would need a large positive $\\Delta H_\\text{mix}$ that outweighs it.' },
      ],
      practice: [
        {
          q: 'Which change makes a pair of partly miscible liquids more likely to mix completely?',
          opts: ['Raising the temperature', 'Lowering the temperature', 'Using larger volumes of both liquids', 'Stirring more vigorously'],
          a: 0,
          why: [
            'Correct: a higher T makes −T$\\Delta S_\\text{mix}$ more negative and lowers the energy parameter A = w/(RT).',
            'Wrong: cooling weakens the entropy term, so separation becomes more likely.',
            'Wrong: scaling up both amounts does not change the mole fractions or the sign of $\\Delta G_\\text{mix}$ per mole.',
            'Wrong: stirring speeds up mixing but cannot change whether one phase or two is more stable.',
          ],
          explain: 'Phase separation is decided by the sign and shape of $\\Delta G_\\text{mix}$. The entropy term grows with temperature, so warming favors a single liquid phase.',
        },
        {
          q: 'An ideal solution contains 0.200 mol of A and 0.800 mol of B. Calculate $\\Delta S_\\text{mix}$ in J/K.',
          val: 4.16, unit: 'J/K', sf: 3,
          calc: () => mixS(0.200, 0.800),
          hint: '$x_\\text{A}$ = 0.200 and $x_\\text{B}$ = 0.800; n = 1.000 mol. $\\Delta S_\\text{mix}$ = −nR($x_\\text{A}$ ln $x_\\text{A}$ + $x_\\text{B}$ ln $x_\\text{B}$).',
          explain: '0.200 ln 0.200 + 0.800 ln 0.800 = −0.32189 − 0.17851 = −0.50040; $\\Delta S_\\text{mix}$ = (8.314462618)(0.50040) = 4.16 J/K.',
        },
        {
          q: 'For an ideal solution, which statement is true at every composition?',
          opts: ['$\\Delta H_\\text{mix}$ = 0, $\\Delta S_\\text{mix}$ > 0, and $\\Delta G_\\text{mix}$ < 0', '$\\Delta H_\\text{mix}$ < 0, $\\Delta S_\\text{mix}$ = 0, and $\\Delta G_\\text{mix}$ < 0', '$\\Delta H_\\text{mix}$ = 0, $\\Delta S_\\text{mix}$ < 0, and $\\Delta G_\\text{mix}$ > 0', '$\\Delta H_\\text{mix}$ > 0, $\\Delta S_\\text{mix}$ > 0, and $\\Delta G_\\text{mix}$ = 0'],
          a: 0,
          why: [
            'Correct: no heat is exchanged, and the positive entropy of mixing makes $\\Delta G_\\text{mix}$ negative.',
            'Wrong: an ideal solution has no heat of mixing, and its entropy of mixing is positive.',
            'Wrong: the entropy of mixing is always positive.',
            'Wrong: an ideal solution has $\\Delta H_\\text{mix}$ = 0, and $\\Delta G_\\text{mix}$ is negative, not zero.',
          ],
          explain: 'Each mole fraction is below 1, so x ln x is negative, $\\Delta S_\\text{mix}$ is positive, and $\\Delta G_\\text{mix}$ = −T$\\Delta S_\\text{mix}$ is negative.',
        },
      ],
      summary: [
        'Two liquids with similar intermolecular forces form an ideal solution: $\\Delta H_\\text{mix}$ = 0, and the positive entropy of mixing makes $\\Delta G_\\text{mix}$ negative at every composition.',
        '$\\Delta S_\\text{mix}$ = −nR($x_\\text{A}$ ln $x_\\text{A}$ + $x_\\text{B}$ ln $x_\\text{B}$) is largest for an equimolar mixture (R ln 2 per mole).',
        'When unlike molecules attract each other less, $\\Delta H_\\text{mix}$ > 0; if it is large enough, $\\Delta G_\\text{mix}$ develops two minima and the mixture splits into two layers.',
        'Raising the temperature strengthens the entropy term and favors complete mixing.',
      ],
    },

    {
      id: '11.2',
      title: 'Gas solubility and Henry’s law',
      head: 'How pressure and temperature control dissolved gases',
      classify: {
        ap: [], content: 'college-extension',
        skills: [
          { skill: '5.F', evidence: 'worked, try, examples, practice: dissolved-gas concentrations from Henry’s law with unit conversion and a temperature correction' },
          { skill: '5.C', evidence: 'idea, eq, predict, model: the proportionality between dissolved concentration and partial pressure, and the effect of temperature' },
          { skill: '4.A', evidence: 'sections, model: the rates of gas molecules entering and leaving the liquid explain Henry’s law' },
        ],
      },
      figure: 'Interactive gas-solubility vessel: choose oxygen, nitrogen, or carbon dioxide, predict what happens when the gas’s partial pressure changes, then raise or lower it and the temperature and watch the dissolved molecules and the straight Henry’s-law line, with every constant taken from Sander (2023)',
      why: 'Lesson 4.14 used partial pressures for gases mixed in the air. A gas above a liquid also dissolves in it, and the amount depends on that same partial pressure. Fish depend on the oxygen dissolved in water, a carbonated drink fizzes when it is opened, and a diver must surface slowly: Henry’s law describes all three.',
      idea: [
        'Gas molecules above a liquid keep entering the liquid, and dissolved molecules keep escaping. At equilibrium the two rates are equal. Doubling the partial pressure of the gas doubles the rate at which its molecules strike and enter the surface, so the dissolved concentration doubles too: the concentration of a dissolved gas is proportional to its partial pressure. This is Henry’s law, c = H·P, where H is the Henry solubility constant for that gas in that solvent at that temperature.',
        'Only the gas’s own partial pressure matters, not the total pressure. In air saturated with water vapor at 1 atm, the oxygen partial pressure is 0.2095 times the pressure of the dry air, that is, the total pressure minus water’s vapor pressure. Gases also become less soluble as the temperature rises, because dissolving a gas releases heat: warm water holds less oxygen than cold water.',
      ],
      eq: {
        sym: '$$c = H\\,P_{\\text{gas}} \\qquad H(T) = H(298.15\\ \\text{K})\\,\\exp\\!\\left[B\\left(\\dfrac{1}{T} - \\dfrac{1}{298.15\\ \\text{K}}\\right)\\right]$$',
        words: 'the dissolved concentration c equals the Henry solubility constant H times the gas’s partial pressure; H falls as the temperature rises, at a rate set by the gas’s constant B',
      },
      info: [
        'Henry solubility constants at 298.15 K (Sander 2023, to 2 significant figures): O₂ 1.3 × 10⁻⁵, N₂ 6.4 × 10⁻⁶, and CO₂ 3.3 × 10⁻⁴ mol m⁻³ Pa⁻¹; temperature coefficients B = 1500 K, 1300 K, and 2400 K.',
        'Unit check: H in mol m⁻³ Pa⁻¹ times P in Pa gives mol m⁻³; divide by 1000 for mol L⁻¹. In the units many textbooks use, H(O₂) = 1.3 × 10⁻³ mol L⁻¹ atm⁻¹.',
        'Moist air: P(gas) = x(gas, dry air) × (P(total) − P(water)). Dry air is 20.95% O₂ and 78.08% N₂ by mole.',
        'Water’s vapor pressure comes from the IAPWS equation (lesson 4.14): 3169.8 Pa (23.78 torr) at 25.0 °C.',
        'Carbon dioxide also reacts slightly with water; Henry’s law here counts all dissolved CO₂ that has not formed ions, which is nearly all of it.',
      ],
      teach: {
        henrysLaw: ['Henry’s law of gas solubility', 'At a fixed temperature, the concentration of a gas dissolved in a liquid is proportional to the partial pressure of that gas above the liquid: c = H·P.'],
        henryConstant: ['Henry solubility constant', 'The proportionality constant H in c = H·P for one gas in one solvent at one temperature, for example in mol m⁻³ Pa⁻¹ or mol L⁻¹ atm⁻¹; it decreases as the temperature rises.'],
      },
      needs: ['partialPressure', 'daltonsLaw', 'moleFraction', 'molarity', 'vaporPressure', 'dynamicEquilibrium', 'leChatelier', 'kelvin', 'measurementUncertainty', 'solute', 'solvent'],
      predict: {
        q: 'Water at 25 °C is in contact with oxygen gas. The partial pressure of the oxygen is doubled and the water is left to reach equilibrium again. What happens to the concentration of dissolved oxygen?',
        opts: ['It doubles', 'It stays the same, because the water was already saturated', 'It rises, but by less than double, because the water fills up', 'It halves, because the gas is compressed'],
        a: 0,
      },
      explain: 'It doubles. Twice the partial pressure means twice as many oxygen molecules strike the surface each second, so twice as many must be dissolved before the escaping rate matches. “Saturated” describes equilibrium at one pressure; at a higher pressure the same water holds proportionally more gas.',
      worked: {
        q: 'Water at 25.0 °C is in equilibrium with air at a total pressure of 1.000 atm (101 325 Pa), saturated with water vapor (3169.8 Pa at 25.0 °C, IAPWS). Dry air is 20.95% O₂ by mole. With H(O₂) = 1.3 × 10⁻⁵ mol m⁻³ Pa⁻¹ at 298.15 K (Sander 2023), find the dissolved O₂ concentration in mol L⁻¹ and in mg L⁻¹ (O₂ = 31.998 g mol⁻¹).',
        steps: [
          'Pressure of the dry air: 101 325 − 3169.8 = 98 155.2 Pa.',
          'Partial pressure of O₂: P(O₂) = 0.2095 × 98 155.2 Pa = 20 563.5 Pa (0.2029 atm).',
          'Henry’s law: c = H·P = (1.3 × 10⁻⁵ mol m⁻³ Pa⁻¹)(20 563.5 Pa) = 0.26733 mol m⁻³ = 2.6733 × 10⁻⁴ mol L⁻¹ → 2.7 × 10⁻⁴ M (H has 2 significant figures).',
          'Mass concentration: (2.6733 × 10⁻⁴ mol L⁻¹)(31.998 g mol⁻¹) = 8.554 × 10⁻³ g L⁻¹ = 8.554 mg L⁻¹ → 8.6 mg L⁻¹.',
          'Compare: high-precision dissolved-oxygen tables (Benson and Krause, 1984, as used in USGS tables) give 8.26 mg L⁻¹ under these conditions, from a Henry constant of about 1.26 × 10⁻⁵ mol m⁻³ Pa⁻¹. Rounding H to 2 significant figures shifts the answer by about 3.5%, which is exactly the precision 2 figures can promise (lesson 10.1).',
        ],
        ans: '2.7 × 10⁻⁴ M, or 8.6 mg L⁻¹, limited to 2 significant figures by the Henry constant',
        val: 2.7e-4, sf: 2,
        calc: () => (1.3e-5 * 0.2095 * (ATM - psatW(298.15))) / 1000,
      },
      try: {
        q: 'Carbon dioxide at a partial pressure of 3.20 atm is in equilibrium with water at 40.0 °C. Using Sander’s (2023) H(CO₂) = 3.3 × 10⁻⁴ mol m⁻³ Pa⁻¹ at 298.15 K and B = 2400 K, find the dissolved CO₂ concentration in mol L⁻¹ (1 atm = 101 325 Pa).',
        val: 0.073, unit: 'M', sf: 2,
        calc: () => (henry(3.3e-4, 2400, 313.15) * 3.20 * ATM) / 1000,
        hint: 'First correct H to 313.15 K: multiply by exp[2400 K × (1/313.15 K − 1/298.15 K)], which is less than 1. Then c = H·P with P in Pa, and divide mol m⁻³ by 1000 for mol L⁻¹.',
      },
      obj: [
        'State Henry’s law and use c = H·P with consistent units.',
        'Find a gas’s partial pressure in moist air from its dry-air mole fraction, the total pressure, and water’s vapor pressure.',
        'Explain, with a particle picture, why the dissolved concentration is proportional to the partial pressure.',
        'Explain why gases dissolve less in warm water, and correct a Henry constant to another temperature.',
        'Relate the significant figures of a constant to the precision of the answer.',
      ],
      forward: [],
      traps: [
        'Using the total pressure instead of the gas’s own partial pressure.',
        'Forgetting to subtract water’s vapor pressure before applying the dry-air mole fraction.',
        'Mixing units: H in mol m⁻³ Pa⁻¹ needs P in Pa and gives mol m⁻³, not mol L⁻¹.',
        'Expecting gases to dissolve better in warm water, as many solids do.',
        'Reporting more significant figures than the Henry constant supports.',
      ],
      ask: [
        'Why does a bottle of soda fizz when it is opened but not before?',
        'Why might fish struggle in a warm, still pond on a summer afternoon?',
        'Why is the concentration proportional to pressure for oxygen in water, but not for a gas that reacts completely with the solvent?',
      ],
      sections: [
        {
          title: 'A particle picture of Henry’s law',
          body: [
            'At equilibrium the rate at which gas molecules enter the liquid equals the rate at which dissolved molecules escape. The entering rate is proportional to how often molecules strike the surface, which is proportional to the partial pressure. The escaping rate is proportional to how many molecules are dissolved. Setting the rates equal gives a dissolved concentration proportional to the partial pressure.',
            'Other gases in the mixture do not interfere, because each gas’s molecules strike the surface at a rate set by their own partial pressure. That is why the oxygen in water depends on the oxygen in the air, not on the nitrogen.',
          ],
        },
        {
          title: 'Temperature and gas solubility',
          body: [
            'Dissolving a gas releases heat, so by Le Châtelier’s principle (lesson 5.8) warming shifts the equilibrium back toward the gas. The Henry constant falls as the temperature rises; the constant B measures how quickly. For oxygen, H at 10.0 °C is 1.31 times its value at 25.0 °C, so cold water holds about a third more oxygen.',
            'The same idea explains thermal pollution: water released warm from a power plant holds less dissolved oxygen.',
          ],
        },
      ],
      tables: [
        {
          title: 'Henry solubility constants in water (Sander 2023, reference 190)',
          head: ['Gas', 'H at 298.15 K (mol m⁻³ Pa⁻¹)', 'B (K)', 'H at 298.15 K (mol L⁻¹ atm⁻¹)'],
          rows: [
            ['O₂', '1.3 × 10⁻⁵', '1500', '1.3 × 10⁻³'],
            ['N₂', '6.4 × 10⁻⁶', '1300', '6.5 × 10⁻⁴'],
            ['CO₂', '3.3 × 10⁻⁴', '2400', '3.3 × 10⁻²'],
          ],
          source: 'R. Sander (2023), Compilation of Henry’s law constants (version 5.0.0) for water as solvent, Atmos. Chem. Phys. 23, 10901–12440, doi:10.5194/acp-23-10901-2023 (HscpSI.f90, reference 190: E. Wilhelm, R. Battino and R. J. Wilcock, Chem. Rev. 77, 219–262, 1977). Last column converted here: × 101 325 Pa atm⁻¹ ÷ 1000 L m⁻³.',
          notes: ['The constants are printed to 2 significant figures, so answers calculated from them carry 2 significant figures.'],
        },
      ],
      examples: [
        {
          q: 'Using the moist air of the worked example (P(N₂) = 0.7808 × 98 155.2 Pa) and H(N₂) = 6.4 × 10⁻⁶ mol m⁻³ Pa⁻¹, find the dissolved N₂ concentration at 25.0 °C.',
          steps: [
            'P(N₂) = 0.7808 × 98 155.2 Pa = 76 639.6 Pa.',
            'c = (6.4 × 10⁻⁶ mol m⁻³ Pa⁻¹)(76 639.6 Pa) = 0.49049 mol m⁻³ = 4.9049 × 10⁻⁴ mol L⁻¹ → 4.9 × 10⁻⁴ M.',
            'In mg L⁻¹: 4.9049 × 10⁻⁴ × 28.014 g mol⁻¹ = 13.7 mg L⁻¹ → 14 mg L⁻¹.',
          ],
          ans: '4.9 × 10⁻⁴ M (14 mg L⁻¹)',
          val: 4.9e-4, sf: 2,
          calc: () => (6.4e-6 * 0.7808 * (ATM - psatW(298.15))) / 1000,
          meaning: 'Nitrogen has almost four times oxygen’s partial pressure but only half its Henry constant, so less than twice as much dissolves.',
        },
      ],
      misconceptions: [
        { wrong: 'Water that is saturated with a gas cannot take up any more of it.', right: 'Saturation is equilibrium at one partial pressure. Raise the partial pressure and more gas dissolves, in proportion.' },
        { wrong: 'Gases, like most solids, dissolve better in hot water.', right: 'Dissolving a gas releases heat, so gases are less soluble in warm water.' },
      ],
      practice: [
        {
          q: 'A diver at depth breathes air at 3.0 atm total pressure. Compared with breathing air at 1.0 atm, the nitrogen dissolved in the diver’s blood at equilibrium is about',
          opts: ['three times as large', 'the same', 'one third as large', 'nine times as large'],
          a: 0,
          why: [
            'Correct: the nitrogen partial pressure triples, so by Henry’s law the dissolved concentration triples.',
            'Wrong: the dissolved amount follows the partial pressure.',
            'Wrong: higher pressure increases solubility.',
            'Wrong: the relationship is linear, not squared.',
          ],
          explain: 'c = H·P, so at fixed temperature the dissolved concentration scales directly with the partial pressure.',
        },
        {
          q: 'Air contains CO₂ at a partial pressure of 4.2 × 10⁻⁴ atm. Using H(CO₂) = 3.3 × 10⁻⁴ mol m⁻³ Pa⁻¹ at 25 °C, find the CO₂ dissolved in water at equilibrium, in mol L⁻¹.',
          val: 1.4e-5, unit: 'M', sf: 2,
          calc: () => (3.3e-4 * 4.2e-4 * ATM) / 1000,
          hint: 'Convert the partial pressure to Pa (× 101 325), multiply by H, then divide by 1000 to go from mol m⁻³ to mol L⁻¹.',
          explain: 'P = 4.2 × 10⁻⁴ × 101 325 Pa = 42.6 Pa; c = 3.3 × 10⁻⁴ × 42.6 = 0.0140 mol m⁻³ = 1.4 × 10⁻⁵ M.',
        },
        {
          q: 'Water in equilibrium with air is cooled from 25 °C to 10 °C. What happens to the dissolved oxygen?',
          opts: ['It increases, because the Henry constant is larger at lower temperature', 'It decreases, because molecules move more slowly', 'It stays the same, because the air composition is unchanged', 'It increases only if the pressure also rises'],
          a: 0,
          why: [
            'Correct: with B = 1500 K, H(O₂) at 10 °C is about 1.31 times its value at 25 °C.',
            'Wrong: slower molecules escape less readily, which favors dissolving.',
            'Wrong: the partial pressure is nearly the same, but H changes with temperature.',
            'Wrong: cooling alone raises the solubility.',
          ],
          explain: 'Gas dissolution is exothermic, so cooling shifts the equilibrium toward the dissolved gas and H rises.',
        },
      ],
      summary: [
        'Henry’s law: at fixed temperature the dissolved concentration of a gas is proportional to its own partial pressure, c = H·P.',
        'In moist air, P(gas) = x(gas) × (P(total) − P(water)).',
        'Gases are less soluble in warm water; H(T) = H(298.15 K) exp[B(1/T − 1/298.15 K)].',
        'Answers carry no more significant figures than the Henry constant: 2.7 × 10⁻⁴ M (8.6 mg L⁻¹) for O₂ in air-saturated water at 25 °C.',
      ],
    },

    {
      id: '11.3',
      title: 'Vapor pressure of solutions',
      head: 'Raoult’s law and vapor-pressure lowering',
      classify: {
        ap: [], content: 'college-extension',
        skills: [
          { skill: '5.F', evidence: 'worked, try, examples, practice: the vapor pressure and its lowering from masses, molar masses and the pure-solvent vapor pressure' },
          { skill: '4.A', evidence: 'idea, sections, model: fewer solvent molecules at the surface explain vapor-pressure lowering' },
        ],
      },
      figure: 'Interactive vapor-pressure bench: dissolve glycerol, glucose, or sucrose in water, set the masses and the temperature, see fewer water molecules at the surface escape into the vapor, and read the lowered vapor pressure on the straight Raoult’s-law line, with water’s vapor pressure from the IAPWS equation',
      why: 'Lesson 3.11 described the vapor pressure of a pure liquid. When a substance that does not evaporate is dissolved in water, the vapor above the solution contains only water, but less of it. This lowering of the vapor pressure is the first of the colligative properties and the reason a solution boils at a higher temperature and freezes at a lower one.',
      idea: [
        'A nonvolatile solute contributes no vapor. Its particles occupy part of the liquid, including part of the surface, so fewer water molecules are in a position to escape each second, while vapor molecules still return at the same rate per unit pressure. Equilibrium is reached at a lower pressure of water vapor.',
        'For an ideal solution the vapor pressure of the solvent is proportional to its mole fraction: P = χ(solvent) × P°(solvent), Raoult’s law. The lowering, ΔP = P° − P = χ(solute) × P°, depends only on the fraction of particles that are solute, not on what the solute is. Properties that depend on the number of solute particles rather than their identity are called colligative properties.',
      ],
      eq: {
        sym: '$$P_{\\text{solution}} = \\chi_{\\text{solvent}}\\,P^\\circ_{\\text{solvent}} \\qquad \\Delta P = P^\\circ_{\\text{solvent}} - P_{\\text{solution}} = \\chi_{\\text{solute}}\\,P^\\circ_{\\text{solvent}}$$',
        words: 'the vapor pressure of the solution equals the solvent’s mole fraction times the vapor pressure of the pure solvent at the same temperature; the lowering equals the solute’s mole fraction times that pure vapor pressure',
      },
      info: [
        'Water’s vapor pressure from the IAPWS equation (lesson 4.14): 23.78 torr at 25.0 °C and 55.39 torr at 40.0 °C.',
        'Mole fraction of the solvent: χ = n(solvent) ÷ (n(solvent) + n(solute)). Water is 18.015 g mol⁻¹.',
        'Molar masses: glycerol C₃H₈O₃ 92.094, glucose C₆H₁₂O₆ 180.156, and sucrose C₁₂H₂₂O₁₁ 342.297 g mol⁻¹.',
        'Raoult’s law assumes an ideal solution and a solute that neither evaporates nor splits into ions. Lesson 11.8 treats solutes that form ions.',
      ],
      teach: {
        raoultsLaw: ['Raoult’s law', 'In an ideal solution the vapor pressure of a component equals its mole fraction in the liquid times its vapor pressure when pure at the same temperature: P = χP°.'],
        nonvolatileSolute: ['nonvolatile solute', 'A dissolved substance with a negligible vapor pressure, such as sugar or salt in water, so the vapor above the solution is solvent only.'],
        vaporPressureLowering: ['vapor-pressure lowering', 'The decrease in a solvent’s vapor pressure caused by a dissolved nonvolatile solute, ΔP = χ(solute)P° for an ideal solution.'],
        colligativeProperty: ['colligative property', 'A property of a solution that depends on the number of dissolved solute particles, not on their identity: vapor-pressure lowering, boiling-point elevation, freezing-point depression, and osmotic pressure.'],
      },
      needs: ['vaporPressure', 'moleFraction', 'molarMass', 'dynamicEquilibrium', 'idealSolution', 'solute', 'solvent', 'boilingPoint'],
      predict: {
        q: 'Glucose, which does not evaporate, is dissolved in water at 25 °C. Compared with pure water at 25 °C, the pressure of water vapor above the solution at equilibrium is',
        opts: ['lower', 'higher, because the glucose adds vapor', 'the same, because the temperature is the same', 'zero, because the glucose blocks evaporation'],
        a: 0,
      },
      explain: 'Lower. Glucose adds no vapor, and its molecules take up part of the liquid, so fewer water molecules escape each second. Water vapor still condenses at the same rate per unit pressure, so equilibrium is reached at a lower vapor pressure. Evaporation slows but does not stop.',
      worked: {
        q: 'A student stirs 25.0 g of glycerol (C₃H₈O₃, 92.094 g mol⁻¹, nonvolatile) into 100.0 g of water and keeps the solution at 25.0 °C. Pure water’s vapor pressure at that temperature is 23.7756 torr (IAPWS). By how much does the glycerol lower it, and what is the solution’s vapor pressure?',
        steps: [
          'n(glycerol) = 25.0 ÷ 92.094 = 0.27146 mol; n(water) = 100.0 ÷ 18.015 = 5.5509 mol.',
          'χ(water) = 5.5509 ÷ (5.5509 + 0.27146) = 0.95338.',
          'Raoult’s law: P = 0.95338 × 23.7756 torr = 22.667 torr → 22.7 torr.',
          'Lowering: ΔP = 23.7756 − 22.667 = 1.11 torr, equal to χ(glycerol) × P° = 0.04662 × 23.7756 torr.',
        ],
        ans: 'P = 22.7 torr, lowered by 1.11 torr',
        val: 22.7, sf: 3,
        calc: () => raoultP(25.0, 92.094, 100.0, 298.15),
      },
      try: {
        q: '45.0 g of glucose (C₆H₁₂O₆, 180.156 g mol⁻¹) is dissolved in 150.0 g of water at 40.0 °C, where pure water’s vapor pressure is 55.3929 torr. Calculate the vapor pressure of the solution in torr.',
        val: 53.8, unit: 'torr', sf: 3,
        calc: () => raoultP(45.0, 180.156, 150.0, 313.15),
        hint: 'Find the moles of glucose and of water, then the mole fraction of water, and multiply it by 55.3929 torr.',
      },
      obj: [
        'Explain with a particle picture why a nonvolatile solute lowers the vapor pressure of a solvent.',
        'Use Raoult’s law to calculate the vapor pressure of a solution and the vapor-pressure lowering.',
        'Explain why the lowering depends on the mole fraction of solute particles, not on their identity.',
        'Recognize vapor-pressure lowering as a colligative property.',
      ],
      forward: ['bubblePoint'],
      traps: [
        'Using the mole fraction of the solute in place of the solvent’s in P = χP°.',
        'Using masses or mass fractions instead of mole fractions.',
        'Using the vapor pressure of water at a different temperature from the solution’s.',
        'Expecting a heavier solute to lower the vapor pressure more; per mole of particles every solute has the same effect.',
      ],
      ask: [
        'Why does seawater evaporate a little more slowly than fresh water at the same temperature?',
        'Equal masses of glycerol and sucrose are dissolved in equal masses of water. Which lowers the vapor pressure more, and why?',
        'How would a lower vapor pressure change the temperature at which the solution boils?',
      ],
      sections: [
        {
          title: 'Fewer escaping molecules',
          body: [
            'Evaporation happens from the surface. In pure water every surface molecule is water; in a solution some surface positions hold solute particles that cannot escape. The rate of escape falls in proportion to the fraction of particles that are water, while the rate of return depends only on the vapor pressure. Balancing the two gives Raoult’s law.',
            'This is why the lowering depends only on how many solute particles there are, not on their size or mass. One mole of glucose and one mole of glycerol in the same amount of water lower its vapor pressure by the same amount.',
          ],
        },
        {
          title: 'From vapor pressure to boiling and freezing',
          body: [
            'A liquid boils when its vapor pressure reaches the surrounding pressure. A solution has a lower vapor pressure at every temperature, so it must be heated further before it boils: its boiling point is higher. The same lowering shifts the freezing point down. Lessons 11.5 and 11.6 make these shifts quantitative.',
          ],
        },
      ],
      tables: [
        {
          title: 'Vapor pressure of aqueous glycerol at 25.0 °C (Raoult’s law)',
          head: ['Glycerol in 100.0 g of water (g)', 'χ(water)', 'Vapor pressure (torr)', 'Lowering (torr)'],
          rows: [
            ['0.0', '1.0000', '23.78', '0.00'],
            ['10.0', '0.9808', '23.32', '0.46'],
            ['25.0', '0.9534', '22.67', '1.11'],
            ['50.0', '0.9109', '21.66', '2.12'],
          ],
          source: 'Calculated here from Raoult’s law with water’s vapor pressure at 25.0 °C from IAPWS SR1-86(1992) (23.7756 torr), glycerol 92.094 g mol⁻¹ and water 18.015 g mol⁻¹.',
          notes: ['An ideal solution is assumed; real glycerol–water solutions deviate slightly at the higher concentrations.'],
        },
      ],
      examples: [
        {
          q: 'A sugar solution at 25.0 °C (P° = 23.7756 torr) holds 34.2 g of sucrose (342.297 g mol⁻¹) per 100.0 g of water. Find the vapor-pressure lowering.',
          steps: [
            'n(sucrose) = 34.2 ÷ 342.297 = 0.099913 mol; n(water) = 5.5509 mol.',
            'χ(sucrose) = 0.099913 ÷ (5.5509 + 0.099913) = 0.017681.',
            'ΔP = 0.017681 × 23.7756 torr = 0.420 torr.',
          ],
          ans: '0.420 torr',
          val: 0.420, sf: 3,
          calc: () => psatW(298.15) / TORR - raoultP(34.2, 342.297, 100.0, 298.15),
          meaning: 'Sucrose is heavier than glycerol, so 34.2 g of it is fewer moles and lowers the vapor pressure less than 25.0 g of glycerol does.',
        },
      ],
      misconceptions: [
        { wrong: 'A dissolved solute stops the solvent from evaporating.', right: 'Evaporation continues; the solute only reduces the rate, so equilibrium is reached at a lower vapor pressure.' },
        { wrong: 'Heavier solute molecules lower the vapor pressure more.', right: 'The lowering depends on the mole fraction of solute particles, not on their mass.' },
      ],
      practice: [
        {
          q: 'A solution of a nonvolatile solute in water has χ(water) = 0.950 at 25.0 °C (P° = 23.78 torr). What is its vapor pressure in torr?',
          val: 22.6, unit: 'torr', sf: 3,
          calc: () => 0.950 * psatW(298.15) / TORR,
          hint: 'Raoult’s law: P = χ(water) × P°(water).',
          explain: 'P = 0.950 × 23.776 torr = 22.6 torr.',
        },
        {
          q: 'Which solution, each made with 1.00 kg of water, has the lowest vapor pressure at 25 °C?',
          opts: ['0.50 mol of glucose', '0.20 mol of sucrose', '0.30 mol of glycerol', '0.10 mol of glucose'],
          a: 0,
          why: [
            'Correct: it has the most solute particles, so the largest χ(solute).',
            'Wrong: fewer particles than 0.50 mol, despite sucrose’s larger mass.',
            'Wrong: fewer particles than 0.50 mol.',
            'Wrong: the fewest particles, so the smallest lowering.',
          ],
          explain: 'Vapor-pressure lowering is colligative: the solution with the most moles of nonvolatile, molecular solute per mole of water has the lowest vapor pressure.',
        },
        {
          q: 'Why does the vapor-pressure lowering depend on the mole fraction of solute rather than its mass fraction?',
          opts: [
            'Because each solute particle, whatever its mass, takes the place of one particle in the liquid that could otherwise be water',
            'Because heavier particles evaporate more slowly',
            'Because mass does not change with temperature',
            'Because the solute reacts with the water vapor',
          ],
          a: 0,
          why: [
            'Correct: escape is counted per particle, so the fraction of particles that are water sets the rate.',
            'Wrong: the solute does not evaporate at all.',
            'Wrong: true, but irrelevant to why particles, not mass, matter.',
            'Wrong: a nonvolatile solute stays in the liquid.',
          ],
          explain: 'Raoult’s law counts particles: P = χ(solvent)P°, and χ is a ratio of amounts in moles.',
        },
      ],
      summary: [
        'A nonvolatile solute lowers the solvent’s vapor pressure because fewer solvent molecules are in a position to escape.',
        'Raoult’s law: P = χ(solvent)P°; the lowering is ΔP = χ(solute)P°.',
        'The lowering depends on the number of solute particles, not their identity: a colligative property.',
        'A lower vapor pressure means a higher boiling point and a lower freezing point (lessons 11.5 and 11.6).',
      ],
    },

    {
      id: '11.4',
      title: 'Mixtures of two volatile liquids',
      head: 'Ideal and nonideal solutions, distillation at reduced pressure, and azeotropes',
      classify: {
        ap: [], content: 'college-extension',
        skills: [
          { skill: '5.D', evidence: 'tables, practice, model: reading bubble- and dew-point curves on pressure–composition and temperature–composition diagrams' },
          { skill: '5.F', evidence: 'worked, try, examples, practice: total vapor pressure, vapor composition, a boiling point from the Antoine equation, and an azeotrope pressure' },
        ],
      },
      figure: 'Interactive vapor–liquid diagrams for n-hexane and n-heptane: a pressure–composition diagram at a fixed temperature of 30.0 °C and a temperature–composition diagram at a fixed pressure of 0.350 bar, each with its fixed condition labelled prominently; move the liquid composition, read the vapor composition, step through distillation stages, then switch to an illustrative nonideal pair and watch an azeotrope appear',
      why: 'Lesson 3.11 separated liquids by distillation. When both liquids evaporate, the vapor above their mixture holds both, but it is richer in the more volatile one. Raoult’s law, applied to each component, shows exactly how much richer, and why repeating the boil-and-condense step separates the liquids, unless the mixture forms an azeotrope.',
      idea: [
        'In an ideal solution of two volatile liquids, each component obeys Raoult’s law: $P_\\text{A}$ = $x_\\text{A}$ $P_\\text{A}^\\circ$ and $P_\\text{B}$ = $x_\\text{B}$ $P_\\text{B}^\\circ$, and the total vapor pressure is their sum. The vapor’s composition follows from Dalton’s law, $y_\\text{A}$ = $P_\\text{A}$ ÷ P. Because the more volatile liquid has the larger P°, the vapor is always richer in it than the liquid it came from. Condensing that vapor and boiling it again enriches it further; each repetition is one stage of a fractional distillation.',
        'Two kinds of diagram show the same equilibrium. A pressure–composition diagram holds the temperature fixed and shows the bubble-point line (liquid) above the dew-point line (vapor). A temperature–composition diagram holds the pressure fixed and shows the bubble-point curve below the dew-point curve. Always check which quantity a diagram holds fixed. When unlike molecules attract each other less than like ones, the vapor pressure is higher than Raoult’s law predicts (a positive deviation); when they attract more, it is lower (a negative deviation). A large deviation produces an azeotrope, a mixture whose vapor has the same composition as its liquid and which therefore cannot be separated further by distillation.',
      ],
      eq: {
        sym: '$$P = x_A P_A^\\circ + x_B P_B^\\circ \\qquad y_A = \\dfrac{x_A P_A^\\circ}{P} \\qquad \\log_{10}\\!\\left(\\dfrac{P^\\circ}{\\text{bar}}\\right) = A - \\dfrac{B}{T/\\text{K} + C}$$',
        words: 'the total vapor pressure of an ideal binary solution, the mole fraction of A in the vapor, and the Antoine equation that gives each pure liquid’s vapor pressure at temperature T',
      },
      info: [
        'Antoine parameters (NIST Chemistry WebBook, from Willingham et al., 1945): n-hexane A = 4.00266, B = 1171.53, C = −48.784 (valid 286.18–342.69 K); n-heptane A = 4.02832, B = 1268.636, C = −56.199 (valid 299.07–372.43 K). The diagrams stay inside 299.07–342.69 K, where both apply.',
        'At 30.0 °C: P°(hexane) = 187.10 torr and P°(heptane) = 58.37 torr (1 bar = 750.062 torr).',
        'At a fixed pressure of 0.350 bar (262.5 torr), pure hexane boils at 38.39 °C and pure heptane at 65.96 °C.',
        'Relative volatility α = $P_\\text{A}^\\circ$ ÷ $P_\\text{B}^\\circ$; for hexane over heptane it is about 2.7–3.0 at these conditions, so the vapor is always richer in hexane.',
        'The nonideal view uses illustrative pure-component pressures (100.0 and 60.0 torr) and a one-parameter activity model; it shows the shapes, not a measured pair.',
      ],
      teach: {
        bubblePoint: ['bubble point', 'For a liquid mixture, the temperature (at fixed pressure) or the pressure (at fixed temperature) at which the first bubble of vapor forms.'],
        dewPoint: ['dew point', 'For a vapor mixture, the temperature (at fixed pressure) or the pressure (at fixed temperature) at which the first drop of liquid condenses.'],
        relativeVolatility: ['relative volatility', 'The ratio of the vapor pressures of two pure liquids at the same temperature, α = $P_\\text{A}^\\circ$/$P_\\text{B}^\\circ$; the larger it is, the easier the liquids are to separate by distillation.'],
        nonidealSolution: ['nonideal solution', 'A solution whose vapor pressures depart from Raoult’s law: above it (positive deviation) when unlike molecules attract each other less than like ones, below it (negative deviation) when they attract more.'],
        azeotrope: ['azeotrope', 'A liquid mixture that boils to give vapor of the same composition as the liquid, so distillation cannot separate it further; it has a vapor-pressure maximum (minimum-boiling) or minimum (maximum-boiling).'],
      },
      needs: ['raoultsLaw', 'idealSolution', 'vaporPressure', 'distillation', 'boilingPoint', 'partialPressure', 'daltonsLaw', 'moleFraction', 'intermolecularForce', 'phaseSeparation', 'naturalLog'],
      predict: {
        q: 'An equimolar liquid mixture of n-hexane and n-heptane is at equilibrium with its vapor at 30.0 °C. Pure hexane is the more volatile liquid. The vapor is',
        opts: ['richer in hexane than the liquid', 'the same composition as the liquid', 'richer in heptane than the liquid', 'pure hexane'],
        a: 0,
      },
      explain: 'Richer in hexane. Each liquid contributes a partial pressure equal to its mole fraction times its own vapor pressure. Hexane’s pure vapor pressure is about three times heptane’s, so in an equimolar liquid hexane supplies about three quarters of the vapor (y = 0.762). Both liquids are still present in the vapor, so it is not pure hexane.',
      worked: {
        q: 'An equimolar liquid mixture of n-hexane (A) and n-heptane (B) is at 30.0 °C, where $P_\\text{A}^\\circ$ = 187.099 torr and $P_\\text{B}^\\circ$ = 58.374 torr. Find the total vapor pressure and the vapor composition $y_\\text{A}$. The vapor is then condensed and the new liquid is brought to equilibrium at 30.0 °C. What is the vapor composition after this second stage?',
        steps: [
          'Partial pressures: $P_\\text{A}$ = 0.500 × 187.099 = 93.550 torr; $P_\\text{B}$ = 0.500 × 58.374 = 29.187 torr.',
          'Total: P = 93.550 + 29.187 = 122.74 torr → 122.7 torr.',
          'Vapor composition: $y_\\text{A}$ = 93.550 ÷ 122.74 = 0.762.',
          'Second stage: the condensed liquid has $x_\\text{A}$ = 0.762. $P_\\text{A}$ = 0.762 × 187.099 = 142.60 torr; $P_\\text{B}$ = 0.238 × 58.374 = 13.89 torr; $y_\\text{A}$ = 142.60 ÷ 156.49 = 0.911.',
        ],
        ans: 'P = 122.7 torr and $y_\\text{A}$ = 0.762; after a second stage, $y_\\text{A}$ = 0.911',
        val: 0.762, sf: 3,
        calc: () => yHex(0.500, 303.15),
      },
      try: {
        q: 'At 30.0 °C a hexane–heptane liquid with x(hexane) = 0.300 and x(heptane) = 0.700 sits in a closed flask with its vapor (P°(hexane) = 187.099 torr, P°(heptane) = 58.374 torr). Find y(hexane), hexane’s share of the vapor as a mole fraction.',
        val: 0.579, unit: '', sf: 3,
        calc: () => yHex(0.300, 303.15),
        hint: 'Find each partial pressure from Raoult’s law, add them for the total, then divide hexane’s partial pressure by the total.',
      },
      obj: [
        'Apply Raoult’s and Dalton’s laws to find the total vapor pressure and the vapor composition of an ideal binary solution.',
        'Read pressure–composition and temperature–composition diagrams, identifying the fixed temperature or pressure and the bubble-point and dew-point lines.',
        'Explain how repeated vaporization and condensation (fractional distillation) separates two volatile liquids.',
        'Explain why lowering the external pressure lowers boiling points, as in vacuum distillation.',
        'Distinguish positive and negative deviations from Raoult’s law and explain how they produce minimum- and maximum-boiling azeotropes.',
      ],
      forward: [],
      traps: [
        'Reading a temperature–composition diagram as if it were a pressure–composition diagram, or forgetting which quantity is held fixed.',
        'Assuming the vapor has the same composition as the liquid.',
        'Using a liquid mole fraction where the vapor mole fraction is asked for, or the reverse.',
        'Using Antoine parameters outside their published temperature range.',
        'Expecting distillation to separate an azeotropic mixture into its pure components.',
      ],
      ask: [
        'Why is the bubble-point line above the dew-point line on a pressure–composition diagram but below it on a temperature–composition diagram?',
        'Why does a rotary evaporator lower the pressure instead of raising the temperature?',
        'Ethanol and water form a minimum-boiling azeotrope at about 95% ethanol. Why can ordinary distillation not give pure ethanol?',
      ],
      sections: [
        {
          title: 'Two diagrams, two fixed conditions',
          body: [
            'On a pressure–composition diagram at a fixed temperature, the bubble-point line P = $x_\\text{A}$ $P_\\text{A}^\\circ$ + $x_\\text{B}$ $P_\\text{B}^\\circ$ is straight for an ideal solution; above it the mixture is all liquid. The dew-point line lies below it; below that line the mixture is all vapor. Between the lines, liquid and vapor coexist, joined by a horizontal tie line at the same pressure.',
            'On a temperature–composition diagram at a fixed pressure, the picture is turned over: liquid is stable at low temperature, below the bubble-point curve, and vapor at high temperature, above the dew-point curve. A tie line is horizontal at one temperature. Heating a liquid of composition $x_\\text{A}$ to its bubble point gives a first vapor of composition $y_\\text{A}$, read across the tie line on the dew-point curve.',
          ],
        },
        {
          title: 'Distilling at reduced pressure',
          body: [
            'A liquid boils when its vapor pressure equals the pressure above it. Lowering that pressure from 1.013 bar (1 atm) to 0.350 bar lowers the boiling point of n-hexane from 68.7 °C to 38.4 °C and that of n-heptane from 98.4 °C to 66.0 °C. Laboratory rotary evaporators and vacuum distillations use this to remove or separate solvents without heating sensitive compounds.',
            'At 0.350 bar an equimolar hexane–heptane liquid first boils at 48.91 °C, giving vapor with $y_\\text{A}$ = 0.742. Condensing that vapor and boiling it again gives vapor with $y_\\text{A}$ = 0.895 at 43.28 °C. Each such stage moves the composition toward pure hexane.',
          ],
        },
        {
          title: 'Deviations from Raoult’s law and azeotropes',
          body: [
            'If unlike molecules attract each other less than like ones, both components escape more easily from the mixture than Raoult’s law predicts: the total vapor pressure bulges above the straight line. If the bulge is large enough, the curve has a maximum, and at that composition the vapor and liquid have the same composition: a minimum-boiling azeotrope. Ethanol and water behave this way.',
            'If unlike molecules attract each other more, the vapor pressure sags below the line, and a large sag gives a minimum: a maximum-boiling azeotrope, as for nitric acid and water. Distillation drives the composition toward a minimum-boiling azeotrope in the vapor and toward a maximum-boiling azeotrope in the residue, never past it.',
          ],
        },
      ],
      tables: [
        {
          title: 'n-Hexane (A) and n-heptane (B) at a fixed pressure of 0.350 bar (262.5 torr): ideal bubble and dew points',
          head: ['$x_\\text{A}$ or $y_\\text{A}$', 'Bubble point (°C)', 'Vapor $y_\\text{A}$ at the bubble point', 'Dew point (°C)', 'Liquid $x_\\text{A}$ at the dew point'],
          rows: [
            ['0.00', '65.96', '0.000', '65.96', '0.000'],
            ['0.25', '56.25', '0.480', '61.33', '0.110'],
            ['0.50', '48.91', '0.742', '55.77', '0.265'],
            ['0.75', '43.11', '0.899', '48.65', '0.510'],
            ['1.00', '38.39', '1.000', '38.39', '1.000'],
          ],
          source: 'Calculated here from Raoult’s and Dalton’s laws with Antoine parameters from the NIST Chemistry WebBook (C. B. Willingham, W. J. Taylor, J. M. Pignocco and F. D. Rossini, J. Res. Natl. Bur. Stand. 35, 219–244, 1945); every temperature lies within both parameter sets’ published ranges.',
          notes: ['The bubble-point column gives the boiling liquid and its first vapor; the dew-point column gives the condensing vapor and its first liquid.'],
        },
      ],
      examples: [
        {
          q: 'At what temperature does pure n-hexane boil under a pressure of 0.350 bar? Use log₁₀(P/bar) = 4.00266 − 1171.53/(T/K − 48.784).',
          steps: [
            'Set P = 0.350 bar: log₁₀ 0.350 = −0.45593.',
            'Rearrange: T/K − 48.784 = 1171.53 ÷ (4.00266 + 0.45593) = 1171.53 ÷ 4.45859 = 262.758.',
            'T = 262.758 + 48.784 = 311.54 K = 38.39 °C.',
          ],
          ans: '311.54 K (38.39 °C)',
          val: 311.54, sf: 5,
          calc: () => 1171.53 / (4.00266 - Math.log10(0.350)) + 48.784,
          meaning: 'At 1 atm hexane boils at 68.7 °C; at 0.350 bar it boils about 30 °C lower.',
        },
        {
          q: 'Illustrative nonideal pair: $P_\\text{A}^\\circ$ = 100.0 torr and $P_\\text{B}^\\circ$ = 60.0 torr, with a positive deviation strong enough to form an azeotrope at $x_\\text{A}$ = 0.682, where the activity coefficients are $\\gamma_\\text{A}$ = 1.152 and $\\gamma_\\text{B}$ = 1.919. Find the azeotrope’s vapor pressure.',
          steps: [
            'Modified Raoult’s law: P = $x_\\text{A}$ $\\gamma_\\text{A}$ $P_\\text{A}^\\circ$ + $x_\\text{B}$ $\\gamma_\\text{B}$ $P_\\text{B}^\\circ$.',
            'P = (0.6824)(1.1516)(100.0) + (0.3176)(1.9194)(60.0) = 78.59 + 36.57 = 115.16 torr.',
            'Check: $y_\\text{A}$ = 78.59 ÷ 115.16 = 0.682 = $x_\\text{A}$, so vapor and liquid have the same composition.',
          ],
          ans: '115.16 torr, a vapor-pressure maximum (minimum-boiling azeotrope)',
          val: 115.16, sf: 5,
          calc: () => { const x = 0.5 * (1 + Math.log(100 / 60) / 1.4), gA = Math.exp(1.4 * (1 - x) ** 2), gB = Math.exp(1.4 * x * x); return x * gA * 100 + (1 - x) * gB * 60; },
          meaning: 'The azeotrope’s pressure is higher than either pure liquid’s, so it boils lowest; distillation carries the vapor toward this composition and no further.',
        },
      ],
      misconceptions: [
        { wrong: 'The vapor above a liquid mixture has the same composition as the liquid.', right: 'The vapor is richer in the more volatile component, except at an azeotrope.' },
        { wrong: 'Any two miscible liquids can be separated completely by enough distillation.', right: 'A mixture that forms an azeotrope can be distilled only as far as the azeotropic composition.' },
        { wrong: 'A pressure–composition diagram and a temperature–composition diagram look the same.', right: 'They are inverted: liquid lies at high pressure but at low temperature. Read the fixed condition first.' },
      ],
      practice: [
        {
          q: 'On a temperature–composition diagram drawn at a fixed pressure of 0.350 bar, where is the mixture entirely liquid?',
          opts: ['Below the bubble-point curve', 'Above the dew-point curve', 'Between the two curves', 'Above the bubble-point curve'],
          a: 0,
          why: [
            'Correct: at fixed pressure, liquid is the low-temperature phase.',
            'Wrong: that region is all vapor.',
            'Wrong: liquid and vapor coexist there.',
            'Wrong: above the bubble-point curve at least some vapor forms.',
          ],
          explain: 'A temperature–composition diagram has liquid at the bottom and vapor at the top, the reverse of a pressure–composition diagram.',
        },
        {
          q: 'At 30.0 °C, a hexane–heptane liquid with x(hexane) = 0.300 is at equilibrium with its vapor (P°(hexane) = 187.099 torr, P°(heptane) = 58.374 torr). What is the total vapor pressure, in torr?',
          val: 97.0, unit: 'torr', sf: 3,
          calc: () => 0.300 * antoine(...HEX, 303.15) * 750.0616827 + 0.700 * antoine(...HEP, 303.15) * 750.0616827,
          hint: 'P = $x_\\text{A}$ $P_\\text{A}^\\circ$ + $x_\\text{B}$ $P_\\text{B}^\\circ$.',
          explain: 'P = 0.300 × 187.099 + 0.700 × 58.374 = 56.13 + 40.86 = 97.0 torr.',
        },
        {
          q: 'A mixture shows a strong negative deviation from Raoult’s law and forms an azeotrope. Which is true?',
          opts: [
            'The azeotrope boils at a higher temperature than either pure liquid',
            'The azeotrope boils at a lower temperature than either pure liquid',
            'The vapor pressure is higher than Raoult’s law predicts',
            'Unlike molecules attract each other less than like ones',
          ],
          a: 0,
          why: [
            'Correct: a vapor-pressure minimum is a boiling-point maximum.',
            'Wrong: that describes a positive deviation.',
            'Wrong: a negative deviation lowers the vapor pressure.',
            'Wrong: stronger attraction between unlike molecules causes a negative deviation.',
          ],
          explain: 'Stronger attraction between unlike molecules holds both components in the liquid, lowering the vapor pressure; the lowest vapor pressure means the highest boiling point.',
        },
      ],
      summary: [
        'Ideal binary solution: P = $x_\\text{A}$ $P_\\text{A}^\\circ$ + $x_\\text{B}$ $P_\\text{B}^\\circ$, and $y_\\text{A}$ = $x_\\text{A}$ $P_\\text{A}^\\circ$ / P, so the vapor is richer in the more volatile liquid.',
        'Pressure–composition diagrams fix the temperature; temperature–composition diagrams fix the pressure. Liquid is at high pressure but at low temperature.',
        'Each boil-and-condense stage enriches the more volatile component: the basis of fractional distillation.',
        'Lowering the pressure lowers boiling points (hexane: 68.7 °C at 1 atm, 38.4 °C at 0.350 bar).',
        'Positive deviations can give minimum-boiling azeotropes; negative deviations can give maximum-boiling azeotropes; distillation cannot cross an azeotrope.',
      ],
    },
    {
      id: '11.5',
      title: 'Boiling-point elevation',
      head: 'Why a solution boils at a higher temperature than its solvent',
      classify: {
        ap: [], content: 'college-extension',
        skills: [
          { skill: '5.F', evidence: 'worked, try, examples, practice: molality and the boiling-point elevation ΔTb = Kb·m, with the boiling point of the solution' },
          { skill: '4.A', evidence: 'idea, sections, model: fewer solvent molecules escaping (particulate) explain the higher boiling point (macroscopic)' },
          { skill: '5.D', evidence: 'model, tables: the vapor-pressure curves of solvent and solution cross the 1 atm line at different temperatures' },
        ],
      },
      figure: 'Interactive boiling-point bench: predict how a dissolved solute changes the boiling point, then raise the molality and watch the solution’s vapor-pressure curve drop below the solvent’s, so it reaches 1 atm only at a higher temperature; compare the ideal-solution curve with the straight line ΔTb = Kb·m for water, ethanol, or benzene',
      why: 'Lesson 11.3 showed that a nonvolatile solute lowers the vapor pressure of water at every temperature. A liquid boils when its vapor pressure reaches the pressure above it (lesson 3.11), so a solution must be heated further before it boils. Cooks notice it in salted pasta water; chemists use it to count dissolved particles.',
      idea: [
        'At 99.97 °C pure water has a vapor pressure of exactly 1 atm and boils. A solution at that temperature has a lower vapor pressure (Raoult’s law), so it does not boil yet. It must be heated until its lowered vapor pressure climbs back to 1 atm. The rise in the boiling point is the boiling-point elevation, ΔTb.',
        'For a dilute solution the elevation is proportional to the molality of solute particles: ΔTb = Kb·m. The constant Kb belongs to the solvent alone (0.512 °C kg mol⁻¹ for water); the solute’s identity does not matter, only how many particles it adds. Molality is used rather than molarity because it does not change with temperature and counts solute particles per kilogram of solvent molecules.',
      ],
      eq: {
        sym: '$$\\Delta T_\\text{b} = T_\\text{b}(\\text{solution}) - T_\\text{b}(\\text{solvent}) = K_\\text{b}\\,m \\qquad K_\\text{b} = \\dfrac{R\\,T_\\text{b}^2\\,M_\\text{solvent}}{\\Delta H_\\text{vap}}$$',
        words: 'the boiling-point elevation equals the solvent’s ebullioscopic constant times the molality of solute particles; the constant depends only on the solvent’s boiling point, molar mass (in kg mol⁻¹) and enthalpy of vaporization',
      },
      info: [
        'Water: Kb = 0.512 °C kg mol⁻¹ (OpenStax Chemistry 2e, Table 11.2). The book’s enthalpy of vaporization (lesson 2.4, 40.7 kJ mol⁻¹) gives the same value: 8.314462618 × 373.124² × 0.018015 ÷ 40 700 = 0.512.',
        'Water’s normal boiling point at 1 atm is 373.124 K (99.974 °C, shown as 99.97 °C) from the IAPWS equation (lesson 4.14); many tables round it to 100.0 °C.',
        'Rounding: carry every value at full precision through a calculation and round only the result you report. A boiling point found by adding a rounded elevation to a rounded boiling point can be off by 0.01 °C.',
        'A temperature difference is the same in kelvins and in degrees Celsius, so Kb may be written in K kg mol⁻¹ or °C kg mol⁻¹.',
        'ΔTb = Kb·m is the dilute limit. The model also draws the full ideal-solution curve, which bends slightly below the straight line at high molality.',
        'For solutes that form ions, m counts all dissolved particles; lesson 11.8 shows how many particles a salt really contributes.',
      ],
      teach: {
        boilingPointElevation: ['boiling-point elevation', 'The rise in the boiling point of a solvent caused by a dissolved nonvolatile solute, ΔTb = Kb·m for a dilute solution; a colligative property.'],
        ebullioscopicConstant: ['boiling-point elevation constant (Kb)', 'The constant Kb in ΔTb = Kb·m, characteristic of the solvent: 0.512 °C kg mol⁻¹ for water. It equals R Tb² M/ΔHvap for the pure solvent.'],
      },
      needs: ['colligativeProperty', 'vaporPressureLowering', 'raoultsLaw', 'nonvolatileSolute', 'boilingPoint', 'vaporPressure', 'molality', 'enthalpyVaporization', 'gasConstant', 'moleFraction', 'solute', 'solvent'],
      predict: {
        q: 'A pot of pure water boils at 99.97 °C under 1 atm. Sugar is stirred in and the pot is heated again under the same pressure. When does the sugar solution boil?',
        opts: [
          'Above 99.97 °C, because the sugar lowers the vapor pressure, which must be raised back to 1 atm',
          'Below 99.97 °C, because the sugar particles help bubbles form',
          'At 99.97 °C, because the boiling point is a property of water',
          'It never boils, because the sugar blocks evaporation completely',
        ],
        a: 0,
      },
      explain: 'Above 99.97 °C. At that temperature the solution’s vapor pressure is lower than pure water’s (Raoult’s law), so it is still below 1 atm. Only at a higher temperature does the solution’s vapor pressure reach 1 atm and bubbles of vapor form inside the liquid. The sugar slows evaporation; it does not stop it.',
      worked: {
        q: 'Antifreeze for a car is mostly ethylene glycol (C₂H₆O₂, 62.068 g mol⁻¹), a nonvolatile nonelectrolyte. A coolant is made from 62.07 g of ethylene glycol and 500.0 g of water. By how much is its boiling point raised at 1 atm, and at what temperature does it boil? (Kb of water = 0.512 °C kg mol⁻¹; pure water boils at 99.974 °C, usually shown as 99.97 °C.)',
        steps: [
          'Amount of solute: n = 62.07 g ÷ 62.068 g mol⁻¹ = 1.00003 mol.',
          'Molality: m = 1.00003 mol ÷ 0.5000 kg = 2.0001 mol kg⁻¹.',
          'Elevation: ΔTb = Kb·m = (0.512 °C kg mol⁻¹)(2.0001 mol kg⁻¹) = 1.0240 °C, reported as 1.02 °C (Kb has 3 significant figures). Keep the extra figure for the next step.',
          'Boiling point: 99.974 °C + 1.0240 °C = 100.998 °C → 101.00 °C. Round only the final result: adding the rounded 1.02 °C to the rounded 99.97 °C would give 100.99 °C, one hundredth off. The model rounds the same way, so it also shows 101.00 °C.',
        ],
        ans: 'ΔTb = 1.02 °C, so the coolant boils at 101.00 °C under 1 atm',
        val: 1.02, sf: 3,
        calc: () => 0.512 * (62.07 / 62.068) / 0.5000,
      },
      try: {
        q: 'A student dissolves 15.0 g of naphthalene (C₁₀H₈, 128.17 g mol⁻¹, nonvolatile) in 200.0 g of ethanol. Ethanol’s Kb is 1.23 °C kg mol⁻¹ (calculated from NIST WebBook data). By how many degrees is the boiling point raised?',
        val: 0.720, unit: '°C', sf: 3,
        calc: () => 1.23 * (15.0 / 128.17) / 0.2000,
        hint: 'Moles of naphthalene first, then divide by the mass of ethanol in kilograms to get the molality. ΔTb = Kb·m.',
      },
      obj: [
        'Explain, from vapor-pressure lowering, why a solution boils at a higher temperature than the pure solvent.',
        'Calculate a molality from masses and use ΔTb = Kb·m to find the boiling-point elevation and the boiling point of a solution.',
        'Explain why Kb depends only on the solvent, and relate it to the solvent’s enthalpy of vaporization.',
        'Recognize ΔTb = Kb·m as the dilute limit of the ideal-solution boiling curve.',
      ],
      forward: [],
      traps: [
        'Reporting ΔTb as the boiling point; add it to the solvent’s boiling point.',
        'Using molarity, or the mass of solution, instead of molality (moles per kilogram of solvent).',
        'Using grams of solvent instead of kilograms in the molality.',
        'Thinking a heavier solute raises the boiling point more; only the number of particles counts.',
        'Applying Kb·m to a volatile solute, which adds its own vapor.',
      ],
      ask: [
        'Why does adding salt to pasta water raise its boiling point only a little?',
        'Why is the boiling point of a solution measured at a stated pressure?',
        'Why would benzene, with Kb = 2.53 °C kg mol⁻¹, show a larger elevation than water for the same molality?',
      ],
      sections: [
        {
          title: 'From lower vapor pressure to a higher boiling point',
          body: [
            'Picture water’s vapor-pressure curve rising steeply with temperature and crossing the 1 atm line at 99.97 °C. Raoult’s law places the solution’s curve a little below it at every temperature, by the factor χ(water). The lower curve reaches 1 atm only at a higher temperature: that horizontal gap at 1 atm is ΔTb.',
            'For a dilute solution the gap is proportional to the mole fraction of solute, and the mole fraction of solute is proportional to the molality. Put together with the steepness of the vapor-pressure curve (set by ΔHvap through the Clausius–Clapeyron relation), this gives ΔTb = Kb·m with Kb = R Tb² M/ΔHvap.',
          ],
        },
        {
          title: 'Why only the solvent sets Kb',
          body: [
            'The solute’s only job is to dilute the solvent at the surface. How strongly that matters depends on how steeply the solvent’s vapor pressure rises with temperature: a solvent with a small enthalpy of vaporization (or a high boiling point) has a flatter curve and so a larger Kb. Benzene’s Kb, 2.53 °C kg mol⁻¹, is about five times water’s.',
            'The elevation of an aqueous solution is small: even a 2 mol kg⁻¹ solution boils only about 1 °C higher. Salting pasta water, at roughly 0.2 mol kg⁻¹ of NaCl, raises the boiling point by about a fifth of a degree.',
          ],
        },
      ],
      tables: [
        {
          title: 'Boiling-point elevation constants',
          head: ['Solvent', 'Normal boiling point (°C)', '$K_\\text{b}$ (°C kg mol⁻¹)', 'Source'],
          rows: [
            ['Water', '99.97', '0.512', 'Kb: OpenStax Table 11.2; boiling point: IAPWS'],
            ['Ethanol', '78.4', '1.23', 'Calculated from NIST WebBook data'],
            ['Benzene', '80.1', '2.53', 'OpenStax Table 11.2'],
          ],
          source: 'OpenStax Chemistry 2e (2019), section 11.4, Table 11.2; IAPWS SR1-86(1992) for water’s boiling point at 1 atm. Ethanol: Kb = R Tb² M/ΔHvap with Tboil = 351.5 K (NIST average) and ΔvapH = 38.56 kJ mol⁻¹ at 351.5 K (Majer and Svoboda, 1985, in the NIST Chemistry WebBook), M = 46.069 g mol⁻¹.',
          notes: ['A temperature difference of 1 °C equals 1 K, so these constants are also in K kg mol⁻¹.'],
        },
        {
          title: 'Aqueous nonelectrolyte: the straight line and the ideal-solution curve',
          head: ['Molality (mol kg⁻¹)', 'ΔTb = Kb·m (°C)', 'Ideal-solution ΔTb (°C)'],
          rows: [['0.50', '0.256', '0.255'], ['1.00', '0.512', '0.508'], ['2.00', '1.024', '1.009'], ['3.00', '1.536', '1.502']],
          source: 'Calculated here. Straight line: Kb = 0.512 °C kg mol⁻¹. Curve: χ(water)·P°(T) = 1 atm with the Clausius–Clapeyron curve of water through 1 atm at 373.124 K, and ΔHvap = R Tb² M/Kb = 40.73 kJ mol⁻¹, so both share the same dilute limit.',
          notes: ['The two agree within 1% up to 1 mol kg⁻¹; the straight line is the dilute-solution approximation used in calculations.'],
        },
      ],
      examples: [
        {
          q: 'Show that water’s Kb follows from its enthalpy of vaporization, 40.7 kJ mol⁻¹ (lesson 2.4), and its normal boiling point, 373.124 K.',
          steps: [
            'Kb = R Tb² M/ΔHvap, with M in kg mol⁻¹: M = 0.018015 kg mol⁻¹.',
            'Kb = (8.314462618 J mol⁻¹ K⁻¹)(373.124 K)²(0.018015 kg mol⁻¹) ÷ 40 700 J mol⁻¹.',
            '= (8.314462618 × 139 221.5 × 0.018015) ÷ 40 700 = 0.512 K kg mol⁻¹.',
          ],
          ans: '0.512 K kg mol⁻¹, the tabulated value',
          val: 0.512, sf: 3,
          calc: () => (8.314462618 * 373.124 ** 2 * 0.018015) / 40700,
          meaning: 'The constant in ΔTb = Kb·m is not a new property: it comes from how steeply the solvent’s vapor pressure rises with temperature.',
        },
      ],
      misconceptions: [
        { wrong: 'Dissolved substances make water boil sooner, because bubbles form around them.', right: 'A nonvolatile solute lowers the vapor pressure, so the solution boils at a higher temperature.' },
        { wrong: 'A heavier solute raises the boiling point more.', right: 'Boiling-point elevation is colligative: it depends on the molality of particles, not on their mass.' },
      ],
      practice: [
        {
          q: 'Equal masses (10.0 g) of glucose (180.16 g mol⁻¹), sucrose (342.30 g mol⁻¹), and glycerol (92.09 g mol⁻¹) are each dissolved in 100.0 g of water. Which solution has the highest boiling point?',
          opts: ['The glycerol solution', 'The sucrose solution', 'The glucose solution', 'All three boil at the same temperature'],
          a: 0,
          why: [
            'Correct: glycerol has the smallest molar mass, so 10.0 g of it is the most moles and the highest molality.',
            'Wrong: sucrose has the largest molar mass, so it gives the fewest particles and the smallest elevation.',
            'Wrong: glucose gives more particles than sucrose but fewer than glycerol.',
            'Wrong: equal masses are not equal numbers of particles.',
          ],
          explain: 'ΔTb = Kb·m and m is moles of solute per kilogram of water, so the lightest solute gives the largest molality: 0.556, 0.284, and 0.150 °C for glycerol, glucose, and sucrose.',
        },
        {
          q: 'An aqueous solution of a nonvolatile nonelectrolyte boils 0.256 °C above pure water. What is its molality (Kb = 0.512 °C kg mol⁻¹)?',
          val: 0.500, unit: 'mol/kg', sf: 3,
          calc: () => 0.256 / 0.512,
          hint: 'Rearrange ΔTb = Kb·m for m.',
          explain: 'm = ΔTb ÷ Kb = 0.256 ÷ 0.512 = 0.500 mol kg⁻¹.',
        },
        {
          q: 'Why does Kb depend on the solvent but not on the solute?',
          opts: [
            'Because the solute only dilutes the solvent; how much that raises the boiling point depends on how steeply the solvent’s vapor pressure rises with temperature',
            'Because every solute has the same molar mass',
            'Because the solute evaporates along with the solvent',
            'Because Kb is measured with pure solvent only',
          ],
          a: 0,
          why: [
            'Correct: Kb = R Tb² M/ΔHvap contains only properties of the solvent.',
            'Wrong: solutes have very different molar masses; molality already counts particles, not mass.',
            'Wrong: the solute is nonvolatile.',
            'Wrong: Kb is found from solutions, but its value reflects the solvent alone.',
          ],
          explain: 'The solute enters only through the number of particles (the molality); everything else in ΔTb comes from the solvent.',
        },
      ],
      summary: [
        'A nonvolatile solute lowers the vapor pressure, so the solution must be heated above the solvent’s boiling point to reach 1 atm.',
        'ΔTb = Kb·m, with m in moles of solute particles per kilogram of solvent; Kb is a property of the solvent (0.512 °C kg mol⁻¹ for water).',
        'Kb = R Tb² M/ΔHvap: the steepness of the solvent’s vapor-pressure curve sets it.',
        'The boiling point of the solution is the solvent’s boiling point plus ΔTb.',
      ],
    },

    {
      id: '11.6',
      title: 'Freezing-point depression',
      head: 'Why a solution freezes at a lower temperature than its solvent',
      classify: {
        ap: [], content: 'college-extension',
        skills: [
          { skill: '5.F', evidence: 'worked, try, examples, practice: the freezing-point depression ΔTf = Kf·m and the freezing point of a solution' },
          { skill: '4.A', evidence: 'idea, sections, model: solute particles in the liquid (particulate) lower the rate of freezing at the ice surface (macroscopic)' },
          { skill: '5.D', evidence: 'model, tables: the freezing point against molality, the straight line Kf·m and the ideal-solution curve' },
        ],
      },
      figure: 'Interactive freezing-point bench: predict whether a solution freezes above or below its solvent, then raise the molality and watch fewer solvent molecules meet the solid surface; read the freezing point on the straight line ΔTf = Kf·m and on the ideal-solution curve for water, cyclohexane, or benzene',
      why: 'Salt spread on an icy road, antifreeze in a car’s radiator, and the slushy sea in winter all rely on the same effect: dissolved particles make a liquid freeze at a lower temperature. Because the effect counts particles, chemists also use it to find the molar mass of a new compound (lesson 11.9).',
      idea: [
        'At the freezing point of a pure liquid, molecules join the solid and leave it at equal rates. Dissolved solute particles stay in the liquid; they do not enter the solid. They dilute the liquid at the surface of the solid, so fewer solvent molecules arrive to join it each second, while molecules still leave the solid as fast as before. The solid melts back unless the temperature is lowered further, slowing the escape from the solid until the rates balance again.',
        'For a dilute solution the drop in the freezing point is proportional to the molality of solute particles: ΔTf = Kf·m. Like Kb, Kf belongs to the solvent alone (1.86 °C kg mol⁻¹ for water). It is larger than Kb for the same solvent, so freezing points are easier to measure precisely than boiling points.',
      ],
      eq: {
        sym: '$$\\Delta T_\\text{f} = T_\\text{f}(\\text{solvent}) - T_\\text{f}(\\text{solution}) = K_\\text{f}\\,m \\qquad K_\\text{f} = \\dfrac{R\\,T_\\text{f}^2\\,M_\\text{solvent}}{\\Delta H_\\text{fus}}$$',
        words: 'the freezing-point depression (a positive number) equals the solvent’s cryoscopic constant times the molality of solute particles; the solution freezes ΔTf below the pure solvent',
      },
      info: [
        'Water: Kf = 1.86 °C kg mol⁻¹ (OpenStax Chemistry 2e, Table 11.2), and from the book’s enthalpy of fusion (lesson 2.4, 6.01 kJ mol⁻¹): 8.314462618 × 273.15² × 0.018015 ÷ 6010 = 1.86.',
        'Cyclohexane: Kf = 20.4 °C kg mol⁻¹ and Tf = 6.5 °C (279.6 K), calculated from NIST WebBook data; its large Kf makes it a favorite solvent for measuring molar masses.',
        'ΔTf is written as a positive number; the solution’s freezing point is Tf(solvent) − ΔTf.',
        'The straight line ΔTf = Kf·m is the dilute limit of the ideal-solution curve (the Schröder–van Laar equation), which the model also draws.',
        'Only the solvent freezes out: the solid that forms is pure solvent, which is why sea ice is much less salty than seawater.',
      ],
      teach: {
        freezingPointDepression: ['freezing-point depression', 'The lowering of the freezing point of a solvent caused by a dissolved solute, ΔTf = Kf·m for a dilute solution; a colligative property.'],
        cryoscopicConstant: ['freezing-point depression constant (Kf)', 'The constant Kf in ΔTf = Kf·m, characteristic of the solvent: 1.86 °C kg mol⁻¹ for water and about 20 °C kg mol⁻¹ for cyclohexane. It equals R Tf² M/ΔHfus.'],
      },
      needs: ['boilingPointElevation', 'ebullioscopicConstant', 'colligativeProperty', 'molality', 'enthalpyFusion', 'dynamicEquilibrium', 'gasConstant', 'moleFraction', 'solute', 'solvent'],
      predict: {
        q: 'Pure water freezes at 0.00 °C. A sugar solution is cooled slowly. Where does ice first appear?',
        opts: [
          'Below 0.00 °C, because the dissolved sugar slows the rate at which water molecules join the ice',
          'Above 0.00 °C, because the sugar particles act as seeds for ice',
          'At exactly 0.00 °C, because ice is still pure water',
          'Never: a sugar solution cannot freeze',
        ],
        a: 0,
      },
      explain: 'Below 0.00 °C. The ice that forms is pure water, but at the ice surface some of the liquid’s positions hold sugar molecules, which cannot join the ice. Fewer water molecules join each second while the ice loses molecules as before, so at 0.00 °C the ice would melt. Only at a lower temperature, where escape from the ice is slower, do the two rates balance.',
      worked: {
        q: 'The coolant of lesson 11.5 holds 2.0001 mol of ethylene glycol per kilogram of water. At what temperature does it begin to freeze? (Kf of water = 1.86 °C kg mol⁻¹.)',
        steps: [
          'ΔTf = Kf·m = (1.86 °C kg mol⁻¹)(2.0001 mol kg⁻¹) = 3.720 °C → 3.72 °C.',
          'Freezing point = 0.00 °C − 3.72 °C = −3.72 °C.',
          'Compare with 11.5: the same solution boils only 1.02 °C above pure water but freezes 3.72 °C below it, because Kf is 3.6 times Kb for water.',
        ],
        ans: 'ΔTf = 3.72 °C, so it begins to freeze at −3.72 °C',
        val: 3.72, sf: 3,
        calc: () => 1.86 * (62.07 / 62.068) / 0.5000,
      },
      try: {
        q: 'A chemist dissolves 1.50 g of naphthalene (C₁₀H₈, 128.17 g mol⁻¹) in 50.0 g of cyclohexane, whose Kf is 20.4 °C kg mol⁻¹ (calculated from NIST WebBook data). By how many degrees is the freezing point lowered?',
        val: 4.77, unit: '°C', sf: 3,
        calc: () => 20.4 * (1.50 / 128.17) / 0.0500,
        hint: 'Find the moles of naphthalene, divide by 0.0500 kg of cyclohexane for the molality, then multiply by Kf.',
      },
      obj: [
        'Explain, with the rates of joining and leaving the solid, why a dissolved solute lowers the freezing point.',
        'Use ΔTf = Kf·m to find the freezing-point depression and the freezing point of a solution.',
        'Relate Kf to the solvent’s enthalpy of fusion and explain why it is larger than Kb.',
        'Recognize ΔTf = Kf·m as the dilute limit of the ideal-solution freezing curve.',
      ],
      forward: [],
      traps: [
        'Subtracting the wrong way: the solution freezes below the solvent, so Tf(solution) = Tf(solvent) − ΔTf.',
        'Reporting a negative ΔTf; the depression is a positive number.',
        'Using the mass of solution instead of the mass of solvent in the molality.',
        'Using water’s Kf for another solvent.',
        'Expecting the solid that forms to contain the solute.',
      ],
      ask: [
        'Why is ice spread with salt on a road at −5 °C, but not at −30 °C?',
        'Why is Kf larger than Kb for water?',
        'Why does freshly formed sea ice taste much less salty than the sea?',
      ],
      sections: [
        {
          title: 'Rates at the surface of the solid',
          body: [
            'At the freezing point of the pure solvent, molecules leave the solid and join it at equal rates. Dissolved particles take up part of the liquid next to the solid, so fewer solvent molecules strike it and join each second. The leaving rate depends only on the temperature of the solid, so the balance is restored only at a lower temperature.',
            'In terms of Gibbs energy (lesson 7.4): the dissolved solute lowers the Gibbs energy of the liquid solvent through the entropy of mixing, but not that of the pure solid. The temperature at which solid and liquid have equal Gibbs energy therefore moves down.',
          ],
        },
        {
          title: 'Why Kf is larger than Kb',
          body: [
            'Both constants have the form R T² M/ΔH. For water, ΔHfus (6.01 kJ mol⁻¹) is much smaller than ΔHvap (40.7 kJ mol⁻¹), and the freezing point is lower than the boiling point. The small enthalpy of fusion wins: Kf = 1.86 °C kg mol⁻¹ against Kb = 0.512 °C kg mol⁻¹.',
            'Solvents with an unusually small enthalpy of fusion, such as cyclohexane (2.68 kJ mol⁻¹), have very large Kf values. A few grams of solute in cyclohexane shift its freezing point by several degrees, easy to measure precisely.',
          ],
        },
      ],
      tables: [
        {
          title: 'Freezing-point depression constants',
          head: ['Solvent', 'Normal freezing point (°C)', '$K_\\text{f}$ (°C kg mol⁻¹)', 'Source'],
          rows: [
            ['Water', '0.00', '1.86', 'OpenStax Table 11.2'],
            ['Benzene', '5.5', '5.12', 'OpenStax Table 11.2'],
            ['Cyclohexane', '6.5', '20.4', 'Calculated from NIST WebBook data'],
          ],
          source: 'OpenStax Chemistry 2e (2019), section 11.4, Table 11.2. Cyclohexane: Kf = R Tf² M/ΔHfus with Tfus = 279.6 K (NIST average) and ΔfusH = 2.68 kJ mol⁻¹ at 279.8 K (Domalski and Hearing, 1996, in the NIST Chemistry WebBook), M = 84.162 g mol⁻¹.',
          notes: ['Published Kf values for cyclohexane range from about 20 to 21 °C kg mol⁻¹, depending on the enthalpy of fusion used.'],
        },
        {
          title: 'Aqueous nonelectrolyte: the straight line and the ideal-solution curve',
          head: ['Molality (mol kg⁻¹)', 'ΔTf = Kf·m (°C)', 'Ideal-solution ΔTf (°C)'],
          rows: [['0.50', '0.930', '0.923'], ['1.00', '1.86', '1.83'], ['2.00', '3.72', '3.61'], ['3.00', '5.58', '5.33']],
          source: 'Calculated here. Straight line: Kf = 1.86 °C kg mol⁻¹. Curve: the Schröder–van Laar equation ln χ(water) = −(ΔHfus/R)(1/T − 1/273.15 K) with ΔHfus = R Tf² M/Kf = 6.01 kJ mol⁻¹, so both share the same dilute limit.',
          notes: ['Real solutions also deviate from ideal behavior at high molality, in either direction.'],
        },
      ],
      examples: [
        {
          q: 'Show that water’s Kf follows from its enthalpy of fusion, 6.01 kJ mol⁻¹ (lesson 2.4).',
          steps: [
            'Kf = R Tf² M/ΔHfus with Tf = 273.15 K and M = 0.018015 kg mol⁻¹.',
            'Kf = (8.314462618)(273.15)²(0.018015) ÷ 6010 = (8.314462618 × 74 610.9 × 0.018015) ÷ 6010 = 1.86 K kg mol⁻¹.',
          ],
          ans: '1.86 K kg mol⁻¹, the tabulated value',
          val: 1.86, sf: 3,
          calc: () => (8.314462618 * 273.15 ** 2 * 0.018015) / 6010,
          meaning: 'The same formula with ΔHvap gives Kb; the much smaller ΔHfus makes Kf the larger constant.',
        },
      ],
      misconceptions: [
        { wrong: 'Salt melts ice by reacting with it and releasing heat.', right: 'Dissolved salt lowers the freezing point of the water in contact with the ice, so the ice melts at temperatures where pure water would stay frozen.' },
        { wrong: 'When a solution freezes, the solid contains the solute too.', right: 'In most solutions the solid that separates is pure solvent; the solute stays in the remaining liquid, which becomes more concentrated.' },
      ],
      practice: [
        {
          q: 'What molality of a nonvolatile nonelectrolyte in water is needed to lower the freezing point to −5.00 °C (Kf = 1.86 °C kg mol⁻¹)?',
          val: 2.69, unit: 'mol/kg', sf: 3,
          calc: () => 5.00 / 1.86,
          hint: 'ΔTf = 5.00 °C. Rearrange ΔTf = Kf·m for m.',
          explain: 'm = 5.00 ÷ 1.86 = 2.69 mol kg⁻¹.',
        },
        {
          q: 'A solution of a molecular solute in water freezes at −0.93 °C. At about what temperature does it boil at 1 atm?',
          opts: ['About 100.23 °C', 'About 100.93 °C', 'About 99.71 °C', 'About 100.00 °C'],
          a: 0,
          why: [
            'Correct: m = 0.93 ÷ 1.86 = 0.50 mol kg⁻¹, so ΔTb = 0.512 × 0.50 = 0.256 °C, and 99.974 + 0.256 = 100.230 °C, about 100.23 °C.',
            'Wrong: the depression and the elevation are not equal; Kb is smaller than Kf.',
            'Wrong: a solute raises the boiling point; it does not lower it.',
            'Wrong: the solute raises the boiling point above 99.97 °C.',
          ],
          explain: 'Both effects count the same particles: find m from one, then use it in the other.',
        },
        {
          q: 'Why is cyclohexane a better solvent than water for finding a molar mass by freezing-point depression?',
          opts: [
            'Its Kf is about 11 times larger, so the same molality gives a much larger, more precisely measured depression',
            'It freezes at a lower temperature than water',
            'Its molecules are lighter than water molecules',
            'Its Kf is smaller, so the depression is smaller and easier to control',
          ],
          a: 0,
          why: [
            'Correct: 20.4 against 1.86 °C kg mol⁻¹; a larger ΔTf has a smaller relative uncertainty.',
            'Wrong: cyclohexane freezes at about 6.5 °C, above water.',
            'Wrong: cyclohexane (84 g mol⁻¹) is heavier than water.',
            'Wrong: a small depression is harder to measure precisely.',
          ],
          explain: 'The uncertainty of a thermometer reading is about the same for both solvents, so the larger shift gives the more precise molar mass.',
        },
      ],
      summary: [
        'Dissolved solute particles slow the rate at which solvent molecules join the solid, so the solution freezes below the pure solvent.',
        'ΔTf = Kf·m (a positive number); the solution freezes at Tf(solvent) − ΔTf.',
        'Kf = R Tf² M/ΔHfus belongs to the solvent: 1.86 °C kg mol⁻¹ for water, about 20 °C kg mol⁻¹ for cyclohexane.',
        'For the same solution, the freezing point falls more than the boiling point rises, because Kf > Kb.',
      ],
    },

    {
      id: '11.7',
      title: 'Osmosis and osmotic pressure',
      head: 'Semipermeable membranes, osmotic pressure, and reverse osmosis',
      classify: {
        ap: [], content: 'college-extension',
        skills: [
          { skill: '5.F', evidence: 'worked, try, examples, practice: osmotic pressure Π = MRT in atm and torr, and the water column it supports' },
          { skill: '4.A', evidence: 'idea, sections, model: solvent molecules crossing a membrane in both directions (particulate) explain osmosis and reverse osmosis (macroscopic)' },
          { skill: '6.E', evidence: 'sections, practice: comparing the four colligative properties to choose a method for a large molecule' },
        ],
      },
      figure: 'Interactive osmosis cell: a membrane that passes water but not solute separates pure water from a solution; predict which way water moves, then change the concentration, the temperature, and the pressure applied to the solution, and watch the net flow stop at the osmotic pressure and reverse above it',
      why: 'A cell membrane lets water through but holds back many dissolved substances. Put a red blood cell in pure water and it swells; put it in strong salt water and it shrivels. The same physics purifies seawater by reverse osmosis and lets chemists weigh molecules too large for any other colligative method.',
      idea: [
        'A semipermeable membrane lets solvent molecules pass but not solute particles. With pure water on one side and a solution on the other, water molecules cross in both directions, but fewer cross from the solution side, where part of the liquid at the membrane is solute. The net flow of water into the solution is osmosis.',
        'Osmosis stops when the pressure on the solution side is raised by just enough to make the two crossing rates equal. That extra pressure is the osmotic pressure, Π = iMRT, with M the molarity of solute and i its particle factor (1 for a nonelectrolyte). Pushing harder than Π drives water out of the solution: reverse osmosis.',
      ],
      eq: {
        sym: '$$\\Pi = i\\,M R T \\qquad h = \\dfrac{\\Pi}{\\rho\\,g}$$',
        words: 'the osmotic pressure equals the particle factor times the molarity of solute times the gas constant times the kelvin temperature; a column of liquid of density ρ and height h exerts the same pressure',
      },
      info: [
        'R = 0.082057366 L atm mol⁻¹ K⁻¹ (exact, from the SI defining constants); Π comes out in atm when M is in mol L⁻¹.',
        '1 atm = 760 torr = 101 325 Pa. Water at 25.0 °C has density 997.0 kg m⁻³ (IAPWS); g = 9.80665 m s⁻².',
        'Π = iMRT uses molarity, so no density is needed when M is given (lesson 10.3).',
        'Osmotic pressures are large: 0.100 M glucose at 25 °C gives 2.45 atm, enough to hold up a column of water about 25 m tall.',
        'Body fluids contain about 0.29 mol of dissolved particles per kilogram of water; solutions with the same particle concentration are isotonic with cells.',
      ],
      teach: {
        semipermeableMembrane: ['semipermeable membrane', 'A membrane that lets solvent molecules pass but holds back solute particles, such as a cell membrane or a cellophane film for small solvents.'],
        osmosis: ['osmosis', 'The net flow of solvent through a semipermeable membrane from a less concentrated solution (or pure solvent) into a more concentrated one.'],
        osmoticPressure: ['osmotic pressure', 'The extra pressure that must be applied to a solution to stop osmosis from pure solvent across a semipermeable membrane: Π = iMRT for a dilute solution.'],
        reverseOsmosis: ['reverse osmosis', 'Driving solvent out of a solution through a semipermeable membrane by applying a pressure greater than the osmotic pressure; used to purify seawater.'],
      },
      needs: ['colligativeProperty', 'molarity', 'gasConstant', 'kelvin', 'diffusion', 'dynamicEquilibrium', 'freezingPointDepression', 'boilingPointElevation', 'vaporPressureLowering', 'molality', 'solute', 'solvent'],
      predict: {
        q: 'A tube is split by a membrane that passes water but not sugar. One arm holds pure water, the other a sugar solution, both filled to the same level. What happens over the next hour?',
        opts: [
          'Water flows into the sugar solution, and its level rises',
          'Sugar flows into the pure water until both sides are equal',
          'Water flows out of the sugar solution, and its level falls',
          'Nothing, because the levels start equal',
        ],
        a: 0,
      },
      explain: 'Water flows into the sugar solution. Water molecules cross the membrane both ways, but on the solution side part of the liquid touching the membrane is sugar, so fewer water molecules cross from that side. The net flow is into the solution, whose level rises until the extra pressure of the taller column balances the crossing rates. Sugar cannot cross at all.',
      worked: {
        q: 'A biochemist dissolves 0.500 g of a protein with a molar mass of 66 500 g mol⁻¹ in enough water to make 100.0 mL of solution at 25.0 °C. Find the osmotic pressure in torr, and the height of water it would support (water density 997.0 kg m⁻³).',
        steps: [
          'Amount: n = 0.500 g ÷ 66 500 g mol⁻¹ = 7.5188 × 10⁻⁶ mol; molarity M = 7.5188 × 10⁻⁶ mol ÷ 0.1000 L = 7.5188 × 10⁻⁵ M.',
          'Π = MRT = (7.5188 × 10⁻⁵ mol L⁻¹)(0.082057366 L atm mol⁻¹ K⁻¹)(298.15 K) = 1.8395 × 10⁻³ atm.',
          'In torr: 1.8395 × 10⁻³ atm × 760 torr/atm = 1.398 torr → 1.40 torr.',
          'Column height: Π = 1.8395 × 10⁻³ × 101 325 Pa = 186.39 Pa; h = Π ÷ (ρg) = 186.39 ÷ (997.0 × 9.80665) = 0.01906 m = 19.1 mm.',
        ],
        ans: 'Π = 1.40 torr, which holds up a 19.1 mm column of water: easily measured',
        val: 1.40, sf: 3,
        calc: () => (0.500 / 66500 / 0.1000) * (6.02214076e23 * 1.380649e-23 / 101.325) * 298.15 * 760,
      },
      try: {
        q: 'An intravenous solution is 0.250 M sucrose (a nonelectrolyte) at 20.0 °C. What is its osmotic pressure in atm? (R = 0.082057366 L atm mol⁻¹ K⁻¹)',
        val: 6.01, unit: 'atm', sf: 3,
        calc: () => 0.250 * (6.02214076e23 * 1.380649e-23 / 101.325) * 293.15,
        hint: 'Convert 20.0 °C to kelvins, then Π = MRT with i = 1.',
      },
      obj: [
        'Explain osmosis with the rates of solvent molecules crossing a semipermeable membrane in each direction.',
        'Calculate an osmotic pressure with Π = iMRT, convert it to torr, and find the column of water it supports.',
        'Explain reverse osmosis as applying more than the osmotic pressure.',
        'Explain why osmotic pressure is the best colligative property for finding the molar mass of a large molecule.',
      ],
      forward: [],
      traps: [
        'Using the temperature in °C instead of kelvins.',
        'Using molality where Π = iMRT asks for molarity (nearly equal only for dilute aqueous solutions).',
        'Thinking solute moves through the membrane; only the solvent crosses.',
        'Getting the direction wrong: net flow is from pure solvent (or the more dilute solution) into the more concentrated one.',
        'Forgetting that Π is the pressure needed to stop osmosis, not a pressure the solution exerts on its own.',
      ],
      ask: [
        'Why do red blood cells burst in pure water but not in 0.9% saline?',
        'Why must reverse-osmosis plants for seawater push at many atmospheres?',
        'Why would the freezing-point depression of the protein solution in the worked example be almost impossible to measure?',
      ],
      sections: [
        {
          title: 'Two-way traffic at the membrane',
          body: [
            'Water molecules strike the membrane from both sides and some pass through. From pure water every molecule that arrives is water; from the solution some arrivals are solute particles that bounce back. More water crosses into the solution than out of it, and the solution side fills up.',
            'Raising the pressure on the solution side pushes its water molecules through faster. At one particular extra pressure, Π, the two rates match and the net flow stops. In an open tube the rising column of solution supplies that pressure itself, so the levels settle with a height difference h = Π/(ρg).',
          ],
        },
        {
          title: 'The most sensitive colligative property',
          body: [
            'For the protein solution of the worked example (about 7.5 × 10⁻⁵ mol kg⁻¹), the vapor pressure falls by only 3.2 × 10⁻⁵ torr, the boiling point rises by 3.9 × 10⁻⁵ °C, and the freezing point drops by 1.4 × 10⁻⁴ °C. All three are far too small to measure well. The osmotic pressure, 1.40 torr or 19.1 mm of water, is easy to read. That is why osmotic pressure is used to find the molar masses of proteins and polymers (lesson 11.9).',
            'Reverse osmosis turns the effect around. Seawater, with about 1.1 mol of dissolved particles per liter, has an osmotic pressure near 27 atm; pumps push it against a membrane at higher pressure still, and fresh water comes out on the other side.',
          ],
        },
      ],
      tables: [
        {
          title: 'The four colligative properties of the worked example’s protein solution',
          head: ['Property', 'Size', 'Measurable?'],
          rows: [
            ['Vapor-pressure lowering at 25.0 °C', '3.2 × 10⁻⁵ torr', 'No'],
            ['Boiling-point elevation', '3.9 × 10⁻⁵ °C', 'No'],
            ['Freezing-point depression', '1.4 × 10⁻⁴ °C', 'Barely'],
            ['Osmotic pressure at 25.0 °C', '1.40 torr (19.1 mm of water)', 'Yes'],
          ],
          source: 'Calculated here for 0.500 g of protein (66 500 g mol⁻¹) in 100.0 mL of solution, taking the water as 99.70 g (100.0 mL at 0.9970 g mL⁻¹; the protein’s own volume neglected), so m = 7.54 × 10⁻⁵ mol kg⁻¹. Kb = 0.512 and Kf = 1.86 °C kg mol⁻¹; water’s vapor pressure 23.7756 torr (IAPWS).',
          notes: ['Each property is proportional to the number of solute particles; only the osmotic pressure is large enough to measure precisely.'],
        },
      ],
      examples: [
        {
          q: 'What pressure must be applied to 0.300 M aqueous glucose at 25.0 °C, separated from pure water by a semipermeable membrane, to stop osmosis?',
          steps: [
            'The pressure needed is the osmotic pressure.',
            'Π = MRT = (0.300 mol L⁻¹)(0.082057366 L atm mol⁻¹ K⁻¹)(298.15 K) = 7.34 atm.',
          ],
          ans: '7.34 atm; any larger pressure drives reverse osmosis',
          val: 7.34, sf: 3,
          calc: () => 0.300 * (6.02214076e23 * 1.380649e-23 / 101.325) * 298.15,
          meaning: 'A solution with about the particle concentration of body fluids already needs over 7 atm to stop osmosis.',
        },
      ],
      misconceptions: [
        { wrong: 'In osmosis the dissolved substance moves through the membrane until both sides are equal.', right: 'Only the solvent crosses a semipermeable membrane; it flows toward the more concentrated solution.' },
        { wrong: 'A solution “has” an osmotic pressure pushing outward, like a gas.', right: 'Π is the extra pressure needed on the solution to stop solvent flowing in from pure solvent.' },
      ],
      practice: [
        {
          q: 'A red blood cell is placed in pure water. What happens?',
          opts: [
            'Water flows into the cell, which swells and may burst',
            'Water flows out of the cell, which shrinks',
            'Salts flow out of the cell until both sides are equal',
            'Nothing, because the cell membrane is semipermeable',
          ],
          a: 0,
          why: [
            'Correct: the cell’s contents are the more concentrated solution, so water enters by osmosis.',
            'Wrong: that happens in a solution more concentrated than the cell’s contents.',
            'Wrong: the membrane holds back most dissolved ions; water is what moves.',
            'Wrong: a semipermeable membrane is exactly what makes osmosis happen.',
          ],
          explain: 'Water moves from the more dilute side (pure water) into the more concentrated side (the cell).',
        },
        {
          q: 'What is the osmotic pressure, in atm, of 0.0100 M glucose at body temperature, 37.0 °C?',
          val: 0.255, unit: 'atm', sf: 3,
          calc: () => 0.0100 * (6.02214076e23 * 1.380649e-23 / 101.325) * 310.15,
          hint: 'T = 37.0 + 273.15 = 310.15 K; Π = MRT.',
          explain: 'Π = (0.0100)(0.082057)(310.15) = 0.2545 atm, which is 0.255 atm to 3 significant figures; 0.2545 atm × 760 torr/atm is about 193 torr. Convert the unrounded value: 0.255 × 760 would give 194 torr.',
        },
        {
          q: 'Why is osmotic pressure, rather than freezing-point depression, used to find the molar mass of a protein?',
          opts: [
            'The few protein molecules give a measurable osmotic pressure but a freezing-point change too small to measure',
            'Proteins do not lower the freezing point of water at all',
            'Osmotic pressure does not depend on the number of dissolved particles',
            'Freezing would change the protein’s molar mass',
          ],
          a: 0,
          why: [
            'Correct: for the same solution Π can be about 19 mm of water while ΔTf is about 10⁻⁴ °C.',
            'Wrong: they do, but by a tiny amount.',
            'Wrong: osmotic pressure is colligative too.',
            'Wrong: a molar mass does not change on freezing.',
          ],
          explain: 'All colligative properties count particles, but osmotic pressure gives by far the largest signal per particle.',
        },
      ],
      summary: [
        'A semipermeable membrane passes solvent but not solute; solvent flows from the more dilute side into the more concentrated one (osmosis).',
        'The osmotic pressure is the extra pressure that stops osmosis: Π = iMRT, with molarity and kelvins.',
        'Pressing harder than Π drives solvent out of the solution: reverse osmosis.',
        'Osmotic pressure is the most sensitive colligative property, which makes it the method for large molecules.',
      ],
    },

    {
      id: '11.8',
      title: 'Electrolytes and the van ’t Hoff factor',
      head: 'Osmotic coefficients, apparent van ’t Hoff factors, and interionic attractions',
      classify: {
        ap: [], content: 'college-extension',
        skills: [
          { skill: '5.F', evidence: 'worked, try, examples, practice: effective particle factors i = νφ and apparent factors from measured freezing points' },
          { skill: '4.C', evidence: 'idea, sections, model: attractions between ions in solution (particulate) make a salt behave as fewer particles than its formula suggests (macroscopic)' },
          { skill: '5.D', evidence: 'model, tables: reading measured and evaluated factors against molality for salts of different charge type' },
        ],
      },
      figure: 'Interactive electrolyte explorer: choose sodium chloride, calcium chloride, magnesium sulfate, or acetic acid, predict how many particles each formula unit really acts as, then step through molalities from 0.001 to 2 mol kg⁻¹ and read the effective particle factor from evaluated NIST data, each value marked with where it comes from',
      why: 'Salt melts ice better than sugar because each formula unit of NaCl gives two ions. But measurements show that 0.1 mol kg⁻¹ NaCl acts as only about 1.87 particles per formula unit, and magnesium sulfate as barely more than 1. Attractions between the ions, the same attractions between charges that set lattice energy (lesson 3.1), explain the difference.',
      idea: [
        'An electrolyte splits into ions, so a colligative property counts more particles than the number of formula units. Each formula unit gives ν ions: 2 for NaCl, 3 for CaCl₂. In very dilute solution the colligative effect is ν times that of a nonelectrolyte, so all the equations gain a factor i: ΔTf = iKf·m, ΔTb = iKb·m, Π = iMRT.',
        'In real solutions i is less than ν. Each ion is surrounded, on average, by more ions of opposite charge than of the same charge (an ionic atmosphere), and highly charged ions such as Mg²⁺ and SO₄²⁻ also stay close together as ion pairs. Both make the solvent behave as if fewer free particles were present. The measured ratio is the osmotic coefficient φ, and the effective factor is i = νφ. At high molality, ions also bind water in their hydration shells, which can push φ above 1.',
      ],
      eq: {
        sym: '$$i = \\nu\\,\\phi \\qquad \\Delta T_\\text{f} = i\\,K_\\text{f}\\,m \\qquad i_\\text{app} = \\dfrac{\\Delta T_\\text{f,obs}}{K_\\text{f}\\,m} \\qquad i_\\text{weak} \\approx 1 + (\\nu - 1)\\,\\alpha$$',
        words: 'the effective particle factor of a strong electrolyte is the number of ions per formula unit times its osmotic coefficient; an apparent factor is found from a measured freezing point; for a weak electrolyte, i depends on the fraction α that ionizes',
      },
      info: [
        'φ for NaCl and CaCl₂ at 25 °C are NIST evaluations (Hamer and Wu, 1972; Staples and Nuttall, 1977). MgSO₄ comes from the evaluated model of Archer and Rard (1998); the isopiestic measurements in Table 1 of the Miladinović–Rard report agree with it within 0.004 (its Table 4 compares them). It is marked “evaluated (model)”.',
        'φ depends on temperature: at 1.0 mol kg⁻¹, NaCl has φ = 0.9157 at 273 K but 0.9371 at 298 K (Archer, 1992). A factor found from a freezing point (about 273 K) need not equal one found at 25 °C.',
        'Acetic acid is a weak electrolyte: with Ka = 1.8 × 10⁻⁵, a 0.100 mol kg⁻¹ solution is 1.33% ionized, so i = 1 + α = 1.013.',
        'i < ν for a strong electrolyte does not mean that a fixed fraction of the salt fails to dissolve or forms neutral pairs; long-range attractions lower φ even with no pairs at all.',
      ],
      teach: {
        vantHoffFactor: ['van ’t Hoff factor (i)', 'The factor i in ΔTf = iKf·m, ΔTb = iKb·m and Π = iMRT: the effective number of dissolved particles per formula unit of solute. It is 1 for a nonelectrolyte and below ν for a dilute strong electrolyte.'],
        osmoticCoefficient: ['osmotic coefficient (φ)', 'The ratio of a solution’s measured colligative effect to that expected if every ion acted independently; i = νφ, where ν is the number of ions per formula unit.'],
        ionicAtmosphere: ['ionic atmosphere', 'The surplus of oppositely charged ions that surrounds each ion in solution on average; it lowers the ion’s effective activity and the osmotic coefficient.'],
      },
      needs: ['freezingPointDepression', 'osmoticPressure', 'colligativeProperty', 'strongElectrolyte', 'weakElectrolyte', 'nonelectrolyte', 'dissociation', 'percentIonization', 'acidConstant', 'ionDipole', 'activity', 'molality'],
      predict: {
        q: 'Calcium chloride gives three ions per formula unit. In a 0.100 mol kg⁻¹ aqueous solution at 25 °C, how many particles does each formula unit effectively act as?',
        opts: [
          'Fewer than 3, because attractions between the ions reduce their independent effect',
          'Exactly 3, because CaCl₂ is a strong electrolyte',
          'More than 3, because each ion also attracts water',
          'Exactly 1, because the formula unit stays together',
        ],
        a: 0,
      },
      explain: 'Fewer than 3: the evaluated data give φ = 0.8516, so i = 3 × 0.8516 = 2.555. CaCl₂ is fully dissolved, but each ion gathers a loose cloud of ions of the other charge, and that cloud makes the solvent act as if fewer free particles were present. Hydration can push i above ν, but only in much more concentrated solutions (above about 0.84 mol kg⁻¹ for CaCl₂).',
      worked: {
        q: 'At 0.100 mol kg⁻¹ and 25 °C, the evaluated osmotic coefficients are NaCl 0.933 (Hamer and Wu), CaCl₂ 0.8516 (Staples and Nuttall), and MgSO₄ 0.5954 (Archer and Rard model). With Ka = 1.8 × 10⁻⁵, CH₃COOH at this molality has α = 0.01333: 1.333% of its molecules split into ions. Find the effective factor i for each, and set it beside ν, the ions released per formula unit.',
        steps: [
          'NaCl: ν = 2, i = 2 × 0.933 = 1.866 (93% of 2).',
          'CaCl₂: ν = 3, i = 3 × 0.8516 = 2.555 (85% of 3).',
          'MgSO₄: ν = 2, i = 2 × 0.5954 = 1.191 (60% of 2): with charges of 2+ and 2−, Mg²⁺ and SO₄²⁻ pull on each other hard enough that some even pair up.',
          'Acetic acid: i = 1 + α = 1 + 0.01333 = 1.013, since only about 1 molecule in 75 splits into ions.',
        ],
        ans: 'i = 1.866 (NaCl), 2.555 (CaCl₂), 1.191 (MgSO₄), and 1.013 (CH₃COOH); every strong electrolyte acts as fewer than ν particles, most of all the 2:2 salt',
        val: 2.555, sf: 4,
        calc: () => 3 * 0.8516,
      },
      try: {
        q: 'Measured data (Gibbard and Fong, 1975): an aqueous CaCl₂ solution of molality 0.1129 mol kg⁻¹ freezes 0.5406 °C below pure water. Taking Kf = 1.86 °C kg mol⁻¹, what value of i do these measurements give?',
        val: 2.57, unit: '', sf: 3,
        calc: () => 0.5406 / (1.86 * 0.1129),
        hint: 'Rearrange ΔTf = iKf·m: i = ΔTf ÷ (Kf·m).',
      },
      obj: [
        'Use ΔTf = iKf·m, ΔTb = iKb·m, and Π = iMRT for electrolytes.',
        'Explain why the effective factor of a strong electrolyte is less than the number of ions per formula unit, and why it falls most for highly charged ions.',
        'Find an apparent van ’t Hoff factor from a measured freezing point.',
        'Distinguish a strong electrolyte’s osmotic coefficient from a weak electrolyte’s degree of ionization.',
        'Recognize that osmotic coefficients depend on temperature and, at high molality, can exceed 1.',
      ],
      forward: [],
      traps: [
        'Using i = ν (the ideal count) for a real solution and expecting exact agreement.',
        'Reading i < ν as “part of the salt did not dissolve”.',
        'Turning ν − i into a percentage of ion pairs for a strong electrolyte; long-range attractions lower φ even without pairs.',
        'Using a factor measured at 25 °C for a freezing point near 0 °C without checking how much φ changes.',
        'Forgetting that a weak electrolyte’s i is close to 1, not to ν.',
      ],
      ask: [
        'Why does MgSO₄ fall much further below its ideal factor than NaCl?',
        'Why does calcium chloride melt ice at lower temperatures than sodium chloride?',
        'What could make the osmotic coefficient rise above 1 in a very concentrated solution?',
      ],
      sections: [
        {
          title: 'Ions are not independent',
          body: [
            'In a very dilute solution the ions are far apart and each acts as an independent particle, so i approaches ν. As the molality rises, each ion collects an atmosphere with a slight excess of opposite charge. That attraction lowers the solvent’s tendency to escape less than independent particles would: the osmotic coefficient falls below 1.',
            'The effect grows with the charges. For NaCl at 0.100 mol kg⁻¹, φ is 0.933; for CaCl₂ it is 0.8516; for MgSO₄, where both ions carry a charge of 2, it is only 0.5954, because the ions are attracted strongly enough to spend time as ion pairs as well.',
          ],
        },
        {
          title: 'Hydration and temperature',
          body: [
            'At high molality another effect appears. Ions hold water molecules tightly in their hydration shells, so less water is left free to act as solvent. The solution then behaves as if it were more concentrated, and φ can exceed 1: NaCl reaches φ = 1.045 at 3.0 mol kg⁻¹, and CaCl₂ has φ = 1.0444 at 1.0 mol kg⁻¹, so its factor (3.13) is larger than 3.',
            'Osmotic coefficients change with temperature. At 0.1 mol kg⁻¹ the NaCl values at 273 K and 298 K differ by less than 0.1%, but at 1.0 mol kg⁻¹ they differ by about 2%. A factor taken from a freezing point applies near 0 °C; one from an osmotic pressure at 25 °C applies there.',
          ],
        },
      ],
      tables: [
        {
          title: 'Effective particle factors i = νφ at 25 °C (molality basis)',
          head: ['m (mol kg⁻¹)', 'NaCl (ν = 2)', 'CaCl₂ (ν = 3)', 'MgSO₄ (ν = 2)'],
          rows: [
            ['0.001', '1.976', '2.887', '1.788'],
            ['0.010', '1.936', '2.723', '1.484'],
            ['0.100', '1.866', '2.555', '1.191'],
            ['0.500', '1.842', '2.740', '1.048'],
            ['1.000', '1.872', '3.133', '1.060'],
          ],
          source: 'φ from W. J. Hamer and Y.-C. Wu, J. Phys. Chem. Ref. Data 1, 1047 (1972), Table 16 (NaCl, evaluated); B. R. Staples and R. L. Nuttall, J. Phys. Chem. Ref. Data 6, 385 (1977), Table 26 (CaCl₂, evaluated); and the extended ion-interaction model of D. G. Archer and J. A. Rard (1998) with the parameters printed by J. A. Rard et al. (2008, OSTI 942037), Table 3 (MgSO₄, evaluated model). i = νφ calculated here.',
          notes: ['Every strong electrolyte here acts as fewer than ν particles in dilute solution; CaCl₂ passes 3 above about 0.84 mol kg⁻¹, where hydration dominates.'],
        },
        {
          title: 'Measured freezing points of aqueous CaCl₂ (near 273 K)',
          head: ['m (mol kg⁻¹)', 'ΔTf measured (°C)', '$i_\\text{app}$ = ΔTf ÷ (1.86 m)'],
          rows: [['0.02755', '0.1362', '2.66'], ['0.04930', '0.2394', '2.61'], ['0.11290', '0.5406', '2.57'], ['0.52900', '2.7323', '2.78']],
          source: 'H. F. Gibbard and S.-L. Fong (1975), as tabulated in B. R. Staples and R. L. Nuttall, J. Phys. Chem. Ref. Data 6, 385 (1977), Table 19 (measured); apparent factors calculated here with Kf = 1.86 °C kg mol⁻¹.',
          notes: ['The factor falls with molality, passes through a minimum near 0.1 mol kg⁻¹, then rises as hydration takes over.'],
        },
      ],
      examples: [
        {
          q: 'Estimate the freezing point of 0.100 mol kg⁻¹ aqueous NaCl, taking i = 1.866 from the 25 °C osmotic coefficient.',
          steps: [
            'ΔTf = iKf·m = (1.866)(1.86 °C kg mol⁻¹)(0.100 mol kg⁻¹) = 0.347 °C.',
            'Freezing point ≈ −0.347 °C. With the ideal i = 2 the estimate would be −0.372 °C, about 7% too low.',
            'At 0.1 mol kg⁻¹ φ barely changes between 25 °C and 0 °C (0.9322 and 0.9316 in Archer’s evaluation), so the 25 °C factor is a fair estimate here.',
          ],
          ans: 'About −0.347 °C',
          val: 0.347, sf: 3,
          calc: () => 1.866 * 1.86 * 0.100,
          meaning: 'The ideal count of ions overstates every colligative effect of a real electrolyte.',
        },
      ],
      misconceptions: [
        { wrong: 'A strong electrolyte always gives exactly ν particles per formula unit.', right: 'It dissolves completely, but attractions between ions make it act as fewer than ν particles; i = νφ.' },
        { wrong: 'If i = 1.866 for NaCl, then 13.4% of the NaCl stays as neutral pairs.', right: 'For a strong 1:1 electrolyte, i < ν comes mostly from the ionic atmosphere, not from a countable fraction of pairs.' },
      ],
      practice: [
        {
          q: 'Which 0.10 mol kg⁻¹ aqueous solution has the lowest freezing point?',
          opts: ['CaCl₂', 'NaCl', 'MgSO₄', 'Glucose'],
          a: 0,
          why: [
            'Correct: CaCl₂ has the largest effective factor (about 2.56), so the largest depression.',
            'Wrong: NaCl acts as about 1.87 particles, fewer than CaCl₂.',
            'Wrong: MgSO₄ acts as only about 1.19 particles, because its doubly charged ions attract strongly.',
            'Wrong: glucose is a nonelectrolyte, i = 1.',
          ],
          explain: 'At the same molality the depression follows i: CaCl₂ > NaCl > MgSO₄ > glucose.',
        },
        {
          q: 'Measured data (Gibbard and Fong, 1975): aqueous CaCl₂ of molality 0.0493 mol kg⁻¹ freezes 0.2394 °C below pure water. Find the apparent van ’t Hoff factor (Kf = 1.86 °C kg mol⁻¹).',
          val: 2.61, unit: '', sf: 3,
          calc: () => 0.2394 / (1.86 * 0.0493),
          hint: 'i = ΔTf ÷ (Kf·m).',
          explain: 'i = 0.2394 ÷ (1.86 × 0.0493) = 0.2394 ÷ 0.091698 = 2.61.',
        },
        {
          q: 'Why is the effective factor of MgSO₄ at 0.1 mol kg⁻¹ (about 1.19) so much further below 2 than that of NaCl (about 1.87)?',
          opts: [
            'Mg²⁺ and SO₄²⁻ carry double charges, so they attract each other far more strongly and spend time as ion pairs',
            'MgSO₄ is only slightly soluble at this molality',
            'MgSO₄ is a weak electrolyte like acetic acid',
            'Magnesium sulfate gives three ions per formula unit',
          ],
          a: 0,
          why: [
            'Correct: the attraction between ions grows with the product of their charges.',
            'Wrong: MgSO₄ dissolves completely at 0.1 mol kg⁻¹.',
            'Wrong: it is a strong electrolyte; the low factor comes from attractions between ions.',
            'Wrong: it gives two ions, Mg²⁺ and SO₄²⁻.',
          ],
          explain: 'Higher ionic charges mean stronger attractions between ions, a lower osmotic coefficient, and a smaller effective factor.',
        },
      ],
      summary: [
        'An electrolyte multiplies every colligative effect by its van ’t Hoff factor i: ΔTf = iKf·m, ΔTb = iKb·m, Π = iMRT.',
        'For a strong electrolyte i = νφ: attractions between ions make φ < 1 in dilute solution, most of all for highly charged ions.',
        'At high molality hydration can make φ > 1, and φ changes with temperature.',
        'A weak electrolyte has i ≈ 1 + (ν − 1)α, close to 1; apparent factors come straight from measured colligative properties.',
      ],
    },

    {
      id: '11.9',
      title: 'Finding molar mass from colligative properties',
      head: 'Freezing-point depression and osmometry, with uncertainty and experimental error',
      classify: {
        ap: [], content: 'college-extension',
        skills: [
          { skill: '5.F', evidence: 'worked, try, examples, practice: a molar mass from a freezing-point depression with its propagated uncertainty, and from an osmometry line' },
          { skill: '6.F', evidence: 'sections, model, practice: judging which experimental errors a straight-line fit removes and which it hides' },
          { skill: '5.D', evidence: 'model, tables: a depression–concentration line, its intercept and slope, and fits with and without an intercept' },
        ],
      },
      figure: 'Interactive molar-mass laboratory with synthetic data: measure the freezing-point depression of four solutions of an unknown in water, predict which way of calculating survives an error, then switch on a shared probe offset, a wrong reference temperature, a drifting reading, a gain error, or random scatter, and compare the molar mass from one point, from a line through the origin, and from a free straight-line fit',
      why: 'Every colligative property counts dissolved particles. Weigh out a known mass of an unknown compound, count its particles with a freezing point or an osmotic pressure, and the ratio is its molar mass. This lesson puts lessons 10.1 and 10.2 to work: an honest molar mass needs its uncertainty and a check for systematic errors.',
      idea: [
        'From ΔTf = Kf·m and m = (g solute ÷ M) ÷ kg solvent, the molar mass is M = Kf·g(solute) ÷ (ΔTf·kg(solvent)). The depression is the smallest and least precise quantity, so it controls the uncertainty: a solvent with a large Kf, such as cyclohexane, gives a larger ΔTf and a more precise M. For very large molecules, such as proteins and polymers, osmotic pressure is used instead: Π/(cRT) = 1/M at low concentration c (in g L⁻¹).',
        'A single measurement hides systematic errors; a series of concentrations exposes some of them. Plotting ΔTf against the mass of solute per kilogram of solvent gives a straight line through the origin of slope Kf/M. A shared offset on every reading cancels in ΔTf. A wrong reference temperature shifts every ΔTf by the same amount: a free straight-line fit (lesson 10.2) absorbs it in the intercept and keeps the right slope, while a fit forced through the origin does not. A drift or a gain error scales the line itself and needs a separate check.',
      ],
      eq: {
        sym: '$$M = \\dfrac{K_\\text{f}\\,g_\\text{solute}}{\\Delta T_\\text{f}\\,\\text{kg}_\\text{solvent}} \\qquad \\Delta T_\\text{f} = \\dfrac{K_\\text{f}}{M}\\,w \\qquad \\dfrac{\\Pi}{cRT} = \\dfrac{1}{M} + Bc$$',
        words: 'the molar mass from one freezing-point depression; the straight line of depression against w, grams of solute per kilogram of solvent, whose slope is Kf/M; and the osmometry line whose intercept at zero concentration is 1/M',
      },
      info: [
        'The data in this lesson’s worked examples, Try item, and model are synthetic: made up to teach the method, as in lessons 10.1 and 10.2.',
        'Uncertainties are standard uncertainties, combined in quadrature for a product and quotient (lesson 10.1); Kf is treated as exact here.',
        'A shared offset is one that affects the pure-solvent and the solution readings equally; it cancels in their difference.',
        'In osmometry, B is a second virial coefficient: it makes Π/(cRT) rise with concentration for a large molecule, so M is read from the intercept, not from one point.',
      ],
      teach: {
        cryoscopy: ['cryoscopy', 'Finding the molar mass (or the number of particles) of a dissolved substance from the freezing-point depression it causes.'],
        osmometry: ['osmometry', 'Finding the molar mass of a dissolved substance, usually a large molecule, from osmotic-pressure measurements extrapolated to zero concentration.'],
      },
      needs: ['freezingPointDepression', 'cryoscopicConstant', 'osmoticPressure', 'vantHoffFactor', 'molarMass', 'molality', 'quadrature', 'systematicError', 'randomError', 'leastSquaresLine', 'calibrationIntercept', 'fitOrigin', 'residualPlot'],
      predict: {
        q: 'A student’s digital probe reads 0.12 °C too high. The student records the solutions’ freezing points with it but takes the pure water’s freezing point as the textbook 0.00 °C instead of measuring it. Which calculation of the molar mass still gives the right answer?',
        opts: [
          'The slope of a free straight-line fit of ΔTf against concentration',
          'A single measurement at one concentration',
          'A straight-line fit forced through the origin',
          'None of them: the error spoils every method equally',
        ],
        a: 0,
      },
      explain: 'The free fit. Every calculated depression is 0.12 °C too small, a constant shift. A free straight line absorbs it in its intercept (−0.12 °C) and keeps the correct slope, Kf/M. A single point has nowhere to put the shift, and a line forced through the origin tilts to pass through zero, so both overestimate M. Measuring the pure solvent with the same probe would have removed the error altogether.',
      worked: {
        q: 'Synthetic data. 2.500 ± 0.002 g of an unknown nonelectrolyte is dissolved in 50.00 ± 0.05 g of water (standard uncertainties). One probe, which reads 0.12 °C high, gives +0.12 ± 0.01 °C for the pure water and −0.49 ± 0.01 °C for the solution. With Kf = 1.860 °C kg mol⁻¹ (taken as exact), find the molar mass and its standard uncertainty.',
        steps: [
          'Depression: ΔTf = 0.12 − (−0.49) = 0.61 °C. The probe’s offset is in both readings, so it cancels.',
          'Uncertainty of a difference: $u(\\Delta T_\\text{f}) = \\sqrt{0.01^2 + 0.01^2}$ = 0.0141 °C.',
          'M = Kf·g ÷ (ΔTf·kg) = (1.860)(2.500) ÷ (0.61 × 0.05000) = 152.46 g mol⁻¹.',
          'Relative uncertainties: solute 0.002/2.500 = 0.0008; water 0.05/50.00 = 0.0010; ΔTf 0.0141/0.61 = 0.0232. In quadrature: $\\sqrt{0.0008^2 + 0.0010^2 + 0.0232^2}$ = 0.0232, so u(M) = 152.46 × 0.0232 = 3.54 g mol⁻¹.',
          'The depression supplies 99.7% of the variance. Rounding the uncertainty to 1 significant figure and the value to match: M = 152 ± 4 g mol⁻¹.',
        ],
        ans: 'M = 152 ± 4 g mol⁻¹; almost all of the uncertainty comes from the 0.61 °C depression',
        val: 152, sf: 3,
        calc: () => (1.860 * 2.500) / ((0.12 + 0.49) * 0.05000),
      },
      try: {
        q: 'Synthetic data. Osmotic pressures of a polymer in a solvent at 25.0 °C give Π/(cRT) = 2.74, 2.98, 3.22, and 3.46 × 10⁻⁵ mol g⁻¹ at c = 2.0, 4.0, 6.0, and 8.0 g L⁻¹. A free straight-line fit has intercept 2.50 × 10⁻⁵ mol g⁻¹. What is the molar mass of the polymer, in g mol⁻¹?',
        val: 4.00e4, unit: 'g/mol', sf: 3,
        calc: () => { const c = [2.0, 4.0, 6.0, 8.0], y = [2.74e-5, 2.98e-5, 3.22e-5, 3.46e-5], cb = 5.0, yb = y.reduce((a, v) => a + v, 0) / 4; const m = c.reduce((a, v, k) => a + (v - cb) * (y[k] - yb), 0) / c.reduce((a, v) => a + (v - cb) ** 2, 0); return 1 / (yb - m * cb); },
        hint: 'At zero concentration Π/(cRT) = 1/M, so M is the reciprocal of the intercept.',
      },
      obj: [
        'Calculate a molar mass from a freezing-point depression or an osmotic pressure.',
        'Propagate standard uncertainties to the molar mass and identify the measurement that dominates.',
        'Explain why a free straight-line fit of a concentration series removes a constant error in ΔTf, but a fit through the origin and a single point do not.',
        'Recognize drift and gain errors, which a fit cannot detect, and the checks that catch them.',
        'Choose between cryoscopy and osmometry for a given molecule.',
      ],
      forward: [],
      traps: [
        'Using the mass of solution, or grams instead of kilograms, for the solvent.',
        'Reading the molar mass from the slope of the osmometry line instead of the reciprocal of its intercept.',
        'Assuming a straight line with a high R² is free of systematic error; drift and gain errors give perfect lines with the wrong slope.',
        'Forgetting that an electrolyte gives more particles than formula units (lesson 11.8), which halves or thirds the apparent molar mass.',
        'Reporting more significant figures than the uncertainty supports.',
      ],
      ask: [
        'Why is the freezing-point depression the least precise quantity in the worked example?',
        'How could re-measuring the pure solvent at the end of a run reveal a drifting probe?',
        'Why would a freezing-point method fail for a protein of molar mass 66 500 g mol⁻¹?',
      ],
      sections: [
        {
          title: 'Where the uncertainty comes from',
          body: [
            'A balance weighs a few grams to a thousandth of a gram, a relative uncertainty below 0.1%. Two thermometer readings, each ±0.01 °C, on a depression of 0.61 °C give a relative uncertainty of 2.3%. The depression therefore sets the precision of the molar mass, and the ways to improve it are a larger depression (more solute, or a solvent with a larger Kf) or a more precise thermometer.',
            'For a protein the depression would be about 10⁻⁴ °C, far too small; its osmotic pressure is easily measured. Osmometry has its own subtlety: Π/(cRT) rises with concentration, so the data are extrapolated to zero concentration with a straight line, and the intercept gives 1/M.',
          ],
        },
        {
          title: 'Errors a line can and cannot catch',
          body: [
            'With a series of solutions, plot ΔTf against w, the grams of solute per kilogram of solvent; the slope is Kf/M. If the pure-solvent reading is wrong (for example, a textbook 0.00 °C used with a probe that reads 0.12 °C high), every ΔTf is off by the same amount. The free fit shows it as an intercept of −0.12 °C, and its slope still gives 150.0 g mol⁻¹; a fit forced through the origin gives 178.8 g mol⁻¹ (+19.2%), and one point gives 198 g mol⁻¹.',
            'Other errors change the slope itself. A probe whose reading creeps up 0.020 °C per run, with the solutions measured in order of concentration, gives a perfect straight line through the origin but M = 163.2 g mol⁻¹: only re-measuring the pure solvent at the end, or measuring in random order, reveals it. A probe that stretches every temperature difference by 5% gives 142.9 g mol⁻¹, caught only by calibrating it at two known temperatures. Random scatter, unlike these, shows up in the residuals (lesson 10.2) and shrinks with more measurements.',
          ],
        },
      ],
      tables: [
        {
          title: 'Synthetic cryoscopy series (true M = 150.0 g mol⁻¹, Kf = 1.860 °C kg mol⁻¹): molar mass three ways',
          head: ['Error', 'One point, w = 40.0 g kg⁻¹ (g mol⁻¹)', 'Line through the origin (g mol⁻¹)', 'Free straight line (g mol⁻¹)'],
          rows: [
            ['None, or a shared probe offset', '150.0', '150.0', '150.0'],
            ['Wrong reference: 0.00 °C used, probe reads 0.12 °C high', '197.9', '178.8', '150.0'],
            ['Reading drifts up 0.020 °C per run', '163.2', '163.2', '163.2'],
            ['Probe stretches differences by 5% (gain)', '142.9', '142.9', '142.9'],
          ],
          source: 'Synthetic data made up for this lesson: w = 20.0, 40.0, 60.0, 80.0 g of solute per kg of water; ΔTf = Kf·w/M with each error applied; fits by least squares (lesson 10.2).',
          notes: ['The free fit removes a constant error in ΔTf, but nothing in the data reveals drift or gain errors: they need separate checks.'],
        },
      ],
      examples: [
        {
          q: 'Synthetic data. With the wrong-reference error of the table (calculated ΔTf = 0.128, 0.376, 0.624, and 0.872 °C at w = 20.0, 40.0, 60.0, and 80.0 g kg⁻¹), find the molar mass from a fit through the origin and from a free fit (Kf = 1.860 °C kg mol⁻¹).',
          steps: [
            'Through the origin: slope = Σwy ÷ Σw² = 124.8 ÷ 12 000 = 0.010400 °C kg g⁻¹, so M = 1.860 ÷ 0.010400 = 178.8 g mol⁻¹.',
            'Free fit: slope = 0.012400 °C kg g⁻¹ and intercept −0.1200 °C, so M = 1.860 ÷ 0.012400 = 150.0 g mol⁻¹.',
            'The intercept, −0.12 °C, is exactly the error in the reference temperature.',
          ],
          ans: '178.8 g mol⁻¹ (+19.2%) through the origin; 150.0 g mol⁻¹ from the free fit',
          val: 150.0, sf: 4,
          calc: () => { const w = [20, 40, 60, 80], y = [0.128, 0.376, 0.624, 0.872], wb = 50, yb = 0.5; const m = w.reduce((a, v, k) => a + (v - wb) * (y[k] - yb), 0) / w.reduce((a, v) => a + (v - wb) ** 2, 0); return 1.860 / m; },
          meaning: 'A free intercept lets a constant error show itself instead of distorting the slope.',
        },
      ],
      misconceptions: [
        { wrong: 'A straight line with R² = 1.000 proves the result is accurate.', right: 'Drift and gain errors give perfect straight lines with the wrong slope; accuracy needs independent checks.' },
        { wrong: 'Forcing the line through the origin is always right because ΔTf = 0 when no solute is present.', right: 'It is right only if the depressions have no constant error; otherwise the free fit is safer and its intercept reveals the error.' },
      ],
      practice: [
        {
          q: 'Synthetic data. 0.500 g of an unknown molecular compound dissolved in 25.0 g of cyclohexane (Kf = 20.4 °C kg mol⁻¹) lowers the freezing point by 1.60 °C. What is its molar mass, in g mol⁻¹?',
          val: 255, unit: 'g/mol', sf: 3,
          calc: () => (20.4 * 0.500) / (1.60 * 0.0250),
          hint: 'M = Kf·g(solute) ÷ (ΔTf·kg(solvent)), with 25.0 g = 0.0250 kg.',
          explain: 'M = (20.4)(0.500) ÷ (1.60 × 0.0250) = 10.2 ÷ 0.0400 = 255 g mol⁻¹.',
        },
        {
          q: 'Which experimental error does a free straight-line fit of ΔTf against concentration remove?',
          opts: [
            'A wrong pure-solvent reading that shifts every depression by the same amount',
            'A probe whose reading drifts steadily during the run',
            'A probe that exaggerates every temperature difference by 5%',
            'Weighing every sample on a balance that reads 1% high',
          ],
          a: 0,
          why: [
            'Correct: a constant shift moves the intercept, not the slope.',
            'Wrong: with the runs in order of concentration, drift changes the slope.',
            'Wrong: a gain error multiplies the slope.',
            'Wrong: a balance error scales every w, so it changes the slope too.',
          ],
          explain: 'Only errors that add the same amount to every depression end up in the intercept.',
        },
        {
          q: 'A student finds an apparent molar mass of 30 g mol⁻¹ for NaCl (58.44 g mol⁻¹) by freezing-point depression in water. What is the most likely reason?',
          opts: [
            'NaCl gives about two particles per formula unit, so treating it as a nonelectrolyte about halves the apparent molar mass',
            'The thermometer read too high',
            'NaCl is a weak electrolyte',
            'The freezing point of water was wrong',
          ],
          a: 0,
          why: [
            'Correct: with i ≈ 1.9, ΔTf is about 1.9 times that of a nonelectrolyte, and M = Kf·g/(ΔTf·kg) falls by the same factor.',
            'Wrong: a constant thermometer error would not produce this systematic halving.',
            'Wrong: NaCl is a strong electrolyte.',
            'Wrong: a wrong reference would give a different error, not about half.',
          ],
          explain: 'Colligative methods count particles; for an electrolyte divide by i to get formula units.',
        },
      ],
      summary: [
        'M = Kf·g(solute) ÷ (ΔTf·kg(solvent)); the depression dominates the uncertainty, so a large Kf helps.',
        'Osmometry suits large molecules: M is the reciprocal of the intercept of Π/(cRT) against c.',
        'A free straight-line fit of a concentration series removes a constant error in ΔTf; a fit through the origin and a single point do not.',
        'Drift and gain errors leave perfect lines with the wrong slope: re-measure the solvent, randomize the order, and calibrate the thermometer.',
      ],
    },
  ],
};
