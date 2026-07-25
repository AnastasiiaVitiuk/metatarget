import type { Target, PathwayGraph } from "@/lib/types"

export interface DiseaseDataset {
  key: string
  disease: string
  aliases: string[]
  diseaseContext: string
  targets: Target[]
  graph: PathwayGraph
}

/* ------------------------------------------------------------------ */
/* 1. Primary Mitochondrial Disease — OXPHOS / NAD+ / biogenesis       */
/* ------------------------------------------------------------------ */

const mitochondrialDisease: DiseaseDataset = {
  key: "mitochondrial-disease",
  disease: "Primary Mitochondrial Dysfunction (OXPHOS deficiency)",
  aliases: [
    "mitochondrial disease",
    "mitochondrial dysfunction",
    "oxphos",
    "oxidative phosphorylation",
    "melas",
    "mito",
    "respiratory chain",
    "complex i deficiency",
    "electron transport chain",
  ],
  diseaseContext:
    "Primary mitochondrial disorders impair oxidative phosphorylation, collapsing cellular ATP output and NAD+/NADH balance while accumulating reactive oxygen species. Therapeutic strategy centers on boosting NAD+ salvage, restoring mitochondrial quality control (mitophagy/biogenesis), and enhancing residual respiratory-chain flux rather than replacing individual complex subunits.",
  targets: [
    {
      gene: "NAMPT",
      protein: "Nicotinamide phosphoribosyltransferase",
      uniprot: "P43490",
      score: 86,
      associationScore: 0.79,
      druggability: 0.74,
      safety: 0.6,
      tractability: "Small molecule (activator; well-defined pocket)",
      expression: "Ubiquitous; rate-limiting in the NAD+ salvage pathway",
      pathways: [
        { source: "KEGG", name: "Nicotinate and nicotinamide metabolism", id: "hsa00760" },
        { source: "Reactome", name: "Nicotinamide salvaging", id: "R-HSA-197264" },
        { source: "Human-GEM", name: "NAMPT reaction (MAR08653)", id: "MAR08653" },
      ],
      summary:
        "NAMPT is the rate-limiting enzyme of the NAD+ salvage pathway. Restoring the NAD+ pool rescues sirtuin and complex-I-dependent flux, a central node in mitochondrial disease where NAD+/NADH ratios collapse.",
      mechanism:
        "Catalyzes nicotinamide + PRPP → nicotinamide mononucleotide (NMN), the committed step of NAD+ regeneration. Enzymatic activation (or NMN/NR precursor supply) raises mitochondrial NAD+, re-energizing SIRT3 and the respiratory chain.",
      reasoningFactors: [
        {
          label: "Rate-limiting NAD+ salvage node",
          weight: 0.3,
          direction: "supports",
          detail: "Directly sets the ceiling on the NAD+ pool that OXPHOS depends on.",
        },
        {
          label: "Precursor clinical precedent (NR/NMN)",
          weight: 0.24,
          direction: "supports",
          detail: "NAD+ precursors improve respiratory-chain function in patient-derived models.",
        },
        {
          label: "Restores SIRT3 deacetylase activity",
          weight: 0.2,
          direction: "supports",
          detail: "Higher NAD+ reactivates the downstream mitochondrial deacetylase axis.",
        },
        {
          label: "Bidirectional dosing window",
          weight: 0.14,
          direction: "cautions",
          detail: "NAMPT inhibitors are cytotoxic; activation must avoid overshoot.",
        },
        {
          label: "Systemic expression",
          weight: 0.12,
          direction: "cautions",
          detail: "Ubiquitous role raises off-tissue considerations.",
        },
      ],
      evidence: [
        {
          source: "OpenTargets",
          id: "ENSG00000105835",
          title: "NAMPT–mitochondrial disorder association",
          detail: "Association score 0.79 across metabolic and expression datasets.",
          strength: 0.79,
        },
        {
          source: "PubMed",
          id: "27508062",
          title: "NAD+ repletion improves mitochondrial myopathy",
          detail: "NR boosts NAD+ and respiratory-chain biogenesis in mouse models.",
          strength: 0.88,
          year: 2016,
        },
        {
          source: "Reactome",
          id: "R-HSA-197264",
          title: "Nicotinamide salvaging pathway",
          detail: "NAMPT annotated at the committed salvage reaction.",
          strength: 0.74,
        },
        {
          source: "ChEMBL",
          id: "CHEMBL1744525",
          title: "Bioactivity records",
          detail: "Well-characterized ligand pocket with sub-µM binders.",
          strength: 0.62,
        },
      ],
      knownDrugs: [
        {
          name: "Nicotinamide riboside (NR)",
          chemblId: "CHEMBL1236107",
          phase: "Phase II (supplement)",
          moa: "NAD+ precursor (salvage support)",
          status: "clinical",
        },
        {
          name: "P7C3",
          chemblId: "CHEMBL2park",
          phase: "Preclinical",
          moa: "NAMPT activator (neuroprotective)",
          status: "preclinical",
        },
      ],
      compensatoryRisk:
        "Moderate — NAD+ consumers (PARPs, CD38) can drain repleted pools; combine with a CD38 inhibitor to sustain mitochondrial NAD+.",
      structure: {
        pdb: "2GVG",
        fold: "enzyme",
        length: 96,
        activeSites: [
          { pos: 24, residue: "His", label: "Catalytic His247 (phosphoribosyl transfer)" },
          { pos: 52, residue: "Asp", label: "Asp219 substrate anchor" },
          { pos: 71, residue: "Arg", label: "Arg311 dimer interface" },
        ],
      },
    },
    {
      gene: "SIRT3",
      protein: "NAD-dependent deacetylase sirtuin-3, mitochondrial",
      uniprot: "Q9NTG7",
      score: 80,
      associationScore: 0.73,
      druggability: 0.63,
      safety: 0.68,
      tractability: "Small molecule (allosteric activator)",
      expression: "Mitochondrial matrix; high in oxidative tissues",
      pathways: [
        { source: "Reactome", name: "SIRT3 regulation of mitochondrial proteins", id: "R-HSA-9707564" },
        { source: "KEGG", name: "Longevity regulating pathway", id: "hsa04211" },
        { source: "Human-GEM", name: "Mitochondrial acetylation control", id: "MAR-SIRT3" },
      ],
      summary:
        "SIRT3 is the principal mitochondrial deacetylase, tuning the activity of respiratory-chain and antioxidant enzymes. Activation counteracts the hyperacetylation seen when NAD+ is depleted in mitochondrial disease.",
      mechanism:
        "NAD+-dependent removal of acetyl groups from lysines on SOD2, IDH2 and complex-I subunits, restoring their catalytic efficiency and ROS-detoxifying capacity.",
      reasoningFactors: [
        {
          label: "Master mitochondrial deacetylase",
          weight: 0.28,
          direction: "supports",
          detail: "Controls SOD2/IDH2 antioxidant defense and complex-I efficiency.",
        },
        {
          label: "NAD+-coupled leverage",
          weight: 0.24,
          direction: "supports",
          detail: "Synergizes with NAMPT/NAD+ repletion for additive rescue.",
        },
        {
          label: "ROS mitigation",
          weight: 0.22,
          direction: "supports",
          detail: "Deacetylated SOD2 lowers oxidative damage central to disease pathology.",
        },
        {
          label: "Activator pharmacology maturity",
          weight: 0.14,
          direction: "cautions",
          detail: "Direct SIRT3 activators are less advanced than SIRT1 tools.",
        },
        {
          label: "Substrate breadth",
          weight: 0.12,
          direction: "cautions",
          detail: "Broad substrate range complicates clean pharmacodynamic readouts.",
        },
      ],
      evidence: [
        {
          source: "OpenTargets",
          id: "ENSG00000142082",
          title: "SIRT3–mitochondrial disorder association",
          detail: "Association score 0.73 with strong functional evidence.",
          strength: 0.73,
        },
        {
          source: "PubMed",
          id: "20375098",
          title: "SIRT3 regulates mitochondrial protein acetylation",
          detail: "Sirt3-null tissue shows global hyperacetylation and respiratory defects.",
          strength: 0.86,
          year: 2010,
        },
        {
          source: "UniProt",
          id: "Q9NTG7",
          title: "Catalytic domain annotation",
          detail: "Rossmann-fold NAD+ binding domain with a Zn2+ structural site.",
          strength: 0.66,
        },
      ],
      knownDrugs: [
        {
          name: "Honokiol",
          chemblId: "CHEMBL231779",
          phase: "Preclinical",
          moa: "SIRT3 activator (natural product)",
          status: "preclinical",
        },
      ],
      compensatoryRisk: "Moderate — SIRT4/SIRT5 partially overlap; NAD+ supply gates the effect size.",
      structure: {
        pdb: "3GLR",
        fold: "enzyme",
        length: 90,
        activeSites: [
          { pos: 40, residue: "His", label: "Catalytic His248" },
          { pos: 22, residue: "Cys", label: "Zn2+-coordinating Cys" },
          { pos: 63, residue: "Phe", label: "Acetyl-lysine channel" },
        ],
      },
    },
    {
      gene: "PPARGC1A",
      protein: "Peroxisome proliferator-activated receptor gamma coactivator 1-alpha (PGC-1α)",
      uniprot: "Q9UBK2",
      score: 76,
      associationScore: 0.71,
      druggability: 0.48,
      safety: 0.64,
      tractability: "Indirect (activate via AMPK/PPAR; challenging directly)",
      expression: "High in muscle, heart, brown fat; induced by exercise/cold",
      pathways: [
        { source: "Reactome", name: "PPARA activates gene expression", id: "R-HSA-1989781" },
        { source: "KEGG", name: "PPAR signaling pathway", id: "hsa03320" },
        { source: "Human-GEM", name: "Mitochondrial biogenesis program", id: "MAR-PGC1A" },
      ],
      summary:
        "PGC-1α is the master transcriptional coactivator of mitochondrial biogenesis. Boosting its activity increases mitochondrial mass and respiratory capacity, compensating for per-mitochondrion OXPHOS deficits.",
      mechanism:
        "Coactivates NRF1/NRF2 and ERRα to drive nuclear- and mitochondrial-encoded OXPHOS gene expression; activity is set by AMPK phosphorylation and SIRT1 deacetylation.",
      reasoningFactors: [
        {
          label: "Master biogenesis regulator",
          weight: 0.3,
          direction: "supports",
          detail: "Increasing mitochondrial number offsets individual complex deficiencies.",
        },
        {
          label: "Converges with NAD+/AMPK axes",
          weight: 0.24,
          direction: "supports",
          detail: "Actionable through upstream nodes already in the target set.",
        },
        {
          label: "Exercise-mimetic rationale",
          weight: 0.18,
          direction: "supports",
          detail: "Recapitulates the strongest non-pharmacological benefit in patients.",
        },
        {
          label: "Undruggable directly",
          weight: 0.16,
          direction: "cautions",
          detail: "Intrinsically disordered coactivator lacks a classic binding pocket.",
        },
        {
          label: "Context-dependent isoforms",
          weight: 0.12,
          direction: "cautions",
          detail: "Tissue-specific promoters/isoforms complicate a uniform response.",
        },
      ],
      evidence: [
        {
          source: "OpenTargets",
          id: "ENSG00000109819",
          title: "PPARGC1A–mitochondrial disorder association",
          detail: "Association score 0.71 driven by functional genomics.",
          strength: 0.71,
        },
        {
          source: "PubMed",
          id: "18785062",
          title: "PGC-1α induction rescues mitochondrial myopathy",
          detail: "Transgenic PGC-1α restores respiratory capacity in disease models.",
          strength: 0.84,
          year: 2008,
        },
      ],
      knownDrugs: [
        {
          name: "Bezafibrate",
          chemblId: "CHEMBL264374",
          phase: "Approved (repurposing)",
          moa: "Pan-PPAR agonist → PGC-1α induction",
          status: "approved",
        },
      ],
      compensatoryRisk: "Low — additive with biogenesis-independent nodes; monitor for lipid-handling shifts.",
      structure: {
        pdb: "1XB7",
        fold: "receptor",
        length: 84,
        activeSites: [
          { pos: 30, residue: "Leu", label: "LXXLL coactivator motif" },
          { pos: 55, residue: "Ser", label: "AMPK phospho-Ser538" },
          { pos: 68, residue: "Lys", label: "SIRT1 deacetylation site" },
        ],
      },
    },
    {
      gene: "PINK1",
      protein: "Serine/threonine-protein kinase PINK1, mitochondrial",
      uniprot: "Q9BXM7",
      score: 72,
      associationScore: 0.66,
      druggability: 0.61,
      safety: 0.66,
      tractability: "Small molecule (kinase activator)",
      expression: "Mitochondrial; stabilized on depolarized mitochondria",
      pathways: [
        { source: "Reactome", name: "PINK1-PRKN mediated mitophagy", id: "R-HSA-5205685" },
        { source: "KEGG", name: "Mitophagy", id: "hsa04137" },
      ],
      summary:
        "PINK1 flags damaged mitochondria for clearance. Enhancing PINK1 activity improves mitochondrial quality control, removing dysfunctional organelles that drive the disease phenotype.",
      mechanism:
        "Accumulates on depolarized mitochondria and phosphorylates ubiquitin and Parkin (Ser65), triggering selective mitophagy of defective organelles.",
      reasoningFactors: [
        {
          label: "Quality-control gatekeeper",
          weight: 0.3,
          direction: "supports",
          detail: "Clears the damaged mitochondria that accumulate in OXPHOS disease.",
        },
        {
          label: "Kinase activator precedent (kinetin)",
          weight: 0.24,
          direction: "supports",
          detail: "Neo-substrate analogs boost PINK1 catalysis.",
        },
        {
          label: "Complements biogenesis",
          weight: 0.22,
          direction: "supports",
          detail: "Pairs with PGC-1α induction: remove bad, build good.",
        },
        {
          label: "Excess mitophagy risk",
          weight: 0.14,
          direction: "cautions",
          detail: "Over-clearance could deplete mitochondrial mass in vulnerable tissue.",
        },
        {
          label: "Delivery to CNS",
          weight: 0.1,
          direction: "cautions",
          detail: "Neuronal indications require brain penetration.",
        },
      ],
      evidence: [
        {
          source: "OpenTargets",
          id: "ENSG00000158828",
          title: "PINK1 association",
          detail: "Association score 0.66; strong genetic support in mitochondrial dysfunction.",
          strength: 0.66,
        },
        {
          source: "PubMed",
          id: "23620051",
          title: "Kinetin triphosphate boosts PINK1 activity",
          detail: "A neo-substrate accelerates PINK1 catalysis and mitophagy.",
          strength: 0.8,
          year: 2013,
        },
      ],
      knownDrugs: [
        {
          name: "Kinetin (KTP precursor)",
          chemblId: "CHEMBL227476",
          phase: "Preclinical",
          moa: "PINK1 neo-substrate activator",
          status: "preclinical",
        },
      ],
      compensatoryRisk: "Moderate — redundant mitophagy receptors (BNIP3/NIX) can mask effect.",
      structure: {
        pdb: "5OAT",
        fold: "kinase",
        length: 100,
        activeSites: [
          { pos: 30, residue: "Lys", label: "Catalytic Lys219 (ATP)" },
          { pos: 62, residue: "Asp", label: "Asp362 catalytic base" },
          { pos: 44, residue: "Ser", label: "Autophosphorylation Ser228" },
        ],
      },
    },
  ],
  graph: {
    title: "NAD+, biogenesis and mitophagy in OXPHOS deficiency",
    description:
      "Depleted NAD+ (from NAMPT) throttles SIRT3 and the respiratory chain. Restoring NAD+ plus PGC-1α biogenesis rebuilds capacity, while PINK1 clears damaged mitochondria. Amber nodes are NAD+-draining escape routes.",
    nodes: [
      { id: "nam", label: "Nicotinamide", type: "metabolite", x: 90, y: 60 },
      { id: "NAMPT", label: "NAMPT", type: "target", x: 90, y: 160, highlight: true },
      { id: "nad", label: "NAD+ pool", type: "metabolite", x: 240, y: 160, status: "inhibited" },
      { id: "SIRT3", label: "SIRT3", type: "target", x: 240, y: 260, highlight: true },
      { id: "etc", label: "Respiratory chain", type: "regulator", x: 90, y: 300, status: "inhibited" },
      { id: "PPARGC1A", label: "PGC-1α", type: "target", x: 400, y: 110, highlight: true },
      { id: "biogenesis", label: "Mito biogenesis", type: "regulator", x: 400, y: 210 },
      { id: "PINK1", label: "PINK1", type: "target", x: 400, y: 320, highlight: true },
      { id: "mitophagy", label: "Mitophagy", type: "regulator", x: 400, y: 420 },
      { id: "CD38", label: "CD38 (NAD+ drain)", type: "compensatory", x: 240, y: 60, status: "upregulated" },
      { id: "PARP", label: "PARP (NAD+ drain)", type: "compensatory", x: 240, y: 400, status: "upregulated" },
    ],
    edges: [
      { from: "nam", to: "NAMPT", type: "converts" },
      { from: "NAMPT", to: "nad", type: "activates", label: "salvage", animated: true },
      { from: "nad", to: "SIRT3", type: "activates", label: "cofactor", animated: true },
      { from: "SIRT3", to: "etc", type: "activates", label: "deacetylate", animated: true },
      { from: "PPARGC1A", to: "biogenesis", type: "activates", animated: true },
      { from: "biogenesis", to: "etc", type: "activates", label: "rebuild" },
      { from: "PINK1", to: "mitophagy", type: "activates", label: "clearance", animated: true },
      { from: "CD38", to: "nad", type: "inhibits", label: "drain", animated: true },
      { from: "PARP", to: "nad", type: "inhibits", label: "drain", animated: true },
    ],
  },
}

