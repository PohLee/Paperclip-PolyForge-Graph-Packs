import { isDeepStrictEqual } from 'node:util';
import { checkCompatibilityProof, checkModernizeBasis, checkReviewAxes } from './technical-workflow.mjs';

export const compatibilityReview = run => run.graph.id === 'verification' && run.graph.version === '0.1.11';
export const independentReview = run => run.graph.id === 'verification' && ['0.1.10', '0.1.11'].includes(run.graph.version);

export function checkQaApprovalSubjects(run, nodeId, evidence, manifest) {
  const merge = nodeId === 'g5';
  const kind = merge ? 'merge_evidence' : 'verification_manifest';
  const records = (evidence ?? []).filter(item => item.kind === kind);
  const covers = subject => subject && records[0]?.subjectRefs?.some(ref => ref.artifactId === subject.id && ref.version === subject.version);
  const pr = run.input.pr_head;
  if (merge && (records.length !== 1 || !covers({ id: `pr:${pr.repository}#${pr.pullNumber}`, version: pr.headSha }) || !covers(manifest))) {
    throw new Error('G5 approval must bind the PR head and verification manifest');
  }
  if (!merge && !covers(manifest)) throw new Error('Acceptance must bind the current verification manifest');
}

// Only evidence from the pinned run belongs here. G5 obtains a fresh pull
// request, check results and project configuration at the time of its decision.
export function checkVerificationEvidence(run, kind, payload, read) {
  switch (kind) {
    case 'modernize_report':
      if (compatibilityReview(run)) checkModernizeBasis(payload, run.input.pr_head.headSha);
      break;
    case 'head_security_review':
      if (independentReview(run) && payload.headSha !== run.input.pr_head.headSha) throw new Error('Security review head changed');
      break;
    case 'pr_reviews': {
      if (payload.headSha !== run.input.pr_head.headSha) throw new Error('Review must match PR head');
      if (compatibilityReview(run)) checkReviewAxes(payload);
      if (independentReview(run)) {
        const security = read(run, 'security-review', 'head_security_review');
        if (!security || security.headSha !== payload.headSha || !isDeepStrictEqual(payload.reviews['security-review'], security.review)) {
          throw new Error('PE must preserve the independent security review for the same PR head');
        }
      }
      break;
    }
    case 'verification_manifest': {
      const scope = run.input.verification_scope;
      if (payload.checkoutSha !== run.input.pr_head.headSha || !isDeepStrictEqual(payload.expectedScenarios, scope.expectedScenarios) ||
          !isDeepStrictEqual(payload.dimensions, scope.dimensions)) throw new Error('Verification must use exact head and approved scope');
      if (independentReview(run) && (typeof payload.regressionCheck !== 'string' || !payload.regressionCheck.trim())) {
        throw new Error('Full regression check required: regressionCheck must name the check');
      }
      if (compatibilityReview(run)) checkCompatibilityProof(payload, read(run, 'modernize', 'modernize_report'));
      break;
    }
  }
}
