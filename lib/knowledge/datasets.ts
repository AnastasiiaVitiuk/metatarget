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
/* 1. Pancreatic ductal adenocarcinoma — glycolytic (Warburg) rewiring */
/* ------------------------------------------------------------------ */

const pancreaticCancer: DiseaseDataset = {
  key: "pancreatic-cancer",
  disease: "Pancreatic Ductal Adenocarcinoma",
  aliases: [
    "pancreatic cancer",
    "pdac",
    "pancreatic ductal adenocarcinoma",
    "warburg",
    "glycolysis cancer",
    "kras pancreatic",
  ],
  diseaseContext:
    "KRAS-driven PDAC reprograms central carbon metabolism toward aerobic glycolysis (the Warburg effect), creating a strong dependency on glycolytic flux and lactate export. This metabolic addiction exposes several enzymatic nodes as candidate targets, but redundancy across hexokinase and LDH isoforms drives compensatory escape.",
  targets: [
    {
      gene: "HK2",
      protein: "Hexokinase-2",
      uniprot: "P52789",
      score: 87,
      associationScore: 0.82,
      druggability: 0.71,
      safety: 0.58,
      tractability: "Small molecule (allosteric pocket)",
      expression: "Strongly upregulated in tumor vs. normal exocrine pancreas",
      pathways: [
        { source: "Reactome", name: "Glycolysis", id: "R-HSA-70171" },
        { source: "KEGG", name: "Glycolysis / Gluconeogenesis", id: "hsa00010" },
        { source: "Human-GEM", name: "Hexokinase reaction (MAR04394)", id: "MAR04394" },
      ],
      summary:
        "HK2 catalyzes the first committed step of glycolysis and is transcriptionally driven by KRAS/MYC in PDAC. Tumor cells become dependent on HK2 while normal tissues rely on HK1, opening a therapeutic window.",
      mechanism:
        "Phosphorylates glucose to glucose-6-phosphate using ATP; binds VDAC on the outer mitochondrial membrane to suppress apoptosis. Inhibition collapses glycolytic flux and sensitizes cells to apoptosis.",
      reasoningFactors: [
        {
          label: "KRAS/MYC-driven overexpression",
          weight: 0.28,
          direction: "supports",
          detail: "HK2 is a direct MYC target; tumor-specific dependency shown in genetic KO models.",
        },
        {
          label: "Isoform-selective window (HK1 in normal tissue)",
          weight: 0.22,
          direction: "supports",
          detail: "Normal tissues express HK1, so HK2 loss is tolerated systemically.",
        },
        {
          label: "Anti-apoptotic VDAC interaction",
          weight: 0.18,
          direction: "supports",
          detail: "Displacing HK2 from mitochondria triggers intrinsic apoptosis.",
        },
        {
          label: "Compensatory upregulation of HK1/GLUT1",
          weight: 0.2,
          direction: "cautions",
          detail: "Resistance emerges via HK1 and glucose-transporter upregulation.",
        },
        {
          label: "Historical tool-compound toxicity (2-DG, 3-BP)",
          weight: 0.12,
          direction: "cautions",
          detail: "Prior glycolysis inhibitors had narrow therapeutic indices.",
        },
      ],
      evidence: [
        {
          source: "OpenTargets",
          id: "ENSG00000159399",
          title: "HK2–pancreatic carcinoma association",
          detail: "Genetic + literature association score 0.82 for pancreatic neoplasm.",
          strength: 0.82,
        },
        {
          source: "PubMed",
          id: "23453623",
          title: "Hexokinase-2 is required for tumor initiation and maintenance",
          detail: "Systemic Hk2 deletion is therapeutic and tolerated in mouse models.",
          strength: 0.9,
          year: 2013,
        },
        {
          source: "Reactome",
          id: "R-HSA-70171",
          title: "Glycolysis pathway membership",
          detail: "HK2 annotated at the entry reaction of glycolysis.",
          strength: 0.75,
        },
        {
          source: "UniProt",
          id: "P52789",
          title: "Functional annotation",
          detail: "Two catalytic domains; N-terminal mitochondrial binding region.",
          strength: 0.7,
        },
        {
          source: "ChEMBL",
          id: "CHEMBL3227",
          title: "Bioactivity records",
          detail: "Multiple small-molecule inhibitors with sub-µM biochemical potency.",
          strength: 0.6,
        },
      ],
      knownDrugs: [
        {
          name: "Lonidamine",
          chemblId: "CHEMBL2107809",
          phase: "Phase II/III (historical)",
          moa: "Hexokinase inhibitor",
          status: "clinical",
        },
        {
          name: "2-Deoxy-D-glucose",
          chemblId: "CHEMBL1213",
          phase: "Phase I/II",
          moa: "Glycolysis / glucose analog",
          status: "clinical",
        },
      ],
      compensatoryRisk:
        "High — HK1 and GLUT1 (SLC2A1) upregulation restores glycolytic flux; combine with LDHA or GLUT1 blockade.",
    },
    {
      gene: "LDHA",
      protein: "L-lactate dehydrogenase A chain",
      uniprot: "P00338",
      score: 81,
      associationScore: 0.74,
      druggability: 0.68,
      safety: 0.66,
      tractability: "Small molecule (NADH/substrate site)",
      expression: "Upregulated; correlates with hypoxia and poor prognosis",
      pathways: [
        { source: "KEGG", name: "Glycolysis / Gluconeogenesis", id: "hsa00010" },
        { source: "Reactome", name: "Pyruvate metabolism", id: "R-HSA-70268" },
        { source: "Human-GEM", name: "Lactate dehydrogenase (MAR04388)", id: "MAR04388" },
      ],
      summary:
        "LDHA regenerates NAD+ by converting pyruvate to lactate, sustaining high glycolytic flux and driving an acidic, immunosuppressive microenvironment.",
      mechanism:
        "Reduces pyruvate to lactate while oxidizing NADH to NAD+. Blocking LDHA stalls glycolysis via NAD+ depletion and reduces lactate-driven immune evasion.",
      reasoningFactors: [
        {
          label: "NAD+ regeneration dependency",
          weight: 0.3,
          direction: "supports",
          detail: "Sustains cytosolic redox balance required for continued glycolysis.",
        },
        {
          label: "Microenvironment acidification",
          weight: 0.22,
          direction: "supports",
          detail: "Lactate export suppresses T-cell function; blockade may synergize with immunotherapy.",
        },
        {
          label: "Synthetic-lethality with HK2 inhibition",
          weight: 0.2,
          direction: "supports",
          detail: "Dual glycolytic node blockade limits compensatory escape.",
        },
        {
          label: "LDHB redundancy",
          weight: 0.16,
          direction: "cautions",
          detail: "LDHB can partially compensate for lactate handling.",
        },
        {
          label: "Muscle/RBC expression",
          weight: 0.12,
          direction: "cautions",
          detail: "Broad expression raises on-target tolerability questions.",
        },
      ],
      evidence: [
        {
          source: "OpenTargets",
          id: "ENSG00000134333",
          title: "LDHA–pancreatic carcinoma association",
          detail: "Association score 0.74 across genetic and expression datasets.",
          strength: 0.74,
        },
        {
          source: "PubMed",
          id: "20133848",
          title: "Inhibition of LDHA reduces tumor progression",
          detail: "shRNA knockdown impairs xenograft growth and increases oxidative stress.",
          strength: 0.85,
          year: 2010,
        },
        {
          source: "ChEMBL",
          id: "CHEMBL2789",
          title: "Inhibitor bioactivity",
          detail: "Quinoline and pyrazole series with nM potency reported.",
          strength: 0.62,
        },
      ],
      knownDrugs: [
        {
          name: "GNE-140",
          chemblId: "CHEMBL3989474",
          phase: "Preclinical",
          moa: "LDHA/B inhibitor",
          status: "preclinical",
        },
      ],
      compensatoryRisk: "Moderate — LDHB compensation; pair with MCT1/4 lactate-transport inhibition.",
    },
    {
      gene: "SLC2A1",
      protein: "Solute carrier family 2, member 1 (GLUT1)",
      uniprot: "P11166",
      score: 74,
      associationScore: 0.69,
      druggability: 0.55,
      safety: 0.52,
      tractability: "Small molecule (transporter — challenging)",
      expression: "Membrane-localized, strongly hypoxia-induced (HIF1α)",
      pathways: [
        { source: "Reactome", name: "Glucose transport (SLC-mediated)", id: "R-HSA-70153" },
        { source: "KEGG", name: "Central carbon metabolism in cancer", id: "hsa05230" },
      ],
      summary:
        "GLUT1 is the primary glucose importer upregulated by HIF1α under hypoxia, feeding the glycolytic engine upstream of HK2.",
      mechanism:
        "Facilitated glucose transport across the plasma membrane. Inhibition starves the entire glycolytic cascade but risks CNS/erythrocyte toxicity.",
      reasoningFactors: [
        {
          label: "Upstream flux control point",
          weight: 0.3,
          direction: "supports",
          detail: "Rate-limiting glucose entry; blockade caps downstream flux.",
        },
        {
          label: "HIF1α-driven tumor selectivity",
          weight: 0.22,
          direction: "supports",
          detail: "Hypoxic tumor regions strongly overexpress GLUT1.",
        },
        {
          label: "CNS and erythrocyte dependency",
          weight: 0.28,
          direction: "cautions",
          detail: "GLUT1 deficiency syndrome highlights essential physiological roles.",
        },
        {
          label: "Transporter tractability",
          weight: 0.2,
          direction: "cautions",
          detail: "Membrane transporters are historically hard to drug selectively.",
        },
      ],
      evidence: [
        {
          source: "OpenTargets",
          id: "ENSG00000117394",
          title: "SLC2A1 association",
          detail: "Association score 0.69; strong expression evidence.",
          strength: 0.69,
        },
        {
          source: "UniProt",
          id: "P11166",
          title: "12-TM transporter topology",
          detail: "Well-characterized structure informs pocket-based design.",
          strength: 0.6,
        },
      ],
      knownDrugs: [
        {
          name: "BAY-876",
          chemblId: "CHEMBL3989757",
          phase: "Preclinical",
          moa: "Selective GLUT1 inhibitor",
          status: "preclinical",
        },
      ],
      compensatoryRisk: "High — GLUT3 (SLC2A3) upregulation compensates for glucose uptake.",
    },
    {
      gene: "PKM",
      protein: "Pyruvate kinase M1/M2 (PKM2)",
      uniprot: "P14618",
      score: 70,
      associationScore: 0.64,
      druggability: 0.6,
      safety: 0.61,
      tractability: "Small molecule (allosteric activator or inhibitor)",
      expression: "PKM2 isoform dominant in proliferating tumor cells",
      pathways: [
        { source: "KEGG", name: "Glycolysis / Gluconeogenesis", id: "hsa00010" },
        { source: "Reactome", name: "Glycolysis", id: "R-HSA-70171" },
        { source: "Human-GEM", name: "Pyruvate kinase (MAR04358)", id: "MAR04358" },
      ],
      summary:
        "The PKM2 splice isoform acts as a metabolic switch, throttling the final glycolytic step to divert carbon into biosynthetic branches supporting proliferation.",
      mechanism:
        "Catalyzes phosphoenolpyruvate → pyruvate. PKM2 has low intrinsic activity that can be modulated; activators paradoxically reduce biosynthetic diversion.",
      reasoningFactors: [
        {
          label: "Isoform-specific tumor role",
          weight: 0.3,
          direction: "supports",
          detail: "PKM2 splice switch is a hallmark of proliferating cells.",
        },
        {
          label: "Biosynthetic branch-point control",
          weight: 0.24,
          direction: "supports",
          detail: "Modulation reroutes carbon away from nucleotide/lipid synthesis.",
        },
        {
          label: "Complex activator/inhibitor pharmacology",
          weight: 0.24,
          direction: "cautions",
          detail: "Directionality of benefit is context-dependent and debated.",
        },
        {
          label: "PKM1 compensation",
          weight: 0.22,
          direction: "cautions",
          detail: "Splice reversion to PKM1 can bypass PKM2-directed therapy.",
        },
      ],
      evidence: [
        {
          source: "OpenTargets",
          id: "ENSG00000067225",
          title: "PKM association",
          detail: "Association score 0.64 for pancreatic neoplasm.",
          strength: 0.64,
        },
        {
          source: "PubMed",
          id: "18337823",
          title: "The M2 isoform of pyruvate kinase and tumor metabolism",
          detail: "Foundational work on PKM2 in the Warburg phenotype.",
          strength: 0.8,
          year: 2008,
        },
      ],
      knownDrugs: [
        {
          name: "TEPP-46",
          chemblId: "CHEMBL2178475",
          phase: "Preclinical",
          moa: "PKM2 allosteric activator",
          status: "preclinical",
        },
      ],
      compensatoryRisk: "Moderate — PKM1 splice reversion; monitor isoform ratio.",
    },
  ],
  graph: {
    title: "Glycolytic flux & compensatory escape in PDAC",
    description:
      "Glucose enters via GLUT1 and is committed by HK2. Inhibiting HK2 (red) collapses downstream flux, but tumors compensate by upregulating HK1 and GLUT3 (amber).",
    nodes: [
      { id: "glucose", label: "Glucose (extracellular)", type: "metabolite", x: 90, y: 60 },
      { id: "SLC2A1", label: "GLUT1", type: "target", x: 90, y: 160, highlight: true },
      { id: "g6p", label: "Glucose-6-P", type: "metabolite", x: 260, y: 160 },
      { id: "HK2", label: "HK2", type: "target", x: 175, y: 160, highlight: true, status: "inhibited" },
      { id: "f16bp", label: "Fructose-1,6-BP", type: "metabolite", x: 260, y: 260 },
      { id: "pep", label: "PEP", type: "metabolite", x: 260, y: 360 },
      { id: "PKM", label: "PKM2", type: "target", x: 175, y: 360, highlight: true },
      { id: "pyruvate", label: "Pyruvate", type: "metabolite", x: 90, y: 360 },
      { id: "LDHA", label: "LDHA", type: "target", x: 90, y: 460, highlight: true },
      { id: "lactate", label: "Lactate (exported)", type: "metabolite", x: 260, y: 460 },
      { id: "HK1", label: "HK1 (compensatory)", type: "compensatory", x: 400, y: 110, status: "upregulated" },
      { id: "SLC2A3", label: "GLUT3 (compensatory)", type: "compensatory", x: 400, y: 210, status: "upregulated" },
    ],
    edges: [
      { from: "glucose", to: "SLC2A1", type: "converts" },
      { from: "SLC2A1", to: "g6p", type: "converts", label: "import" },
      { from: "HK2", to: "g6p", type: "activates", label: "phosphorylation", animated: true },
      { from: "g6p", to: "f16bp", type: "converts" },
      { from: "f16bp", to: "pep", type: "converts" },
      { from: "pep", to: "pyruvate", type: "converts" },
      { from: "PKM", to: "pyruvate", type: "activates", animated: true },
      { from: "pyruvate", to: "lactate", type: "converts" },
      { from: "LDHA", to: "lactate", type: "activates", label: "NAD+ regen", animated: true },
      { from: "HK1", to: "g6p", type: "compensates", label: "bypass", animated: true },
      { from: "SLC2A3", to: "g6p", type: "compensates", label: "bypass", animated: true },
    ],
  },
}