/* ------------------------------------------------------------------ */
/* 2. Type 2 Diabetes Mellitus — insulin resistance / hepatic glucose  */
/* ------------------------------------------------------------------ */

const type2Diabetes: DiseaseDataset = {
  key: "type-2-diabetes",
  disease: "Type 2 Diabetes Mellitus",
  aliases: ["type 2 diabetes", "t2d", "diabetes", "insulin resistance", "hyperglycemia", "diabetes mellitus", "glycemic"],
  diseaseContext:
    "T2D arises from peripheral insulin resistance combined with progressive β-cell dysfunction and unrestrained hepatic gluconeogenesis. Druggable nodes span incretin signaling, renal glucose reabsorption and hepatic energy sensing.",
  targets: [
    {
      gene: "GLP1R",
      protein: "Glucagon-like peptide-1 receptor",
      uniprot: "P43220",
      score: 90,
      associationScore: 0.86,
      druggability: 0.88,
      safety: 0.8,
      tractability: "Peptide / small molecule (GPCR — validated)",
      expression: "β-cells, CNS, GI tract",
      pathways: [
        { source: "Reactome", name: "GLP-1 receptor signaling", id: "R-HSA-420092" },
        { source: "KEGG", name: "Insulin secretion", id: "hsa04911" },
      ],
      summary:
        "GLP1R is a clinically validated incretin GPCR; agonism potentiates glucose-dependent insulin secretion, slows gastric emptying and reduces appetite.",
      mechanism:
        "Gs-coupled receptor raising cAMP in β-cells, amplifying glucose-stimulated insulin release without hypoglycemia risk.",
      reasoningFactors: [
        { label: "Clinically validated MoA", weight: 0.34, direction: "supports", detail: "Multiple approved agonists (semaglutide, liraglutide)." },
        { label: "Glucose-dependent action", weight: 0.24, direction: "supports", detail: "Low intrinsic hypoglycemia risk." },
        { label: "Weight-loss & CV benefit", weight: 0.22, direction: "supports", detail: "Cardiometabolic outcomes beyond glycemia." },
        { label: "GI tolerability", weight: 0.2, direction: "cautions", detail: "Nausea limits titration in a subset of patients." },
      ],
      evidence: [
        { source: "OpenTargets", id: "ENSG00000112164", title: "GLP1R–T2D association", detail: "Association score 0.86 with strong drug evidence.", strength: 0.86 },
        { source: "ChEMBL", id: "CHEMBL1784", title: "Approved agonist bioactivity", detail: "Semaglutide/liraglutide potency and selectivity data.", strength: 0.9 },
        { source: "PubMed", id: "27633186", title: "Semaglutide cardiovascular outcomes (SUSTAIN-6)", detail: "Reduced MACE in T2D patients.", strength: 0.9, year: 2016 },
      ],
      knownDrugs: [
        { name: "Semaglutide", chemblId: "CHEMBL3840120", phase: "Approved", moa: "GLP-1R agonist", status: "approved" },
        { name: "Liraglutide", chemblId: "CHEMBL1201866", phase: "Approved", moa: "GLP-1R agonist", status: "approved" },
      ],
      compensatoryRisk: "Low — validated pathway; receptor downregulation is modest.",
      structure: {
        pdb: "6X18",
        fold: "gpcr",
        length: 112,
        activeSites: [
          { pos: 33, residue: "Trp", label: "TM6 activation switch" },
          { pos: 58, residue: "Glu", label: "Peptide-binding ECD" },
          { pos: 90, residue: "Arg", label: "Gs-coupling motif" },
        ],
      },
    },
    {
      gene: "SLC5A2",
      protein: "Sodium/glucose cotransporter 2 (SGLT2)",
      uniprot: "P31639",
      score: 85,
      associationScore: 0.8,
      druggability: 0.82,
      safety: 0.74,
      tractability: "Small molecule (validated)",
      expression: "Renal proximal tubule",
      pathways: [
        { source: "KEGG", name: "Carbohydrate digestion and absorption", id: "hsa04973" },
        { source: "Reactome", name: "SLC-mediated transmembrane transport", id: "R-HSA-425407" },
      ],
      summary:
        "SGLT2 reabsorbs filtered glucose in the kidney; inhibition promotes glucosuria, lowering glucose insulin-independently with renal and cardiac benefit.",
      mechanism: "Sodium-coupled glucose reabsorption; inhibitors induce urinary glucose excretion.",
      reasoningFactors: [
        { label: "Insulin-independent mechanism", weight: 0.3, direction: "supports", detail: "Effective regardless of β-cell reserve." },
        { label: "Renal & CV outcome benefit", weight: 0.28, direction: "supports", detail: "Slows CKD progression and reduces HF hospitalization." },
        { label: "Genital mycotic infection risk", weight: 0.22, direction: "cautions", detail: "Glucosuria raises infection incidence." },
        { label: "Euglycemic ketoacidosis (rare)", weight: 0.2, direction: "cautions", detail: "Monitored adverse event." },
      ],
      evidence: [
        { source: "OpenTargets", id: "ENSG00000140675", title: "SLC5A2–T2D association", detail: "Association score 0.80.", strength: 0.8 },
        { source: "PubMed", id: "26378978", title: "Empagliflozin cardiovascular outcomes (EMPA-REG)", detail: "Reduced CV death in T2D.", strength: 0.92, year: 2015 },
        { source: "ChEMBL", id: "CHEMBL3199", title: "Inhibitor bioactivity", detail: "Gliflozin series with high SGLT2/SGLT1 selectivity.", strength: 0.85 },
      ],
      knownDrugs: [
        { name: "Empagliflozin", chemblId: "CHEMBL2107830", phase: "Approved", moa: "SGLT2 inhibitor", status: "approved" },
        { name: "Dapagliflozin", chemblId: "CHEMBL429910", phase: "Approved", moa: "SGLT2 inhibitor", status: "approved" },
      ],
      compensatoryRisk: "Low–moderate — SGLT1 handles residual reabsorption.",
      structure: {
        pdb: "7VSI",
        fold: "transporter",
        length: 120,
        activeSites: [
          { pos: 38, residue: "His", label: "His80 sugar-binding site" },
          { pos: 72, residue: "Asn", label: "Na+ coordination" },
          { pos: 101, residue: "Gln", label: "Gliflozin contact" },
        ],
      },
    },
    {
      gene: "PRKAB1",
      protein: "5'-AMP-activated protein kinase subunit beta-1 (AMPK)",
      uniprot: "Q9Y478",
      score: 72,
      associationScore: 0.61,
      druggability: 0.64,
      safety: 0.63,
      tractability: "Small molecule (allosteric activator)",
      expression: "Ubiquitous energy sensor",
      pathways: [
        { source: "KEGG", name: "AMPK signaling pathway", id: "hsa04152" },
        { source: "Reactome", name: "Energy dependent regulation of mTOR by LKB1-AMPK", id: "R-HSA-380972" },
        { source: "Human-GEM", name: "Hepatic energy balance", id: "MAR-AMPK" },
      ],
      summary:
        "AMPK is the cellular energy sensor targeted indirectly by metformin; direct allosteric activation suppresses hepatic gluconeogenesis and improves insulin sensitivity.",
      mechanism: "Activated by AMP/ADP; switches off anabolic pathways and represses gluconeogenic gene programs.",
      reasoningFactors: [
        { label: "Suppresses hepatic glucose output", weight: 0.3, direction: "supports", detail: "Directly counters a core T2D driver." },
        { label: "Metformin precedent", weight: 0.26, direction: "supports", detail: "Indirect activation is first-line therapy." },
        { label: "Broad tissue expression", weight: 0.24, direction: "cautions", detail: "Systemic activation risks off-tissue effects." },
        { label: "Isoform complexity (α/β/γ)", weight: 0.2, direction: "cautions", detail: "Heterotrimer combinations complicate selectivity." },
      ],
      evidence: [
        { source: "OpenTargets", id: "ENSG00000111725", title: "PRKAB1–T2D association", detail: "Association score 0.61.", strength: 0.61 },
        { source: "PubMed", id: "23415096", title: "Direct AMPK activation improves glucose homeostasis", detail: "Beta-1 selective activator lowers glucose in rodents.", strength: 0.78, year: 2013 },
      ],
      knownDrugs: [
        { name: "PF-06409577", chemblId: "CHEMBL3989861", phase: "Phase I", moa: "AMPK β1 activator", status: "clinical" },
      ],
      compensatoryRisk: "Moderate — feedback via mTOR reactivation.",
      structure: {
        pdb: "4CFE",
        fold: "enzyme",
        length: 88,
        activeSites: [
          { pos: 26, residue: "Ser", label: "ADaM allosteric pocket" },
          { pos: 51, residue: "Thr", label: "Thr172 activation loop (α-subunit)" },
          { pos: 70, residue: "Asn", label: "Glycogen-binding module" },
        ],
      },
    },
  ],
  graph: {
    title: "Glycemic control nodes in T2D",
    description:
      "Incretin (GLP1R) and renal (SGLT2) axes lower glucose, while hepatic AMPK suppresses gluconeogenesis. Purple nodes are validated intervention points.",
    nodes: [
      { id: "glucose", label: "Plasma glucose", type: "metabolite", x: 210, y: 60, status: "upregulated" },
      { id: "GLP1R", label: "GLP1R", type: "target", x: 80, y: 170, highlight: true },
      { id: "beta", label: "β-cell insulin", type: "enzyme", x: 80, y: 280 },
      { id: "SLC5A2", label: "SGLT2", type: "target", x: 340, y: 170, highlight: true, status: "inhibited" },
      { id: "urine", label: "Urinary glucose", type: "metabolite", x: 340, y: 280 },
      { id: "PRKAB1", label: "AMPK", type: "target", x: 210, y: 200, highlight: true },
      { id: "liver", label: "Hepatic gluconeogenesis", type: "regulator", x: 210, y: 320, status: "inhibited" },
    ],
    edges: [
      { from: "GLP1R", to: "beta", type: "activates", label: "cAMP", animated: true },
      { from: "beta", to: "glucose", type: "inhibits", label: "insulin", animated: true },
      { from: "SLC5A2", to: "urine", type: "converts", label: "excretion", animated: true },
      { from: "urine", to: "glucose", type: "inhibits" },
      { from: "PRKAB1", to: "liver", type: "inhibits", animated: true },
      { from: "liver", to: "glucose", type: "activates" },
    ],
  },
}

