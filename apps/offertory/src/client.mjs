import {createJsonClient} from '../../shared/http-client.mjs';
import {attachWebsiteSurfaceAdapter} from '../../shared/website-surface-adapter.mjs';

const ALLOWED_INTENT_FIELDS = ['request_id', 'fund_id', 'amount_cents'];

export function createOffertoryApi({baseUrl, fetchImpl = fetch, getSubject} = {}) {
  const inner = createJsonClient({baseUrl, fetchImpl});
  function json(path, init = {}) {
    const subject = getSubject?.();
    return inner.json(path, init, subject ? {'X-Nyahsark-App-Subject': subject} : {});
  }

  return {
    async listParishes({query = '', country = ''} = {}) {
      const params = new URLSearchParams();
      const q = String(query || '').trim();
      const countryCode = String(country || '').trim().toUpperCase();
      if (q) params.set('q', q);
      if (countryCode) params.set('country', countryCode);
      const suffix = params.toString() ? `?${params}` : '';
      return json(`/api/offertory/parishes${suffix}`);
    },
    getParish(slug) {
      return json(`/api/offertory/parishes/${encodeURIComponent(slug)}`);
    },
    listFunds(slug) {
      return json(`/api/offertory/parishes/${encodeURIComponent(slug)}/funds`);
    },
    getFund(fundId) {
      return json(`/api/offertory/funds/${encodeURIComponent(fundId)}`);
    },
    getSchedule(slug) {
      return json(`/api/offertory/parishes/${encodeURIComponent(slug)}/schedule`);
    },
    getServiceTime(serviceTimeId) {
      return json(`/api/offertory/service-times/${encodeURIComponent(serviceTimeId)}`);
    },
    getPost(postId) {
      return json(`/api/offertory/posts/${encodeURIComponent(postId)}`);
    },
    subscribePost({requestId, postId}) {
      return json(`/api/offertory/posts/${encodeURIComponent(postId)}/subscribe`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    unsubscribePost({requestId, postId}) {
      return json(`/api/offertory/posts/${encodeURIComponent(postId)}/unsubscribe`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    getCampaign(campaignId) {
      return json(`/api/offertory/campaigns/${encodeURIComponent(campaignId)}`);
    },
    createCampaignGift({requestId, campaignId, amountCents}) {
      return json(`/api/offertory/campaigns/${encodeURIComponent(campaignId)}/gifts`, {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          amount_cents: amountCents
        })
      });
    },
    refuseTravelGift({requestId, country}) {
      return json('/api/offertory/travel-gifts', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          country
        })
      });
    },
    refuseMerchandise({requestId}) {
      return json('/api/offertory/merchandise', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          merchandise_checkout: true
        })
      });
    },
    refuseJewishService({requestId}) {
      return json('/api/offertory/jewish-service', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          jewish_service: true
        })
      });
    },
    refuseParishAdmin({requestId}) {
      return json('/api/offertory/parish-admin', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          parish_admin_grant: true
        })
      });
    },
    refuseStaffFunds({requestId}) {
      return json('/api/offertory/staff-funds', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          staff_fund_admin: true
        })
      });
    },
    refusePlatformAdmin({requestId}) {
      return json('/api/offertory/platform-admin', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          platform_admin: true
        })
      });
    },
    refuseWebsiteCart() {
      return json('/api/app/cart');
    },
    refuseWebsiteCheckout({requestId}) {
      return json('/api/app/checkout', {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    refuseWebsiteReturnReview({requestId}) {
      return json('/api/app/orders/return-reviews', {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    cancelPost({requestId, postId}) {
      return json(`/api/offertory/posts/${encodeURIComponent(postId)}/cancel`, {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    getSavedParish(parishId) {
      return json(`/api/offertory/saved-parishes/${encodeURIComponent(parishId)}`);
    },
    getPosts(slug, from = '') {
      const params = new URLSearchParams();
      const value = String(from || '').trim();
      if (value) params.set('from', value);
      const suffix = params.toString() ? `?${params}` : '';
      return json(`/api/offertory/parishes/${encodeURIComponent(slug)}/posts${suffix}`);
    },
    getCampaigns(slug) {
      return json(`/api/offertory/parishes/${encodeURIComponent(slug)}/campaigns`);
    },
    createDonationIntent({requestId, fundId, amountCents}) {
      const body = {
        request_id: requestId,
        fund_id: fundId,
        amount_cents: amountCents
      };
      if (Object.keys(body).some((key) => !ALLOWED_INTENT_FIELDS.includes(key))) {
        throw new Error('Donation intent field is not allowed');
      }
      return json('/api/offertory/donation-intents', {
        method: 'POST',
        body: JSON.stringify(body)
      });
    },
    getConfirmation(reference) {
      return json(`/api/offertory/confirmations/${encodeURIComponent(reference)}`);
    },
    getHomeParish() {
      return json('/api/offertory/home-parish');
    },
    setHomeParish({requestId, parishId}) {
      return json('/api/offertory/home-parish', {
        method: 'POST',
        body: JSON.stringify({request_id: requestId, parish_id: parishId})
      });
    },
    listSavedParishes() {
      return json('/api/offertory/saved-parishes');
    },
    saveParish({requestId, parishId}) {
      return json('/api/offertory/saved-parishes', {
        method: 'POST',
        body: JSON.stringify({request_id: requestId, parish_id: parishId})
      });
    },
    getBudget(year = 2026) {
      return json(`/api/offertory/budget?year=${encodeURIComponent(String(year))}`);
    },
    getBudgetRecord(budgetId) {
      return json(`/api/offertory/budgets/${encodeURIComponent(budgetId)}`);
    },
    setBudget({requestId, budgetYear, annualBudgetCents, expectedVersion}) {
      return json('/api/offertory/budget', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          budget_year: budgetYear,
          annual_budget_cents: annualBudgetCents,
          expected_version: expectedVersion
        })
      });
    },
    saveDailySetAside({requestId, budgetYear, dailySetAsideCents}) {
      return json('/api/offertory/budget/set-aside', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          budget_year: budgetYear,
          daily_set_aside_cents: dailySetAsideCents,
          money_held: false
        })
      });
    },
    listRecurringPlans() {
      return json('/api/offertory/recurring-plans');
    },
    getRecurringPlan(planId) {
      return json(`/api/offertory/recurring-plans/${encodeURIComponent(planId)}`);
    },
    createRecurringPlan({requestId, fundId, amountCents, cadence, startDate, monthDay, weekday}) {
      const body = {
        request_id: requestId,
        fund_id: fundId,
        amount_cents: amountCents,
        cadence,
        start_date: startDate
      };
      if (monthDay != null) body.month_day = monthDay;
      if (weekday != null) body.weekday = weekday;
      return json('/api/offertory/recurring-plans', {
        method: 'POST',
        body: JSON.stringify(body)
      });
    },
    changeRecurringPlan({requestId, planId, expectedVersion, action, amountCents, effectiveFrom, weekday, monthDay}) {
      const body = {
        request_id: requestId,
        expected_version: expectedVersion,
        action
      };
      if (amountCents != null) body.amount_cents = amountCents;
      if (effectiveFrom != null) body.effective_from = effectiveFrom;
      if (weekday != null) body.weekday = weekday;
      if (monthDay != null) body.month_day = monthDay;
      return json(`/api/offertory/recurring-plans/${encodeURIComponent(planId)}/change`, {
        method: 'POST',
        body: JSON.stringify(body)
      });
    },
    listIntents() {
      return json('/api/offertory/intents');
    },
    getIntent(intentId) {
      return json(`/api/offertory/intents/${encodeURIComponent(intentId)}`);
    },
    setHistoryStatus({requestId, intentId, displayStatus}) {
      return json(`/api/offertory/intents/${encodeURIComponent(intentId)}/history-status`, {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          display_status: displayStatus,
          charged: false
        })
      });
    },
    refusePaymentMethod({requestId, method}) {
      return json('/api/offertory/payment-methods', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          method
        })
      });
    },
    createNamedIntent({requestId, fundId, amountCents}) {
      return json('/api/offertory/intents', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          fund_id: fundId,
          amount_cents: amountCents
        })
      });
    },
    clearHomeParish({requestId}) {
      return json('/api/offertory/home-parish/clear', {
        method: 'POST',
        body: JSON.stringify({request_id: requestId})
      });
    },
    removeSavedParish({requestId, parishId}) {
      return json('/api/offertory/saved-parishes/remove', {
        method: 'POST',
        body: JSON.stringify({request_id: requestId, parish_id: parishId})
      });
    },
    getStatement(reference, year = 2026) {
      return json(`/api/offertory/statements/${encodeURIComponent(reference)}?year=${encodeURIComponent(String(year))}`);
    },
    downloadStatement({requestId, reference, year = 2026}) {
      return json(`/api/offertory/statements/${encodeURIComponent(reference)}/download`, {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          year,
          live_email: false,
          is_tax_substantiation: false
        })
      });
    },
    getPreferences() {
      return json('/api/offertory/preferences');
    },
    savePreferences({requestId}) {
      return json('/api/offertory/preferences', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          notification_channel: 'IN_APP',
          anonymity: true,
          live_email: false,
          hebrew_yiddish_approved: false,
          skip_selector: false,
          dual_entry_skipped: false,
          live_wcag_claimed: false
        })
      });
    },
    recordFailedPayment({requestId, planId}) {
      return json(`/api/offertory/recurring-plans/${encodeURIComponent(planId)}/failed-payment`, {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          charged_extra: false,
          scheduled_charge_enabled: false
        })
      });
    },
    listPastoralRequests() {
      return json('/api/offertory/pastoral/requests');
    },
    getPastoralRequest(requestId) {
      return json(`/api/offertory/pastoral/requests/${encodeURIComponent(requestId)}`);
    },
    createPastoralRequest({requestId, category, summary, forSelf = true, authorityNote}) {
      const body = {
        request_id: requestId,
        category,
        summary,
        for_self: forSelf !== false
      };
      if (forSelf === false && authorityNote) body.authority_note = authorityNote;
      return json('/api/offertory/pastoral/requests', {
        method: 'POST',
        body: JSON.stringify(body)
      });
    },
    listResources(parishSlug = '') {
      const slug = String(parishSlug || '').trim();
      const suffix = slug ? `?parish=${encodeURIComponent(slug)}` : '';
      return json(`/api/offertory/resources${suffix}`);
    },
    getResource(resourceId) {
      return json(`/api/offertory/resources/${encodeURIComponent(resourceId)}`);
    },
    requestResourceFollowUp({requestId, resourceId}) {
      return json(`/api/offertory/resources/${encodeURIComponent(resourceId)}/contact`, {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          live_email: false,
          legal_product: false,
          automatic_commitment: false,
          legal_determination: false
        })
      });
    },
    listSupport() {
      return json('/api/offertory/support');
    },
    getSupport(caseId) {
      return json(`/api/offertory/support/${encodeURIComponent(caseId)}`);
    },
    createSupport({requestId, category, summary}) {
      return json('/api/offertory/support', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          category,
          summary,
          live_email: false,
          charged: false,
          card_on_file: false,
          hosted_charge: false
        })
      });
    },
    listMemorials() {
      return json('/api/offertory/memorial-intents');
    },
    getMemorial(memorialId) {
      return json(`/api/offertory/memorial-intents/${encodeURIComponent(memorialId)}`);
    },
    createMemorial({requestId, fundId, amountCents = 100}) {
      const body = {
        request_id: requestId,
        amount_cents: amountCents
      };
      if (fundId) body.fund_id = fundId;
      return json('/api/offertory/memorial-intents', {
        method: 'POST',
        body: JSON.stringify(body)
      });
    },
    quoteGive({requestId, fundId, amountCents}) {
      return json('/api/offertory/quotes', {
        method: 'POST',
        body: JSON.stringify({
          request_id: requestId,
          fund_id: fundId,
          amount_cents: amountCents
        })
      });
    },
    ...attachWebsiteSurfaceAdapter(json)
  };
}
