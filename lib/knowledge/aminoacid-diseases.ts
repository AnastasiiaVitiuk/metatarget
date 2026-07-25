import type { DiseaseDataset } from "@/lib/knowledge/datasets"

/* ------------------------------------------------------------------ */
/* Phenylketonuria (PKU) — PAH deficiency / BH4 cofactor / Phe transport */
/* ------------------------------------------------------------------ */

export const phenylketonuria: DiseaseDataset = {
  key: "phenylketonuria",
  disease: "Phenylketonuria (PKU)",
  aliases: ["phenylketonuria", "pku", "pah deficiency", "hyperphenylalaninemia", "phenylalanine"],
  diseaseContext:
    "PKU is an inborn error of amino-acid metabolism caused by loss-of-function of phenylalanine hydroxylase (PAH), which converts phenylalanine to tyrosine using the BH4 cofactor. Phenylalanine accumulates to neurotoxic levels. Therapeutic strategy targets PAH proteostasis (pharmacological chaperones), BH4 cofactor supply and regeneration, and restriction of phenylalanine entry into the brain rather than direct enzyme replacement in situ.",
  targets: [
    {
      gene: "PAH",
      protein: "Phenylalanine-4-hydroxylase",
      uniprot: "P00439",
      score: 88,
      associationScore: 0.92,
      druggability: 0.71,
      safety: 0.7,
      tractability: "Small molecule (pharmacological chaperone; BH4-responsive)",
      expression: "Hepatic; the rate-limiting enzyme of phenylalanine catabolism",
      pathways: [
        { source: "KEGG", name: "Phenylalanine metabolism", id: "hsa00360" },
        { source: "Reactome", name: "Phenylalanine and tyrosine metabolism", id: "R-HSA-71182" },
        { source: "Human-GEM", name: "PAH reaction (MAR03875)", id: "MAR03875" },
      ],
      summary:
        "PAH is the defective enzyme in PKU. Many missense variants are destabilizing rather than catalytically dead, so pharmacological chaperones (BH4/sapropterin) that stabilize the folded tetramer restore residual flux — the central, validated node.",
      mechanism:
        "Catalyzes L-phenylalanine + BH4 + O2 → L-tyrosine + BH4-4a-carbinolamine. Sapropterin (synthetic BH4) binds the active site, shifts the folding equilibrium toward the stable tetramer, and rescues residual activity in BH4-responsive genotypes.",
      reasoningFactors: [
        {
          label: "Direct causal gene",
          weight: 0.32,
          direction: "supports",
          detail: "Loss-of-function PAH variants are the primary cause of classical PKU.",
        },
        {
          label: "Chaperone-responsive variants",
          weight: 0.26,
          direction: "supports",
          detail: "A large fraction of missense alleles respond to BH4 stabilization.",
        },
        {
          label: "Clinical precedent (sapropterin)",
          weight: 0.22,
          direction: "supports",
          detail: "Approved BH4 therapy validates the target and mechanism.",
        },
        {
          label: "Genotype-dependent response",
          weight: 0.2,
          direction: "cautions",
          detail: "Null/null genotypes have no residual enzyme to rescue.",
        },
      ],
      evidence: [
        {
          source: "OpenTargets",
          id: "ENSG00000171759",
          title: "PAH–phenylketonuria association",
          detail: "Association score 0.92 with genetic and clinical support.",
          strength: 0.92,
        },
        {
          source: "PubMed",
          id: "10767174",
          title: "BH4 responsiveness in PAH deficiency",
          detail: "Subset of patients lower blood Phe on BH4 supplementation.",
          strength: 0.9,
          year: 1999,
        },
        {
          source: "UniProt",
          id: "P00439",
          title: "PAH structure and variant annotation",
          detail: "Tetrameric BH4-dependent aromatic amino acid hydroxylase.",
          strength: 0.8,
        },
        {
          source: "ChEMBL",
          id: "CHEMBL1094",
          title: "Sapropterin bioactivity",
          detail: "Well-characterized cofactor/chaperone with clinical dosing.",
          strength: 0.78,
        },
      ],
      knownDrugs: [
        {
          name: "Sapropterin (BH4)",
          chemblId: "CHEMBL1094",
          phase: "Approved",
          moa: "Pharmacological chaperone / cofactor",
          status: "approved",
        },
        {
          name: "Pegvaliase",
          chemblId: "CHEMBL2108680",
          phase: "Approved",
          moa: "Phe-metabolizing enzyme substitution (bypass)",
          status: "approved",
        },
      ],
      compensatoryRisk:
        "Low-moderate — in null genotypes there is no residual PAH to stabilize; pair chaperone strategies with Phe-lowering (pegvaliase) or brain-transport modulation.",
      structure: {
        pdb: "1J8U",
        fold: "enzyme",
        length: 108,
        activeSites: [
          { pos: 30, residue: "Glu", label: "Glu330 iron ligand" },
          { pos: 55, residue: "His", label: "His285 catalytic iron coordination" },
          { pos: 78, residue: "Tyr", label: "Tyr138 BH4 stacking" },
        ],
      },
    },
    {
      gene: "GCH1",
      protein: "GTP cyclohydrolase 1",
      uniprot: "P30793",
      score: 79,
      associationScore: 0.7,
      druggability: 0.6,
      safety: 0.62,
      tractability: "Small molecule (allosteric; de-repress feedback inhibition)",
      expression: "Broad; rate-limiting for de novo BH4 biosynthesis",
      pathways: [
        { source: "KEGG", name: "Folate/biopterin biosynthesis", id: "hsa00790" },
        { source: "Reactome", name: "Tetrahydrobiopterin (BH4) biosynthesis", id: "R-HSA-1474151" },
        { source: "Human-GEM", name: "GTP cyclohydrolase reaction (MAR04333)", id: "MAR04333" },
      ],
      summary:
        "GCH1 is the rate-limiting enzyme of de novo BH4 synthesis. Raising endogenous BH4 supply supports PAH activity and offers a cofactor-supply route parallel to exogenous sapropterin.",
      mechanism:
        "Converts GTP to dihydroneopterin triphosphate, the committed step of BH4 biosynthesis. GCH1 is feedback-inhibited by BH4 via GFRP; relieving this feedback increases the cofactor pool that PAH depends on.",
      reasoningFactors: [
        {
          label: "Rate-limiting BH4 supply",
          weight: 0.3,
          direction: "supports",
          detail: "Sets the ceiling on endogenous cofactor available to PAH.",
        },
        {
          label: "Endogenous vs exogenous cofactor",
          weight: 0.24,
          direction: "supports",
          detail: "Boosting synthesis complements sapropterin dosing.",
        },
        {
          label: "GFRP feedback handle",
          weight: 0.22,
          direction: "supports",
          detail: "Allosteric de-repression is a tractable modulation point.",
        },
        {
          label: "Pleiotropic BH4 roles",
          weight: 0.24,
          direction: "cautions",
          detail: "BH4 also drives NO synthase and monoamine synthesis — dose carefully.",
        },
      ],
      evidence: [
        {
          source: "OpenTargets",
          id: "ENSG00000131979",
          title: "GCH1–biopterin metabolism",
          detail: "Association with BH4-deficient hyperphenylalaninemia.",
          strength: 0.7,
        },
        {
          source: "PubMed",
          id: "21937992",
          title: "GCH1/GFRP regulation of BH4",
          detail: "Feedback control of cofactor availability.",
          strength: 0.82,
          year: 2011,
        },
        {
          source: "Reactome",
          id: "R-HSA-1474151",
          title: "BH4 biosynthesis pathway",
          detail: "GCH1 at the committed first step.",
          strength: 0.72,
        },
        {
          source: "ChEMBL",
          id: "CHEMBL2321622",
          title: "GCH1 modulator bioactivity",
          detail: "Emerging chemical matter around the GFRP interface.",
          strength: 0.5,
        },
      ],
      knownDrugs: [
        {
          name: "Sepiapterin",
          chemblId: "CHEMBL manufacturing",
          phase: "Phase III",
          moa: "BH4 precursor (raises cofactor pool)",
          status: "clinical",
        },
      ],
      compensatoryRisk:
        "Moderate — GFRP feedback re-tightens as BH4 rises; sustained benefit may need combined precursor supply.",
      structure: {
        pdb: "1FB1",
        fold: "enzyme",
        length: 92,
        activeSites: [
          { pos: 27, residue: "Cys", label: "Cys141 zinc coordination" },
          { pos: 49, residue: "His", label: "His112 catalytic" },
          { pos: 70, residue: "Ser", label: "Ser135 GFRP interface" },
        ],
      },
    },
    {
      gene: "SLC7A5",
      protein: "Large neutral amino acid transporter (LAT1)",
      uniprot: "Q01650",
      score: 74,
      associationScore: 0.64,
      druggability: 0.68,
      safety: 0.55,
      tractability: "Small molecule (competitive transport inhibitor)",
      expression: "Blood-brain barrier endothelium; high in proliferating tissue",
      pathways: [
        { source: "Reactome", name: "Amino acid transport across the plasma membrane", id: "R-HSA-352230" },
        { source: "KEGG", name: "Protein digestion and absorption", id: "hsa04974" },
        { source: "Human-GEM", name: "LAT1 antiport (MAR05029)", id: "MAR05029" },
      ],
      summary:
        "LAT1 shuttles phenylalanine across the blood-brain barrier. Because PKU neurotoxicity is driven by brain Phe entry, modulating LAT1 (or saturating it with large neutral amino acids) blunts CNS exposure independent of blood Phe.",
      mechanism:
        "Na+-independent antiporter exchanging large neutral amino acids. Large-neutral-amino-acid (LNAA) therapy competitively occupies LAT1, reducing net phenylalanine flux into the brain.",
      reasoningFactors: [
        {
          label: "Gatekeeper of brain Phe",
          weight: 0.3,
          direction: "supports",
          detail: "Directly governs the neurotoxic compartment in PKU.",
        },
        {
          label: "LNAA clinical precedent",
          weight: 0.24,
          direction: "supports",
          detail: "LNAA supplementation lowers brain Phe on MRS imaging.",
        },
        {
          label: "Blood-Phe-independent benefit",
          weight: 0.2,
          direction: "supports",
          detail: "Works even when systemic Phe remains elevated.",
        },
        {
          label: "Broad substrate role",
          weight: 0.26,
          direction: "cautions",
          detail: "LAT1 also imports drugs and thyroid hormone — selectivity matters.",
        },
      ],
      evidence: [
        {
          source: "OpenTargets",
          id: "ENSG00000103257",
          title: "SLC7A5 amino acid transport",
          detail: "BBB transporter with strong tractability annotation.",
          strength: 0.64,
        },
        {
          source: "PubMed",
          id: "23443317",
          title: "LNAA therapy reduces brain phenylalanine",
          detail: "Competitive LAT1 occupancy lowers CNS Phe.",
          strength: 0.8,
          year: 2013,
        },
        {
          source: "UniProt",
          id: "Q01650",
          title: "LAT1 topology and CD98 heterodimer",
          detail: "Functions with SLC3A2 chaperone subunit.",
          strength: 0.7,
        },
        {
          source: "ChEMBL",
          id: "CHEMBL1741218",
          title: "LAT1 inhibitor series (JPH203)",
          detail: "Selective inhibitors in oncology repurposable here.",
          strength: 0.66,
        },
      ],
      knownDrugs: [
        {
          name: "LNAA mixture",
          chemblId: "CHEMBL-LNAA",
          phase: "Approved (medical food)",
          moa: "Competitive LAT1 substrate load",
          status: "approved",
        },
        {
          name: "JPH203",
          chemblId: "CHEMBL1741218",
          phase: "Phase I",
          moa: "Selective LAT1 inhibitor",
          status: "clinical",
        },
      ],
      compensatoryRisk:
        "Moderate — other neutral-amino-acid transporters partially compensate; combine with blood-Phe lowering for durable CNS protection.",
      structure: {
        pdb: "6IRS",
        fold: "transporter",
        length: 120,
        activeSites: [
          { pos: 40, residue: "Phe", label: "Phe252 substrate selectivity" },
          { pos: 66, residue: "Ser", label: "Ser66 substrate coordination" },
          { pos: 95, residue: "Gly", label: "Gly65 gating hinge" },
        ],
      },
    },
    {
      gene: "DNAJC12",
      protein: "DnaJ homolog subfamily C member 12",
      uniprot: "Q9UKB3",
      score: 70,
      associationScore: 0.6,
      druggability: 0.42,
      safety: 0.66,
      tractability: "Proteostasis modulation (co-chaperone stabilization)",
      expression: "Co-expressed with aromatic amino acid hydroxylases",
      pathways: [
        { source: "Reactome", name: "Chaperone-mediated protein folding", id: "R-HSA-390466" },
        { source: "UniProt", name: "HSP40 co-chaperone of PAH", id: "Q9UKB3" },
        { source: "Human-GEM", name: "PAH folding support", id: "MAR-DNAJC12" },
      ],
      summary:
        "DNAJC12 is the HSP40 co-chaperone that helps fold PAH (and TH/TPH). Its loss causes hyperphenylalaninemia; stabilizing the PAH–DNAJC12 axis is an emerging proteostasis strategy.",
      mechanism:
        "Recruits HSP70 to nascent PAH, promoting correct folding of the tetramer. Enhancing this chaperone cycle raises the pool of functional PAH available for BH4-dependent catalysis.",
      reasoningFactors: [
        {
          label: "Upstream of PAH folding",
          weight: 0.3,
          direction: "supports",
          detail: "Controls how much functional PAH is produced.",
        },
        {
          label: "Distinct genetic PKU cause",
          weight: 0.26,
          direction: "supports",
          detail: "DNAJC12 variants produce a treatable hyperphenylalaninemia.",
        },
        {
          label: "Proteostasis leverage",
          weight: 0.18,
          direction: "supports",
          detail: "Chaperone tuning can rescue multiple destabilized variants at once.",
        },
        {
          label: "Undruggable-leaning target class",
          weight: 0.26,
          direction: "cautions",
          detail: "Co-chaperones are hard to drug with small molecules directly.",
        },
      ],
      evidence: [
        {
          source: "OpenTargets",
          id: "ENSG00000108176",
          title: "DNAJC12 hyperphenylalaninemia",
          detail: "Recessive cause of BH4-responsive HPA.",
          strength: 0.6,
        },
        {
          source: "PubMed",
          id: "28689571",
          title: "DNAJC12 deficiency defines a new HPA",
          detail: "Chaperone loss destabilizes PAH and monoamine synthesis.",
          strength: 0.85,
          year: 2017,
        },
        {
          source: "UniProt",
          id: "Q9UKB3",
          title: "DNAJC12 HSP40 domain",
          detail: "J-domain co-chaperone specificity for AAA hydroxylases.",
          strength: 0.7,
        },
        {
          source: "Reactome",
          id: "R-HSA-390466",
          title: "Chaperone-mediated folding",
          detail: "HSP70/HSP40 cycle context.",
          strength: 0.55,
        },
      ],
      knownDrugs: [],
      compensatoryRisk:
        "High — as a co-chaperone it is difficult to drug directly; may be better used as a stratification biomarker guiding BH4 therapy.",
      structure: {
        pdb: "6NZ8",
        fold: "enzyme",
        length: 84,
        activeSites: [
          { pos: 22, residue: "His", label: "HPD motif His (HSP70 activation)" },
          { pos: 23, residue: "Pro", label: "HPD motif Pro" },
          { pos: 24, residue: "Asp", label: "HPD motif Asp" },
        ],
      },
    },
  ],
  graph: {
    title: "Phenylalanine clearance, BH4 cofactor supply and brain entry",
    description:
      "PAH (deficient, red) converts Phe to Tyr using BH4. GCH1 supplies BH4; DNAJC12 folds PAH. When hepatic clearance fails, excess Phe crosses the blood-brain barrier via LAT1 (amber) to cause neurotoxicity.",
    nodes: [
      { id: "phe", label: "Phenylalanine", type: "metabolite", x: 90, y: 90, status: "upregulated" },
      { id: "PAH", label: "PAH", type: "target", x: 240, y: 160, highlight: true, status: "inhibited" },
      { id: "bh4", label: "BH4 cofactor", type: "metabolite", x: 240, y: 60 },
      { id: "GCH1", label: "GCH1", type: "target", x: 400, y: 60, highlight: true },
      { id: "DNAJC12", label: "DNAJC12", type: "target", x: 400, y: 200, highlight: true },
      { id: "tyr", label: "Tyrosine", type: "metabolite", x: 90, y: 240 },
      { id: "SLC7A5", label: "LAT1", type: "compensatory", x: 240, y: 320, status: "upregulated" },
      { id: "brain", label: "Brain Phe (toxic)", type: "regulator", x: 90, y: 400, status: "upregulated" },
    ],
    edges: [
      { from: "phe", to: "PAH", type: "converts", animated: true },
      { from: "PAH", to: "tyr", type: "activates", label: "hydroxylate", animated: true },
      { from: "bh4", to: "PAH", type: "activates", label: "cofactor", animated: true },
      { from: "GCH1", to: "bh4", type: "activates", label: "synthesis", animated: true },
      { from: "DNAJC12", to: "PAH", type: "activates", label: "fold" },
      { from: "phe", to: "SLC7A5", type: "converts", label: "excess" },
      { from: "SLC7A5", to: "brain", type: "inhibits", label: "BBB entry", animated: true },
    ],
  },
}