/* ------------------------------------------------------------------ */
/* 3. MASH / NAFLD — de novo lipogenesis & hepatic lipid metabolism    */
/* ------------------------------------------------------------------ */

const mash: DiseaseDataset = {
  key: "mash-nafld",
  disease: "Metabolic Dysfunction-Associated Steatohepatitis (MASH/NAFLD)",
  aliases: [
    "mash",
    "nafld",
    "nash",
    "fatty liver",
    "hepatic steatosis",
    "steatohepatitis",
    "liver fat",
    "lipogenesis",
    "de novo lipogenesis",
  ],
  diseaseContext:
    "MASH is driven by hepatic lipid overload: elevated de novo lipogenesis and impaired fat oxidation cause steatosis, lipotoxicity and fibrosis. Druggable nodes cluster around the lipogenic enzymes (ACC, SCD1, DGAT2) and the metabolic master switch THR-β that raises hepatic fat oxidation.",
  targets: [
    {
      gene: "THRB",
      protein: "Thyroid hormone receptor beta",
      uniprot: "P10828",
      score: 88,
      associationScore: 0.82,
      druggability: 0.8,
      safety: 0.72,
      tractability: "Small molecule (nuclear receptor — validated)",
      expression: "Liver-predominant (THR-β1 isoform)",
      pathways: [
        { source: "Reactome", name: "Nuclear receptor transcription", id: "R-HSA-383280" },
        { source: "KEGG", name: "Thyroid hormone signaling pathway", id: "hsa04919" },
      ],
      summary:
        "THR-β is a liver-selective nuclear receptor; agonism increases hepatic fatty-acid oxidation and mitochondrial biogenesis while avoiding cardiac THR-α effects. First-in-class approval (resmetirom) validates the node in MASH.",
      mechanism:
        "Ligand-activated transcription factor driving lipid-catabolic and mitochondrial gene programs; β-selectivity spares THR-α–mediated cardiac toxicity.",
      reasoningFactors: [
        { label: "First approved MASH therapy", weight: 0.34, direction: "supports", detail: "Resmetirom validated the THR-β mechanism clinically." },
        { label: "Liver-selective (β vs α)", weight: 0.26, direction: "supports", detail: "Avoids cardiac and bone thyrotoxic effects." },
        { label: "Raises fat oxidation", weight: 0.2, direction: "supports", detail: "Directly reduces hepatic lipid burden." },
        { label: "HPT-axis feedback", weight: 0.2, direction: "cautions", detail: "Requires monitoring of thyroid-axis effects." },
      ],
      evidence: [
        { source: "OpenTargets", id: "ENSG00000151090", title: "THRB–MASH association", detail: "Association score 0.82 with strong drug evidence.", strength: 0.82 },
        { source: "PubMed", id: "38324483", title: "Resmetirom in MASH with fibrosis (MAESTRO-NASH)", detail: "Improved steatohepatitis and fibrosis vs placebo.", strength: 0.93, year: 2024 },
        { source: "ChEMBL", id: "CHEMBL1947", title: "Agonist bioactivity", detail: "β-selective agonists with defined LBD contacts.", strength: 0.84 },
      ],
      knownDrugs: [
        { name: "Resmetirom", chemblId: "CHEMBL4650319", phase: "Approved", moa: "THR-β agonist", status: "approved" },
      ],
      compensatoryRisk: "Low ��� validated; central hypothyroid-axis compensation is monitorable.",
      structure: {
        pdb: "3IMY",
        fold: "receptor",
        length: 92,
        activeSites: [
          { pos: 40, residue: "His", label: "His435 ligand anchor" },
          { pos: 24, residue: "Arg", label: "Arg320 carboxylate contact" },
          { pos: 66, residue: "Asn", label: "β-selectivity residue Asn331" },
        ],
      },
    },
    {
      gene: "ACACA",
      protein: "Acetyl-CoA carboxylase 1 (ACC1)",
      uniprot: "Q13085",
      score: 82,
      associationScore: 0.77,
      druggability: 0.72,
      safety: 0.6,
      tractability: "Small molecule (allosteric/active-site)",
      expression: "Liver, adipose (lipogenic tissues)",
      pathways: [
        { source: "KEGG", name: "Fatty acid biosynthesis", id: "hsa00061" },
        { source: "Reactome", name: "Fatty acyl-CoA biosynthesis", id: "R-HSA-75105" },
        { source: "Human-GEM", name: "Acetyl-CoA carboxylase (MAR03763)", id: "MAR03763" },
      ],
      summary:
        "ACC catalyzes the committed, rate-limiting step of de novo lipogenesis. Inhibition lowers malonyl-CoA, simultaneously reducing fat synthesis and de-repressing mitochondrial fat oxidation.",
      mechanism:
        "Carboxylates acetyl-CoA to malonyl-CoA (fatty-acid building block and CPT1 inhibitor). Blocking ACC reduces lipogenesis and relieves the malonyl-CoA brake on β-oxidation.",
      reasoningFactors: [
        { label: "Rate-limiting lipogenesis step", weight: 0.3, direction: "supports", detail: "Dual effect: less synthesis, more oxidation." },
        { label: "Strong steatosis reduction", weight: 0.24, direction: "supports", detail: "ACC inhibitors robustly lower liver fat in trials." },
        { label: "Dual ACC1/ACC2 coverage", weight: 0.2, direction: "supports", detail: "Hits both cytosolic and mitochondrial isoforms." },
        { label: "Hypertriglyceridemia liability", weight: 0.16, direction: "cautions", detail: "Compensatory SREBP-1c raises plasma triglycerides." },
        { label: "Platelet effects", weight: 0.1, direction: "cautions", detail: "Class monitoring for thrombocyte changes." },
      ],
      evidence: [
        { source: "OpenTargets", id: "ENSG00000278540", title: "ACACA–MASH association", detail: "Association score 0.77.", strength: 0.77 },
        { source: "PubMed", id: "28710050", title: "ACC inhibition reduces hepatic steatosis", detail: "Firsocostat lowers liver fat in NAFLD patients.", strength: 0.86, year: 2017 },
        { source: "ChEMBL", id: "CHEMBL3616", title: "Inhibitor bioactivity", detail: "Firsocostat/PF-05221304 potency data.", strength: 0.7 },
      ],
      knownDrugs: [
        { name: "Firsocostat", chemblId: "CHEMBL3989509", phase: "Phase II", moa: "ACC1/2 inhibitor", status: "clinical" },
        { name: "Clesacostat", chemblId: "CHEMBL4297516", phase: "Phase II", moa: "Liver-targeted ACC inhibitor", status: "clinical" },
      ],
      compensatoryRisk:
        "High — SREBP-1c feedback upregulates lipogenic genes and raises triglycerides; combine with DGAT2 or FXR modulation.",
      structure: {
        pdb: "3JRW",
        fold: "enzyme",
        length: 108,
        activeSites: [
          { pos: 34, residue: "Lys", label: "Biotin-carboxyl carrier Lys" },
          { pos: 60, residue: "Arg", label: "Carboxyltransferase Arg" },
          { pos: 82, residue: "Ser", label: "AMPK phospho-Ser79 (regulatory)" },
        ],
      },
    },
    {
      gene: "SCD",
      protein: "Stearoyl-CoA desaturase-1 (SCD1)",
      uniprot: "O00767",
      score: 74,
      associationScore: 0.68,
      druggability: 0.66,
      safety: 0.5,
      tractability: "Small molecule (ER membrane enzyme)",
      expression: "Liver, adipose; SREBP-regulated",
      pathways: [
        { source: "KEGG", name: "Biosynthesis of unsaturated fatty acids", id: "hsa01040" },
        { source: "Reactome", name: "Fatty acid metabolism", id: "R-HSA-8978868" },
        { source: "Human-GEM", name: "Stearoyl-CoA desaturase (MAR03765)", id: "MAR03765" },
      ],
      summary:
        "SCD1 forms monounsaturated fatty acids required for triglyceride and cholesterol-ester synthesis. Inhibition shifts the lipid pool toward less lipotoxic saturated species handling but has a narrow tolerability window.",
      mechanism:
        "Di-iron desaturase introducing a cis double bond into stearoyl/palmitoyl-CoA, producing oleate/palmitoleate for storage lipids.",
      reasoningFactors: [
        { label: "Controls MUFA supply for storage lipids", weight: 0.3, direction: "supports", detail: "Limits substrate for triglyceride assembly." },
        { label: "Lowers hepatic steatosis in models", weight: 0.24, direction: "supports", detail: "Genetic and pharmacologic SCD1 loss reduces liver fat." },
        { label: "Skin/eye tolerability liability", weight: 0.28, direction: "cautions", detail: "Systemic SCD1 inhibition causes sebaceous-gland dysfunction." },
        { label: "Compensatory dietary MUFA", weight: 0.18, direction: "cautions", detail: "Dietary oleate can bypass the block." },
      ],
      evidence: [
        { source: "OpenTargets", id: "ENSG00000099194", title: "SCD–MASH association", detail: "Association score 0.68.", strength: 0.68 },
        { source: "PubMed", id: "24742677", title: "Liver-targeted SCD1 inhibition (aramchol)", detail: "Aramchol reduces liver fat in NAFLD.", strength: 0.8, year: 2014 },
      ],
      knownDrugs: [
        { name: "Aramchol", chemblId: "CHEMBL4303239", phase: "Phase III", moa: "Liver-targeted SCD1 inhibitor", status: "clinical" },
      ],
      compensatoryRisk: "Moderate–high — dietary MUFA intake and tissue SCD5 can partially bypass inhibition.",
      structure: {
        pdb: "4YMK",
        fold: "enzyme",
        length: 100,
        activeSites: [
          { pos: 30, residue: "His", label: "Di-iron His cluster" },
          { pos: 55, residue: "His", label: "Second His-box" },
          { pos: 78, residue: "Trp", label: "Acyl-chain tunnel" },
        ],
      },
    },
    {
      gene: "DGAT2",
      protein: "Diacylglycerol O-acyltransferase 2",
      uniprot: "Q96PD7",
      score: 70,
      associationScore: 0.64,
      druggability: 0.63,
      safety: 0.61,
      tractability: "Small molecule (ER enzyme)",
      expression: "Liver-predominant",
      pathways: [
        { source: "KEGG", name: "Glycerolipid metabolism", id: "hsa00561" },
        { source: "Reactome", name: "Triglyceride biosynthesis", id: "R-HSA-75109" },
        { source: "Human-GEM", name: "Diacylglycerol acyltransferase (MAR00657)", id: "MAR00657" },
      ],
      summary:
        "DGAT2 catalyzes the final, committed step of triglyceride synthesis in the liver. Inhibition lowers hepatic triglyceride accumulation and pairs mechanistically with ACC inhibition.",
      mechanism:
        "Transfers an acyl group to diacylglycerol forming triglyceride; the terminal step of hepatic TG assembly and VLDL loading.",
      reasoningFactors: [
        { label: "Terminal TG-synthesis step", weight: 0.3, direction: "supports", detail: "Directly caps triglyceride storage in hepatocytes." },
        { label: "Synergy with ACC inhibition", weight: 0.26, direction: "supports", detail: "Blunts the triglyceride rise caused by ACC blockade." },
        { label: "Liver-selective expression", weight: 0.2, direction: "supports", detail: "Favorable window vs ubiquitous DGAT1." },
        { label: "Modest monotherapy effect", weight: 0.14, direction: "cautions", detail: "Best as a combination partner rather than standalone." },
        { label: "DGAT1 redundancy", weight: 0.1, direction: "cautions", detail: "DGAT1 can sustain residual TG synthesis." },
      ],
      evidence: [
        { source: "OpenTargets", id: "ENSG00000062282", title: "DGAT2–MASH association", detail: "Association score 0.64.", strength: 0.64 },
        { source: "PubMed", id: "32213286", title: "DGAT2 inhibition plus ACC inhibition in NAFLD", detail: "Combination normalizes triglycerides and lowers liver fat.", strength: 0.82, year: 2020 },
      ],
      knownDrugs: [
        { name: "Ervogastat (PF-06865571)", chemblId: "CHEMBL4594291", phase: "Phase II", moa: "DGAT2 inhibitor", status: "clinical" },
      ],
      compensatoryRisk: "Moderate — DGAT1 compensation; deploy alongside ACC blockade.",
      structure: {
        pdb: "7X31",
        fold: "enzyme",
        length: 96,
        activeSites: [
          { pos: 32, residue: "His", label: "Catalytic His163" },
          { pos: 58, residue: "Asp", label: "Acyl-CoA binding Asp" },
          { pos: 80, residue: "Phe", label: "Membrane-embedded tunnel" },
        ],
      },
    },
  ],
  graph: {
    title: "De novo lipogenesis & fat oxidation in MASH",
    description:
      "Acetyl-CoA is committed to lipogenesis by ACC (inhibited) and funneled through SCD1 and DGAT2 into stored triglyceride. THR-β agonism raises fat oxidation. Amber nodes (SREBP-1c, DGAT1) are compensatory escape routes.",
    nodes: [
      { id: "accoa", label: "Acetyl-CoA", type: "metabolite", x: 90, y: 60 },
      { id: "ACACA", label: "ACC1", type: "target", x: 90, y: 160, highlight: true, status: "inhibited" },
      { id: "maloncoa", label: "Malonyl-CoA", type: "metabolite", x: 240, y: 160 },
      { id: "SCD", label: "SCD1", type: "target", x: 240, y: 260, highlight: true },
      { id: "dag", label: "Diacylglycerol", type: "metabolite", x: 90, y: 300 },
      { id: "DGAT2", label: "DGAT2", type: "target", x: 90, y: 400, highlight: true },
      { id: "tg", label: "Hepatic triglyceride", type: "regulator", x: 240, y: 400, status: "upregulated" },
      { id: "THRB", label: "THR-β", type: "target", x: 400, y: 160, highlight: true },
      { id: "oxidation", label: "Fat oxidation", type: "regulator", x: 400, y: 300 },
      { id: "SREBP", label: "SREBP-1c (escape)", type: "compensatory", x: 400, y: 60, status: "upregulated" },
      { id: "DGAT1", label: "DGAT1 (escape)", type: "compensatory", x: 240, y: 470, status: "upregulated" },
    ],
    edges: [
      { from: "accoa", to: "ACACA", type: "converts" },
      { from: "ACACA", to: "maloncoa", type: "activates", label: "carboxylation", animated: true },
      { from: "maloncoa", to: "SCD", type: "converts" },
      { from: "SCD", to: "dag", type: "converts", label: "MUFA", animated: true },
      { from: "dag", to: "DGAT2", type: "converts" },
      { from: "DGAT2", to: "tg", type: "activates", label: "esterify", animated: true },
      { from: "THRB", to: "oxidation", type: "activates", label: "β-oxidation", animated: true },
      { from: "oxidation", to: "tg", type: "inhibits", label: "clears" },
      { from: "SREBP", to: "ACACA", type: "compensates", label: "re-induce", animated: true },
      { from: "DGAT1", to: "tg", type: "compensates", label: "bypass", animated: true },
    ],
  },
}

