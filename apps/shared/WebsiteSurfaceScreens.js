import {Body, Muted, PrimaryButton} from './NativeChrome.js';
import {WEBSITE_SURFACE_EMPTY} from './website-surface-adapter.mjs';

export function WebsiteSurfaceScreens({view, run, shell, backLabel, onBack}) {
  if (view.route === 'family-media') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['family-media']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`bytes ${view.familyMedia?.file_bytes_stored || 0} · live storage: ${String(Boolean(view.familyMedia?.live_storage))} · live email: ${String(Boolean(view.familyMedia?.live_email))} · live push: ${String(Boolean(view.familyMedia?.live_push_sent))}`}</Muted>
        <PrimaryButton label="Refuse FamilyTies media API" onPress={() => run(() => shell.refuseFamilyMedia())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse FamilyTies occasions API" onPress={() => run(() => shell.refuseFamilyOccasions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'artisan-selling') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['artisan-selling']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`classification ${view.artisanSelling?.classification || 'INDEPENDENT'} · mixed employment: ${String(Boolean(view.artisanSelling?.employment_mixed))} · charged: ${String(Boolean(view.artisanSelling?.live_payment_executed))}`}</Muted>
        <PrimaryButton label="Refuse artisan independent selling" onPress={() => run(() => shell.refuseArtisanIndependent())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse artisan catalog" onPress={() => run(() => shell.refuseArtisanCatalog())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'cart-controls') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['cart-controls']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`reserved ${view.cartControls?.reserved_units || 0} · merge: ${String(Boolean(view.cartControls?.merge_performed))} · hebrew goods: ${String(Boolean(view.cartControls?.hebrew_goods_invented))} · charged: ${String(Boolean(view.cartControls?.live_payment_executed))}`}</Muted>
        <PrimaryButton label="Refuse website cart controls" onPress={() => run(() => shell.refuseCartControls())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website cart reserve" onPress={() => run(() => shell.refuseCartReserve())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website cart quote" onPress={() => run(() => shell.refuseCartQuote())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website cart reconcile" onPress={() => run(() => shell.refuseCartReconcile())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'website-orders') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['website-orders']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`email: ${String(Boolean(view.websiteOrders?.live_email))} · refund: ${String(Boolean(view.websiteOrders?.live_refund))} · tracking invented: ${String(Boolean(view.websiteOrders?.tracking_invented))} · confirmation sent: ${String(Boolean(view.websiteOrders?.confirmation_sent))} · return review: ${String(Boolean(view.websiteOrders?.return_review_processed))}`}</Muted>
        <PrimaryButton label="Refuse website support case" onPress={() => run(() => shell.refuseOrderSupport())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website order confirmation" onPress={() => run(() => shell.refuseOrderConfirmation())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website shipment" onPress={() => run(() => shell.refuseOrderShipment())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website order item" onPress={() => run(() => shell.refuseOrderItem())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website order operation" onPress={() => run(() => shell.refuseOrderOperation())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website return review" onPress={() => run(() => shell.refuseOrderReturnReviews())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse staff order admin" onPress={() => run(() => shell.refuseStaffOrders())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'technology-offerings') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['technology-offerings']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`native apps listed: ${String(Boolean(view.technologyOfferings?.native_apps_listed))} · charged: ${String(Boolean(view.technologyOfferings?.live_payment_executed))}`}</Muted>
        <PrimaryButton label="Refuse website technology offerings" onPress={() => run(() => shell.refuseTechnologyOfferings())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'artisan-recognition') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['artisan-recognition']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`ranking public: ${String(Boolean(view.artisanRecognition?.ranking_public))} · live email: ${String(Boolean(view.artisanRecognition?.live_email))}`}</Muted>
        <PrimaryButton label="Refuse artisan recognitions" onPress={() => run(() => shell.refuseArtisanRecognition())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse artisan recognition consent" onPress={() => run(() => shell.refuseArtisanRecognitionConsent())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse artisan recognition admin" onPress={() => run(() => shell.refuseAdminArtisanRecognitions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse artisan recognition admin consent" onPress={() => run(() => shell.refuseAdminArtisanRecognitionConsent())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'artisan-portfolio') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['artisan-portfolio']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`file uploaded: ${String(Boolean(view.artisanPortfolio?.file_uploaded))} · live storage: ${String(Boolean(view.artisanPortfolio?.live_storage))} · object key: ${String(Boolean(view.artisanPortfolio?.object_key_exposed))}`}</Muted>
        <PrimaryButton label="Refuse artisan portfolio" onPress={() => run(() => shell.refuseArtisanPortfolio())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse artisan portfolio consent" onPress={() => run(() => shell.refuseArtisanPortfolioConsent())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse artisan portfolio admin" onPress={() => run(() => shell.refuseAdminArtisanPortfolioItems())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse artisan portfolio admin consent" onPress={() => run(() => shell.refuseAdminArtisanPortfolioConsent())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse artisan privacy incidents" onPress={() => run(() => shell.refuseAdminArtisanPrivacyIncidents())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'privacy-health') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['privacy-health']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`marketing: ${String(Boolean(view.privacyHealth?.marketing_on))} · skip selector: ${String(Boolean(view.privacyHealth?.skip_selector))} · profiling: ${String(Boolean(view.privacyHealth?.religious_profiling))} · deploy: ${String(Boolean(view.privacyHealth?.live_deploy))}`}</Muted>
        <PrimaryButton label="Refuse website privacy preferences" onPress={() => run(() => shell.refusePrivacyPreferences())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website ops health" onPress={() => run(() => shell.refuseOpsHealth())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website rollback smoke" onPress={() => run(() => shell.refuseOpsHealthRollback())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website rollback smoke GET" onPress={() => run(() => shell.refuseOpsHealthRollbackGet())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'website-safeguarding') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['website-safeguarding']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`report sent: ${String(Boolean(view.safeguarding?.report_sent))} · live report: ${String(Boolean(view.safeguarding?.live_report))} · dispatch: ${String(Boolean(view.safeguarding?.dispatch))} · live email: ${String(Boolean(view.safeguarding?.live_email))}`}</Muted>
        <PrimaryButton label="Refuse website safeguarding" onPress={() => run(() => shell.refuseWebsiteSafeguarding())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Leftover website APIs" onPress={() => run(() => shell.openLeftoverWebsite())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'website-volunteer') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['website-volunteer']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`dispatched: ${String(Boolean(view.volunteerApplications?.volunteer_dispatched))} · dispatch: ${String(Boolean(view.volunteerApplications?.dispatch))} · live email: ${String(Boolean(view.volunteerApplications?.live_email))}`}</Muted>
        <PrimaryButton label="Refuse website volunteer" onPress={() => run(() => shell.refuseWebsiteVolunteer())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Leftover website APIs" onPress={() => run(() => shell.openLeftoverWebsite())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'website-verified') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['website-verified']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`kyc: ${String(Boolean(view.verifiedChecks?.kyc_executed))} · live identity: ${String(Boolean(view.verifiedChecks?.live_identity))} · live email: ${String(Boolean(view.verifiedChecks?.live_email))}`}</Muted>
        <PrimaryButton label="Refuse website verified checks" onPress={() => run(() => shell.refuseWebsiteVerified())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Leftover website APIs" onPress={() => run(() => shell.openLeftoverWebsite())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'website-sacramental') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['website-sacramental']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`record released: ${String(Boolean(view.sacramentalRecords?.record_released))} · live email: ${String(Boolean(view.sacramentalRecords?.live_email))}`}</Muted>
        <PrimaryButton label="Refuse website sacramental records" onPress={() => run(() => shell.refuseWebsiteSacramental())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Leftover website APIs" onPress={() => run(() => shell.openLeftoverWebsite())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'website-tribunal') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['website-tribunal']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`filing sent: ${String(Boolean(view.tribunalCases?.filing_sent))} · live email: ${String(Boolean(view.tribunalCases?.live_email))}`}</Muted>
        <PrimaryButton label="Refuse website tribunal" onPress={() => run(() => shell.refuseWebsiteTribunal())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Leftover website APIs" onPress={() => run(() => shell.openLeftoverWebsite())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'website-ocia') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['website-ocia']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`inquiry sent: ${String(Boolean(view.ociaPlans?.inquiry_sent))} · live email: ${String(Boolean(view.ociaPlans?.live_email))}`}</Muted>
        <PrimaryButton label="Refuse website OCIA" onPress={() => run(() => shell.refuseWebsiteOcia())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Leftover website APIs" onPress={() => run(() => shell.openLeftoverWebsite())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'website-scheduling') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['website-scheduling']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`offering booked: ${String(Boolean(view.sacramentalScheduling?.offering_booked))} · live email: ${String(Boolean(view.sacramentalScheduling?.live_email))}`}</Muted>
        <PrimaryButton label="Refuse website sacramental scheduling" onPress={() => run(() => shell.refuseWebsiteSacramentalScheduling())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Leftover website APIs" onPress={() => run(() => shell.openLeftoverWebsite())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'website-fact-checker') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['website-fact-checker']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`verdict published: ${String(Boolean(view.factChecker?.verdict_published))} · live email: ${String(Boolean(view.factChecker?.live_email))}`}</Muted>
        <PrimaryButton label="Refuse website fact-checker" onPress={() => run(() => shell.refuseWebsiteFactChecker())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Leftover website APIs" onPress={() => run(() => shell.openLeftoverWebsite())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'website-ethics') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['website-ethics']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`comparison published: ${String(Boolean(view.ethicsProjects?.comparison_published))} · live email: ${String(Boolean(view.ethicsProjects?.live_email))}`}</Muted>
        <PrimaryButton label="Refuse website ethics" onPress={() => run(() => shell.refuseWebsiteEthics())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Leftover website APIs" onPress={() => run(() => shell.openLeftoverWebsite())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'website-triage') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['website-triage']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`aid promised: ${String(Boolean(view.assistanceTriage?.aid_promised))} · dispatch: ${String(Boolean(view.assistanceTriage?.dispatch))} · live email: ${String(Boolean(view.assistanceTriage?.live_email))}`}</Muted>
        <PrimaryButton label="Refuse website assistance triage" onPress={() => run(() => shell.refuseWebsiteAssistanceTriage())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Leftover website APIs" onPress={() => run(() => shell.openLeftoverWebsite())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'website-disability') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['website-disability']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`accommodation promised: ${String(Boolean(view.disabilityAccommodation?.accommodation_promised))} · live email: ${String(Boolean(view.disabilityAccommodation?.live_email))}`}</Muted>
        <PrimaryButton label="Refuse website disability accommodation" onPress={() => run(() => shell.refuseWebsiteDisability())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Leftover website APIs" onPress={() => run(() => shell.openLeftoverWebsite())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'website-support') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['website-support']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`request sent: ${String(Boolean(view.supportToolkit?.request_sent))} · live email: ${String(Boolean(view.supportToolkit?.live_email))}`}</Muted>
        <PrimaryButton label="Refuse website support toolkit" onPress={() => run(() => shell.refuseWebsiteSupportToolkit())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Leftover website APIs" onPress={() => run(() => shell.openLeftoverWebsite())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  const closedInspects = [
    ['website-charities', `inquiry sent: ${String(Boolean(view.catholicCharities?.inquiry_sent))} · donated: ${String(Boolean(view.catholicCharities?.donation_executed))} · charged: ${String(Boolean(view.catholicCharities?.live_payment_executed))}`, 'Refuse website catholic charities', () => shell.refuseWebsiteCatholicCharities()],
    ['website-cyber-coach', `check executed: ${String(Boolean(view.cyberCoach?.check_executed))} · dispatch: ${String(Boolean(view.cyberCoach?.dispatch))} · live email: ${String(Boolean(view.cyberCoach?.live_email))}`, 'Refuse website cyber coach', () => shell.refuseWebsiteCyberCoach()],
    ['website-parish-accessibility', `live WCAG: ${String(Boolean(view.parishAccessibility?.live_wcag_claimed))} · live email: ${String(Boolean(view.parishAccessibility?.live_email))}`, 'Refuse website parish accessibility', () => shell.refuseWebsiteAccessibilityParish()],
    ['website-artisan-benefits', `payment executed: ${String(Boolean(view.artisanBenefits?.payment_executed))} · charged: ${String(Boolean(view.artisanBenefits?.live_payment_executed))}`, 'Refuse website artisan benefits', () => shell.refuseWebsiteArtisanBenefits()],
    ['website-artisan-support', `grant paid: ${String(Boolean(view.artisanSupportGrants?.grant_paid))} · charged: ${String(Boolean(view.artisanSupportGrants?.live_payment_executed))}`, 'Refuse website artisan support grants', () => shell.refuseWebsiteArtisanSupport()],
    ['website-family-calendar', `live sync: ${String(Boolean(view.familyCalendar?.live_sync))} · live email: ${String(Boolean(view.familyCalendar?.live_email))}`, 'Refuse website family calendar', () => shell.refuseWebsiteFamilyCalendar()],
    ['website-family-reunions', `invitation sent: ${String(Boolean(view.familyReunions?.invitation_sent))} · live email: ${String(Boolean(view.familyReunions?.live_email))}`, 'Refuse website family reunions', () => shell.refuseWebsiteFamilyReunions()],
    ['website-family-ballots', `ballot cast: ${String(Boolean(view.familyBallots?.ballot_cast))} · live email: ${String(Boolean(view.familyBallots?.live_email))}`, 'Refuse website family ballots', () => shell.refuseWebsiteFamilyBallots()],
    ['website-members', `identity changed: ${String(Boolean(view.websiteMembers?.identity_changed))} · live email: ${String(Boolean(view.websiteMembers?.live_email))}`, 'Refuse website members', () => shell.refuseWebsiteMembers()],
    ['website-password', `password changed: ${String(Boolean(view.passwordChange?.password_changed))} · live email: ${String(Boolean(view.passwordChange?.live_email))}`, 'Refuse website password change', () => shell.refuseWebsitePasswordChange()],
    ['website-healthcare', `finding published: ${String(Boolean(view.healthcareEthics?.finding_published))} · live email: ${String(Boolean(view.healthcareEthics?.live_email))}`, 'Refuse website healthcare ethics', () => shell.refuseWebsiteHealthcareEthics()],
    ['website-translation', `translation published: ${String(Boolean(view.translationProjects?.translation_published))} · live email: ${String(Boolean(view.translationProjects?.live_email))}`, 'Refuse website translation', () => shell.refuseWebsiteTranslation()],
    ['website-formation', `entry sealed: ${String(Boolean(view.formationJournal?.entry_sealed))} · live email: ${String(Boolean(view.formationJournal?.live_email))}`, 'Refuse website formation journal', () => shell.refuseWebsiteFormationJournal()],
    ['website-ai-literacy', `certificate issued: ${String(Boolean(view.aiLiteracy?.certificate_issued))} · live email: ${String(Boolean(view.aiLiteracy?.live_email))}`, 'Refuse website AI literacy', () => shell.refuseWebsiteAiLiteracy()],
    ['website-ecumenical', `review published: ${String(Boolean(view.ecumenicalResearch?.review_published))} · live email: ${String(Boolean(view.ecumenicalResearch?.live_email))}`, 'Refuse website ecumenical research', () => shell.refuseWebsiteEcumenical()],
    ['website-canon-law', `decision issued: ${String(Boolean(view.canonLaw?.decision_issued))} · live email: ${String(Boolean(view.canonLaw?.live_email))}`, 'Refuse website canon law', () => shell.refuseWebsiteCanonLaw()],
    ['website-vocation', `inquiry sent: ${String(Boolean(view.vocationInquiries?.inquiry_sent))} · live email: ${String(Boolean(view.vocationInquiries?.live_email))}`, 'Refuse website vocation inquiries', () => shell.refuseWebsiteVocation()],
    ['website-evangelization', `referral sent: ${String(Boolean(view.evangelizationReferrals?.referral_sent))} · live email: ${String(Boolean(view.evangelizationReferrals?.live_email))}`, 'Refuse website evangelization', () => shell.refuseWebsiteEvangelization()],
    ['website-financial', `report published: ${String(Boolean(view.financialIntegrity?.report_published))} · charged: ${String(Boolean(view.financialIntegrity?.live_payment_executed))}`, 'Refuse website financial integrity', () => shell.refuseWebsiteFinancialIntegrity()],
    ['website-marketplace', `listed: ${String(Boolean(view.marketplaceListings?.listing_published))} · charged: ${String(Boolean(view.marketplaceListings?.live_payment_executed))} · native listed: ${String(Boolean(view.marketplaceListings?.native_apps_listed))}`, 'Refuse website marketplace', () => shell.refuseWebsiteMarketplace()],
    ['website-family-invitations', `invitation sent: ${String(Boolean(view.familyInvitations?.invitation_sent))} · live email: ${String(Boolean(view.familyInvitations?.live_email))}`, 'Refuse website family invitations', () => shell.refuseWebsiteFamilyInvitations()],
    ['website-family-households', `membership changed: ${String(Boolean(view.familyHouseholds?.membership_changed))} · live email: ${String(Boolean(view.familyHouseholds?.live_email))}`, 'Refuse website family households', () => shell.refuseWebsiteFamilyHouseholds()],
    ['website-family-memorials', `memorial published: ${String(Boolean(view.familyMemorials?.memorial_published))} · live email: ${String(Boolean(view.familyMemorials?.live_email))}`, 'Refuse website family memorials', () => shell.refuseWebsiteFamilyMemorials()],
    ['website-family-archive', `record released: ${String(Boolean(view.familyArchive?.record_released))} · live email: ${String(Boolean(view.familyArchive?.live_email))}`, 'Refuse website family archive', () => shell.refuseWebsiteFamilyArchive()],
    ['website-family-forum', `post published: ${String(Boolean(view.familyForum?.post_published))} · live email: ${String(Boolean(view.familyForum?.live_email))}`, 'Refuse website family forum', () => shell.refuseWebsiteFamilyForum()],
    ['website-family-timelines', `timeline published: ${String(Boolean(view.familyTimelines?.timeline_published))} · live email: ${String(Boolean(view.familyTimelines?.live_email))}`, 'Refuse website family timelines', () => shell.refuseWebsiteFamilyTimelines()],
    ['website-family-tree', `relationship changed: ${String(Boolean(view.familyTree?.relationship_changed))} · live email: ${String(Boolean(view.familyTree?.live_email))}`, 'Refuse website family tree', () => shell.refuseWebsiteFamilyTree()],
    ['website-family-people', `person published: ${String(Boolean(view.familyPeople?.person_published))} · live email: ${String(Boolean(view.familyPeople?.live_email))}`, 'Refuse website family people', () => shell.refuseWebsiteFamilyPeople()],
    ['website-vault-documents', `bytes: ${String(view.vaultDocuments?.file_bytes_stored || 0)} · upload: ${String(Boolean(view.vaultDocuments?.upload_accepted))} · download: ${String(Boolean(view.vaultDocuments?.bytes_downloaded))}`, 'Refuse website vault documents', () => shell.refuseWebsiteVaultDocuments()],
    ['website-artisan-workspace', `dispatched: ${String(Boolean(view.artisanWorkspace?.assignment_dispatched))} · paid: ${String(Boolean(view.artisanWorkspace?.live_payment_executed))}`, 'Refuse website artisan workspace', () => shell.refuseWebsiteArtisanWorkspace()],
    ['website-artisan-assignments', `dispatched: ${String(Boolean(view.artisanAssignments?.assignment_dispatched))} · live email: ${String(Boolean(view.artisanAssignments?.live_email))}`, 'Refuse website artisan assignments', () => shell.refuseWebsiteArtisanAssignments()],
    ['website-artisan-skills', `enrollment sent: ${String(Boolean(view.artisanSkills?.enrollment_sent))} · live email: ${String(Boolean(view.artisanSkills?.live_email))}`, 'Refuse website artisan skills', () => shell.refuseWebsiteArtisanSkills()],
    ['website-clergy-office', `appointment sent: ${String(Boolean(view.clergyOffices?.appointment_sent))} · live email: ${String(Boolean(view.clergyOffices?.live_email))}`, 'Refuse website clergy office', () => shell.refuseWebsiteClergyOffice()],
    ['website-seminary', `enrollment sent: ${String(Boolean(view.seminaryPrograms?.enrollment_sent))} · live email: ${String(Boolean(view.seminaryPrograms?.live_email))}`, 'Refuse website seminary formation', () => shell.refuseWebsiteSeminary()],
    ['website-sacred-music', `plan published: ${String(Boolean(view.sacredMusicPlans?.plan_published))} · live email: ${String(Boolean(view.sacredMusicPlans?.live_email))}`, 'Refuse website sacred music', () => shell.refuseWebsiteSacredMusic()],
    ['website-homily', `packet published: ${String(Boolean(view.homilyPackets?.packet_published))} · live email: ${String(Boolean(view.homilyPackets?.live_email))}`, 'Refuse website homily research', () => shell.refuseWebsiteHomily()],
    ['website-rubrics', `plan approved: ${String(Boolean(view.liturgicalPlans?.plan_approved))} · live email: ${String(Boolean(view.liturgicalPlans?.live_email))}`, 'Refuse website liturgical rubrics', () => shell.refuseWebsiteRubrics()],
    ['website-institute', `record published: ${String(Boolean(view.instituteCollections?.record_published))} · live email: ${String(Boolean(view.instituteCollections?.live_email))}`, 'Refuse website institute knowledge', () => shell.refuseWebsiteInstitute()],
    ['website-heritage', `site published: ${String(Boolean(view.heritageSites?.site_published))} · live email: ${String(Boolean(view.heritageSites?.live_email))}`, 'Refuse website heritage preservation', () => shell.refuseWebsiteHeritage()],
    ['website-adoration', `commitment booked: ${String(Boolean(view.adorationSchedules?.commitment_booked))} · live email: ${String(Boolean(view.adorationSchedules?.live_email))}`, 'Refuse website adoration schedules', () => shell.refuseWebsiteAdoration()],
    ['website-facilities', `work dispatched: ${String(Boolean(view.facilitiesOrders?.work_dispatched))} · live email: ${String(Boolean(view.facilitiesOrders?.live_email))}`, 'Refuse website facilities work', () => shell.refuseWebsiteFacilities()],
    ['website-synod', `response sent: ${String(Boolean(view.synodalConsultations?.response_sent))} · live email: ${String(Boolean(view.synodalConsultations?.live_email))}`, 'Refuse website synodal consultation', () => shell.refuseWebsiteSynod()],
    ['website-crisis', `alert sent: ${String(Boolean(view.crisisIncidents?.alert_sent))} · live email: ${String(Boolean(view.crisisIncidents?.live_email))}`, 'Refuse website crisis coordination', () => shell.refuseWebsiteCrisis()],
    ['website-curial', `draft published: ${String(Boolean(view.curialDrafts?.draft_published))} · live email: ${String(Boolean(view.curialDrafts?.live_email))}`, 'Refuse website curial drafting', () => shell.refuseWebsiteCurial()],
    ['website-dossiers', `finding published: ${String(Boolean(view.appointmentDossiers?.finding_published))} · live email: ${String(Boolean(view.appointmentDossiers?.live_email))}`, 'Refuse website appointment dossiers', () => shell.refuseWebsiteDossiers()],
    ['website-vault-folders', `upload accepted: ${String(Boolean(view.vaultFolders?.upload_accepted))} · live email: ${String(Boolean(view.vaultFolders?.live_email))}`, 'Refuse website vault folders', () => shell.refuseWebsiteVaultFolders()],
    ['website-artisan-abilities', `ability used: ${String(Boolean(view.artisanAbilities?.ability_used))} · live email: ${String(Boolean(view.artisanAbilities?.live_email))}`, 'Refuse website artisan abilities', () => shell.refuseWebsiteArtisanAbilities()],
    ['website-artisan-helps', `help sent: ${String(Boolean(view.artisanHelps?.help_sent))} · live email: ${String(Boolean(view.artisanHelps?.live_email))}`, 'Refuse website artisan helps', () => shell.refuseWebsiteArtisanHelps()],
    ['website-artisan-schedules', `schedule changed: ${String(Boolean(view.artisanSchedules?.schedule_changed))} · live email: ${String(Boolean(view.artisanSchedules?.live_email))}`, 'Refuse website artisan schedules', () => shell.refuseWebsiteArtisanSchedules()],
    ['website-artisan-submissions', `submission sent: ${String(Boolean(view.artisanSubmissions?.submission_sent))} · live email: ${String(Boolean(view.artisanSubmissions?.live_email))}`, 'Refuse website artisan submissions', () => shell.refuseWebsiteArtisanSubmissions()],
    ['website-artisan-times', `time submitted: ${String(Boolean(view.artisanTimes?.time_submitted))} · live email: ${String(Boolean(view.artisanTimes?.live_email))}`, 'Refuse website artisan times', () => shell.refuseWebsiteArtisanTimes()],
    ['website-charity-programs', `inquiry sent: ${String(Boolean(view.charityPrograms?.inquiry_sent))} · live email: ${String(Boolean(view.charityPrograms?.live_email))}`, 'Refuse website charity programs', () => shell.refuseWebsiteCharityPrograms()],
    ['website-accessibility-facts', `live WCAG: ${String(Boolean(view.websiteAccessibilityFacts?.live_wcag_claimed))} · live email: ${String(Boolean(view.websiteAccessibilityFacts?.live_email))}`, 'Refuse website accessibility facts', () => shell.refuseWebsiteAccessibilityFacts()],
    ['website-volunteer-completions', `completion sent: ${String(Boolean(view.volunteerCompletions?.completion_sent))} · live email: ${String(Boolean(view.volunteerCompletions?.live_email))}`, 'Refuse website volunteer completions', () => shell.refuseWebsiteVolunteerCompletions()],
    ['website-announcements', `announcement sent: ${String(Boolean(view.verifiedAnnouncements?.announcement_sent))} · live email: ${String(Boolean(view.verifiedAnnouncements?.live_email))}`, 'Refuse website verified announcements', () => shell.refuseWebsiteAnnouncements()],
    ['website-support-guides', `request sent: ${String(Boolean(view.supportGuides?.request_sent))} · live email: ${String(Boolean(view.supportGuides?.live_email))}`, 'Refuse website support guides', () => shell.refuseWebsiteSupportGuides()],
    ['website-ocia-programs', `inquiry sent: ${String(Boolean(view.ociaPrograms?.inquiry_sent))} · live email: ${String(Boolean(view.ociaPrograms?.live_email))}`, 'Refuse website OCIA programs', () => shell.refuseWebsiteOciaPrograms()],
    ['website-language', `publication sent: ${String(Boolean(view.languageResources?.publication_sent))} · live email: ${String(Boolean(view.languageResources?.live_email))}`, 'Refuse website language resources', () => shell.refuseWebsiteLanguage()],
    ['website-manuscripts', `transcription published: ${String(Boolean(view.manuscriptWorks?.transcription_published))} · live email: ${String(Boolean(view.manuscriptWorks?.live_email))}`, 'Refuse website manuscript works', () => shell.refuseWebsiteManuscripts()],
    ['website-sacred-works', `work published: ${String(Boolean(view.sacredWorks?.work_published))} · live email: ${String(Boolean(view.sacredWorks?.live_email))}`, 'Refuse website sacred music works', () => shell.refuseWebsiteSacredWorks()],
    ['website-homily-works', `work published: ${String(Boolean(view.homilyWorks?.work_published))} · live email: ${String(Boolean(view.homilyWorks?.live_email))}`, 'Refuse website homily works', () => shell.refuseWebsiteHomilyWorks()],
    ['website-safeguarding-resources', `referral sent: ${String(Boolean(view.safeguardingResources?.referral_sent))} · live email: ${String(Boolean(view.safeguardingResources?.live_email))}`, 'Refuse website safeguarding resources', () => shell.refuseWebsiteSafeguardingResources()],
    ['website-verified-reviews', `review published: ${String(Boolean(view.verifiedReviews?.review_published))} · live email: ${String(Boolean(view.verifiedReviews?.live_email))}`, 'Refuse website verified reviews', () => shell.refuseWebsiteVerifiedReviews()],
    ['website-charity-comparisons', `comparison published: ${String(Boolean(view.charityComparisons?.comparison_published))} · live email: ${String(Boolean(view.charityComparisons?.live_email))}`, 'Refuse website charity comparisons', () => shell.refuseWebsiteCharityComparisons()],
    ['website-ethics-documents', `document published: ${String(Boolean(view.ethicsDocuments?.document_published))} · live email: ${String(Boolean(view.ethicsDocuments?.live_email))}`, 'Refuse website ethics documents', () => shell.refuseWebsiteEthicsDocuments()],
    ['website-fact-sources', `verdict published: ${String(Boolean(view.factSources?.verdict_published))} · live email: ${String(Boolean(view.factSources?.live_email))}`, 'Refuse website fact-checker sources', () => shell.refuseWebsiteFactSources()],
    ['website-tribunal-documents', `filing sent: ${String(Boolean(view.tribunalDocuments?.filing_sent))} · live email: ${String(Boolean(view.tribunalDocuments?.live_email))}`, 'Refuse website tribunal documents', () => shell.refuseWebsiteTribunalDocuments()],
    ['website-heritage-artifacts', `artifact published: ${String(Boolean(view.heritageArtifacts?.artifact_published))} · live email: ${String(Boolean(view.heritageArtifacts?.live_email))}`, 'Refuse website heritage artifacts', () => shell.refuseWebsiteHeritageArtifacts()],
    ['website-institute-records', `record published: ${String(Boolean(view.instituteRecords?.record_published))} · live email: ${String(Boolean(view.instituteRecords?.live_email))}`, 'Refuse website institute records', () => shell.refuseWebsiteInstituteRecords()],
    ['website-adoration-preferences', `commitment booked: ${String(Boolean(view.adorationPreferences?.commitment_booked))} · live email: ${String(Boolean(view.adorationPreferences?.live_email))}`, 'Refuse website adoration preferences', () => shell.refuseWebsiteAdorationPreferences()],
    ['website-facilities-meters', `reading submitted: ${String(Boolean(view.facilitiesMeters?.reading_submitted))} · live email: ${String(Boolean(view.facilitiesMeters?.live_email))}`, 'Refuse website facilities meters', () => shell.refuseWebsiteFacilitiesMeters()],
    ['website-formation-goals', `goal sealed: ${String(Boolean(view.formationGoals?.goal_sealed))} · live email: ${String(Boolean(view.formationGoals?.live_email))}`, 'Refuse website formation goals', () => shell.refuseWebsiteFormationGoals()],
    ['website-healthcare-findings', `finding published: ${String(Boolean(view.healthcareFindings?.finding_published))} · live email: ${String(Boolean(view.healthcareFindings?.live_email))}`, 'Refuse website healthcare findings', () => shell.refuseWebsiteHealthcareFindings()],
    ['website-archive-rights', `license granted: ${String(Boolean(view.archiveRightsWorks?.license_granted))} · live email: ${String(Boolean(view.archiveRightsWorks?.live_email))}`, 'Refuse website archive-rights works', () => shell.refuseWebsiteArchiveRights()],
    ['website-volunteer-notices', `notice sent: ${String(Boolean(view.volunteerNotifications?.notice_sent))} · live email: ${String(Boolean(view.volunteerNotifications?.live_email))}`, 'Refuse website volunteer notifications', () => shell.refuseWebsiteVolunteerNotifications()],
    ['website-contractor-listings', `listing published: ${String(Boolean(view.contractorListings?.listing_published))} · live email: ${String(Boolean(view.contractorListings?.live_email))}`, 'Refuse website contractor listings', () => shell.refuseWebsiteContractorListings()],
    ['website-adoration-commitments', `commitment booked: ${String(Boolean(view.adorationCommitments?.commitment_booked))} · live email: ${String(Boolean(view.adorationCommitments?.live_email))}`, 'Refuse website adoration commitments', () => shell.refuseWebsiteAdorationCommitments()],
    ['website-accessibility-requests', `accommodation promised: ${String(Boolean(view.accessibilityRequests?.accommodation_promised))} · live email: ${String(Boolean(view.accessibilityRequests?.live_email))}`, 'Refuse website accessibility requests', () => shell.refuseWebsiteAccessibilityRequests()],
    ['website-clergy-appointments', `appointment sent: ${String(Boolean(view.clergyAppointments?.appointment_sent))} · live email: ${String(Boolean(view.clergyAppointments?.live_email))}`, 'Refuse website clergy appointments', () => shell.refuseWebsiteClergyAppointments()],
    ['website-crisis-alerts', `alert sent: ${String(Boolean(view.crisisAlerts?.alert_sent))} · live email: ${String(Boolean(view.crisisAlerts?.live_email))}`, 'Refuse website crisis alerts', () => shell.refuseWebsiteCrisisAlerts()],
    ['website-cyber-checks', `check executed: ${String(Boolean(view.cyberChecks?.check_executed))} · live email: ${String(Boolean(view.cyberChecks?.live_email))}`, 'Refuse website cyber checks', () => shell.refuseWebsiteCyberChecks()],
    ['website-disability-plans', `plan published: ${String(Boolean(view.disabilityPlans?.plan_published))} · live email: ${String(Boolean(view.disabilityPlans?.live_email))}`, 'Refuse website disability plans', () => shell.refuseWebsiteDisabilityPlans()],
    ['website-evangelization-resources', `resource sent: ${String(Boolean(view.evangelizationResources?.resource_sent))} · live email: ${String(Boolean(view.evangelizationResources?.live_email))}`, 'Refuse website evangelization resources', () => shell.refuseWebsiteEvangelizationResources()],
    ['website-formation-checkins', `check-in sent: ${String(Boolean(view.formationCheckins?.checkin_sent))} · live email: ${String(Boolean(view.formationCheckins?.live_email))}`, 'Refuse website formation check-ins', () => shell.refuseWebsiteFormationCheckins()],
    ['website-healthcare-directives', `directive published: ${String(Boolean(view.healthcareDirectives?.directive_published))} · live email: ${String(Boolean(view.healthcareDirectives?.live_email))}`, 'Refuse website healthcare directives', () => shell.refuseWebsiteHealthcareDirectives()],
    ['website-safeguarding-referrals', `referral sent: ${String(Boolean(view.safeguardingReferrals?.referral_sent))} · live email: ${String(Boolean(view.safeguardingReferrals?.live_email))}`, 'Refuse website safeguarding referrals', () => shell.refuseWebsiteSafeguardingReferrals()],
    ['website-seminary-assignments', `assignment dispatched: ${String(Boolean(view.seminaryAssignments?.assignment_dispatched))} · live email: ${String(Boolean(view.seminaryAssignments?.live_email))}`, 'Refuse website seminary assignments', () => shell.refuseWebsiteSeminaryAssignments()],
    ['website-vocation-paths', `inquiry sent: ${String(Boolean(view.vocationPaths?.inquiry_sent))} · live email: ${String(Boolean(view.vocationPaths?.live_email))}`, 'Refuse website vocation paths', () => shell.refuseWebsiteVocationPaths()],
    ['website-adoration-offers', `offer accepted: ${String(Boolean(view.adorationOffers?.offer_accepted))} · live email: ${String(Boolean(view.adorationOffers?.live_email))}`, 'Refuse website adoration offers', () => shell.refuseWebsiteAdorationOffers()],
    ['website-adoration-reminders', `reminder sent: ${String(Boolean(view.adorationReminders?.reminder_sent))} · live email: ${String(Boolean(view.adorationReminders?.live_email))}`, 'Refuse website adoration reminders', () => shell.refuseWebsiteAdorationReminders()],
    ['website-archive-licenses', `license granted: ${String(Boolean(view.archiveRightsLicenses?.license_granted))} · live email: ${String(Boolean(view.archiveRightsLicenses?.live_email))}`, 'Refuse website archive-rights licenses', () => shell.refuseWebsiteArchiveLicenses()],
    ['website-artisan-assessments', `assessment sent: ${String(Boolean(view.artisanAssessments?.assessment_sent))} · live email: ${String(Boolean(view.artisanAssessments?.live_email))}`, 'Refuse website artisan assessments', () => shell.refuseWebsiteArtisanAssessments()],
    ['website-assistance-referrals', `referral sent: ${String(Boolean(view.assistanceReferrals?.referral_sent))} · live email: ${String(Boolean(view.assistanceReferrals?.live_email))}`, 'Refuse website assistance referrals', () => shell.refuseWebsiteAssistanceReferrals()],
    ['website-charity-inquiries', `inquiry sent: ${String(Boolean(view.charityInquiries?.inquiry_sent))} · live email: ${String(Boolean(view.charityInquiries?.live_email))}`, 'Refuse website charity inquiries', () => shell.refuseWebsiteCharityInquiries()],
    ['website-contractor-artists', `profile published: ${String(Boolean(view.contractorArtists?.profile_published))} · live email: ${String(Boolean(view.contractorArtists?.live_email))}`, 'Refuse website contractor artists', () => shell.refuseWebsiteContractorArtists()],
    ['website-crisis-reports', `report sent: ${String(Boolean(view.crisisReports?.report_sent))} · live email: ${String(Boolean(view.crisisReports?.live_email))}`, 'Refuse website crisis reports', () => shell.refuseWebsiteCrisisReports()],
    ['website-facilities-readings', `reading submitted: ${String(Boolean(view.facilitiesReadings?.reading_submitted))} · live email: ${String(Boolean(view.facilitiesReadings?.live_email))}`, 'Refuse website facilities readings', () => shell.refuseWebsiteFacilitiesReadings()],
    ['website-family-comments', `comment published: ${String(Boolean(view.familyComments?.comment_published))} · live email: ${String(Boolean(view.familyComments?.live_email))}`, 'Refuse website family comments', () => shell.refuseWebsiteFamilyComments()],
    ['website-financial-reports', `report published: ${String(Boolean(view.financialReports?.report_published))} · live email: ${String(Boolean(view.financialReports?.live_email))}`, 'Refuse website financial reports', () => shell.refuseWebsiteFinancialReports()],
    ['website-ocia-inquiries', `inquiry sent: ${String(Boolean(view.ociaInquiries?.inquiry_sent))} · live email: ${String(Boolean(view.ociaInquiries?.live_email))}`, 'Refuse website OCIA inquiries', () => shell.refuseWebsiteOciaInquiries()],
    ['website-adoration-substitutes', `substitute booked: ${String(Boolean(view.adorationSubstitutes?.substitute_booked))} · live email: ${String(Boolean(view.adorationSubstitutes?.live_email))}`, 'Refuse website adoration substitutes', () => shell.refuseWebsiteAdorationSubstitutes()],
    ['website-ai-lessons', `certificate issued: ${String(Boolean(view.aiLessons?.certificate_issued))} · live email: ${String(Boolean(view.aiLessons?.live_email))}`, 'Refuse website AI literacy lessons', () => shell.refuseWebsiteAiLessons()],
    ['website-appointment-findings', `finding published: ${String(Boolean(view.appointmentFindings?.finding_published))} · live email: ${String(Boolean(view.appointmentFindings?.live_email))}`, 'Refuse website appointment findings', () => shell.refuseWebsiteAppointmentFindings()],
    ['website-archive-terms', `term accepted: ${String(Boolean(view.archiveRightsTerms?.term_accepted))} · live email: ${String(Boolean(view.archiveRightsTerms?.live_email))}`, 'Refuse website archive-rights terms', () => shell.refuseWebsiteArchiveTerms()],
    ['website-artisan-modules', `module published: ${String(Boolean(view.artisanModules?.module_published))} · live email: ${String(Boolean(view.artisanModules?.live_email))}`, 'Refuse website artisan skill modules', () => shell.refuseWebsiteArtisanModules()],
    ['website-canon-sources', `source published: ${String(Boolean(view.canonSources?.source_published))} · live email: ${String(Boolean(view.canonSources?.live_email))}`, 'Refuse website canon law sources', () => shell.refuseWebsiteCanonSources()],
    ['website-clergy-tasks', `task sent: ${String(Boolean(view.clergyTasks?.task_sent))} · live email: ${String(Boolean(view.clergyTasks?.live_email))}`, 'Refuse website clergy tasks', () => shell.refuseWebsiteClergyTasks()],
    ['website-contractor-availability', `availability published: ${String(Boolean(view.contractorAvailabilities?.availability_published))} · live email: ${String(Boolean(view.contractorAvailabilities?.live_email))}`, 'Refuse website contractor availability', () => shell.refuseWebsiteContractorAvailabilities()],
    ['website-disability-resources', `resource sent: ${String(Boolean(view.disabilityResources?.resource_sent))} · live email: ${String(Boolean(view.disabilityResources?.live_email))}`, 'Refuse website disability resources', () => shell.refuseWebsiteDisabilityResources()],
    ['website-family-proposals', `proposal sent: ${String(Boolean(view.familyProposals?.proposal_sent))} · live email: ${String(Boolean(view.familyProposals?.live_email))}`, 'Refuse website family proposals', () => shell.refuseWebsiteFamilyProposals()],
    ['website-formation-progress', `progress published: ${String(Boolean(view.formationProgress?.progress_published))} · live email: ${String(Boolean(view.formationProgress?.live_email))}`, 'Refuse website formation progress', () => shell.refuseWebsiteFormationProgress()],
    ['website-vault-approvals', `approval sent: ${String(Boolean(view.vaultApprovals?.approval_sent))} · live email: ${String(Boolean(view.vaultApprovals?.live_email))}`, 'Refuse website vault approvals', () => shell.refuseWebsiteVaultApprovals()],
    ['website-accessibility-parishes', `parish published: ${String(Boolean(view.accessibilityParishes?.parish_published))} · live email: ${String(Boolean(view.accessibilityParishes?.live_email))}`, 'Refuse website accessibility parishes', () => shell.refuseWebsiteAccessibilityParishes()],
    ['website-ai-exercises', `exercise submitted: ${String(Boolean(view.aiExercises?.exercise_submitted))} · live email: ${String(Boolean(view.aiExercises?.live_email))}`, 'Refuse website AI literacy exercises', () => shell.refuseWebsiteAiExercises()],
    ['website-appointment-stages', `stage advanced: ${String(Boolean(view.appointmentStages?.stage_advanced))} · live email: ${String(Boolean(view.appointmentStages?.live_email))}`, 'Refuse website appointment stages', () => shell.refuseWebsiteAppointmentStages()],
    ['website-archive-permissions', `permission granted: ${String(Boolean(view.archiveRightsPermissions?.permission_granted))} · live email: ${String(Boolean(view.archiveRightsPermissions?.live_email))}`, 'Refuse website archive-rights permissions', () => shell.refuseWebsiteArchivePermissions()],
    ['website-artisan-enrollments', `enrollment sent: ${String(Boolean(view.artisanEnrollments?.enrollment_sent))} · live email: ${String(Boolean(view.artisanEnrollments?.live_email))}`, 'Refuse website artisan enrollments', () => shell.refuseWebsiteArtisanEnrollments()],
    ['website-canon-provisions', `provision published: ${String(Boolean(view.canonProvisions?.provision_published))} · live email: ${String(Boolean(view.canonProvisions?.live_email))}`, 'Refuse website canon law provisions', () => shell.refuseWebsiteCanonProvisions()],
    ['website-clergy-drafts', `draft sent: ${String(Boolean(view.clergyDrafts?.draft_sent))} · live email: ${String(Boolean(view.clergyDrafts?.live_email))}`, 'Refuse website clergy drafts', () => shell.refuseWebsiteClergyDrafts()],
    ['website-contractor-protections', `protection published: ${String(Boolean(view.contractorProtections?.protection_published))} · live email: ${String(Boolean(view.contractorProtections?.live_email))}`, 'Refuse website contractor protections', () => shell.refuseWebsiteContractorProtections()],
    ['website-crisis-tasks', `task dispatched: ${String(Boolean(view.crisisTasks?.task_dispatched))} · live email: ${String(Boolean(view.crisisTasks?.live_email))}`, 'Refuse website crisis tasks', () => shell.refuseWebsiteCrisisTasks()],
    ['website-ecumenical-sources', `source published: ${String(Boolean(view.ecumenicalSources?.source_published))} · live email: ${String(Boolean(view.ecumenicalSources?.live_email))}`, 'Refuse website ecumenical sources', () => shell.refuseWebsiteEcumenicalSources()],
    ['website-ethics-comparisons', `comparison published: ${String(Boolean(view.ethicsComparisons?.comparison_published))} · live email: ${String(Boolean(view.ethicsComparisons?.live_email))}`, 'Refuse website ethics comparisons', () => shell.refuseWebsiteEthicsComparisons()],
    ['website-family-relationships', `relationship changed: ${String(Boolean(view.familyRelationships?.relationship_changed))} · live email: ${String(Boolean(view.familyRelationships?.live_email))}`, 'Refuse website family relationships', () => shell.refuseWebsiteFamilyRelationships()],
    ['website-curial-findings', `finding published: ${String(Boolean(view.curialFindings?.finding_published))} · live email: ${String(Boolean(view.curialFindings?.live_email))}`, 'Refuse website curial findings', () => shell.refuseWebsiteCurialFindings()],
    ['website-evangelization-packets', `packet sent: ${String(Boolean(view.evangelizationPackets?.packet_sent))} · live email: ${String(Boolean(view.evangelizationPackets?.live_email))}`, 'Refuse website evangelization packets', () => shell.refuseWebsiteEvangelizationPackets()],
    ['website-facilities-reports', `report published: ${String(Boolean(view.facilitiesReports?.report_published))} · live email: ${String(Boolean(view.facilitiesReports?.live_email))}`, 'Refuse website facilities reports', () => shell.refuseWebsiteFacilitiesReports()],
    ['website-heritage-needs', `need published: ${String(Boolean(view.heritageNeeds?.need_published))} · live email: ${String(Boolean(view.heritageNeeds?.live_email))}`, 'Refuse website heritage needs', () => shell.refuseWebsiteHeritageNeeds()],
    ['website-homily-passages', `passage published: ${String(Boolean(view.homilyPassages?.passage_published))} · live email: ${String(Boolean(view.homilyPassages?.live_email))}`, 'Refuse website homily passages', () => shell.refuseWebsiteHomilyPassages()],
    ['website-institute-contributions', `contribution published: ${String(Boolean(view.instituteContributions?.contribution_published))} · live email: ${String(Boolean(view.instituteContributions?.live_email))}`, 'Refuse website institute contributions', () => shell.refuseWebsiteInstituteContributions()],
    ['website-liturgical-norms', `norm published: ${String(Boolean(view.liturgicalNorms?.norm_published))} · live email: ${String(Boolean(view.liturgicalNorms?.live_email))}`, 'Refuse website liturgical norms', () => shell.refuseWebsiteLiturgicalNorms()],
    ['website-sacramental-offerings', `offering booked: ${String(Boolean(view.sacramentalOfferings?.offering_booked))} · live email: ${String(Boolean(view.sacramentalOfferings?.live_email))}`, 'Refuse website sacramental offerings', () => shell.refuseWebsiteSacramentalOfferings()],
    ['website-sacred-ensembles', `ensemble published: ${String(Boolean(view.sacredEnsembles?.ensemble_published))} · live email: ${String(Boolean(view.sacredEnsembles?.live_email))}`, 'Refuse website sacred music ensembles', () => shell.refuseWebsiteSacredEnsembles()],
    ['website-seminary-modules', `module published: ${String(Boolean(view.seminaryModules?.module_published))} · live email: ${String(Boolean(view.seminaryModules?.live_email))}`, 'Refuse website seminary modules', () => shell.refuseWebsiteSeminaryModules()],
    ['website-synodal-responses', `response sent: ${String(Boolean(view.synodalResponses?.response_sent))} · live email: ${String(Boolean(view.synodalResponses?.live_email))}`, 'Refuse website synodal responses', () => shell.refuseWebsiteSynodalResponses()],
    ['website-translation-terms', `term published: ${String(Boolean(view.translationTerms?.term_published))} · live email: ${String(Boolean(view.translationTerms?.live_email))}`, 'Refuse website translation terms', () => shell.refuseWebsiteTranslationTerms()],
    ['website-accessibility-captions', `caption published: ${String(Boolean(view.accessibilityCaptions?.caption_published))} · live email: ${String(Boolean(view.accessibilityCaptions?.live_email))}`, 'Refuse website accessibility captions', () => shell.refuseWebsiteAccessibilityCaptions()],
    ['website-ai-attempts', `attempt submitted: ${String(Boolean(view.aiAttempts?.attempt_submitted))} · live email: ${String(Boolean(view.aiAttempts?.live_email))}`, 'Refuse website AI literacy attempts', () => shell.refuseWebsiteAiAttempts()],
    ['website-appointment-grants', `grant sent: ${String(Boolean(view.appointmentGrants?.grant_sent))} · live email: ${String(Boolean(view.appointmentGrants?.live_email))}`, 'Refuse website appointment grants', () => shell.refuseWebsiteAppointmentGrants()],
    ['website-archive-assertions', `assertion published: ${String(Boolean(view.archiveAssertions?.assertion_published))} · live email: ${String(Boolean(view.archiveAssertions?.live_email))}`, 'Refuse website archive-rights assertions', () => shell.refuseWebsiteArchiveAssertions()],
    ['website-artisan-instructions', `instruction sent: ${String(Boolean(view.artisanInstructions?.instruction_sent))} · live email: ${String(Boolean(view.artisanInstructions?.live_email))}`, 'Refuse website artisan instructions', () => shell.refuseWebsiteArtisanInstructions()],
    ['website-assistance-ministries', `ministry assigned: ${String(Boolean(view.assistanceMinistries?.ministry_assigned))} · live email: ${String(Boolean(view.assistanceMinistries?.live_email))}`, 'Refuse website assistance ministries', () => shell.refuseWebsiteAssistanceMinistries()],
    ['website-canon-flags', `flag published: ${String(Boolean(view.canonFlags?.flag_published))} · live email: ${String(Boolean(view.canonFlags?.live_email))}`, 'Refuse website canon law flags', () => shell.refuseWebsiteCanonFlags()],
    ['website-clergy-offers', `offer sent: ${String(Boolean(view.clergyOffers?.offer_sent))} · live email: ${String(Boolean(view.clergyOffers?.live_email))}`, 'Refuse website clergy offers', () => shell.refuseWebsiteClergyOffers()],
    ['website-contractor-customizations', `customization published: ${String(Boolean(view.contractorCustomizations?.customization_published))} · live email: ${String(Boolean(view.contractorCustomizations?.live_email))}`, 'Refuse website contractor customizations', () => shell.refuseWebsiteContractorCustomizations()],
    ['website-curial-matters', `matter published: ${String(Boolean(view.curialMatters?.matter_published))} · live email: ${String(Boolean(view.curialMatters?.live_email))}`, 'Refuse website curial matters', () => shell.refuseWebsiteCurialMatters()],
    ['website-disability-appeals', `appeal sent: ${String(Boolean(view.disabilityAppeals?.appeal_sent))} · live email: ${String(Boolean(view.disabilityAppeals?.live_email))}`, 'Refuse website disability appeals', () => shell.refuseWebsiteDisabilityAppeals()],
    ['website-ecumenical-reviews', `review published: ${String(Boolean(view.ecumenicalReviews?.review_published))} · live email: ${String(Boolean(view.ecumenicalReviews?.live_email))}`, 'Refuse website ecumenical reviews', () => shell.refuseWebsiteEcumenicalReviews()],
    ['website-appointment-requirements', `requirement published: ${String(Boolean(view.appointmentRequirementSets?.requirement_published))} · live email: ${String(Boolean(view.appointmentRequirementSets?.live_email))}`, 'Refuse website appointment requirement sets', () => shell.refuseWebsiteAppointmentRequirements()],
    ['website-appointment-transitions', `transition recorded: ${String(Boolean(view.appointmentTransitions?.transition_recorded))} · live email: ${String(Boolean(view.appointmentTransitions?.live_email))}`, 'Refuse website appointment transitions', () => shell.refuseWebsiteAppointmentTransitions()],
    ['website-archive-checks', `check recorded: ${String(Boolean(view.archiveChecks?.check_recorded))} · live email: ${String(Boolean(view.archiveChecks?.live_email))}`, 'Refuse website archive-rights checks', () => shell.refuseWebsiteArchiveChecks()],
    ['website-archive-messages', `message sent: ${String(Boolean(view.archiveMessages?.message_sent))} · live email: ${String(Boolean(view.archiveMessages?.live_email))}`, 'Refuse website archive-rights messages', () => shell.refuseWebsiteArchiveMessages()],
    ['website-verification-gaps', `finding published: ${String(Boolean(view.verificationInconsistencies?.finding_published))} · live email: ${String(Boolean(view.verificationInconsistencies?.live_email))}`, 'Refuse website archive verification gaps', () => shell.refuseWebsiteVerificationGaps()],
    ['website-artisan-progress', `progress published: ${String(Boolean(view.artisanSkillProgress?.progress_published))} · live email: ${String(Boolean(view.artisanSkillProgress?.live_email))}`, 'Refuse website artisan skill progress', () => shell.refuseWebsiteArtisanProgress()],
    ['website-artisan-support-messages', `message sent: ${String(Boolean(view.artisanSupportMessages?.message_sent))} · live email: ${String(Boolean(view.artisanSupportMessages?.live_email))}`, 'Refuse website artisan support messages', () => shell.refuseWebsiteArtisanSupportMessages()],
    ['website-assistance-decisions', `decision issued: ${String(Boolean(view.assistanceDecisions?.decision_issued))} · live email: ${String(Boolean(view.assistanceDecisions?.live_email))}`, 'Refuse website assistance decisions', () => shell.refuseWebsiteAssistanceDecisions()],
    ['website-disability-profiles', `profile published: ${String(Boolean(view.disabilityProfiles?.profile_published))} · live email: ${String(Boolean(view.disabilityProfiles?.live_email))}`, 'Refuse website disability profiles', () => shell.refuseWebsiteDisabilityProfiles()],
    ['website-evangelization-contacts', `contact sent: ${String(Boolean(view.evangelizationContacts?.contact_sent))} · live email: ${String(Boolean(view.evangelizationContacts?.live_email))}`, 'Refuse website evangelization contacts', () => shell.refuseWebsiteEvangelizationContacts()],
    ['website-fact-reviews', `verdict published: ${String(Boolean(view.factReviews?.verdict_published))} · live email: ${String(Boolean(view.factReviews?.live_email))}`, 'Refuse website fact-checker reviews', () => shell.refuseWebsiteFactReviews()],
    ['website-family-members', `membership changed: ${String(Boolean(view.familyHouseholdMembers?.membership_changed))} · live email: ${String(Boolean(view.familyHouseholdMembers?.live_email))}`, 'Refuse website family household members', () => shell.refuseWebsiteFamilyMembers()],
    ['website-curial-precedents', `precedent published: ${String(Boolean(view.curialPrecedents?.precedent_published))} · live email: ${String(Boolean(view.curialPrecedents?.live_email))}`, 'Refuse website curial precedents', () => shell.refuseWebsiteCurialPrecedents()],
    ['website-curial-revisions', `revision published: ${String(Boolean(view.curialRevisions?.revision_published))} · live email: ${String(Boolean(view.curialRevisions?.live_email))}`, 'Refuse website curial revisions', () => shell.refuseWebsiteCurialRevisions()],
    ['website-evangelization-questions', `question sent: ${String(Boolean(view.evangelizationQuestions?.question_sent))} · live email: ${String(Boolean(view.evangelizationQuestions?.live_email))}`, 'Refuse website evangelization questions', () => shell.refuseWebsiteEvangelizationQuestions()],
    ['website-facilities-transitions', `transition recorded: ${String(Boolean(view.facilitiesTransitions?.transition_recorded))} · live email: ${String(Boolean(view.facilitiesTransitions?.live_email))}`, 'Refuse website facilities transitions', () => shell.refuseWebsiteFacilitiesTransitions()],
    ['website-family-memories', `memory published: ${String(Boolean(view.familyMemories?.memory_published))} · live email: ${String(Boolean(view.familyMemories?.live_email))}`, 'Refuse website family memories', () => shell.refuseWebsiteFamilyMemories()],
    ['website-reunion-expenses', `expense recorded: ${String(Boolean(view.reunionExpenses?.expense_recorded))} · live email: ${String(Boolean(view.reunionExpenses?.live_email))}`, 'Refuse website reunion expenses', () => shell.refuseWebsiteReunionExpenses()],
    ['website-reunion-locations', `location published: ${String(Boolean(view.reunionLocations?.location_published))} · live email: ${String(Boolean(view.reunionLocations?.live_email))}`, 'Refuse website reunion locations', () => shell.refuseWebsiteReunionLocations()],
    ['website-financial-anomalies', `anomaly published: ${String(Boolean(view.financialAnomalies?.anomaly_published))} · live email: ${String(Boolean(view.financialAnomalies?.live_email))}`, 'Refuse website financial anomalies', () => shell.refuseWebsiteFinancialAnomalies()],
    ['website-financial-funds', `fund changed: ${String(Boolean(view.financialFunds?.fund_changed))} · live email: ${String(Boolean(view.financialFunds?.live_email))}`, 'Refuse website financial funds', () => shell.refuseWebsiteFinancialFunds()],
    ['website-formation-status', `status published: ${String(Boolean(view.formationJournalStatus?.status_published))} · live email: ${String(Boolean(view.formationJournalStatus?.live_email))}`, 'Refuse website formation status', () => shell.refuseWebsiteFormationStatus()],
    ['website-heritage-entries', `entry published: ${String(Boolean(view.heritageEntries?.entry_published))} · live email: ${String(Boolean(view.heritageEntries?.live_email))}`, 'Refuse website heritage entries', () => shell.refuseWebsiteHeritageEntries()],
    ['website-homily-editions', `edition published: ${String(Boolean(view.homilyEditions?.edition_published))} · live email: ${String(Boolean(view.homilyEditions?.live_email))}`, 'Refuse website homily editions', () => shell.refuseWebsiteHomilyEditions()],
    ['website-verification-segments', `segment published: ${String(Boolean(view.verificationSegments?.segment_published))} · live email: ${String(Boolean(view.verificationSegments?.live_email))}`, 'Refuse website archive verification segments', () => shell.refuseWebsiteVerificationSegments()],
    ['website-heritage-inventories', `inventory published: ${String(Boolean(view.heritageInventories?.inventory_published))} · live email: ${String(Boolean(view.heritageInventories?.live_email))}`, 'Refuse website heritage inventories', () => shell.refuseWebsiteHeritageInventories()],
    ['website-patristic-passages', `passage published: ${String(Boolean(view.patristicPassages?.passage_published))} · live email: ${String(Boolean(view.patristicPassages?.live_email))}`, 'Refuse website patristic passages', () => shell.refuseWebsitePatristicPassages()],
    ['website-institute-lists', `institute published: ${String(Boolean(view.instituteLists?.institute_published))} · live email: ${String(Boolean(view.instituteLists?.live_email))}`, 'Refuse website institute lists', () => shell.refuseWebsiteInstituteLists()],
    ['website-language-contributions', `contribution published: ${String(Boolean(view.languageContributions?.contribution_published))} · live email: ${String(Boolean(view.languageContributions?.live_email))}`, 'Refuse website language contributions', () => shell.refuseWebsiteLanguageContributions()],
    ['website-language-publications', `publication sent: ${String(Boolean(view.languagePublications?.publication_sent))} · live email: ${String(Boolean(view.languagePublications?.live_email))}`, 'Refuse website language publications', () => shell.refuseWebsiteLanguagePublications()],
    ['website-language-reviews', `review published: ${String(Boolean(view.languageReviews?.review_published))} · live email: ${String(Boolean(view.languageReviews?.live_email))}`, 'Refuse website language reviews', () => shell.refuseWebsiteLanguageReviews()],
    ['website-liturgical-items', `item published: ${String(Boolean(view.liturgicalItems?.item_published))} · live email: ${String(Boolean(view.liturgicalItems?.live_email))}`, 'Refuse website liturgical items', () => shell.refuseWebsiteLiturgicalItems()],
    ['website-liturgical-passages', `passage published: ${String(Boolean(view.liturgicalPassages?.passage_published))} · live email: ${String(Boolean(view.liturgicalPassages?.live_email))}`, 'Refuse website liturgical passages', () => shell.refuseWebsiteLiturgicalPassages()],
    ['website-myworks-churches', `directory published: ${String(Boolean(view.websiteMyworksChurches?.directory_published))} · live email: ${String(Boolean(view.websiteMyworksChurches?.live_email))}`, 'Refuse website MyWorks churches', () => shell.refuseWebsiteMyworksChurches()],
    ['website-myworks-intentions', `intention submitted: ${String(Boolean(view.websiteMyworksIntentions?.intention_submitted))} · live email: ${String(Boolean(view.websiteMyworksIntentions?.live_email))}`, 'Refuse website MyWorks intentions', () => shell.refuseWebsiteMyworksIntentions()],
    ['website-myworks-opportunities', `signup sent: ${String(Boolean(view.websiteMyworksOpportunities?.signup_sent))} · live email: ${String(Boolean(view.websiteMyworksOpportunities?.live_email))}`, 'Refuse website MyWorks opportunities', () => shell.refuseWebsiteMyworksOpportunities()],
    ['website-ocia-topics', `topic published: ${String(Boolean(view.ociaTopics?.topic_published))} · live email: ${String(Boolean(view.ociaTopics?.live_email))}`, 'Refuse website OCIA topics', () => shell.refuseWebsiteOciaTopics()],
    ['website-privacy-preferences', `preference saved: ${String(Boolean(view.websitePrivacyPreferences?.preference_saved))} · live email: ${String(Boolean(view.websitePrivacyPreferences?.live_email))}`, 'Refuse website privacy preferences', () => shell.refuseWebsitePrivacyPreferences()],
    ['website-parish-status-events', `event published: ${String(Boolean(view.websiteParishStatusEvents?.event_published))} · live email: ${String(Boolean(view.websiteParishStatusEvents?.live_email))}`, 'Refuse website parish status events', () => shell.refuseWebsiteParishStatusEvents()],
    ['website-sacramental-custodians', `custodian assigned: ${String(Boolean(view.sacramentalCustodians?.custodian_assigned))} · live email: ${String(Boolean(view.sacramentalCustodians?.live_email))}`, 'Refuse website sacramental custodians', () => shell.refuseWebsiteSacramentalCustodians()],
    ['website-sacramental-offers', `offer accepted: ${String(Boolean(view.sacramentalOffers?.offer_accepted))} · live email: ${String(Boolean(view.sacramentalOffers?.live_email))}`, 'Refuse website sacramental offers', () => shell.refuseWebsiteSacramentalOffers()],
    ['website-sacred-rehearsals', `rehearsal scheduled: ${String(Boolean(view.sacredRehearsals?.rehearsal_scheduled))} · live email: ${String(Boolean(view.sacredRehearsals?.live_email))}`, 'Refuse website sacred music rehearsals', () => shell.refuseWebsiteSacredRehearsals()],
    ['website-sacred-resources', `resource published: ${String(Boolean(view.sacredMusicResources?.resource_published))} · live email: ${String(Boolean(view.sacredMusicResources?.live_email))}`, 'Refuse website sacred music resources', () => shell.refuseWebsiteSacredResources()],
    ['website-seminary-enrollments', `enrollment sent: ${String(Boolean(view.seminaryEnrollments?.enrollment_sent))} · live email: ${String(Boolean(view.seminaryEnrollments?.live_email))}`, 'Refuse website seminary enrollments', () => shell.refuseWebsiteSeminaryEnrollments()],
    ['website-seminary-resources', `resource published: ${String(Boolean(view.seminaryFormationResources?.resource_published))} · live email: ${String(Boolean(view.seminaryFormationResources?.live_email))}`, 'Refuse website seminary resources', () => shell.refuseWebsiteSeminaryResources()],
    ['website-seminary-reviews', `review published: ${String(Boolean(view.seminaryReviews?.review_published))} · live email: ${String(Boolean(view.seminaryReviews?.live_email))}`, 'Refuse website seminary reviews', () => shell.refuseWebsiteSeminaryReviews()],
    ['website-seminary-submissions', `submission sent: ${String(Boolean(view.seminarySubmissions?.submission_sent))} · live email: ${String(Boolean(view.seminarySubmissions?.live_email))}`, 'Refuse website seminary submissions', () => shell.refuseWebsiteSeminarySubmissions()],
    ['website-support-resources', `request sent: ${String(Boolean(view.supportToolkitResources?.request_sent))} · live email: ${String(Boolean(view.supportToolkitResources?.live_email))}`, 'Refuse website support resources', () => shell.refuseWebsiteSupportResources()],
    ['website-synodal-grants', `grant sent: ${String(Boolean(view.synodalGrants?.grant_sent))} · live email: ${String(Boolean(view.synodalGrants?.live_email))}`, 'Refuse website synodal grants', () => shell.refuseWebsiteSynodalGrants()],
    ['website-synodal-materials', `material published: ${String(Boolean(view.synodalMaterials?.material_published))} · live email: ${String(Boolean(view.synodalMaterials?.live_email))}`, 'Refuse website synodal materials', () => shell.refuseWebsiteSynodalMaterials()],
    ['website-synodal-progress', `progress published: ${String(Boolean(view.synodalConsultationProgress?.progress_published))} · live email: ${String(Boolean(view.synodalConsultationProgress?.live_email))}`, 'Refuse website synodal progress', () => shell.refuseWebsiteSynodalProgress()],
    ['website-synodal-synthesis', `synthesis published: ${String(Boolean(view.synodalSynthesis?.synthesis_published))} · live email: ${String(Boolean(view.synodalSynthesis?.live_email))}`, 'Refuse website synodal synthesis', () => shell.refuseWebsiteSynodalSynthesis()],
    ['website-translation-issues', `issue published: ${String(Boolean(view.translationIssues?.issue_published))} · live email: ${String(Boolean(view.translationIssues?.live_email))}`, 'Refuse website translation issues', () => shell.refuseWebsiteTranslationIssues()],
    ['website-translation-sources', `source published: ${String(Boolean(view.translationSources?.source_published))} · live email: ${String(Boolean(view.translationSources?.live_email))}`, 'Refuse website translation sources', () => shell.refuseWebsiteTranslationSources()],
    ['website-tribunal-events', `event recorded: ${String(Boolean(view.tribunalCaseEvents?.event_recorded))} · live email: ${String(Boolean(view.tribunalCaseEvents?.live_email))}`, 'Refuse website tribunal events', () => shell.refuseWebsiteTribunalEvents()],
    ['website-tribunal-grants', `grant sent: ${String(Boolean(view.tribunalGrants?.grant_sent))} · live email: ${String(Boolean(view.tribunalGrants?.live_email))}`, 'Refuse website tribunal grants', () => shell.refuseWebsiteTribunalGrants()],
    ['website-vault-ip-records', `record listed: ${String(Boolean(view.vaultIpRecords?.record_listed))} · live email: ${String(Boolean(view.vaultIpRecords?.live_email))}`, 'Refuse website vault IP records', () => shell.refuseWebsiteVaultIpRecords()],
    ['website-vocation-communities', `community published: ${String(Boolean(view.vocationCommunities?.community_published))} · live email: ${String(Boolean(view.vocationCommunities?.live_email))}`, 'Refuse website vocation communities', () => shell.refuseWebsiteVocationCommunities()],
    ['website-vocation-directors', `inquiry sent: ${String(Boolean(view.vocationDirectors?.inquiry_sent))} · live email: ${String(Boolean(view.vocationDirectors?.live_email))}`, 'Refuse website vocation directors', () => shell.refuseWebsiteVocationDirectors()]
  ];
  for (const [route, detail, refuseLabel, refuse] of closedInspects) {
    if (view.route !== route) continue;
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY[route]}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{detail}</Muted>
        <PrimaryButton label={refuseLabel} onPress={() => run(refuse)} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Leftover website APIs" onPress={() => run(() => shell.openLeftoverWebsite())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  if (view.route === 'leftover-website') {
    return (
      <>
        <Body>{WEBSITE_SURFACE_EMPTY['leftover-website']}</Body>
        <Muted>{view.status}</Muted>
        <Muted>{`checkout: ${String(Boolean(view.leftoverWebsite?.checkout_executed))} · charged: ${String(Boolean(view.leftoverWebsite?.live_payment_executed))} · hebrew goods: ${String(Boolean(view.leftoverWebsite?.hebrew_goods_invented))} · native listed: ${String(Boolean(view.leftoverWebsite?.native_apps_listed))} · safeguarding sent: ${String(Boolean(view.leftoverWebsite?.safeguarding_sent))} · volunteer dispatched: ${String(Boolean(view.leftoverWebsite?.volunteer_dispatched))}`}</Muted>
        <PrimaryButton label="Refuse website Offertory API" onPress={() => run(() => shell.refuseWebsiteOffertory())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website Rosary API" onPress={() => run(() => shell.refuseWebsiteRosary())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website parish API" onPress={() => run(() => shell.refuseWebsiteParish())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website MyWorks API" onPress={() => run(() => shell.refuseWebsiteMyworks())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website catalog" onPress={() => run(() => shell.refuseWebsiteCatalog())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website checkouts" onPress={() => run(() => shell.refuseWebsiteCheckouts())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse website contractor" onPress={() => run(() => shell.refuseWebsiteContractor())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse admin Offertory" onPress={() => run(() => shell.refuseAdminOffertory())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Refuse Hebrew catalog preview" onPress={() => run(() => shell.refuseHebrewCatalogPreview())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect safeguarding" onPress={() => run(() => shell.openSafeguarding())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect volunteer applications" onPress={() => run(() => shell.openVolunteerApplications())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect verified checks" onPress={() => run(() => shell.openVerifiedChecks())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect sacramental records" onPress={() => run(() => shell.openSacramentalRecords())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect tribunal cases" onPress={() => run(() => shell.openTribunalCases())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect OCIA plans" onPress={() => run(() => shell.openOciaPlans())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect sacramental scheduling" onPress={() => run(() => shell.openSacramentalScheduling())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect fact-checker claims" onPress={() => run(() => shell.openFactChecker())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect ethics projects" onPress={() => run(() => shell.openEthicsProjects())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect assistance triage" onPress={() => run(() => shell.openAssistanceTriage())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect disability accommodation" onPress={() => run(() => shell.openDisabilityAccommodation())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect support toolkit" onPress={() => run(() => shell.openSupportToolkit())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect catholic charities" onPress={() => run(() => shell.openCatholicCharities())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect cyber coach" onPress={() => run(() => shell.openCyberCoach())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect parish accessibility" onPress={() => run(() => shell.openParishAccessibility())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect artisan benefits" onPress={() => run(() => shell.openArtisanBenefits())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect artisan support grants" onPress={() => run(() => shell.openArtisanSupport())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect family calendar" onPress={() => run(() => shell.openFamilyCalendar())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect family reunions" onPress={() => run(() => shell.openFamilyReunions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect family ballots" onPress={() => run(() => shell.openFamilyBallots())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect website members" onPress={() => run(() => shell.openWebsiteMembers())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect password change" onPress={() => run(() => shell.openPasswordChange())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect healthcare ethics" onPress={() => run(() => shell.openHealthcareEthics())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect translation projects" onPress={() => run(() => shell.openTranslationProjects())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect formation journal" onPress={() => run(() => shell.openFormationJournal())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect AI literacy" onPress={() => run(() => shell.openAiLiteracy())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect ecumenical research" onPress={() => run(() => shell.openEcumenicalResearch())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect canon law" onPress={() => run(() => shell.openCanonLaw())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect vocation inquiries" onPress={() => run(() => shell.openVocationInquiries())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect evangelization referrals" onPress={() => run(() => shell.openEvangelization())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect financial integrity" onPress={() => run(() => shell.openFinancialIntegrity())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect marketplace listings" onPress={() => run(() => shell.openMarketplaceListings())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect family invitations" onPress={() => run(() => shell.openFamilyInvitations())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect family households" onPress={() => run(() => shell.openFamilyHouseholds())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect family memorials" onPress={() => run(() => shell.openFamilyMemorials())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect family archive" onPress={() => run(() => shell.openFamilyArchive())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect family forum" onPress={() => run(() => shell.openFamilyForum())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect family timelines" onPress={() => run(() => shell.openFamilyTimelines())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect family tree" onPress={() => run(() => shell.openFamilyTree())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect family people" onPress={() => run(() => shell.openFamilyPeople())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect vault documents" onPress={() => run(() => shell.openVaultDocuments())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect artisan workspace" onPress={() => run(() => shell.openArtisanWorkspace())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect artisan assignments" onPress={() => run(() => shell.openArtisanAssignments())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect artisan skills" onPress={() => run(() => shell.openArtisanSkills())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect clergy office" onPress={() => run(() => shell.openClergyOffice())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect seminary formation" onPress={() => run(() => shell.openSeminaryPrograms())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect sacred music" onPress={() => run(() => shell.openSacredMusic())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect homily research" onPress={() => run(() => shell.openHomilyPackets())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect liturgical rubrics" onPress={() => run(() => shell.openLiturgicalPlans())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect institute knowledge" onPress={() => run(() => shell.openInstituteCollections())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect heritage sites" onPress={() => run(() => shell.openHeritageSites())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect adoration schedules" onPress={() => run(() => shell.openAdorationSchedules())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect facilities work" onPress={() => run(() => shell.openFacilitiesOrders())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect synodal consultation" onPress={() => run(() => shell.openSynodalConsultations())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect crisis coordination" onPress={() => run(() => shell.openCrisisIncidents())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect curial drafts" onPress={() => run(() => shell.openCurialDrafts())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect appointment dossiers" onPress={() => run(() => shell.openAppointmentDossiers())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect vault folders" onPress={() => run(() => shell.openVaultFolders())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect artisan abilities" onPress={() => run(() => shell.openArtisanAbilities())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect artisan helps" onPress={() => run(() => shell.openArtisanHelps())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect artisan schedules" onPress={() => run(() => shell.openArtisanSchedules())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect artisan submissions" onPress={() => run(() => shell.openArtisanSubmissions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect artisan times" onPress={() => run(() => shell.openArtisanTimes())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect charity programs" onPress={() => run(() => shell.openCharityPrograms())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect accessibility facts" onPress={() => run(() => shell.openAccessibilityFacts())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect volunteer completions" onPress={() => run(() => shell.openVolunteerCompletions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect verified announcements" onPress={() => run(() => shell.openVerifiedAnnouncements())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect support guides" onPress={() => run(() => shell.openSupportGuides())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect OCIA programs" onPress={() => run(() => shell.openOciaPrograms())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect language resources" onPress={() => run(() => shell.openLanguageResources())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect manuscript works" onPress={() => run(() => shell.openManuscriptWorks())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect sacred music works" onPress={() => run(() => shell.openSacredWorks())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect homily works" onPress={() => run(() => shell.openHomilyWorks())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect safeguarding resources" onPress={() => run(() => shell.openSafeguardingResources())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect verified reviews" onPress={() => run(() => shell.openVerifiedReviews())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect charity comparisons" onPress={() => run(() => shell.openCharityComparisons())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect ethics documents" onPress={() => run(() => shell.openEthicsDocuments())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect fact-checker sources" onPress={() => run(() => shell.openFactSources())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect tribunal documents" onPress={() => run(() => shell.openTribunalDocuments())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect heritage artifacts" onPress={() => run(() => shell.openHeritageArtifacts())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect institute records" onPress={() => run(() => shell.openInstituteRecords())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect adoration preferences" onPress={() => run(() => shell.openAdorationPreferences())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect facilities meters" onPress={() => run(() => shell.openFacilitiesMeters())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect formation goals" onPress={() => run(() => shell.openFormationGoals())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect healthcare findings" onPress={() => run(() => shell.openHealthcareFindings())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect archive-rights works" onPress={() => run(() => shell.openArchiveRightsWorks())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect volunteer notifications" onPress={() => run(() => shell.openVolunteerNotifications())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect contractor listings" onPress={() => run(() => shell.openContractorListings())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect adoration commitments" onPress={() => run(() => shell.openAdorationCommitments())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect accessibility requests" onPress={() => run(() => shell.openAccessibilityRequests())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect clergy appointments" onPress={() => run(() => shell.openClergyAppointments())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect crisis alerts" onPress={() => run(() => shell.openCrisisAlerts())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect cyber checks" onPress={() => run(() => shell.openCyberChecks())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect disability plans" onPress={() => run(() => shell.openDisabilityPlans())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect evangelization resources" onPress={() => run(() => shell.openEvangelizationResources())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect formation check-ins" onPress={() => run(() => shell.openFormationCheckins())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect healthcare directives" onPress={() => run(() => shell.openHealthcareDirectives())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect safeguarding referrals" onPress={() => run(() => shell.openSafeguardingReferrals())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect seminary assignments" onPress={() => run(() => shell.openSeminaryAssignments())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect vocation paths" onPress={() => run(() => shell.openVocationPaths())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect adoration offers" onPress={() => run(() => shell.openAdorationOffers())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect adoration reminders" onPress={() => run(() => shell.openAdorationReminders())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect archive-rights licenses" onPress={() => run(() => shell.openArchiveRightsLicenses())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect artisan assessments" onPress={() => run(() => shell.openArtisanAssessments())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect assistance referrals" onPress={() => run(() => shell.openAssistanceReferrals())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect charity inquiries" onPress={() => run(() => shell.openCharityInquiries())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect contractor artists" onPress={() => run(() => shell.openContractorArtists())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect crisis reports" onPress={() => run(() => shell.openCrisisReports())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect facilities readings" onPress={() => run(() => shell.openFacilitiesReadings())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect family comments" onPress={() => run(() => shell.openFamilyComments())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect financial reports" onPress={() => run(() => shell.openFinancialReports())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect OCIA inquiries" onPress={() => run(() => shell.openOciaInquiries())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect adoration substitutes" onPress={() => run(() => shell.openAdorationSubstitutes())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect AI literacy lessons" onPress={() => run(() => shell.openAiLessons())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect appointment findings" onPress={() => run(() => shell.openAppointmentFindings())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect archive-rights terms" onPress={() => run(() => shell.openArchiveRightsTerms())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect artisan skill modules" onPress={() => run(() => shell.openArtisanModules())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect canon law sources" onPress={() => run(() => shell.openCanonSources())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect clergy tasks" onPress={() => run(() => shell.openClergyTasks())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect contractor availability" onPress={() => run(() => shell.openContractorAvailabilities())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect disability resources" onPress={() => run(() => shell.openDisabilityResources())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect family proposals" onPress={() => run(() => shell.openFamilyProposals())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect formation progress" onPress={() => run(() => shell.openFormationProgress())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect vault approvals" onPress={() => run(() => shell.openVaultApprovals())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect accessibility parishes" onPress={() => run(() => shell.openAccessibilityParishes())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect AI literacy exercises" onPress={() => run(() => shell.openAiExercises())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect appointment stages" onPress={() => run(() => shell.openAppointmentStages())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect archive-rights permissions" onPress={() => run(() => shell.openArchiveRightsPermissions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect artisan enrollments" onPress={() => run(() => shell.openArtisanEnrollments())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect canon law provisions" onPress={() => run(() => shell.openCanonProvisions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect clergy drafts" onPress={() => run(() => shell.openClergyDrafts())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect contractor protections" onPress={() => run(() => shell.openContractorProtections())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect crisis tasks" onPress={() => run(() => shell.openCrisisTasks())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect ecumenical sources" onPress={() => run(() => shell.openEcumenicalSources())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect ethics comparisons" onPress={() => run(() => shell.openEthicsComparisons())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect family relationships" onPress={() => run(() => shell.openFamilyRelationships())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect curial findings" onPress={() => run(() => shell.openCurialFindings())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect evangelization packets" onPress={() => run(() => shell.openEvangelizationPackets())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect facilities reports" onPress={() => run(() => shell.openFacilitiesReports())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect heritage needs" onPress={() => run(() => shell.openHeritageNeeds())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect homily passages" onPress={() => run(() => shell.openHomilyPassages())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect institute contributions" onPress={() => run(() => shell.openInstituteContributions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect liturgical norms" onPress={() => run(() => shell.openLiturgicalNorms())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect sacramental offerings" onPress={() => run(() => shell.openSacramentalOfferings())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect sacred music ensembles" onPress={() => run(() => shell.openSacredEnsembles())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect seminary modules" onPress={() => run(() => shell.openSeminaryModules())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect synodal responses" onPress={() => run(() => shell.openSynodalResponses())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect translation terms" onPress={() => run(() => shell.openTranslationTerms())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect accessibility captions" onPress={() => run(() => shell.openAccessibilityCaptions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect AI literacy attempts" onPress={() => run(() => shell.openAiAttempts())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect appointment grants" onPress={() => run(() => shell.openAppointmentGrants())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect archive-rights assertions" onPress={() => run(() => shell.openArchiveAssertions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect artisan instructions" onPress={() => run(() => shell.openArtisanInstructions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect assistance ministries" onPress={() => run(() => shell.openAssistanceMinistries())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect canon law flags" onPress={() => run(() => shell.openCanonFlags())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect clergy offers" onPress={() => run(() => shell.openClergyOffers())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect contractor customizations" onPress={() => run(() => shell.openContractorCustomizations())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect curial matters" onPress={() => run(() => shell.openCurialMatters())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect disability appeals" onPress={() => run(() => shell.openDisabilityAppeals())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect ecumenical reviews" onPress={() => run(() => shell.openEcumenicalReviews())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect appointment requirement sets" onPress={() => run(() => shell.openAppointmentRequirementSets())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect appointment transitions" onPress={() => run(() => shell.openAppointmentTransitions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect archive-rights checks" onPress={() => run(() => shell.openArchiveChecks())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect archive-rights messages" onPress={() => run(() => shell.openArchiveMessages())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect archive verification gaps" onPress={() => run(() => shell.openVerificationInconsistencies())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect artisan skill progress" onPress={() => run(() => shell.openArtisanSkillProgress())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect artisan support messages" onPress={() => run(() => shell.openArtisanSupportMessages())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect assistance decisions" onPress={() => run(() => shell.openAssistanceDecisions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect disability profiles" onPress={() => run(() => shell.openDisabilityProfiles())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect evangelization contacts" onPress={() => run(() => shell.openEvangelizationContacts())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect fact-checker reviews" onPress={() => run(() => shell.openFactReviews())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect family household members" onPress={() => run(() => shell.openFamilyHouseholdMembers())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect curial precedents" onPress={() => run(() => shell.openCurialPrecedents())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect curial revisions" onPress={() => run(() => shell.openCurialRevisions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect evangelization questions" onPress={() => run(() => shell.openEvangelizationQuestions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect facilities transitions" onPress={() => run(() => shell.openFacilitiesTransitions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect family memories" onPress={() => run(() => shell.openFamilyMemories())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect reunion expenses" onPress={() => run(() => shell.openReunionExpenses())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect reunion locations" onPress={() => run(() => shell.openReunionLocations())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect financial anomalies" onPress={() => run(() => shell.openFinancialAnomalies())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect financial funds" onPress={() => run(() => shell.openFinancialFunds())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect formation status" onPress={() => run(() => shell.openFormationJournalStatus())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect heritage entries" onPress={() => run(() => shell.openHeritageEntries())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect homily editions" onPress={() => run(() => shell.openHomilyEditions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect archive verification segments" onPress={() => run(() => shell.openVerificationSegments())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect heritage inventories" onPress={() => run(() => shell.openHeritageInventories())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect patristic passages" onPress={() => run(() => shell.openPatristicPassages())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect institute lists" onPress={() => run(() => shell.openInstituteLists())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect language contributions" onPress={() => run(() => shell.openLanguageContributions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect language publications" onPress={() => run(() => shell.openLanguagePublications())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect language reviews" onPress={() => run(() => shell.openLanguageReviews())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect liturgical items" onPress={() => run(() => shell.openLiturgicalItems())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect liturgical passages" onPress={() => run(() => shell.openLiturgicalPassages())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect website MyWorks churches" onPress={() => run(() => shell.openWebsiteMyworksChurches())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect website MyWorks intentions" onPress={() => run(() => shell.openWebsiteMyworksIntentions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect website MyWorks opportunities" onPress={() => run(() => shell.openWebsiteMyworksOpportunities())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect OCIA topics" onPress={() => run(() => shell.openOciaTopics())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect website privacy preferences" onPress={() => run(() => shell.openWebsitePrivacyPreferences())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect parish status events" onPress={() => run(() => shell.openWebsiteParishStatusEvents())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect sacramental custodians" onPress={() => run(() => shell.openSacramentalCustodians())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect sacramental offers" onPress={() => run(() => shell.openSacramentalOffers())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect sacred music rehearsals" onPress={() => run(() => shell.openSacredRehearsals())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect sacred music resources" onPress={() => run(() => shell.openSacredMusicResources())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect seminary enrollments" onPress={() => run(() => shell.openSeminaryEnrollments())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect seminary resources" onPress={() => run(() => shell.openSeminaryFormationResources())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect seminary reviews" onPress={() => run(() => shell.openSeminaryReviews())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect seminary submissions" onPress={() => run(() => shell.openSeminarySubmissions())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect support resources" onPress={() => run(() => shell.openSupportToolkitResources())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect synodal grants" onPress={() => run(() => shell.openSynodalGrants())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect synodal materials" onPress={() => run(() => shell.openSynodalMaterials())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect synodal progress" onPress={() => run(() => shell.openSynodalConsultationProgress())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect synodal synthesis" onPress={() => run(() => shell.openSynodalSynthesis())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect translation issues" onPress={() => run(() => shell.openTranslationIssues())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect translation sources" onPress={() => run(() => shell.openTranslationSources())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect tribunal events" onPress={() => run(() => shell.openTribunalCaseEvents())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect tribunal grants" onPress={() => run(() => shell.openTribunalGrants())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect vault IP records" onPress={() => run(() => shell.openVaultIpRecords())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect vocation communities" onPress={() => run(() => shell.openVocationCommunities())} disabled={view.phase === 'loading'} />
        <PrimaryButton label="Inspect vocation directors" onPress={() => run(() => shell.openVocationDirectors())} disabled={view.phase === 'loading'} />
        <PrimaryButton label={backLabel} onPress={onBack} />
      </>
    );
  }
  return null;
}