/* ------------------------------------------------------------------ */
/* Maple Syrup Urine Disease (MSUD) — branched-chain amino acid catabolism */
/* ------------------------------------------------------------------ */

export const msud: DiseaseDataset = {
  key: "msud",
  disease: "Maple Syrup Urine Disease (MSUD)",
  aliases: ["maple syrup urine disease", "msud", "branched-chain", "bcaa", "bckdh", "leucine"],
  diseaseContext:
    "MSUD is caused by deficiency of the branched-chain α-ketoacid dehydrogenase (BCKDH) complex, blocking catabolism of leucine, isoleucine and valine. Toxic branched-chain amino/keto acids accumulate. The most tractable strategy is not replacing the complex but activating residual BCKDH by inhibiting its regulatory kinase (BCKDK) and tuning the phosphatase/transport axis.",
  targets: [
    {
      gene: "BCKDK",
      protein: "Branched-chain α-ketoacid dehydrogenase kinase",
      uniprot: "O14874",
      score: 85,
      associationScore: 0.78,
      druggability: 0.8,
      safety: 0.64,
      tractability: "Small molecule (ATP-competitive & allosteric inhibitors validated)",
      expression: "Mitochondrial matrix; regulates the BCKDH complex",
      pathways: [
        { source: "KEGG", name: "Valine, leucine and isoleucine degradation", id: "hsa00280" },
        { source: "Reactome", name: "Branched-chain amino acid catabolism", id: "R-HSA-70895" },
        { source: "Human-GEM", name: "BCKDH regulation (MAR03765)", id: "MAR03765" },
      ],
      summary:
        "BCKDK phosphorylates and inactivates the BCKDH complex. Inhibiting the kinase reactivates residual complex activity, lowering toxic branched-chain metabolites — a rare inborn error with a genuinely druggable regulatory handle.",
      mechanism:
        "Phosphorylates the E1α (BCKDHA) subunit at Ser293, switching off the complex. BT2 and related inhibitors block the kinase, keeping BCKDH dephosphorylated and active, increasing branched-chain keto-acid clearance.",
      reasoningFactors: [
        {
          label: "Reactivates residual enzyme",
          weight: 0.32,
          direction: "supports",
          detail: "Turns on the patient's own partially-functional BCKDH complex.",
        },
        {
          label: "Highly druggable kinase pocket",
          weight: 0.26,
          direction: "supports",
          detail: "Validated ATP-competitive and allosteric chemical matter (BT2).",
        },
        {
          label: "Preclinical rescue",
          weight: 0.22,
          direction: "supports",
          detail: "BCKDK inhibition lowers BCAA in disease models.",
        },
        {
          label: "Systemic BCAA lowering",
          weight: 0.2,
          direction: "cautions",
          detail: "Excessive BCAA depletion could impair mTOR/anabolic signaling.",
        },
      ],
      evidence: [
        {
          source: "OpenTargets",
          id: "ENSG00000103507",
          title: "BCKDK–BCAA metabolism",
          detail: "Regulatory kinase with strong tractability score.",
          strength: 0.78,
        },
        {
          source: "PubMed",
          id: "24847884",
          title: "BT2 activates BCKDH and lowers BCAA",
          detail: "Kinase inhibition reduces branched-chain metabolites in vivo.",
          strength: 0.87,
          year: 2014,
        },
        {
          source: "UniProt",
          id: "O14874",
          title: "BCKDK kinase domain",
          detail: "GHKL-family kinase regulating BCKDH.",
          strength: 0.74,
        },
        {
          source: "ChEMBL",
          id: "CHEMBL3391121",
          title: "BCKDK inhibitor series",
          detail: "BT2 analogues with defined SAR.",
          strength: 0.7,
        },
      ],
      knownDrugs: [
        {
          name: "BT2",
          chemblId: "CHEMBL3391121",
          phase: "Preclinical",
          moa: "BCKDK inhibitor (activates BCKDH)",
          status: "preclinical",
        },
      ],
      compensatoryRisk:
        "Moderate — phosphatase PPM1K opposes the kinase; durable activation may require balancing both arms of the regulatory cycle.",
      structure: {
        pdb: "1GKZ",
        fold: "kinase",
        length: 102,
        activeSites: [
          { pos: 33, residue: "His", label: "GHKL ATP-binding His" },
          { pos: 58, residue: "Asn", label: "Asn98 Mg2+ coordination" },
          { pos: 80, residue: "Asp", label: "Asp catalytic base" },
        ],
      },
    },
    {
      gene: "BCKDHA",
      protein: "BCKDH E1 component alpha subunit",
      uniprot: "P12694",
      score: 78,
      associationScore: 0.85,
      druggability: 0.5,
      safety: 0.68,
      tractability: "Chaperone / cofactor (thiamine-responsive variants)",
      expression: "Mitochondrial matrix; catalytic core of BCKDH",
      pathways: [
        { source: "KEGG", name: "Valine, leucine and isoleucine degradation", id: "hsa00280" },
        { source: "Reactome", name: "BCKDH complex catalysis", id: "R-HSA-70895" },
        { source: "Human-GEM", name: "BCKDH E1 reaction (MAR03767)", id: "MAR03767" },
      ],
      summary:
        "BCKDHA is the catalytic subunit deficient in classic MSUD. Thiamine (its cofactor precursor) rescues a subset of variants, and stabilizing the E1 fold is a proteostasis opportunity.",
      mechanism:
        "Uses thiamine pyrophosphate to decarboxylate branched-chain keto-acids. Thiamine-responsive variants regain activity with high-dose cofactor; the subunit is also the substrate switched off by BCKDK phosphorylation.",
      reasoningFactors: [
        {
          label: "Direct causal subunit",
          weight: 0.3,
          direction: "supports",
          detail: "Loss-of-function drives classic MSUD.",
        },
        {
          label: "Thiamine-responsive subset",
          weight: 0.26,
          direction: "supports",
          detail: "Cofactor supplementation rescues specific genotypes.",
        },
        {
          label: "Synergy with BCKDK inhibition",
          weight: 0.22,
          direction: "supports",
          detail: "Keeping E1 dephosphorylated amplifies residual activity.",
        },
        {
          label: "Enzyme-core tractability",
          weight: 0.22,
          direction: "cautions",
          detail: "Direct activation of a multi-subunit core enzyme is difficult.",
        },
      ],
      evidence: [
        {
          source: "OpenTargets",
          id: "ENSG00000248098",
          title: "BCKDHA–MSUD association",
          detail: "High genetic association with the disease.",
          strength: 0.85,
        },
        {
          source: "PubMed",
          id: "8250835",
          title: "Thiamine-responsive MSUD",
          detail: "Cofactor supplementation improves flux in some patients.",
          strength: 0.8,
          year: 1993,
        },
        {
          source: "UniProt",
          id: "P12694",
          title: "BCKDHA TPP-binding fold",
          detail: "E1α subunit annotation.",
          strength: 0.72,
        },
        {
          source: "Reactome",
          id: "R-HSA-70895",
          title: "BCAA catabolism",
          detail: "BCKDH complex reaction context.",
          strength: 0.6,
        },
      ],
      knownDrugs: [
        {
          name: "Thiamine (high-dose)",
          chemblId: "CHEMBL1547",
          phase: "Approved",
          moa: "Cofactor (TPP) support of E1",
          status: "approved",
        },
      ],
      compensatoryRisk:
        "Moderate — null variants leave no core activity to rescue; stratify by thiamine responsiveness before cofactor therapy.",
      structure: {
        pdb: "1DTW",
        fold: "enzyme",
        length: 100,
        activeSites: [
          { pos: 45, residue: "His", label: "His291 TPP coordination" },
          { pos: 62, residue: "Ser", label: "Ser293 (BCKDK phospho-site)" },
          { pos: 88, residue: "Tyr", label: "Tyr substrate pocket" },
        ],
      },
    },
    {
      gene: "PPM1K",
      protein: "Protein phosphatase 1K, mitochondrial",
      uniprot: "Q8N3J5",
      score: 72,
      associationScore: 0.62,
      druggability: 0.48,
      safety: 0.6,
      tractability: "Modulation (phosphatase tuning; indirect)",
      expression: "Mitochondrial matrix; activates BCKDH by dephosphorylation",
      pathways: [
        { source: "Reactome", name: "BCKDH activity regulation", id: "R-HSA-70895" },
        { source: "KEGG", name: "Valine, leucine and isoleucine degradation", id: "hsa00280" },
        { source: "Human-GEM", name: "BCKDH dephosphorylation (MAR03766)", id: "MAR03766" },
      ],
      summary:
        "PPM1K dephosphorylates and activates BCKDH, directly opposing BCKDK. Supporting its activity biases the regulatory cycle toward branched-chain clearance.",
      mechanism:
        "Removes the inhibitory Ser293 phosphate on BCKDHA placed by BCKDK. Higher PPM1K activity keeps the complex active; loss of PPM1K mimics kinase overactivity.",
      reasoningFactors: [
        {
          label: "Opposes the disease-driving kinase",
          weight: 0.3,
          direction: "supports",
          detail: "Directly reactivates BCKDH by dephosphorylation.",
        },
        {
          label: "Complements BCKDK inhibition",
          weight: 0.24,
          direction: "supports",
          detail: "Dual control of the phospho-switch improves durability.",
        },
        {
          label: "Metabolic-signaling node",
          weight: 0.2,
          direction: "supports",
          detail: "Links BCAA levels to broader mitochondrial signaling.",
        },
        {
          label: "Phosphatase druggability",
          weight: 0.26,
          direction: "cautions",
          detail: "Activating a phosphatase with small molecules is challenging.",
        },
      ],
      evidence: [
        {
          source: "OpenTargets",
          id: "ENSG00000163644",
          title: "PPM1K–BCAA regulation",
          detail: "Phosphatase controlling BCKDH activity state.",
          strength: 0.62,
        },
        {
          source: "PubMed",
          id: "17307971",
          title: "PPM1K activates BCKDH",
          detail: "Mitochondrial phosphatase of the branched-chain complex.",
          strength: 0.78,
          year: 2007,
        },
        {
          source: "UniProt",
          id: "Q8N3J5",
          title: "PPM1K PP2C fold",
          detail: "Mn2+-dependent mitochondrial phosphatase.",
          strength: 0.68,
        },
        {
          source: "Reactome",
          id: "R-HSA-70895",
          title: "BCKDH regulation",
          detail: "Phosphatase arm of the phospho-switch.",
          strength: 0.55,
        },
      ],
      knownDrugs: [],
      compensatoryRisk:
        "High — as an activator target and PP2C-family phosphatase it is hard to drug directly; most useful combined with BCKDK inhibition.",
      structure: {
        pdb: "5KEF",
        fold: "enzyme",
        length: 90,
        activeSites: [
          { pos: 30, residue: "Asp", label: "Asp Mn2+ coordination" },
          { pos: 55, residue: "Glu", label: "Glu metal ligand" },
          { pos: 74, residue: "Arg", label: "Arg phosphate binding" },
        ],
      },
    },
    {
      gene: "SLC7A5",
      protein: "Large neutral amino acid transporter (LAT1)",
      uniprot: "Q01650",
      score: 69,
      associationScore: 0.55,
      druggability: 0.68,
      safety: 0.55,
      tractability: "Small molecule (competitive transport inhibitor)",
      expression: "Blood-brain barrier endothelium",
      pathways: [
        { source: "Reactome", name: "Amino acid transport across the plasma membrane", id: "R-HSA-352230" },
        { source: "KEGG", name: "Protein digestion and absorption", id: "hsa04974" },
        { source: "Human-GEM", name: "LAT1 antiport (MAR05029)", id: "MAR05029" },
      ],
      summary:
        "LAT1 carries leucine (and other BCAAs) across the blood-brain barrier. In MSUD, leucine is the principal neurotoxin, so limiting its CNS entry via LAT1 is neuroprotective independent of plasma levels.",
      mechanism:
        "Na+-independent antiporter for large neutral amino acids including leucine. Competitive loading or inhibition reduces net leucine flux into the brain during metabolic crises.",
      reasoningFactors: [
        {
          label: "Gatekeeper of brain leucine",
          weight: 0.3,
          direction: "supports",
          detail: "Controls entry of the dominant neurotoxin in MSUD.",
        },
        {
          label: "Crisis-window utility",
          weight: 0.24,
          direction: "supports",
          detail: "Acute CNS protection during decompensation.",
        },
        {
          label: "Repurposable inhibitors",
          weight: 0.2,
          direction: "supports",
          detail: "Oncology LAT1 inhibitors provide a starting point.",
        },
        {
          label: "Broad substrate role",
          weight: 0.26,
          direction: "cautions",
          detail: "Also transports other neutral amino acids and drugs.",
        },
      ],
      evidence: [
        {
          source: "OpenTargets",
          id: "ENSG00000103257",
          title: "SLC7A5 amino acid transport",
          detail: "BBB transporter with strong tractability.",
          strength: 0.55,
        },
        {
          source: "PubMed",
          id: "16037819",
          title: "Leucine transport and MSUD neurotoxicity",
          detail: "Brain leucine entry drives encephalopathy.",
          strength: 0.76,
          year: 2005,
        },
        {
          source: "UniProt",
          id: "Q01650",
          title: "LAT1 topology",
          detail: "CD98hc heterodimer transporter.",
          strength: 0.7,
        },
        {
          source: "ChEMBL",
          id: "CHEMBL1741218",
          title: "LAT1 inhibitor (JPH203)",
          detail: "Selective inhibitor chemotype.",
          strength: 0.66,
        },
      ],
      knownDrugs: [
        {
          name: "JPH203",
          chemblId: "CHEMBL1741218",
          phase: "Phase I",
          moa: "Selective LAT1 inhibitor",
          status: "clinical",
        },
      ],
      compensatoryRisk:
        "Moderate — redundant neutral-amino-acid transporters limit single-target efficacy; best as adjunct during crises.",
      structure: {
        pdb: "6IRS",
        fold: "transporter",
        length: 120,
        activeSites: [
          { pos: 40, residue: "Phe", label: "Phe252 substrate selectivity" },
          { pos: 66, residue: "Ser", label: "Ser66 substrate coordination" },
          { pos: 95, residue: "Gly", label: "Gly65 gating hinge" },
        ],
      },
    },
  ],
  graph: {
    title: "Branched-chain amino acid catabolism and its phospho-switch",
    description:
      "The BCKDH complex (deficient, red) clears branched-chain keto-acids. BCKDK switches it off; PPM1K switches it on. Leucine that escapes clearance crosses the blood-brain barrier via LAT1 (amber) to cause encephalopathy.",
    nodes: [
      { id: "bcaa", label: "Leu / Ile / Val", type: "metabolite", x: 90, y: 90, status: "upregulated" },
      { id: "bcka", label: "Branched keto-acids", type: "metabolite", x: 90, y: 200, status: "upregulated" },
      { id: "BCKDHA", label: "BCKDH", type: "target", x: 240, y: 200, highlight: true, status: "inhibited" },
      { id: "BCKDK", label: "BCKDK", type: "target", x: 400, y: 120, highlight: true },
      { id: "PPM1K", label: "PPM1K", type: "target", x: 400, y: 280, highlight: true },
      { id: "acyl", label: "Acyl-CoA (cleared)", type: "metabolite", x: 240, y: 320 },
      { id: "SLC7A5", label: "LAT1", type: "compensatory", x: 90, y: 320, status: "upregulated" },
      { id: "brain", label: "Brain leucine (toxic)", type: "regulator", x: 90, y: 420, status: "upregulated" },
    ],
    edges: [
      { from: "bcaa", to: "bcka", type: "converts" },
      { from: "bcka", to: "BCKDHA", type: "converts", animated: true },
      { from: "BCKDHA", to: "acyl", type: "activates", label: "decarboxylate", animated: true },
      { from: "BCKDK", to: "BCKDHA", type: "inhibits", label: "phospho-off", animated: true },
      { from: "PPM1K", to: "BCKDHA", type: "activates", label: "phospho-on", animated: true },
      { from: "bcaa", to: "SLC7A5", type: "converts", label: "excess" },
      { from: "SLC7A5", to: "brain", type: "inhibits", label: "BBB entry", animated: true },
    ],
  },
}
