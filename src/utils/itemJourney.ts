import type {
  ItemClaim,
  JourneyStageId,
  LostFoundItem,
  MatchCandidate,
} from '../types';

export interface JourneyStepView {
  id: JourneyStageId;
  stepNumber: number;
  title: string;
  description: string;
  timestamp?: string;
  state: 'completed' | 'current' | 'rejected' | 'upcoming' | 'optional';
}

export function buildItemJourneySteps(
  item: LostFoundItem,
  claimsForItem: ItemClaim[],
  matchesForItem: MatchCandidate[]
): JourneyStepView[] {
  const historyMap = new Map(
    (item.journey_history || []).map((ev) => [ev.stage, ev])
  );

  const sortedClaims = [...claimsForItem].sort((a, b) =>
    b.created_at.localeCompare(a.created_at)
  );
  const approvedClaim = sortedClaims.find((c) => c.status === 'Approved');
  const pendingClaim = sortedClaims.find((c) => c.status === 'Pending');
  const latestClaim = approvedClaim || pendingClaim || sortedClaims[0];

  const confirmedMatch = matchesForItem.find(
    (m) => m.decisionStatus === 'confirmed'
  );
  const topMatch = confirmedMatch || matchesForItem[0];

  const isReturnedConfirmed = Boolean(
    item.handover_confirmed_at ||
      (approvedClaim && item.status === 'Resolved')
  );
  const isMatchedHandover = item.status === 'Matched / Handover Scheduled';
  const isResolved = item.status === 'Resolved';
  const isArchived = item.status === 'Archived';

  // Stage 1: Item Reported
  const stage1: JourneyStepView = {
    id: 'reported',
    stepNumber: 1,
    title: 'Item Reported',
    description: `${item.type} item report submitted for ${item.location}.`,
    timestamp: historyMap.get('reported')?.timestamp || item.created_at,
    state: 'completed',
  };

  // Stage 2: Item Listed
  const stage2: JourneyStepView = {
    id: 'listed',
    stepNumber: 2,
    title: 'Item Listed',
    description: isArchived
      ? 'Moved to archived campus registry records.'
      : 'Published on the campus registry for student & Help-Desk review.',
    timestamp: historyMap.get('listed')?.timestamp || item.created_at,
    state: 'completed',
  };

  // Stage 3: Potential Match Found (if applicable)
  const hasMatch = Boolean(
    isMatchedHandover || (topMatch && (confirmedMatch || topMatch.score >= 40))
  );
  const stage3: JourneyStepView = {
    id: 'match_found',
    stepNumber: 3,
    title: 'Potential Match Found',
    description: isMatchedHandover
      ? 'Sighting verified by Campus Help-Desk. Drop-off & pickup handover scheduled.'
      : confirmedMatch
      ? `Help-Desk confirmed potential match (${confirmedMatch.score}% similarity).`
      : hasMatch && topMatch
      ? `${matchesForItem.length} possible match${matchesForItem.length > 1 ? 'es' : ''} detected (top ${topMatch.score}%).`
      : 'No strong opposite-type match detected yet.',
    timestamp:
      historyMap.get('match_found')?.timestamp ||
      topMatch?.matchedItem.created_at,
    state: hasMatch
      ? 'completed'
      : latestClaim || isResolved
      ? 'optional'
      : 'optional',
  };

  // Stage 4: Claim Submitted (if applicable)
  const hasClaim = Boolean(latestClaim);
  const stage4: JourneyStepView = {
    id: 'claim_submitted',
    stepNumber: 4,
    title: 'Claim Submitted',
    description: hasClaim
      ? 'Ownership verification claim submitted (Private Proof protected).'
      : isResolved
      ? 'Resolved directly without a formal Help-Desk claim.'
      : 'Waiting for the rightful owner to submit verification proof.',
    timestamp: latestClaim?.created_at || historyMap.get('claim_submitted')?.timestamp,
    state: hasClaim
      ? 'completed'
      : isResolved
      ? 'optional'
      : 'current',
  };

  // Stage 5: Authority Verification
  let stage5State: JourneyStepView['state'] = 'upcoming';
  if (
    isMatchedHandover ||
    approvedClaim ||
    (latestClaim && latestClaim.status === 'Rejected')
  ) {
    stage5State = 'completed';
  } else if (pendingClaim) {
    stage5State = 'current';
  } else if (isResolved) {
    stage5State = 'completed';
  }

  const stage5: JourneyStepView = {
    id: 'authority_verification',
    stepNumber: 5,
    title: 'Authority Verification',
    description: isMatchedHandover
      ? 'Help-Desk verified the sighting and issued private handover instructions.'
      : pendingClaim
      ? 'Help-Desk officer is reviewing the submitted Private Proof.'
      : approvedClaim || (latestClaim && latestClaim.status === 'Rejected')
      ? 'Help-Desk officer completed ownership verification review.'
      : isResolved
      ? 'Verified and closed by Help-Desk.'
      : 'Pending Help-Desk review once a claim or sighting is filed.',
    timestamp:
      historyMap.get('authority_verification')?.timestamp ||
      latestClaim?.reviewed_at ||
      (pendingClaim ? pendingClaim.created_at : undefined),
    state: stage5State,
  };

  // Stage 6: Claim Approved or Rejected
  let stage6State: JourneyStepView['state'] = 'upcoming';
  let stage6Desc = 'Awaiting Help-Desk verification decision.';
  if (isMatchedHandover) {
    stage6State = 'completed';
    stage6Desc = 'Handover instructions sent to both finder and owner via My Claims & Updates.';
  } else if (approvedClaim) {
    stage6State = 'completed';
    stage6Desc = 'Claim approved by Campus Help-Desk. Ready for physical handover.';
  } else if (latestClaim?.status === 'Rejected') {
    stage6State = 'rejected';
    stage6Desc =
      'Submitted claim was rejected. Item remains Active for the rightful owner.';
  } else if (isResolved) {
    stage6State = 'optional';
    stage6Desc = 'No formal claim approval needed for this closure.';
  }

  const stage6: JourneyStepView = {
    id: 'claim_decision',
    stepNumber: 6,
    title:
      isMatchedHandover
        ? 'Handover Scheduled'
        : latestClaim?.status === 'Rejected'
        ? 'Claim Rejected'
        : approvedClaim
        ? 'Claim Approved'
        : 'Claim Approved or Rejected',
    description: stage6Desc,
    timestamp:
      approvedClaim?.reviewed_at ||
      latestClaim?.reviewed_at ||
      historyMap.get('claim_decision')?.timestamp,
    state: stage6State,
  };

  // Stage 7: Item Successfully Returned (ONLY after approved + confirmed return)
  let stage7State: JourneyStepView['state'] = 'upcoming';
  let stage7Desc = 'Requires approved claim and physical handover confirmation.';
  if (isReturnedConfirmed) {
    stage7State = 'completed';
    stage7Desc = 'Physical return confirmed by Campus Help-Desk.';
  } else if (isMatchedHandover) {
    stage7State = 'current';
    stage7Desc = 'Awaiting scheduled drop-off and pickup at Campus Help-Desk.';
  } else if (approvedClaim && !isResolved) {
    stage7State = 'current';
    stage7Desc =
      'Claim approved — awaiting Help-Desk confirmation of physical handover.';
  } else if (latestClaim?.status === 'Rejected') {
    stage7State = 'upcoming';
    stage7Desc = 'Not returned because the claim was rejected.';
  }

  const stage7: JourneyStepView = {
    id: 'returned',
    stepNumber: 7,
    title: 'Item Successfully Returned',
    description: stage7Desc,
    timestamp:
      item.handover_confirmed_at || historyMap.get('returned')?.timestamp,
    state: stage7State,
  };

  // Stage 8: Resolved
  const stage8: JourneyStepView = {
    id: 'resolved',
    stepNumber: 8,
    title: 'Resolved',
    description: isResolved
      ? 'Case closed and archived in campus recovery records.'
      : isArchived
      ? 'Closed via 30-day archive lifecycle.'
      : 'Completes once physical return and resolution are confirmed.',
    timestamp: isResolved
      ? item.handover_confirmed_at ||
        historyMap.get('resolved')?.timestamp ||
        approvedClaim?.reviewed_at ||
        item.created_at
      : undefined,
    state: isResolved ? 'completed' : 'upcoming',
  };

  return [stage1, stage2, stage3, stage4, stage5, stage6, stage7, stage8];
}
