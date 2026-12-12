// Part 9 — Molecular Orbital Theory (College Chemistry I pilot).
// Three original lessons (9.1–9.3) with one reusable interactive model (src/model-u9a.js, powered by src/mo.js).
// Every energy diagram is qualitative (order only, no invented orbital energies); spectroscopic ground-state
// checks reference K. P. Huber & G. Herzberg (1979) via the NIST Chemistry WebBook.

export default {
  id: 'u9',
  n: 9,
  title: 'Molecular Orbital Theory',
  exam: 'E9',
  blurb: 'How atomic orbitals combine across an entire molecule: wave-function phase and nodes, filling second-period MO diagrams with s–p mixing, explaining oxygen’s magnetism and ions, and reading frontier orbitals in carbon monoxide.',
  lessons: [
    {
      id: '9.1',
      title: 'Overlap, phase, and nodes',
      head: 'Atomic orbitals add in phase to bond and out of phase to oppose bonding',
      classify: {
        ap: [],
        content: 'college-extension',
      },
      figure: 'Interactive orbital-overlap explorer: compare 2s + 2s, head-on $2p_z + 2p_z$, and side-on $2p_x + 2p_x$ combinations in phase (bonding) and out of phase (antibonding), with distinct phase patterns, explicit + and − phase signs, and dashed internuclear nodal planes',
      why: 'Localized Lewis pairs and hybrid orbitals explain many molecular shapes, yet they treat each bond as isolated between two atoms and cannot explain why liquid oxygen sticks to a magnet or why a molecule can gain or lose an electron across its whole framework. Molecular orbital theory starts from the wave nature of electrons: when two atoms approach, their atomic orbitals overlap and combine into new orbitals that belong to the whole molecule.',
      idea: [
        'An atomic orbital is a standing electron wave, and like any wave it carries a mathematical sign called orbital phase (written + or −). Phase is not electric charge: an electron always has negative charge regardless of whether its wave function is positive or negative in a given region. What matters when two orbitals overlap is whether their signs match.',
        'Two atomic orbitals always combine to produce two molecular orbitals. Adding them in phase (same sign in the overlap region) causes constructive interference: electron density builds up between the nuclei, lowering energy to form a bonding molecular orbital (σ or π). Subtracting them out of phase (opposite signs in the overlap region) causes destructive interference: the wave cancels along an internuclear node between the nuclei, raising energy to form an antibonding molecular orbital (σ* or π*).',
      ],
      eq: {
        sym: '$$\\psi_{\\text{bond}} = c_1\\phi_A + c_2\\phi_B \\qquad \\psi_{\\text{anti}}^* = c_1\\phi_A - c_2\\phi_B$$',
        words: 'combining two atomic orbitals $\\phi_A$ and $\\phi_B$ yields one lower-energy bonding molecular orbital (in phase, no internuclear node) and one higher-energy antibonding molecular orbital (out of phase, one internuclear node); the total number of orbitals is conserved',
      },
      info: [
        'Orbital phase (+ or −) is the sign of the wave function ψ, never electric charge; electron probability density depends on ψ².',
        'Conservation of orbitals: combining N atomic orbitals always produces N molecular orbitals (two 2s AOs give one σ2s and one σ*2s; six 2p AOs give six 2p-derived MOs).',
        'Head-on overlap along the internuclear axis produces σ (bonding) and σ* (antibonding) MOs; electron density is symmetric around the bond axis.',
        'Side-on overlap of parallel 2p orbitals produces π (bonding) and π* (antibonding) MOs; both share a nodal plane containing the internuclear axis, and π* adds a perpendicular internuclear node.',
        'More nodal planes mean higher kinetic energy: every antibonding MO lies higher in energy than the parent atomic orbitals, while its bonding partner lies lower.',
      ],
      teach: {
        molecularOrbital: ['molecular orbital', 'A wave function (orbital) spread over an entire molecule, formed by combining atomic orbitals from the participating atoms and holding at most two electrons with opposite spins.'],
        orbitalPhase: ['orbital phase', 'The mathematical algebraic sign (+ or −) of a wave function in a region of space; phase governs constructive or destructive overlap and is distinct from electric charge.'],
        bondingMO: ['bonding molecular orbital', 'A molecular orbital formed by in-phase (constructive) overlap of atomic orbitals, placing increased electron density between the nuclei at lower energy than the separated atomic orbitals.'],
        antibondingMO: ['antibonding molecular orbital', 'A molecular orbital (marked with an asterisk, *) formed by out-of-phase (destructive) overlap of atomic orbitals, creating an internuclear node and lying higher in energy than the separated atomic orbitals.'],
        internuclearNode: ['internuclear node', 'A nodal plane perpendicular to the bond axis between two bonded nuclei where the wave function and electron density drop to zero.'],
      },
      needs: ['orbital', 'covalentBond', 'sigmaBond', 'piBond'],
      predict: {
        q: 'Two 2s atomic orbitals overlap out of phase (one + and one −) between two nuclei. What happens to the electron probability density midway between the nuclei?',
        opts: [
          'It drops to zero along a nodal plane between the nuclei',
          'It doubles because opposite signs attract like opposite charges',
          'It stays identical to two non-interacting atoms',
          'It shifts all electrons onto the positive-phase atom',
        ],
        a: 0,
      },
      explain: 'It drops to zero. Opposite orbital phases represent opposite wave-function signs, not opposite electric charges. Where + and − amplitudes of equal size meet midway between the nuclei, their sum is zero (ψ = 0), creating an internuclear node and an antibonding σ*2s orbital.',
      worked: {
        q: 'Two atoms approach along the z-axis. Count the total number of valence molecular orbitals formed from the two 2s orbitals and six 2p orbitals (three per atom), and identify how many internuclear nodes appear in π2p versus π*2p.',
        steps: [
          'Count the starting valence atomic orbitals: each atom brings one 2s orbital and three 2p orbitals ($2p_x$, $2p_y$, $2p_z$), giving 4 + 4 = 8 atomic orbitals.',
          'Apply conservation of orbitals: combining 8 atomic orbitals produces exactly 8 valence molecular orbitals (4 bonding and 4 antibonding).',
          'Inspect side-on $2p_x + 2p_x$ overlap in phase (π2p): the nodal plane containing the bond axis remains, while lobes of matching phase reinforce above and below the axis, giving 0 internuclear nodes.',
          'Inspect side-on $2p_x - 2p_x$ overlap out of phase (π*2p): opposite-phase lobes cancel midway between the nuclei, adding 1 perpendicular internuclear node (2 perpendicular nodal planes in total).',
        ],
        ans: '8 valence molecular orbitals in total; π2p has 0 internuclear nodes and π*2p has 1 internuclear node',
        val: 8,
        calc: () => 4 + 4,
      },
      try: {
        q: 'How many total molecular orbitals are formed when the six 2p atomic orbitals of two second-period atoms (three 2p orbitals on each atom) combine?',
        val: 6,
        unit: '',
        calc: () => 3 + 3,
        hint: 'Count every 2p atomic orbital on both atoms: the number of molecular orbitals formed always equals the number of atomic orbitals combined.',
      },
      obj: [
        'Distinguish orbital wave-function phase (+ or −) from electric charge.',
        'Contrast in-phase (constructive, bonding) and out-of-phase (destructive, antibonding) orbital combinations for 2s + 2s, head-on 2p + 2p, and side-on 2p + 2p.',
        'Count internuclear nodes and total nodal planes in σ2s, σ*2s, σ2p, σ*2p, π2p, and π*2p.',
        'Apply orbital conservation to count the molecular orbitals formed from a set of atomic orbitals.',
      ],
      forward: [],
      traps: [
        'Treating + and − phase labels as positive and negative electrical charges that attract each other.',
        'Assuming an antibonding orbital has no electrons or cannot exist unless occupied.',
        'Forgetting that π2p already has one nodal plane along the bond axis even though it has zero internuclear nodes.',
        'Thinking two atomic orbitals merge into a single molecular orbital instead of conserving the orbital count.',
      ],
      ask: [
        'Why would reversing the phase signs of both atomic orbitals simultaneously (+/+ to −/−) still produce the exact same bonding orbital?',
        'How can you tell from a printed black-and-white diagram whether an orbital is bonding or antibonding without color?',
        'Why does an antibonding orbital destabilize a bond by slightly more than its bonding partner stabilizes it?',
      ],
      sections: [
        {
          title: 'Phase is wave sign, not electric charge',
          body: [
            'Every atomic orbital is a three-dimensional standing wave ψ. Just as a vibrating guitar string rises above rest (+) on one side of a zero crossing and dips below rest (−) on the other, a 2p orbital has one positive-phase lobe and one negative-phase lobe separated by a nodal plane through the nucleus. Neither lobe is positively charged: an electron occupying either lobe still carries charge −e, and its probability density depends on ψ², which is positive everywhere except at a node.',
            'Because overall sign does not change ψ², flipping both atoms from (+/+) to (−/−) gives the exact same bonding density. Only the relative phase between overlapping lobes determines whether amplitudes add or cancel. In this book’s drawings, solid tint (+) and diagonal hatching (−) plus explicit +/− badges mark phase so the distinction never relies on color alone.',
          ],
        },
        {
          title: 'Bonding versus antibonding combinations',
          body: [
            'When two identical atomic orbitals overlap in phase, their amplitudes add in the region between the nuclei: $(\\phi_A + \\phi_B)^2 = \\phi_A^2 + \\phi_B^2 + 2\\phi_A\\phi_B$. That extra interference term $+2\\phi_A\\phi_B$ concentrates electron density between the two positively charged nuclei, shielding their repulsion and pulling both nuclei inward. The resulting bonding molecular orbital lies lower in energy than the separated atomic orbitals.',
            'When the same two atomic orbitals combine out of phase, their amplitudes subtract: $(\\phi_A - \\phi_B)^2 = \\phi_A^2 + \\phi_B^2 - 2\\phi_A\\phi_B$. Midway between the nuclei $\\phi_A = \\phi_B$, so the wave function passes through zero along an internuclear node. Electron density is pushed to the outer sides of the nuclei, exposing the nuclei to each other and raising the energy above the starting atomic orbitals.',
          ],
        },
        {
          title: 'Head-on σ and side-on π symmetry',
          body: [
            'Taking the bond line as the z-axis, two 2s orbitals or two $2p_z$ orbitals point directly toward each other. Head-on overlap creates cylindrical symmetry around the bond axis: rotating around the z-axis leaves the electron density unchanged. These are σ and σ* molecular orbitals. Notice that σ2p already inherits two atomic nodal planes passing through the nuclei (one on each $2p_z$), yet has zero internuclear nodes between them; σ*2p adds a third nodal plane right between the nuclei.',
            'The remaining $2p_x$ and $2p_y$ orbitals lie perpendicular to the bond axis and overlap side-on. In-phase side-on overlap produces a π2p orbital with density above and below (or in front of and behind) the bond axis and one nodal plane containing the bond axis itself. Out-of-phase side-on overlap produces π*2p, adding a perpendicular internuclear node between the nuclei so the orbital shows four lobes of alternating phase.',
          ],
        },
      ],
      tables: [
        {
          title: 'Valence molecular orbitals formed from second-period atomic orbitals',
          head: ['Atomic orbital pair', 'Overlap geometry', 'Bonding MO (internuclear nodes)', 'Antibonding MO (internuclear nodes)'],
          rows: [
            ['2s + 2s', 'Head-on (along bond axis)', 'σ2s (0 internuclear, 0 total)', 'σ*2s (1 internuclear, 1 total)'],
            ['$2p_z + 2p_z$', 'Head-on (along bond axis)', 'σ2p (0 internuclear, 2 total)', 'σ*2p (1 internuclear, 3 total)'],
            ['$2p_x + 2p_x$', 'Side-on (perpendicular)', '$\\pi_{2p_x}$ (0 internuclear, 1 total)', '$\\pi^*_{2p_x}$ (1 internuclear, 2 total)'],
            ['$2p_y + 2p_y$', 'Side-on (perpendicular)', '$\\pi_{2p_y}$ (0 internuclear, 1 total)', '$\\pi^*_{2p_y}$ (1 internuclear, 2 total)'],
          ],
          source: 'Standard linear combination of atomic orbitals (LCAO) symmetry classification for second-period diatomics (bond axis defined as z).',
          notes: [
            'Total nodal planes count both atomic nodal planes passing through nuclei and any new internuclear node between nuclei.',
            'Two $2p_x$ and two $2p_y$ combinations are identical in shape and energy, rotated 90° around the bond axis.',
          ],
        },
      ],
      examples: [
        {
          q: 'Compare the nodal planes of σ2p and σ*2p formed from two $2p_z$ orbitals aligned along the bond axis.',
          steps: [
            'Each isolated $2p_z$ atomic orbital has one planar node passing through its own nucleus.',
            'In the in-phase combination (σ2p), the two facing lobes have the same sign and merge into a central bonding lobe; the two atomic nodes at the nuclei remain, giving 0 internuclear nodes and 2 total nodal planes.',
            'In the out-of-phase combination (σ*2p), the facing lobes have opposite signs and cancel midway between the nuclei, adding 1 internuclear node for 3 total nodal planes.',
          ],
          ans: 'σ2p has 0 internuclear nodes (2 total); σ*2p has 1 internuclear node (3 total)',
          meaning: 'The extra internuclear node explains why σ*2p has higher energy and opposes bonding.',
        },
        {
          q: 'A student flips the phase signs on both atoms in an in-phase 2s + 2s combination so both circles are labeled (−) instead of (+). Does the orbital become antibonding?',
          steps: [
            'Check the relative phase in the overlap region: both lobes carry the same sign (− and −).',
            'Adding two negative amplitudes produces a larger negative amplitude, whose square ψ² still increases electron density between the nuclei.',
            'An overall sign flip (−ψ vs. +ψ) leaves ψ² and energy completely unchanged.',
          ],
          ans: 'No: it is still the exact same bonding σ2s molecular orbital',
          meaning: 'Only the relative phase between overlapping lobes distinguishes bonding from antibonding.',
        },
      ],
      misconceptions: [
        { wrong: 'A + lobe attracts a − lobe because opposite signs pull together.', right: 'Phase signs are wave amplitudes, not electrical charges. Matching signs (+/+ or −/−) constructively reinforce electron density between the nuclei; opposite signs (+/−) cancel to form an internuclear node.' },
        { wrong: 'Antibonding orbitals disappear when a bond forms.', right: 'Every pair of combining atomic orbitals always generates both a bonding MO and an antibonding MO, whether electrons occupy the antibonding MO or leave it empty.' },
        { wrong: 'A π bonding orbital has no nodal planes at all.', right: 'A π2p bonding orbital has one nodal plane containing the internuclear axis, inherited from the constituent 2p orbitals, but zero internuclear nodes between the nuclei.' },
      ],
      practice: [
        {
          q: 'In an orbital diagram, one lobe of a 2p orbital is shaded solid (+) and the other is hatched (−). What do the + and − symbols represent?',
          opts: [
            'The mathematical sign of the wave function in each region',
            'A positive nuclear charge on one side and a negative electron on the other',
            'A permanent electric dipole across a single atom',
            'Spin-up and spin-down electrons occupying the two lobes',
          ],
          a: 0,
          why: [
            'Correct: + and − mark wave-function phase, which controls constructive versus destructive interference.',
            'Wrong: the nucleus sits at the center node, and the electron carries negative charge everywhere.',
            'Wrong: a single isolated 2p orbital is symmetric in ψ² and has no dipole moment.',
            'Wrong: electron spin is an intrinsic quantum property, separate from spatial orbital phase.',
          ],
          explain: 'Orbital phase is the algebraic sign of the spatial wave function ψ. Electron density is proportional to ψ², so both + and − lobes hold negative electron density equally.',
        },
        {
          q: 'Which molecular orbital has one nodal plane along the internuclear axis AND one perpendicular internuclear nodal plane between the nuclei?',
          opts: ['π*2p', 'π2p', 'σ2p', 'σ*2s'],
          a: 0,
          why: [
            'Correct: π*2p keeps the axial nodal plane of the 2p orbitals and adds a perpendicular internuclear node from out-of-phase overlap.',
            'Wrong: π2p is in-phase side-on overlap, so it has no perpendicular internuclear node.',
            'Wrong: σ2p has cylindrical symmetry around the bond axis (no axial nodal plane) and no internuclear node.',
            'Wrong: σ*2s has one internuclear node, but no nodal plane along the bond axis.',
          ],
          explain: 'Out-of-phase side-on overlap of parallel 2p orbitals creates four alternating lobes separated by two perpendicular nodal planes: one along the bond axis and one midway between the nuclei.',
        },
        {
          q: 'How many total nodal planes does the σ*2p antibonding orbital have?',
          val: 3,
          unit: '',
          calc: () => 2 + 1,
          hint: 'Count the two atomic nodal planes passing through the two nuclei plus the new internuclear node midway between them.',
          explain: 'Each $2p_z$ orbital contributes one nodal plane through its nucleus (2 planes), and out-of-phase overlap creates 1 internuclear nodal plane between the nuclei, for 3 perpendicular nodal planes in total.',
        },
        {
          q: 'Two atoms each contribute their 1s, 2s, and three 2p orbitals (5 atomic orbitals per atom). How many total molecular orbitals are produced?',
          val: 10,
          unit: '',
          calc: () => 5 + 5,
          hint: 'Orbital count is conserved: total MOs equals the sum of all combining atomic orbitals.',
          explain: 'Combining 5 atomic orbitals from each atom (10 atomic orbitals in all) produces exactly 10 molecular orbitals: 5 bonding and 5 antibonding.',
        },
        {
          q: 'Why does electron occupancy in an antibonding molecular orbital weaken a bond?',
          opts: [
            'An internuclear node reduces electron density between the nuclei, leaving nuclear repulsion less shielded',
            'Antibonding electrons carry a positive charge that repels the nuclei',
            'Antibonding orbitals prevent the atoms from forming any bonding orbitals',
            'Electrons in antibonding orbitals leave the molecule immediately',
          ],
          a: 0,
          why: [
            'Correct: destructive interference pushes electron density away from the internuclear region and raises the energy.',
            'Wrong: every electron has charge −1 regardless of which orbital it occupies.',
            'Wrong: bonding and antibonding orbitals coexist; occupying antibonding MOs offsets bonding stabilization.',
            'Wrong: antibonding electrons remain bound to the molecule (for example, O₂ stably holds two electrons in π*2p).',
          ],
          explain: 'Destructive overlap places a node between the nuclei and concentrates electron density outside the bond region, which raises energy and opposes the stabilizing pull of bonding electrons.',
        },
      ],
      summary: [
        'Orbital phase (+ or −) is the sign of the electron wave function, never electrical charge.',
        'Combining N atomic orbitals always creates N molecular orbitals: in-phase overlap lowers energy (bonding, 0 internuclear nodes) and out-of-phase overlap raises energy (antibonding *, 1 internuclear node).',
        'Head-on overlap gives σ and σ* MOs symmetric around the bond axis; side-on 2p overlap gives π and π* MOs with an axial nodal plane.',
      ],
    },

    {
      id: '9.2',
      title: 'Fill the MO diagram',
      head: 'Electron counting, degenerate pi levels, s–p mixing, and bond order',
      classify: {
        ap: [],
        content: 'college-extension',
      },
      figure: 'Interactive MO builder: select B₂, C₂, N₂, O₂, F₂, or Ne₂, toggle between the s–p mixed (B₂–N₂) and unmixed (O₂–F₂) 2p orderings, place valence electrons with Pauli and Hund rules, and check valence count, bond order, and unpaired electrons',
      why: 'Once you know the shapes of the bonding and antibonding orbitals, you can stack them in qualitative energy order and fill them with a molecule’s valence electrons—just as you filled atomic subshells in lesson 2.10. That single diagram predicts bond order and unpaired electrons across the entire second period, including why B₂ has two unpaired electrons while N₂ has a triple bond and Ne₂ does not bond at all.',
      idea: [
        'To build an MO diagram for a homonuclear diatomic molecule (two identical atoms, such as B₂ through F₂), count the total valence (n = 2) electrons from both atoms and adjust for any ionic charge. The filled 1s core contributes two σ1s bonding and two σ*1s antibonding electrons, whose net bond order is zero, so the valence diagram tracks the eight n = 2 molecular orbitals. Fill levels from lowest to highest energy using the Aufbau principle, Pauli exclusion (at most two opposite-spin electrons per orbital), and Hund’s rule (one parallel-spin electron in each orbital of a degenerate π pair before pairing).',
        'Across the second period, the relative order of the bonding π2p pair and the bonding σ2p orbital changes between N₂ and O₂. In B₂, C₂, and N₂, the 2s and 2p atomic orbitals are relatively close in energy, so orbitals of the same σ symmetry interact strongly—a phenomenon called s–p mixing. That interaction lowers σ2s and pushes σ2p above the degenerate π2p pair. In O₂, F₂, and Ne₂, greater nuclear charge pulls the 2s orbital much lower than 2p, reducing s–p mixing so σ2p stays below π2p.',
      ],
      eq: {
        sym: '$$\\text{Bond order} = \\dfrac{n_{\\text{bonding}} - n_{\\text{antibonding}}}{2}$$',
        words: 'half the difference between the number of electrons in bonding MOs and antibonding MOs; bond order can be a whole number or a half-integer, and a bond order of 0 predicts no net covalent bond',
      },
      info: [
        'Valence electron count for a second-period diatomic: sum each atom’s n = 2 electrons (B = 3, C = 4, N = 5, O = 6, F = 7, Ne = 8), subtract +charge, or add |−charge|.',
        'B₂–N₂ qualitative energy order (strong s–p mixing): σ2s < σ*2s < π2p (2 orbitals) < σ2p < π*2p (2 orbitals) < σ*2p.',
        'O₂–Ne₂ qualitative energy order (weak s–p mixing): σ2s < σ*2s < σ2p < π2p (2 orbitals) < π*2p (2 orbitals) < σ*2p.',
        'Degenerate π2p and π*2p levels each hold 2 orbitals (4 electrons max). For 2 electrons in a degenerate pair, both (↿, ↿) and (⇂, ⇂) are valid, equivalent ground-state occupancies.',
        'Switching between the two 2p orderings changes the unpaired count of B₂ (2 unpaired with s–p mixing vs. 0 without it) and C₂, which provides direct experimental evidence for s–p mixing.',
      ],
      teach: {
        moDiagram: ['MO diagram', 'A qualitative energy-level diagram showing how atomic orbitals from the constituent atoms combine into molecular orbitals and how the molecule’s electrons populate those levels.'],
        homonuclearDiatomic: ['homonuclear diatomic', 'A two-atom molecule or ion made of two atoms of the same element, such as B₂, N₂, O₂, or F₂, whose starting atomic orbitals have identical energies.'],
        degenerateOrbitals: ['degenerate orbitals', 'Two or more orbitals that have the exact same energy, such as the $\\pi_{2p_x}$ and $\\pi_{2p_y}$ pair (or $\\pi^*_{2p_x}$ and $\\pi^*_{2p_y}$ pair) in a linear diatomic molecule.'],
        spMixing: ['s–p mixing', 'Interaction between σ molecular orbitals built from 2s and $2p_z$ atomic orbitals of the same symmetry when their energies are close; in B₂–N₂ it pushes σ2p above the degenerate π2p level.'],
      },
      needs: ['orbital', 'pauli', 'electronConfig', 'aufbau', 'hund', 'valenceElectron', 'coreElectron', 'sigmaBond', 'piBond', 'bondOrder', 'molecularOrbital', 'bondingMO', 'antibondingMO'],
      predict: {
        q: 'B₂ has 6 valence electrons and uses the s–p mixed ordering (σ2s < σ*2s < π2p < σ2p). After filling σ2s² and σ*2s², where do the last 2 valence electrons go?',
        opts: [
          'One in each of the two degenerate π2p orbitals with parallel spins',
          'Both paired together in σ2p',
          'Both paired together in one π2p orbital while the other stays empty',
          'One in π2p and one in σ2p',
        ],
        a: 0,
      },
      explain: 'Because s–p mixing places the degenerate π2p pair below σ2p in B₂, the 5th and 6th valence electrons enter π2p. By Hund’s rule they occupy the two separate π2p orbitals with parallel spins (↿, ↿ or ⇂, ⇂), giving 2 unpaired electrons and a bond order of 1.',
      worked: {
        q: 'Fill the valence MO diagram for diboron, B₂ (6 valence electrons), using the B₂–N₂ ordering. Determine its valence MO configuration, bond order, and number of unpaired electrons.',
        steps: [
          'Count valence electrons: each boron atom (2s² 2p¹) supplies 3 valence electrons, giving 3 + 3 = 6 valence electrons.',
          'Choose the B₂–N₂ ordering (s–p mixing puts π2p below σ2p): σ2s < σ*2s < π2p (degenerate pair) < σ2p < π*2p < σ*2p.',
          'Place the first 4 electrons in the two lowest levels: (σ2s)² (σ*2s)². Both levels are now full (2 bonding, 2 antibonding).',
          'Place the remaining 2 electrons into the degenerate π2p pair. By Hund’s rule, put one electron in each π2p orbital with parallel spins: (π2p)² with 2 unpaired electrons.',
          'Compute bond order: bonding electrons = 2 (in σ2s) + 2 (in π2p) = 4; antibonding electrons = 2 (in σ*2s). Bond order = (4 − 2) / 2 = 1.',
        ],
        ans: '(σ2s)² (σ*2s)² (π2p)²; bond order = 1; 2 unpaired electrons',
        val: 1,
        calc: () => (4 - 2) / 2,
      },
      try: {
        q: 'Dinitrogen, N₂, has 10 valence electrons and uses the B₂–N₂ ordering. Calculate the bond order of N₂ from its valence MO diagram.',
        val: 3,
        unit: '',
        calc: () => (8 - 2) / 2,
        hint: 'Fill 10 valence electrons into σ2s (2), σ*2s (2), π2p (4), and σ2p (2). That gives 8 bonding and 2 antibonding electrons.',
      },
      obj: [
        'Count valence electrons for second-period homonuclear diatomics (B₂ through Ne₂) and their ions.',
        'Fill an MO diagram obeying Aufbau, Pauli exclusion, and Hund’s rule, recognizing equivalent occupancies in degenerate π levels.',
        'Explain qualitatively how s–p mixing changes the ordering of σ2p and π2p between B₂–N₂ and O₂–F₂.',
        'Compute bond order and unpaired-electron counts from an MO diagram.',
      ],
      forward: [],
      traps: [
        'Using the O₂–F₂ ordering (σ2p below π2p) for B₂, which falsely predicts 0 unpaired electrons instead of 2.',
        'Pairing two electrons in one degenerate π orbital before half-filling both degenerate orbitals.',
        'Counting 1s core electrons in the valence diagram without putting 2 in σ1s and 2 in σ*1s, skewing the electron total.',
        'Forgetting to divide by 2 when calculating $\\text{bond order} = \\dfrac{n_{\\text{bonding}} - n_{\\text{antibonding}}}{2}$.',
      ],
      ask: [
        'Why does Ne₂ have a bond order of 0 even though it fills four bonding molecular orbitals?',
        'If two students draw B₂ with (↿, ↿) vs. (⇂, ⇂) in the π2p pair, why are both diagrams equally correct?',
        'Why does s–p mixing affect σ2s and σ2p strongly while leaving π2p and π*2p unmixed with 2s?',
      ],
      sections: [
        {
          title: 'Counting valence electrons and ignoring core cancellation',
          body: [
            'For second-period diatomics, each atom’s two 1s core electrons fill the lowest σ1s and σ*1s orbitals completely: (σ1s)² (σ*1s)². Because two bonding electrons and two antibonding electrons cancel exactly in (2 − 2) / 2 = 0, core shells do not change the bond order or unpaired-electron count. Standard valence MO diagrams therefore focus on the n = 2 valence electrons: 3 per B, 4 per C, 5 per N, 6 per O, 7 per F, and 8 per Ne.',
            'For a cation, subtract one electron per unit of positive charge; for an anion, add one electron per unit of negative charge. Checking the total valence electron count before placing a single arrow prevents the most common bookkeeping mistake.',
          ],
        },
        {
          title: 'Applying Pauli and Hund rules to degenerate π levels',
          body: [
            'The two side-on combinations $\\pi_{2p_x}$ and $\\pi_{2p_y}$ are perpendicular copies of the same interaction, so they are strictly degenerate orbitals—equal in energy. The same holds for the antibonding pair $\\pi^*_{2p_x}$ and $\\pi^*_{2p_y}$. Each individual orbital slot holds at most two electrons with opposite spins (Pauli exclusion), so a degenerate π level holds up to four electrons.',
            'When 2 electrons enter a degenerate π level (as in B₂’s π2p or O₂’s π*2p), Hund’s rule minimizes electron–electron repulsion by placing one electron in each orbital with parallel spins. Either (↿, ↿) or (⇂, ⇂) is a completely valid ground-state representation; likewise, 1 electron in a degenerate pair can sit in either orbital with spin ↿ or ⇂, and 3 electrons can pair in either orbital while the single electron occupies the partner.',
          ],
        },
        {
          title: 'Why the 2p ordering switches between N₂ and O₂: s–p mixing',
          body: [
            'Without interaction between 2s and 2p orbitals, head-on overlap ($2p_z + 2p_z$) is stronger than side-on overlap ($2p_x + 2p_x$), so σ2p lies below π2p. That simple unmixed order holds for O₂, F₂, and Ne₂.',
            'However, σ2s and σ2p share identical cylindrical σ symmetry around the bond axis, whereas 2s cannot mix with π orbitals because their symmetries do not match. Whenever two orbitals of the same symmetry lie close in energy, they mix and repel each other in energy: the lower one (σ2s) drops further, and the upper one (σ2p) rises. Across B, C, and N, the 2s–2p energy gap is small enough that this s–p mixing pushes σ2p above the π2p pair. Moving to O and F, higher effective nuclear charge stabilizes the more penetrating 2s orbital much more than 2p, widening the 2s–2p gap, weakening s–p mixing, and letting σ2p drop back below π2p.',
          ],
        },
        {
          title: 'Reading bond order across the second period',
          body: [
            'Applying BO = $(n_{\\text{bonding}} - n_{\\text{antibonding}})/2$ from B₂ to Ne₂ yields a smooth rise and fall: B₂ (1) → C₂ (2) → N₂ (3) → O₂ (2) → F₂ (1) → Ne₂ (0). From B₂ to N₂, every added electron enters a bonding orbital (π2p then σ2p), increasing bond order by 0.5 per electron. After N₂, all four valence bonding MOs are full, so every additional electron enters an antibonding orbital (π*2p then σ*2p), lowering bond order by 0.5 per electron until Ne₂ reaches 0.',
          ],
        },
      ],
      tables: [
        {
          title: 'Second-period homonuclear diatomics (B₂ through Ne₂) in the simplified valence MO model',
          head: ['Molecule', '2p ordering', 'Valence e⁻', 'Valence MO occupancy', 'Bond order', 'Unpaired e⁻'],
          rows: [
            ['B₂', 's–p mixed (π2p < σ2p)', '6', '(σ2s)² (σ*2s)² (π2p)²', '1', '2'],
            ['C₂', 's–p mixed (π2p < σ2p)', '8', '(σ2s)² (σ*2s)² (π2p)⁴', '2', '0'],
            ['N₂', 's–p mixed (π2p < σ2p)', '10', '(σ2s)² (σ*2s)² (π2p)⁴ (σ2p)²', '3', '0'],
            ['O₂', 'unmixed (σ2p < π2p)', '12', '(σ2s)² (σ*2s)² (σ2p)² (π2p)⁴ (π*2p)²', '2', '2'],
            ['F₂', 'unmixed (σ2p < π2p)', '14', '(σ2s)² (σ*2s)² (σ2p)² (π2p)⁴ (π*2p)⁴', '1', '0'],
            ['Ne₂', 'unmixed (σ2p < π2p)', '16', '(σ2s)² (σ*2s)² (σ2p)² (π2p)⁴ (π*2p)⁴ (σ*2p)²', '0', '0'],
          ],
          source: 'Simplified valence MO model; ground-state spin multiplicities verified against K. P. Huber & G. Herzberg (1979) via the NIST Chemistry WebBook.',
          notes: [
            'Energy order is qualitative only; vertical spacing is not to scale.',
            'Experimental spectroscopy confirms 2 unpaired electrons (triplet ground state) for both B₂ and O₂, and 0 unpaired electrons (singlet ground state) for C₂, N₂, and F₂.',
          ],
        },
      ],
      examples: [
        {
          q: 'Find the bond order and unpaired-electron count of dicarbon, C₂ (8 valence electrons), using the B₂–N₂ ordering.',
          steps: [
            'Count valence electrons: 4 + 4 = 8 valence electrons.',
            'Fill the B₂–N₂ ordering: (σ2s)² (σ*2s)² uses 4 electrons; the remaining 4 completely fill the degenerate π2p pair: (π2p)⁴.',
            'Bonding electrons = 2 + 4 = 6; antibonding electrons = 2. Bond order = (6 − 2) / 2 = 2.',
            'Every occupied orbital holds paired electrons, so there are 0 unpaired electrons.',
          ],
          ans: 'Bond order = 2, with 0 unpaired electrons (both net bonds are π bonds in this simplified diagram)',
          val: 2,
          calc: () => (6 - 2) / 2,
          meaning: 'Without s–p mixing, C₂ would wrongly be placed as (σ2p)² (π2p)² with 2 unpaired electrons.',
        },
        {
          q: 'Find the bond order and unpaired-electron count of difluorine, F₂ (14 valence electrons).',
          steps: [
            'Count valence electrons: 7 + 7 = 14 valence electrons.',
            'Fill the O₂–F₂ ordering: (σ2s)² (σ*2s)² (σ2p)² (π2p)⁴ (π*2p)⁴.',
            'Bonding electrons = 2 + 2 + 4 = 8; antibonding electrons = 2 + 4 = 6.',
            'Bond order = (8 − 6) / 2 = 1; all orbitals are paired, giving 0 unpaired electrons.',
          ],
          ans: 'Bond order = 1, with 0 unpaired electrons',
          val: 1,
          calc: () => (8 - 6) / 2,
        },
      ],
      misconceptions: [
        { wrong: 's–p mixing changes the order of the antibonding π*2p and σ*2p orbitals too.', right: 'In both B₂–N₂ and O₂–F₂, π*2p remains below σ*2p. Only the bonding σ2p and π2p levels swap positions.' },
        { wrong: 'Only (↿, ↿) is correct for two electrons in a degenerate π pair.', right: 'Spin-up and spin-down are equivalent in the absence of an external magnetic field, so (⇂, ⇂) is just as valid a ground-state configuration as (↿, ↿); what Hund’s rule forbids is pairing them in one slot or making them antiparallel (↿, ⇂).' },
        { wrong: 'A bond order of 2 in C₂ means one σ bond and one π bond, just like a typical Lewis double bond.', right: 'In C₂’s simplified valence MO diagram, σ2s and σ*2s cancel, leaving four bonding electrons in π2p—two π bonds and zero net σ bond.' },
      ],
      practice: [
        {
          q: 'What is the bond order of the dinitrogen cation, N₂⁺ (9 valence electrons)?',
          val: 2.5,
          unit: '',
          calc: () => (7 - 2) / 2,
          hint: 'N₂ has 10 valence electrons (8 bonding, 2 antibonding). Removing 1 electron from its highest occupied bonding orbital (σ2p) leaves 7 bonding and 2 antibonding electrons.',
          explain: 'N₂⁺ has 9 valence electrons: (σ2s)² (σ*2s)² (π2p)⁴ (σ2p)¹. That gives 7 bonding and 2 antibonding electrons, so BO = (7 − 2) / 2 = 2.5 (with 1 unpaired electron).',
        },
        {
          q: 'How many unpaired electrons does B₂ have in its ground state, and which feature of the MO diagram explains it?',
          opts: [
            '2 unpaired electrons, because s–p mixing puts the degenerate π2p level below σ2p',
            '0 unpaired electrons, because σ2p lies below π2p and holds both 2p electrons paired',
            '1 unpaired electron, because B₂ has an odd number of valence electrons',
            '4 unpaired electrons, spread across π2p and π*2p',
          ],
          a: 0,
          why: [
            'Correct: with π2p below σ2p, the 5th and 6th valence electrons occupy separate π2p orbitals with parallel spins.',
            'Wrong: that describes the unmixed ordering, which contradicts experiment for B₂.',
            'Wrong: two boron atoms supply 3 + 3 = 6 (an even number of) valence electrons.',
            'Wrong: B₂ has only 6 valence electrons; π*2p is completely empty.',
          ],
          explain: 'B₂ has 6 valence electrons: (σ2s)² (σ*2s)² (π2p)². Because s–p mixing lowers π2p below σ2p, Hund’s rule puts one electron in each degenerate π2p orbital, giving 2 unpaired electrons.',
        },
        {
          q: 'Calculate the bond order of Ne₂ (16 valence electrons) from the valence MO diagram.',
          val: 0,
          unit: '',
          calc: () => (8 - 8) / 2,
          hint: 'All 8 valence MOs are completely filled: 8 bonding electrons and 8 antibonding electrons.',
          explain: 'Ne₂ fills every n = 2 MO: (σ2s)² (σ*2s)² (σ2p)² (π2p)⁴ (π*2p)⁴ (σ*2p)². With 8 bonding and 8 antibonding electrons, BO = (8 − 8) / 2 = 0, predicting no covalent bond.',
        },
        {
          q: 'Which two placements of 2 electrons in the degenerate π2p pair are BOTH valid ground-state occupancies?',
          opts: [
            '(↿, ↿) and (⇂, ⇂)',
            '(↿, ↿) and (↿⇂, empty)',
            '(↿, ⇂) and (⇂, ↿)',
            '(↿⇂, empty) and (empty, ↿⇂)',
          ],
          a: 0,
          why: [
            'Correct: both place one electron in each degenerate orbital with parallel spins, obeying Hund’s rule.',
            'Wrong: (↿⇂, empty) pairs electrons early in one orbital, violating Hund’s rule.',
            'Wrong: (↿, ⇂) has antiparallel spins in separate degenerate orbitals, violating Hund’s rule.',
            'Wrong: both pair the electrons in a single orbital before half-filling the degenerate level.',
          ],
          explain: 'Hund’s rule requires degenerate orbitals to be half-filled with parallel spins before pairing. Because up and down are equivalent spin axes without a field, (↿, ↿) and (⇂, ⇂) are equivalent ground states.',
        },
        {
          q: 'Why does the σ2p orbital drop below π2p when moving from N₂ to O₂?',
          opts: [
            'Greater nuclear charge widens the 2s–2p energy gap in O₂, weakening s–p mixing',
            'Oxygen atoms have no 2s electrons to mix with 2p',
            'O₂ forms only σ bonds and has no π molecular orbitals',
            'Antibonding π*2p electrons push π2p above σ2p',
          ],
          a: 0,
          why: [
            'Correct: as $Z_{\\text{eff}}$ increases across the period, the more penetrating 2s orbital drops faster than 2p, reducing s–p mixing.',
            'Wrong: oxygen atoms have filled 2s² orbitals just like nitrogen.',
            'Wrong: O₂ has both π2p and π*2p orbitals formed from $2p_x$ and $2p_y$.',
            'Wrong: the ordering change arises from the 2s–2p energy separation on the atoms, not from π*2p occupancy.',
          ],
          explain: 'Increasing effective nuclear charge stabilizes 2s more strongly than 2p. In O and F the 2s–2p gap is wide enough that s–p mixing is weak, keeping σ2p below π2p.',
        },
        {
          q: 'What is the bond order of the dinitrogen anion, N₂⁻ (11 valence electrons)?',
          val: 2.5,
          unit: '',
          calc: () => (8 - 3) / 2,
          hint: 'Adding an 11th valence electron to N₂ places it in the lowest empty orbital, π*2p (antibonding).',
          explain: 'N₂⁻ adds one electron into antibonding π*2p: (σ2s)² (σ*2s)² (π2p)⁴ (σ2p)² (π*2p)¹. That gives 8 bonding and 3 antibonding electrons, so BO = (8 − 3) / 2 = 2.5.',
        },
      ],
      summary: [
        'Count n = 2 valence electrons (adjusting for charge), fill MOs bottom-up with Pauli and Hund rules, and compute BO = $(n_{\\text{bonding}} - n_{\\text{antibonding}})/2$.',
        's–p mixing places π2p below σ2p for B₂–N₂; a wider 2s–2p gap keeps σ2p below π2p for O₂–Ne₂.',
        'In degenerate π levels, equivalent parallel-spin placements (such as ↿, ↿ and ⇂, ⇂) represent the same ground state.',
      ],
    },

    {
      id: '9.3',
      title: 'Explain magnetism and compare ions',
      head: 'O₂ and its ions, heteronuclear CO, HOMO and LUMO, and model limits',
      classify: {
        ap: [],
        content: 'college-extension',
      },
      figure: 'Interactive MO builder: compare O₂⁺, O₂, O₂⁻, and O₂²⁻ to trace how π*2p occupancy governs bond order and magnetism, and inspect heteronuclear CO with its HOMO and LUMO',
      why: 'Pour liquid oxygen between the poles of a strong magnet and it hangs suspended in midair—a dramatic behavior that the Lewis double-bond structure :Ö=Ö: completely fails to predict because every electron in the Lewis picture is paired. Molecular orbital theory solves that puzzle effortlessly, predicts how oxygen’s bond changes across O₂⁺, O₂, O₂⁻, and O₂²⁻, and introduces the frontier orbitals (HOMO and LUMO) that govern chemical reactivity.',
      idea: [
        'A substance with one or more unpaired electrons is paramagnetic (pulled into a magnetic field); one with all electrons paired is diamagnetic (weakly repelled). In O₂ (12 valence electrons, O₂–F₂ ordering), the first 10 electrons fill σ2s, σ*2s, σ2p, and π2p, leaving the last 2 electrons to enter the degenerate antibonding π*2p pair with parallel spins. That single result explains both O₂’s bond order of 2 and its 2 unpaired electrons. Removing or adding electrons in π*2p moves cleanly through O₂⁺ (BO 2.5, 1 unpaired), O₂ (BO 2, 2 unpaired), O₂⁻ (BO 1.5, 1 unpaired), and O₂²⁻ (BO 1, 0 unpaired).',
        'In a heteronuclear diatomic such as carbon monoxide (CO, 10 valence electrons, isoelectronic with N₂), the more electronegative atom (O) starts with lower-energy atomic orbitals than C. Bonding MOs lie closer in energy to oxygen’s AOs and carry greater amplitude on O, while antibonding MOs lie closer to carbon’s AOs and carry greater amplitude on C. The highest occupied molecular orbital (HOMO) and lowest unoccupied molecular orbital (LUMO)—the frontier orbitals—control how a molecule donates or accepts electrons: in CO, s–p mixing makes the HOMO a carbon-rich σ orbital (3σ) and the LUMO the carbon-weighted π*2p pair.',
      ],
      eq: {
        sym: '$$\\ce{O2+}\\;(\\text{BO }2.5)\\;\\to\\;\\ce{O2}\\;(\\text{BO }2)\\;\\to\\;\\ce{O2-}\\;(\\text{BO }1.5)\\;\\to\\;\\ce{O2^2-}\\;(\\text{BO }1)$$',
        words: 'adding one electron at each step across the oxygen series populates an antibonding π*2p orbital, lowering the bond order by 0.5, weakening and lengthening the O–O bond, and stepping the unpaired-electron count from 1 → 2 → 1 → 0',
      },
      info: [
        'Paramagnetic = at least 1 unpaired electron (attracted into a magnetic field); diamagnetic = 0 unpaired electrons (weakly repelled).',
        'Oxygen series (all use O₂–F₂ ordering): O₂⁺ = 11 val e⁻, BO 2.5, 1 unpaired; O₂ = 12 val e⁻, BO 2, 2 unpaired; O₂⁻ = 13 val e⁻, BO 1.5, 1 unpaired; O₂²⁻ = 14 val e⁻, BO 1, 0 unpaired.',
        'Higher bond order correlates with shorter, stronger bonds: gas-phase $r_e$ increases from O₂⁺ (111.6 pm) to O₂ (120.8 pm) to O₂⁻ (~133–135 pm), and peroxide O₂²⁻ in ionic solids sits near 149 pm.',
        'HOMO = highest occupied molecular orbital (most accessible electrons to donate or ionize); LUMO = lowest unoccupied molecular orbital (lowest empty orbital to accept electrons).',
        'In heteronuclear CO (10 valence e⁻, BO = 3, diamagnetic), O’s lower AO energies polarize bonding MOs toward O and antibonding MOs toward C; strong s–p mixing puts the HOMO (3σ) mainly on carbon, explaining why CO coordinates to metals through C rather than O.',
      ],
      teach: {
        paramagnetic: ['paramagnetic', 'Attracted into an external magnetic field because the atom, ion, or molecule contains one or more unpaired electrons.'],
        diamagnetic: ['diamagnetic', 'Weakly repelled by an external magnetic field because all of its electrons are spin-paired (zero unpaired electrons).'],
        heteronuclearDiatomic: ['heteronuclear diatomic', 'A two-atom molecule or ion made of two different elements, such as CO, whose starting atomic orbitals sit at unequal energies because of different nuclear charges.'],
        homo: ['HOMO', 'Highest Occupied Molecular Orbital: the highest-energy molecular orbital that contains electrons in the ground state, governing electron donation and ionization.'],
        lumo: ['LUMO', 'Lowest Unoccupied Molecular Orbital: the lowest-energy molecular orbital that can accept additional electrons (either completely empty or only partially filled).'],
      },
      needs: ['pauli', 'hund', 'valenceElectron', 'lewisStructure', 'octetRule', 'polarBond', 'bondOrder', 'bondLength', 'bondEnthalpy', 'moDiagram', 'degenerateOrbitals', 'spMixing'],
      predict: {
        q: 'When neutral O₂ gains one electron to become the superoxide ion O₂⁻, what happens to the O–O bond order and bond length?',
        opts: [
          'Bond order decreases from 2 to 1.5, so the bond becomes weaker and longer',
          'Bond order increases from 2 to 2.5, so the bond becomes stronger and shorter',
          'Bond order stays 2 because the extra electron becomes a nonbonding lone pair',
          'Bond order drops to 0 and the molecule dissociates immediately',
        ],
        a: 0,
      },
      explain: 'In O₂, the degenerate π*2p antibonding level is half-filled (2 electrons). The 13th valence electron enters one of those antibonding π*2p orbitals, increasing $n_{\\text{antibonding}}$ from 4 to 5 and lowering the bond order from 2 to (8 − 5) / 2 = 1.5, which weakens and lengthens the O–O bond.',
      worked: {
        q: 'Rank O₂⁺, O₂, O₂⁻, and O₂²⁻ from shortest to longest O–O bond using their valence MO diagrams, and state which species are paramagnetic and which are diamagnetic.',
        steps: [
          'Count valence electrons: O₂⁺ has 11, O₂ has 12, O₂⁻ has 13, and O₂²⁻ has 14. All four share the same 10-electron core below π*2p: (σ2s)² (σ*2s)² (σ2p)² (π2p)⁴ (8 bonding, 2 antibonding).',
          'Place the remaining electrons into the degenerate antibonding π*2p level using Hund’s rule: O₂⁺ gets (π*2p)¹ (1 unpaired); O₂ gets (π*2p)² (2 unpaired); O₂⁻ gets (π*2p)³ (1 unpaired); O₂²⁻ gets (π*2p)⁴ (0 unpaired).',
          'Compute bond orders with BO = $(8 - n_{\\text{anti}})/2$: O₂⁺ = (8 − 3)/2 = 2.5; O₂ = (8 − 4)/2 = 2; O₂⁻ = (8 − 5)/2 = 1.5; O₂²⁻ = (8 − 6)/2 = 1.',
          'Order from highest bond order (shortest bond) to lowest bond order (longest bond): O₂⁺ < O₂ < O₂⁻ < O₂²⁻.',
          'Identify magnetism from unpaired counts: O₂⁺ (1), O₂ (2), and O₂⁻ (1) are paramagnetic; only O₂²⁻ (0) is diamagnetic.',
        ],
        ans: 'Shortest to longest: O₂⁺ (BO 2.5, para) < O₂ (BO 2, para) < O₂⁻ (BO 1.5, para) < O₂²⁻ (BO 1, dia)',
        val: 2.5,
        calc: () => (8 - 3) / 2,
      },
      try: {
        q: 'What is the bond order of the superoxide ion, O₂⁻ (13 valence electrons)?',
        val: 1.5,
        unit: '',
        calc: () => (8 - 5) / 2,
        hint: 'O₂⁻ places 8 electrons in bonding MOs and 5 electrons in antibonding MOs (2 in σ*2s and 3 in π*2p).',
      },
      obj: [
        'Explain why O₂ is paramagnetic from its MO diagram while its Lewis structure predicts paired electrons.',
        'Compare bond order, relative bond length, and magnetism across O₂⁺, O₂, O₂⁻, and O₂²⁻.',
        'Interpret a qualitative heteronuclear MO diagram (CO), including asymmetric orbital weighting and HOMO/LUMO.',
        'State what the simplified MO diagram predicts reliably and where its assumptions break down.',
      ],
      forward: [],
      traps: [
        'Assuming removing an electron from any molecule always weakens its bond (removing an antibonding electron from O₂ to make O₂⁺ strengthens the bond!).',
        'Thinking O₂⁻ is diamagnetic because it gained an electron; 13 is odd, leaving 1 unpaired electron in π*2p.',
        'Expecting carbon monoxide’s HOMO to be localized mainly on the more electronegative oxygen atom instead of carbon.',
        'Treating the qualitative vertical spacing on a textbook MO diagram as measured ionization energies.',
      ],
      ask: [
        'Why does ionizing N₂ to N₂⁺ weaken the bond while ionizing O₂ to O₂⁺ strengthens the bond?',
        'In CO, bonding π electrons sit closer to oxygen yet the molecule has a tiny dipole moment slightly toward carbon. How does the carbon-rich 3σ HOMO help explain that?',
        'Why is O₂²⁻ stable inside solid Na₂O₂ or BaO₂ even though an isolated gas-phase O₂²⁻ ion ejects an electron?',
      ],
      sections: [
        {
          title: 'Why O₂ is paramagnetic—and why Lewis theory misses it',
          body: [
            'The standard Lewis structure of O₂ pairs all 12 valence electrons into a double bond and four lone pairs, predicting zero unpaired electrons. Yet experiment shows that O₂ is strongly paramagnetic: liquid O₂ clings between the poles of a magnet, and spectroscopy confirms a triplet ground state with two unpaired electrons.',
            'In the valence MO diagram of O₂ (O₂–F₂ ordering), 10 electrons fill σ2s, σ*2s, σ2p, and π2p. The 11th and 12th electrons enter the degenerate π*2p antibonding pair. Hund’s rule places one electron in each π*2p orbital with parallel spins, yielding both a bond order of (8 − 4) / 2 = 2 and 2 unpaired electrons. Molecular orbital theory does not discard the double bond; it explains why that double bond carries two unpaired antibonding spins.',
          ],
        },
        {
          title: 'Comparing the oxygen ions: antibonding occupancy in action',
          body: [
            'The oxygen family O₂⁺, O₂, O₂⁻, and O₂²⁻ offers a clean test of antibonding orbitals because every step adds or removes an electron in the same π*2p level. Ionizing O₂ to dioxygenyl (O₂⁺) removes an antibonding electron, raising bond order from 2 to 2.5 and shortening the experimental gas-phase bond length from 120.8 pm to 111.6 pm.',
            'Conversely, reducing O₂ to superoxide (O₂⁻) and peroxide (O₂²⁻) adds antibonding electrons, stepping the bond order down to 1.5 and 1.0 while stretching the bond to ~133–135 pm (O₂⁻) and ~149 pm in solid peroxide salts (O₂²⁻). Notice the magnetism pattern as well: O₂⁺ (1 unpaired), O₂ (2 unpaired), and O₂⁻ (1 unpaired) are all paramagnetic; only when the 14th valence electron fills π*2p completely in O₂²⁻ does the ion become diamagnetic.',
          ],
        },
        {
          title: 'Heteronuclear CO and frontier orbitals (HOMO and LUMO)',
          body: [
            'In carbon monoxide (CO, 10 valence electrons), oxygen has a higher nuclear charge than carbon, so oxygen’s 2s and 2p atomic orbitals start lower in energy than carbon’s. Whenever two atomic orbitals of unequal energy combine, the lower-energy bonding MO resembles the lower-energy atomic orbital (here oxygen), while the higher-energy antibonding MO resembles the higher-energy atomic orbital (here carbon).',
            'CO is isoelectronic with N₂ and shares a bond order of 3 and 0 unpaired electrons (diamagnetic). However, unequal atomic energies plus strong s–p mixing on carbon give CO a distinctive frontier pair: its HOMO (3σ) is largely localized on carbon (pointing outward as a carbon lone pair), and its LUMO is the degenerate π*2p pair (2π*), also weighted more heavily on carbon. That pair of frontier orbitals explains why CO binds strongly to hemoglobin iron and transition-metal catalysts through its carbon atom—donating from its carbon-rich HOMO while accepting metal electron density into its π* LUMO.',
          ],
        },
        {
          title: 'What the simplified MO diagram predicts—and where its assumptions matter',
          body: [
            'Within second-period diatomics, the qualitative MO model reliably predicts bond order trends, relative bond lengths and strengths across isoelectronic/ion series, ground-state magnetism (B₂, N₂, O₂ and its ions, F₂, CO), and the dominant frontier-orbital symmetry for donor/acceptor chemistry.',
            'Its assumptions matter whenever quantitative energies, strong electron correlation, or environmental effects dominate. First, vertical spacing in a qualitative MO diagram is not a quantitative ionization-energy spectrum—photoelectron measurements are needed for real orbital energies. Second, independent-electron filling ignores multi-configuration effects (for instance, C₂’s diamagnetic singlet ground state sits only slightly below an excited triplet state, so its bonding has richer character than a single configuration shows). Third, gas-phase MO diagrams omit crystal lattices and solvents: isolated O₂²⁻ spontaneously loses an electron in vacuum, yet peroxide ions are completely stable in solid Na₂O₂ and BaO₂. Finally, polyatomic molecules require delocalized multi-center MOs rather than simple two-atom diagrams.',
          ],
        },
      ],
      tables: [
        {
          title: 'The oxygen series: MO predictions compared with experimental bond lengths',
          head: ['Species', 'Valence e⁻', 'π*2p occupancy', 'Bond order', 'Unpaired e⁻ (magnetism)', 'Experimental $r_e$ (pm)'],
          rows: [
            ['O₂⁺ (dioxygenyl)', '11', '(π*2p)¹', '2.5', '1 (paramagnetic)', '111.6 (gas)'],
            ['O₂ (dioxygen)', '12', '(π*2p)²', '2', '2 (paramagnetic)', '120.8 (gas)'],
            ['O₂⁻ (superoxide)', '13', '(π*2p)³', '1.5', '1 (paramagnetic)', '~133–135 (gas / salts)'],
            ['O₂²⁻ (peroxide)', '14', '(π*2p)⁴', '1', '0 (diamagnetic)', '~149 (ionic solids)'],
          ],
          source: 'Gas-phase spectroscopic equilibrium bond lengths for O₂⁺, O₂, and O₂⁻ from K. P. Huber & G. Herzberg, Constants of Diatomic Molecules (1979) via the NIST Chemistry WebBook; peroxide O₂²⁻ distance from crystalline peroxide salts (free gas-phase O₂²⁻ is unbound).',
          notes: [
            'Every species in the series shares (σ2s)² (σ*2s)² (σ2p)² (π2p)⁴ below π*2p.',
            'Bond order falls smoothly by 0.5 per added π*2p electron while experimental bond length increases monotonically.',
          ],
        },
      ],
      examples: [
        {
          q: 'Compare the effect of removing one valence electron from N₂ (forming N₂⁺) versus from O₂ (forming O₂⁺).',
          steps: [
            'In N₂ (10 valence e⁻), the HOMO is the bonding σ2p orbital. Removing 1 electron lowers bonding electrons from 8 to 7, so bond order drops from 3 to 2.5 and the bond weakens and lengthens.',
            'In O₂ (12 valence e⁻), the HOMO is the antibonding π*2p level. Removing 1 electron lowers antibonding electrons from 4 to 3, so bond order rises from 2 to 2.5 and the bond strengthens and shortens.',
          ],
          ans: 'N₂ → N₂⁺ weakens the bond (BO 3 → 2.5); O₂ → O₂⁺ strengthens the bond (BO 2 → 2.5)',
          meaning: 'Whether ionization strengthens or weakens a bond depends entirely on whether the HOMO is antibonding or bonding.',
        },
        {
          q: 'Identify the bond order, magnetism, HOMO, and LUMO of carbon monoxide (CO, 10 valence electrons).',
          steps: [
            'Count valence electrons: C (4) + O (6) = 10 valence electrons.',
            'Fill CO’s qualitative levels: (1σ)² (2σ)² (1π)⁴ (3σ)² → 8 bonding-like (or net bonding) minus 2 antibonding-like electrons gives bond order = 3, with 0 unpaired electrons (diamagnetic).',
            'Read the frontier orbitals: the highest occupied orbital is 3σ (carbon-rich HOMO), and the lowest empty level is the degenerate 2π* (π*2p) pair (carbon-weighted LUMO).',
          ],
          ans: 'BO = 3, diamagnetic (0 unpaired), HOMO = 3σ (C-rich), LUMO = 2π* (π*2p)',
          val: 3,
          calc: () => (8 - 2) / 2,
        },
      ],
      misconceptions: [
        { wrong: 'Ionizing any molecule removes a bonding electron and weakens the bond.', right: 'When the HOMO is antibonding—as in O₂ or F₂—removing an electron raises the bond order and shortens the bond.' },
        { wrong: 'A molecule with an even number of electrons is always diamagnetic.', right: 'Both B₂ (6 valence e⁻) and O₂ (12 valence e⁻) have even electron counts yet are paramagnetic because Hund’s rule places two electrons unpaired in a degenerate π or π* pair.' },
        { wrong: 'In CO, oxygen is more electronegative so oxygen must dominate every orbital, including the HOMO and LUMO.', right: 'Lower-energy bonding MOs (1σ, 1π) are weighted toward oxygen, whereas higher-energy frontier MOs (3σ HOMO and 2π* LUMO) have their larger amplitude on carbon.' },
      ],
      practice: [
        {
          q: 'Which statement accurately explains why O₂ is paramagnetic using its MO diagram?',
          opts: [
            'Its last two valence electrons occupy the two degenerate π*2p orbitals singly with parallel spins',
            'O₂ has an odd number of valence electrons, leaving one electron unpaired',
            'Its σ2p orbital holds only one electron while π2p holds three',
            'Its two 2s orbitals fail to overlap, leaving unpaired atomic electrons',
          ],
          a: 0,
          why: [
            'Correct: with 12 valence electrons, O₂ places 2 electrons in the degenerate π*2p pair with parallel spins by Hund’s rule.',
            'Wrong: O₂ has 6 + 6 = 12 (an even number of) valence electrons.',
            'Wrong: both σ2p (2 e⁻) and π2p (4 e⁻) are completely filled in ground-state O₂.',
            'Wrong: the 2s orbitals form filled σ2s² and σ*2s² molecular orbitals.',
          ],
          explain: 'In O₂’s valence MO diagram, 10 electrons fill σ2s, σ*2s, σ2p, and π2p. The remaining 2 electrons enter the degenerate π*2p pair with parallel spins, producing 2 unpaired electrons (paramagnetic) and bond order 2.',
        },
        {
          q: 'Calculate the bond order of the peroxide ion, O₂²⁻ (14 valence electrons).',
          val: 1,
          unit: '',
          calc: () => (8 - 6) / 2,
          hint: 'O₂²⁻ fills π*2p completely (4 electrons), giving 8 bonding and 6 antibonding valence electrons.',
          explain: 'With 14 valence electrons, O₂²⁻ has (σ2s)² (σ*2s)² (σ2p)² (π2p)⁴ (π*2p)⁴: 8 bonding and 6 antibonding electrons, so BO = (8 − 6) / 2 = 1 and 0 unpaired electrons (diamagnetic).',
        },
        {
          q: 'Which species in the oxygen series has the shortest O–O bond?',
          opts: ['O₂⁺', 'O₂', 'O₂⁻', 'O₂²⁻'],
          a: 0,
          why: [
            'Correct: O₂⁺ has the highest bond order (2.5) and fewest antibonding π*2p electrons (1), giving the shortest bond (111.6 pm).',
            'Wrong: O₂ has bond order 2 (120.8 pm), longer than O₂⁺.',
            'Wrong: O₂⁻ has bond order 1.5 (~133–135 pm), longer than O₂.',
            'Wrong: O₂²⁻ has bond order 1 (~149 pm in solids), the longest in the series.',
          ],
          explain: 'Removing an antibonding π*2p electron from O₂ raises the bond order to 2.5 in O₂⁺, pulling the oxygen nuclei closer together than in O₂, O₂⁻, or O₂²⁻.',
        },
        {
          q: 'In heteronuclear CO, why do the bonding 1π molecular orbitals carry more electron density on oxygen while the antibonding 2π* LUMO carries more density on carbon?',
          opts: [
            'Oxygen’s 2p atomic orbitals start lower in energy (closer to 1π), while carbon’s 2p orbitals start higher in energy (closer to 2π*)',
            'Carbon has more valence electrons than oxygen',
            'Oxygen cannot form antibonding orbitals',
            'Electrons always move toward whichever atom has the smaller nuclear charge in bonding orbitals',
          ],
          a: 0,
          why: [
            'Correct: an MO mixes more heavily with whichever starting atomic orbital lies closer to it in energy.',
            'Wrong: oxygen has 6 valence electrons while carbon has 4.',
            'Wrong: both atoms contribute to both bonding and antibonding MOs, just with unequal weights.',
            'Wrong: bonding orbitals are weighted toward the more electronegative atom (larger $Z_{\\text{eff}}$, lower AO energy).',
          ],
          explain: 'In heteronuclear combinations, the bonding MO sits closer in energy to the lower-energy AO (oxygen) and takes more oxygen character; the antibonding MO sits closer to the higher-energy AO (carbon) and takes more carbon character.',
        },
        {
          q: 'How many unpaired electrons does O₂⁺ (11 valence electrons) have?',
          val: 1,
          unit: '',
          calc: () => 1,
          hint: 'Ten valence electrons fill σ2s through π2p completely; the 11th sits alone in π*2p.',
          explain: 'O₂⁺ has configuration (σ2s)² (σ*2s)² (σ2p)² (π2p)⁴ (π*2p)¹, leaving 1 unpaired electron in π*2p (paramagnetic).',
        },
        {
          q: 'Which limitation applies to the simplified qualitative MO diagram taught in this unit?',
          opts: [
            'Vertical level spacing is qualitative rather than measured orbital energies, and solid-state effects (such as stabilizing O₂²⁻) are omitted',
            'It cannot predict whether O₂ is paramagnetic or diamagnetic',
            'It only works for ions and fails for neutral molecules',
            'It violates the Pauli exclusion principle in degenerate π orbitals',
          ],
          a: 0,
          why: [
            'Correct: the diagram captures qualitative ordering, bond order, and spin counts, not exact energies, electron correlation, or lattice stabilization.',
            'Wrong: predicting O₂’s paramagnetism is one of the model’s signature successes.',
            'Wrong: it works for both neutral diatomics (B₂–F₂, CO) and ions (O₂⁺, O₂⁻, O₂²⁻, N₂⁺).',
            'Wrong: every orbital slot strictly obeys the Pauli exclusion principle (at most two opposite-spin electrons).',
          ],
          explain: 'The simplified MO diagram is a qualitative independent-electron model: it predicts ordering, bond orders, and spin states accurately for second-period diatomics, while quantitative orbital energies, electron correlation, and lattice/solvent stabilization require fuller quantum treatments.',
        },
      ],
      summary: [
        'O₂ is paramagnetic (2 unpaired electrons) because its last two valence electrons half-fill the degenerate π*2p pair with parallel spins.',
        'Across O₂⁺ (BO 2.5, 1 unpaired) → O₂ (BO 2, 2 unpaired) → O₂⁻ (BO 1.5, 1 unpaired) → O₂²⁻ (BO 1, 0 unpaired), adding antibonding π*2p electrons decreases bond order and lengthens the bond.',
        'In heteronuclear CO (BO 3, diamagnetic), lower-energy O atomic orbitals weight bonding MOs toward O and antibonding MOs toward C; the HOMO is carbon-rich 3σ and the LUMO is 2π*.',
        'Simplified MO diagrams give qualitative energy order and reliable bond-order/magnetism trends, while exact orbital energies, electron correlation, and solid-state stabilization lie beyond the basic picture.',
      ],
    },
  ],
};
