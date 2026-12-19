export function evaluate(agent, request, policy) {
  const checks = [
    ['Registered identity', !!agent],
    ['Agent active', agent?.status === 'Active'],
    ['Transaction limit', !!agent && request.amount > 0 && request.amount <= agent.limit],
    ['Daily budget', !!agent && request.amount + agent.spent <= agent.budget],
    ['Merchant permission', !!agent && !agent.blocked.includes(request.merchant) && (agent.merchants.includes(request.merchant) || request.merchant === 'New merchant')],
    ['Bank policy', request.amount <= policy.max]
  ];
  const failed = checks.find(([,pass]) => !pass);
  const decision = failed ? 'Reject' : request.merchant === 'New merchant' || request.amount >= policy.review ? 'Hold' : 'Allow';
  return { decision, checks, reason: failed ? failed[0] + ' failed' : decision === 'Hold' ? 'Customer review required' : 'All security checks passed' };
}
