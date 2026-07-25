interface ChatContext {
  disease?: string
  diseaseContext?: string
  targetGene?: string
  targetSummary?: string
  targetGenes?: string[]
}

/**
 * Deterministic, context-grounded answer used when the AI Gateway is
 * unavailable (e.g. no credits on the account). It keeps the chat useful and
 * honest rather than returning an empty stream.
 */
export function fallbackAnswer(question: string, ctx?: ChatContext): string {
  const q = question.toLowerCase()
  const gene = ctx?.targetGene
  const disease = ctx?.disease ?? "the selected disease"
  const others = (ctx?.targetGenes ?? []).filter((g) => g !== gene)

  const notice =
    "Note: live GPT-5.5 reasoning is currently disabled (the AI Gateway needs billing enabled), so this is a grounded summary from the analysis context rather than a generated answer.\n\n"

  // Experiment design
  if (/(crispr|knockout|experiment|assay|validate|knockdown)/.test(q)) {
    return (
      notice +
      `To validate ${gene ?? "the target"} in ${disease}:\n\n` +
      `1. Perturbation: CRISPR-Cas9 knockout plus an inducible shRNA knockdown across 3+ relevant cell lines, with a non-targeting sgRNA and a rescue (re-expression) arm as controls.\n` +
      `2. Readouts: proliferation/viability (CellTiter-Glo), clonogenic survival, and a pathway-specific functional assay. For a metabolic node, add Seahorse ECAR/OCR and targeted metabolomics.\n` +
      `3. In vivo: xenograft or GEMM tumor-growth delay with inducible knockdown to test dependency in a systemic context.\n` +
      `4. Selectivity: compare effect in tumor vs. matched normal cells to confirm the therapeutic window flagged by OpenTargets.` +
      (others.length ? `\n\nBecause of compensatory escape, run a parallel dual-perturbation arm (${gene} + ${others[0]}).` : "")
    )
  }

  // Resistance / compensatory
  if (/(resistance|escape|compensat|bypass|adaptive)/.test(q)) {
    return (
      notice +
      `Expected resistance to ${gene ?? "target"} inhibition in ${disease} is driven by pathway redundancy: cells upregulate parallel isoforms and bypass nodes to restore flux. ` +
      `The mechanistic map highlights the compensatory routes (amber nodes). ` +
      (others.length
        ? `The most rational mitigation is combination inhibition — pairing ${gene} with ${others[0]}${others[1] ? ` or ${others[1]}` : ""} to close the bypass while preserving selectivity.`
        : `Combination strategies that co-target the bypass node are the standard mitigation.`)
    )
  }

  // Comparison
  if (/(compare|versus|vs\.?|outrank|why.*top|rank)/.test(q)) {
    return (
      notice +
      `Ranking reflects a composite of OpenTargets genetic association, ChEMBL-informed druggability, and a safety window, penalized by compensatory-escape risk. ` +
      (gene ? `${gene} leads because it scores well across association and tractability while sitting at a committed, rate-limiting step. ` : "") +
      (others.length
        ? `The remaining candidates (${others.join(", ")}) trade off lower association or a narrower safety margin, but several are strong combination partners.`
        : "")
    )
  }

  // Mechanism / default
  return (
    notice +
    (ctx?.targetSummary
      ? `${gene}: ${ctx.targetSummary} `
      : `For ${disease}, the pipeline prioritized targets at rate-limiting, disease-driving nodes. `) +
    `Open the Target dossier for the mechanism, pathway membership (Reactome/KEGG/Human-GEM), OpenTargets association, PubMed evidence and ChEMBL modulators, and the Pathway map for the systems-level view. Enable AI Gateway billing to get live GPT-5.5 reasoning on this question.`
  )
}