import { phenylketonuria, msud } from "@/lib/knowledge/aminoacid-diseases"

export const DATASETS: DiseaseDataset[] = [
  mitochondrialDisease,
  phenylketonuria,
  type2Diabetes,
  mash,
  msud,
]

export interface DiseaseCatalogEntry {
  key: string
  disease: string
  exampleQuery: string
  blurb: string
  targetCount: number
  topGenes: string[]
}

/** Summary catalog used by the dashboard quick-start cards. */
export function diseaseCatalog(): DiseaseCatalogEntry[] {
  const examples: Record<string, string> = {
    "mitochondrial-disease": "Restore OXPHOS in primary mitochondrial dysfunction",
    phenylketonuria: "Find druggable targets for Phenylketonuria (PKU)",
    "type-2-diabetes": "Rank targets for Type 2 Diabetes glycemic control",
    mash: "Reduce hepatic fat in MASH / NAFLD via lipogenesis",
    msud: "Prioritize targets for Maple Syrup Urine Disease (MSUD)",
  }
  const blurbs: Record<string, string> = {
    "mitochondrial-disease": "NAD+ salvage, biogenesis and mitophagy to rebuild respiratory-chain capacity.",
    phenylketonuria: "PAH proteostasis, BH4 cofactor supply and brain phenylalanine transport.",
    "type-2-diabetes": "Incretin, renal glucose handling and hepatic insulin sensitivity nodes.",
    mash: "De novo lipogenesis, β-oxidation and fibro-inflammatory signaling.",
    msud: "The BCKDH phospho-switch (BCKDK/PPM1K) and branched-chain transport.",
  }
  return DATASETS.map((ds) => ({
    key: ds.key,
    disease: ds.disease,
    exampleQuery: examples[ds.key] ?? ds.disease,
    blurb: blurbs[ds.key] ?? ds.diseaseContext.slice(0, 120),
    targetCount: ds.targets.length,
    topGenes: ds.targets.slice(0, 4).map((t) => t.gene),
  }))
}

export function matchDataset(query: string): { dataset: DiseaseDataset; matched: boolean } {
  const q = query.toLowerCase()
  for (const ds of DATASETS) {
    if (ds.aliases.some((a) => q.includes(a))) {
      return { dataset: ds, matched: true }
    }
  }
  // Gene-symbol fallback: match against known target genes.
  for (const ds of DATASETS) {
    if (ds.targets.some((t) => q.includes(t.gene.toLowerCase()))) {
      return { dataset: ds, matched: true }
    }
  }
  // Default to the flagship mitochondrial dataset.
  return { dataset: mitochondrialDisease, matched: false }
}