/* ------------------------------------------------------------------ */
/* 2. Type 2 Diabetes Mellitus — insulin resistance / hepatic glucose  */
/* ------------------------------------------------------------------ */

const type2Diabetes: DiseaseDataset = {
  key: "type-2-diabetes",
  disease: "Type 2 Diabetes Mellitus",
  aliases: ["type 2 diabetes", "t2d", "diabetes", "insulin resistance", "hyperglycemia", "diabetes mellitus"],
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
    },
  ],
  graph: {
    title: "Glycemic control nodes in T2D",
    description:
      "Incretin (GLP1R) and renal (SGLT2) axes lower glucose, while hepatic AMPK suppresses gluconeogenesis. Blue nodes are validated intervention points.",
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
/* 3. Alzheimer's disease — amyloid / tau / neuroinflammation          */
/* ------------------------------------------------------------------ */

const alzheimers: DiseaseDataset = {
  key: "alzheimers",
  disease: "Alzheimer's Disease",
  aliases: ["alzheimer", "alzheimers", "alzheimer's", "dementia", "amyloid", "neurodegeneration", "tau"],
  diseaseContext:
    "Late-onset Alzheimer's disease involves amyloid-β aggregation, tau hyperphosphorylation and microglia-driven neuroinflammation. Genetic risk (APOE, TREM2) points to lipid handling and innate immunity as emerging target axes alongside classical amyloid processing.",
  targets: [
    {
      gene: "BACE1",
      protein: "Beta-secretase 1",
      uniprot: "P56817",
      score: 76,
      associationScore: 0.72,
      druggability: 0.75,
      safety: 0.44,
      tractability: "Small molecule (aspartic protease)",
      expression: "Neuronal, elevated near amyloid plaques",
      pathways: [
        { source: "Reactome", name: "Amyloid fiber formation", id: "R-HSA-977225" },
        { source: "KEGG", name: "Alzheimer disease", id: "hsa05010" },
      ],
      summary:
        "BACE1 initiates amyloidogenic processing of APP. Inhibition reduces amyloid-β production but historical trials revealed cognitive-worsening liabilities.",
      mechanism: "Cleaves APP at the β-site generating the C99 fragment upstream of γ-secretase and Aβ.",
      reasoningFactors: [
        { label: "Rate-limiting amyloid step", weight: 0.3, direction: "supports", detail: "Directly upstream of Aβ generation." },
        { label: "Strong genetic support (APP mutations)", weight: 0.24, direction: "supports", detail: "Protective A673T mutation reduces BACE1 cleavage." },
        { label: "Cognitive worsening in trials", weight: 0.28, direction: "cautions", detail: "Verubecestat/atabecestat showed adverse cognitive signals." },
        { label: "Substrate promiscuity", weight: 0.18, direction: "cautions", detail: "Cleaves neuregulin and other substrates." },
      ],
      evidence: [
        { source: "OpenTargets", id: "ENSG00000186318", title: "BACE1–AD association", detail: "Association score 0.72.", strength: 0.72 },
        { source: "PubMed", id: "22801501", title: "A mutation in APP protects against Alzheimer's", detail: "A673T reduces β-cleavage and disease risk.", strength: 0.9, year: 2012 },
        { source: "ChEMBL", id: "CHEMBL4822", title: "Inhibitor bioactivity", detail: "Multiple clinical-stage BACE inhibitors profiled.", strength: 0.7 },
      ],
      knownDrugs: [
        { name: "Verubecestat", chemblId: "CHEMBL3545321", phase: "Phase III (discontinued)", moa: "BACE1 inhibitor", status: "clinical" },
      ],
      compensatoryRisk: "Moderate — γ-secretase flux and BACE2 partially buffer.",
    },
    {
      gene: "TREM2",
      protein: "Triggering receptor expressed on myeloid cells 2",
      uniprot: "Q9NZC2",
      score: 79,
      associationScore: 0.77,
      druggability: 0.58,
      safety: 0.7,
      tractability: "Biologic (agonist antibody)",
      expression: "Microglia",
      pathways: [
        { source: "Reactome", name: "Microglia response to Aβ", id: "R-HSA-9660826" },
        { source: "KEGG", name: "Alzheimer disease", id: "hsa05010" },
      ],
      summary:
        "TREM2 is a microglial receptor; loss-of-function variants (R47H) raise AD risk. Agonism enhances microglial clearance of amyloid, an emerging immunomodulatory strategy.",
      mechanism: "Innate-immune receptor driving microglial survival, phagocytosis and metabolic fitness around plaques.",
      reasoningFactors: [
        { label: "Strong human genetics (R47H)", weight: 0.32, direction: "supports", detail: "Rare variant roughly triples AD risk." },
        { label: "Enhances amyloid clearance", weight: 0.26, direction: "supports", detail: "Agonism boosts microglial phagocytosis." },
        { label: "Novel MoA / limited precedent", weight: 0.22, direction: "cautions", detail: "First-in-class immunomodulation carries development risk." },
        { label: "CNS delivery of biologics", weight: 0.2, direction: "cautions", detail: "Blood-brain barrier penetration is a hurdle." },
      ],
      evidence: [
        { source: "OpenTargets", id: "ENSG00000095970", title: "TREM2–AD association", detail: "Association score 0.77 driven by genetics.", strength: 0.77 },
        { source: "PubMed", id: "23150908", title: "TREM2 variants and Alzheimer's risk", detail: "R47H strongly associated with late-onset AD.", strength: 0.92, year: 2013 },
        { source: "UniProt", id: "Q9NZC2", title: "Receptor domain annotation", detail: "Ig-like V-type domain mediates ligand binding.", strength: 0.6 },
      ],
      knownDrugs: [
        { name: "AL002", chemblId: "CHEMBL-AL002", phase: "Phase II", moa: "TREM2 agonist antibody", status: "clinical" },
      ],
      compensatoryRisk: "Low — distinct innate-immune axis; complements amyloid-directed therapy.",
    },
    {
      gene: "MAPT",
      protein: "Microtubule-associated protein tau",
      uniprot: "P10636",
      score: 73,
      associationScore: 0.7,
      druggability: 0.5,
      safety: 0.6,
      tractability: "Biologic / antisense (aggregation-prone)",
      expression: "Neuronal (axonal)",
      pathways: [
        { source: "Reactome", name: "Tau phosphorylation & aggregation", id: "R-HSA-9006927" },
        { source: "KEGG", name: "Alzheimer disease", id: "hsa05010" },
      ],
      summary:
        "Tau pathology correlates more tightly with cognitive decline than amyloid. Lowering tau via antisense oligonucleotides or antibodies is under active investigation.",
      mechanism: "Stabilizes microtubules; hyperphosphorylation drives detachment, aggregation and neurofibrillary tangles.",
      reasoningFactors: [
        { label: "Tau burden tracks cognition", weight: 0.3, direction: "supports", detail: "Spatial spread mirrors clinical progression." },
        { label: "ASO lowering is tractable", weight: 0.24, direction: "supports", detail: "Intrathecal ASOs reduce tau in primates." },
        { label: "Physiological tau essentiality", weight: 0.24, direction: "cautions", detail: "Excessive lowering may impair neuronal function." },
        { label: "Intracellular target access", weight: 0.22, direction: "cautions", detail: "Antibodies mainly reach extracellular tau." },
      ],
      evidence: [
        { source: "OpenTargets", id: "ENSG00000186868", title: "MAPT–AD association", detail: "Association score 0.70.", strength: 0.7 },
        { source: "PubMed", id: "28483805", title: "Tau reduction by antisense oligonucleotide", detail: "Reduces tau pathology and rescues deficits in models.", strength: 0.85, year: 2017 },
      ],
      knownDrugs: [
        { name: "BIIB080 (tau ASO)", chemblId: "CHEMBL-BIIB080", phase: "Phase II", moa: "MAPT antisense oligonucleotide", status: "clinical" },
      ],
      compensatoryRisk: "Moderate — isoform balance (3R/4R) affects response.",
    },
  ],
  graph: {
    title: "Amyloid, tau and microglial axes in Alzheimer's",
    description:
      "BACE1 initiates amyloid-β generation; TREM2-driven microglia clear plaques (compensatory/protective), while tau aggregation propagates downstream neurodegeneration.",
    nodes: [
      { id: "app", label: "APP", type: "metabolite", x: 90, y: 60 },
      { id: "BACE1", label: "BACE1", type: "target", x: 90, y: 160, highlight: true, status: "inhibited" },
      { id: "abeta", label: "Amyloid-β", type: "metabolite", x: 90, y: 270, status: "upregulated" },
      { id: "plaque", label: "Aβ plaques", type: "regulator", x: 250, y: 270 },
      { id: "TREM2", label: "TREM2 microglia", type: "compensatory", x: 250, y: 380, highlight: true, status: "upregulated" },
      { id: "MAPT", label: "Tau (MAPT)", type: "target", x: 420, y: 160, highlight: true },
      { id: "tangle", label: "Neurofibrillary tangles", type: "regulator", x: 420, y: 270, status: "upregulated" },
      { id: "neuron", label: "Neurodegeneration", type: "regulator", x: 250, y: 130 },
    ],
    edges: [
      { from: "app", to: "BACE1", type: "converts" },
      { from: "BACE1", to: "abeta", type: "activates", label: "β-cleavage", animated: true },
      { from: "abeta", to: "plaque", type: "converts", animated: true },
      { from: "plaque", to: "neuron", type: "activates", label: "toxicity" },
      { from: "TREM2", to: "plaque", type: "inhibits", label: "clearance", animated: true },
      { from: "MAPT", to: "tangle", type: "activates", label: "aggregation", animated: true },
      { from: "tangle", to: "neuron", type: "activates" },
    ],
  },
}

export const DATASETS: DiseaseDataset[] = [pancreaticCancer, type2Diabetes, alzheimers]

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
  // Default to the flagship glycolysis dataset.
  return { dataset: pancreaticCancer, matched: false }
}
