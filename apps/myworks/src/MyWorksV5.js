import {Image, Platform, Pressable, StyleSheet, Text, TextInput, View} from 'react-native';
import {Card, Muted, Notice, PrimaryButton} from '../../shared/NativeChrome.js';
import {theme} from '../../shared/theme.mjs';

const headingFont = Platform.OS === 'ios' ? 'Georgia' : 'serif';
const emblem = require('../assets/nyahs-ark-emblem.png');

export function MyWorksBrand({onPress}) {
  const content = (
    <>
      <Image source={emblem} resizeMode="contain" accessible={false} style={styles.emblem} />
      <View style={styles.brandCopy}>
        <Text allowFontScaling style={styles.brandTitle}>MyWorks</Text>
        <Text allowFontScaling style={styles.brandSubtitle}>A Nyah&apos;s Ark app</Text>
      </View>
    </>
  );
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel="MyWorks, a Nyah's Ark app"
        accessibilityHint="Open account and workspace preferences"
        style={({pressed}) => [styles.brand, pressed ? styles.brandPressed : null]}
      >
        {content}
      </Pressable>
    );
  }
  return (
    <View accessible accessibilityRole="header" accessibilityLabel="MyWorks, a Nyah's Ark app" style={styles.brand}>
      {content}
    </View>
  );
}

export function HomeHero({
  title = 'Live your faith through service',
  copy = 'Prayer, pastoral care and works of mercy, together.'
} = {}) {
  return (
    <View style={styles.hero}>
      <Text accessibilityRole="header" allowFontScaling style={styles.heroTitle}>
        {title}
      </Text>
      <Text allowFontScaling style={styles.heroCopy}>
        {copy}
      </Text>
    </View>
  );
}

export function HomeFeatureCard({title, description, onPress, accessibilityHint}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${description}`}
      accessibilityHint={accessibilityHint}
      style={({pressed}) => [styles.featureCard, pressed ? styles.featureCardPressed : null]}
    >
      <Text allowFontScaling style={styles.featureTitle}>{title}</Text>
      <Text allowFontScaling style={styles.featureCopy}>{description}</Text>
    </Pressable>
  );
}

export function HomeTabs({onHome, onRequests, onServe, onLearn}) {
  const tabs = [
    ['Home', onHome, true],
    ['Requests', onRequests, false],
    ['Serve', onServe, false],
    ['Learn', onLearn, false]
  ];
  return (
    <View accessibilityRole="tablist" style={styles.tabs}>
      {tabs.map(([label, onPress, selected]) => (
        <Pressable
          key={label}
          onPress={onPress}
          accessibilityRole="tab"
          accessibilityLabel={label}
          accessibilityState={{selected}}
          style={({pressed}) => [styles.tab, selected ? styles.tabSelected : null, pressed ? styles.tabPressed : null]}
        >
          <Text allowFontScaling style={[styles.tabLabel, selected ? styles.tabLabelSelected : null]}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function WelcomeEntry({onContinue, onBrowse}) {
  return (
    <View style={styles.entryScreen}>
      <View style={styles.hero}>
        <Text accessibilityRole="header" allowFontScaling style={styles.heroTitle}>Welcome to MyWorks</Text>
        <Text allowFontScaling style={styles.heroCopy}>Faith expressed through prayer, care and service.</Text>
      </View>
      <View style={styles.entrySpacer} />
      <Notice>
        Continue with the local account fixture or browse verified public church records. No password, live role, or private ministry record is available in this frontend-only build.
      </Notice>
      <PrimaryButton label="Continue with local account" onPress={onContinue} />
      <PrimaryButton label="Browse participating churches" onPress={onBrowse} />
    </View>
  );
}

export function AccountEntry({displayName, workspace, onProfile, onWorkspaces, onDirectory, onSignOut, onHome}) {
  return (
    <View style={styles.flow}>
      <View style={styles.hero}>
        <Text accessibilityRole="header" allowFontScaling style={styles.heroTitle}>Make it yours</Text>
        <Text allowFontScaling style={styles.heroCopy}>Manage this local account and its authorized workspace previews.</Text>
      </View>
      <Notice>
        Signed in locally as {displayName}. No password is stored. Workspace selection never creates a role or expands tenant access.
      </Notice>
      <HomeFeatureCard
        title="Your profile"
        description="Review your private Catholic profile and parish connection."
        onPress={onProfile}
        accessibilityHint="Open your personal profile"
      />
      <HomeFeatureCard
        title="Workspaces"
        description={`${workspace?.label || 'Personal'} selected. Switch only between current subject-bound grants.`}
        onPress={onWorkspaces}
        accessibilityHint="Choose an authorized workspace"
      />
      <HomeFeatureCard
        title="Public church directory"
        description="Find directory-verified participating churches without sharing location."
        onPress={onDirectory}
        accessibilityHint="Browse participating churches"
      />
      <HomeFeatureCard
        title="Sign out"
        description="End this local fixture session and clear protected app state."
        onPress={onSignOut}
        accessibilityHint="Sign out and return to welcome"
      />
      <PrimaryButton label="Home" onPress={onHome} />
    </View>
  );
}

export function WorkspaceChooser({workspaces, onSelect, onAccount, onHome}) {
  return (
    <View style={styles.flow}>
      <View style={styles.hero}>
        <Text accessibilityRole="header" allowFontScaling style={styles.heroTitle}>Choose your workspace</Text>
        <Text allowFontScaling style={styles.heroCopy}>You see only roles currently assigned to this local subject.</Text>
      </View>
      <Notice>
        These are deterministic frontend fixtures. They cannot grant live authority, cross organizations, or reveal protected records.
      </Notice>
      {workspaces.length ? workspaces.map((workspace) => (
        <HomeFeatureCard
          key={workspace.workspaceId}
          title={workspace.label}
          description={`${workspace.description} ${workspace.tenantLabel}.`}
          onPress={() => onSelect(workspace.workspaceId, workspace.tenantId)}
          accessibilityHint={`Open ${workspace.label} for ${workspace.tenantLabel}`}
        />
      )) : (
        <View accessible accessibilityRole="status" style={styles.denied}>
          <Text allowFontScaling style={styles.deniedTitle}>No authorized workspace</Text>
          <Text allowFontScaling style={styles.deniedCopy}>Protected records remain hidden.</Text>
        </View>
      )}
      <PrimaryButton label="Account and preferences" onPress={onAccount} />
      <PrimaryButton label="Home" onPress={onHome} />
    </View>
  );
}

export function WorkspacePreview({workspace, onChooseWorkspace, onAccount, onPersonalHome}) {
  return (
    <View style={styles.flow}>
      <View style={styles.hero}>
        <Text accessibilityRole="header" allowFontScaling style={styles.heroTitle}>Your pastoral workspace</Text>
        <Text allowFontScaling style={styles.heroCopy}>Only accepted assignments may appear in active work.</Text>
      </View>
      <Notice>
        Synthetic {workspace?.label || 'ministry'} preview for {workspace?.tenantLabel || 'a fixture organization'}. Live authority, protected records and operational actions are disabled.
      </Notice>
      <Card
        title="Assigned visit"
        meta="Protected assignments are hidden. This frontend fixture does not load or invent pastoral records."
      />
      <Card
        title="Availability and verification"
        meta={`${workspace?.verification || 'UNVERIFIED'} · authority synthetic: true · live authority: false`}
      />
      <PrimaryButton label="Choose another workspace" onPress={onChooseWorkspace} />
      <PrimaryButton label="Account and preferences" onPress={onAccount} />
      <PrimaryButton label="Return to personal home" onPress={onPersonalHome} />
    </View>
  );
}

export function AccessRevoked({reason, message, onChooseWorkspace, onHome}) {
  const title = reason === 'ACCESS_EXPIRED'
    ? 'Access expired'
    : reason === 'ACCESS_REVOKED'
      ? 'Access revoked'
      : 'Access unavailable';
  return (
    <View style={styles.accessScreen}>
      <View style={styles.hero}>
        <Text accessibilityRole="header" allowFontScaling style={styles.heroTitle}>{title}</Text>
        <Text allowFontScaling style={styles.heroCopy}>{message}</Text>
      </View>
      <View accessible accessibilityRole="alert" accessibilityLiveRegion="assertive" style={styles.accessCard}>
        <Text allowFontScaling style={styles.featureTitle}>Private information hidden</Text>
        <Text allowFontScaling style={styles.featureCopy}>Do not show protected records.</Text>
      </View>
      <View accessible accessibilityRole="text" style={[styles.accessCard, styles.accessCardStrong]}>
        <Text allowFontScaling style={styles.featureTitle}>Next step</Text>
        <Text allowFontScaling style={styles.featureCopy}>Choose an authorized workspace.</Text>
      </View>
      <View style={styles.entrySpacer} />
      <PrimaryButton label="Choose workspace" onPress={onChooseWorkspace} />
      <PrimaryButton label="Home" onPress={onHome} />
    </View>
  );
}

function LabeledInput({label, value, onChangeText, placeholder, multiline = false, maxLength, accessibilityHint}) {
  return (
    <View style={styles.field}>
      <Text importantForAccessibility="no" allowFontScaling style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={accessibilityHint || (multiline ? 'Write and edit the testimony text' : 'Write a short title for the testimony')}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.muted}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        autoCapitalize="sentences"
        autoCorrect
        maxLength={maxLength}
        allowFontScaling
        style={[styles.input, multiline ? styles.textArea : null]}
      />
      <Text allowFontScaling style={styles.counter}>{value.length}/{maxLength}</Text>
    </View>
  );
}

function AudienceChoice({option, selected, onPress}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityLabel={`${option.label}. ${option.description}`}
      accessibilityState={{selected}}
      style={({pressed}) => [
        styles.choice,
        selected ? styles.choiceSelected : null,
        pressed ? styles.choicePressed : null
      ]}
    >
      <View style={[styles.radio, selected ? styles.radioSelected : null]} />
      <View style={styles.choiceCopy}>
        <Text allowFontScaling style={styles.choiceTitle}>{option.label}</Text>
        <Text allowFontScaling style={styles.choiceDescription}>{option.description}</Text>
      </View>
    </Pressable>
  );
}

function ConsentChoice({checked, label, description, onPress}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="checkbox"
      accessibilityLabel={`${label}. ${description}`}
      accessibilityState={{checked}}
      style={({pressed}) => [styles.consent, pressed ? styles.choicePressed : null]}
    >
      <View style={[styles.checkbox, checked ? styles.checkboxSelected : null]}>
        {checked ? <Text accessible={false} style={styles.checkmark}>✓</Text> : null}
      </View>
      <View style={styles.choiceCopy}>
        <Text allowFontScaling style={styles.consentTitle}>{label}</Text>
        <Text allowFontScaling style={styles.choiceDescription}>{description}</Text>
      </View>
    </Pressable>
  );
}

export function TestimonyComposer({
  draft,
  audiences,
  onTitleChange,
  onTranscriptChange,
  onAudienceChange,
  onConsentChange,
  onReview,
  onBrowse,
  onHome,
  disabled
}) {
  const audience = audiences.find((item) => item.id === draft.audience);
  return (
    <View style={styles.flow}>
      <View style={styles.hero}>
        <Text accessibilityRole="header" allowFontScaling style={styles.heroTitle}>Share a testimony</Text>
        <Text allowFontScaling style={styles.heroCopy}>
          Draft privately, choose an intended audience and review every permission before anything can move forward.
        </Text>
      </View>

      <Notice>
        This prototype does not record audio or video, use AI, upload media, durably store text, submit for review, or publish. Do not include names, contact details, confession content, medical details, or safeguarding reports.
      </Notice>

      <LabeledInput
        label="Testimony title"
        value={draft.title}
        onChangeText={onTitleChange}
        placeholder="A work of mercy that changed me"
        maxLength={120}
      />
      <LabeledInput
        label="Testimony draft"
        value={draft.transcript}
        onChangeText={onTranscriptChange}
        placeholder="Write in your own words. You can edit or withdraw this temporary draft."
        multiline
        maxLength={4000}
      />

      <View accessibilityRole="radiogroup" accessibilityLabel="Intended testimony audience" style={styles.group}>
        <Text accessibilityRole="header" allowFontScaling style={styles.sectionTitle}>Choose the intended audience</Text>
        <Muted>This is a review preference, never publication authorization.</Muted>
        {audiences.map((option) => (
          <AudienceChoice
            key={option.id}
            option={option}
            selected={option.id === draft.audience}
            onPress={() => onAudienceChange(option.id)}
          />
        ))}
      </View>

      <View accessibilityLabel="Consent and rights" style={styles.group}>
        <Text accessibilityRole="header" allowFontScaling style={styles.sectionTitle}>Consent and rights</Text>
        <ConsentChoice
          checked={draft.consentToDraft}
          label="I consent to creating this temporary draft"
          description="No recording starts, and this text remains only in volatile app memory."
          onPress={() => onConsentChange('consentToDraft', !draft.consentToDraft)}
        />
        <ConsentChoice
          checked={draft.consentToAudience}
          label={`I understand the ${audience?.label || 'selected audience'} choice`}
          description="It is an intended audience only. A future separate review and publication permission would still be required."
          onPress={() => onConsentChange('consentToAudience', !draft.consentToAudience)}
        />
        <ConsentChoice
          checked={draft.rightsConfirmed}
          label="I am the speaker or authorized editor"
          description="I have the right to edit this testimony and can correct or withdraw it."
          onPress={() => onConsentChange('rightsConfirmed', !draft.rightsConfirmed)}
        />
      </View>

      <PrimaryButton label="Review this local draft" onPress={onReview} disabled={disabled} />
      <PrimaryButton label="Browse published testimonies" onPress={onBrowse} disabled={disabled} />
      <PrimaryButton label="Home" onPress={onHome} disabled={disabled} />
    </View>
  );
}

export function TestimonyReview({draft, audiences, onEdit, onRequestWithdrawal, onCancelWithdrawal, onConfirmWithdrawal, onBrowse, onHome}) {
  const audience = audiences.find((item) => item.id === draft.audience);
  const reviewed = draft.reviewedDraft;
  return (
    <View style={styles.flow}>
      <View style={styles.hero}>
        <Text accessibilityRole="header" allowFontScaling style={styles.heroTitle}>Review your testimony</Text>
        <Text allowFontScaling style={styles.heroCopy}>
          Correction and withdrawal stay available. This local review does not submit or publish anything.
        </Text>
      </View>

      {draft.phase === 'denied' ? (
        <View accessible accessibilityRole="alert" accessibilityLiveRegion="assertive" style={styles.denied}>
          <Text allowFontScaling style={styles.deniedTitle}>Review stopped</Text>
          <Text allowFontScaling style={styles.deniedCopy}>{draft.message}</Text>
        </View>
      ) : null}

      {reviewed ? (
        <>
          <Card title={reviewed.title} meta={reviewed.transcript} />
          <Card
            title={audience?.label || reviewed.audience}
            meta={`${audience?.description || ''}\nRevision ${reviewed.revision} · speaker approved: yes · publication authorized: no`}
          />
          <Notice>
            Local review complete. Nothing was recorded, sent, durably stored, submitted, or published. A future connected workflow must ask again before recording, AI processing, editorial review, or publication.
          </Notice>
        </>
      ) : (
        <Notice>{draft.message}</Notice>
      )}

      {draft.withdrawalPending ? (
        <View accessible accessibilityRole="alert" style={styles.withdrawal}>
          <Text accessibilityRole="header" allowFontScaling style={styles.sectionTitle}>Clear this temporary draft?</Text>
          <Text allowFontScaling style={styles.featureCopy}>
            This removes the title and testimony text from app memory. Nothing was submitted or published.
          </Text>
          <PrimaryButton label="Confirm and clear this draft" onPress={onConfirmWithdrawal} />
          <PrimaryButton label="Keep this draft" onPress={onCancelWithdrawal} />
        </View>
      ) : (
        <>
          <PrimaryButton label="Edit or correct draft" onPress={onEdit} />
          <PrimaryButton label="Withdraw this draft" onPress={onRequestWithdrawal} />
        </>
      )}
      <PrimaryButton label="Browse published testimonies" onPress={onBrowse} />
      <PrimaryButton label="Home" onPress={onHome} />
    </View>
  );
}

export function IntentionList({state, onAdd, onOpen, onConnected, onHome}) {
  return (
    <View style={styles.flow}>
      <View style={styles.hero}>
        <Text accessibilityRole="header" allowFontScaling style={styles.heroTitle}>Your private intentions</Text>
        <Text allowFontScaling style={styles.heroCopy}>
          A personal prayer journal. Nothing is shared automatically.
        </Text>
      </View>

      <Notice>
        These intentions exist only in this open app session. They are not uploaded, backed up, sent to a prayer group, added to a shared feed, or scheduled as reminders.
      </Notice>

      {state.items.length ? state.items.map((item) => (
        <Card
          key={item.localId}
          title="Private intention"
          meta={`${item.text}\nSession only · revision ${item.revision} · effective visibility: private`}
          onPress={() => onOpen(item.localId)}
          accessibilityHint="Open this private session intention"
        />
      )) : (
        <View accessible accessibilityRole="status" accessibilityLiveRegion="polite" style={styles.emptyCard}>
          <Text allowFontScaling style={styles.sectionTitle}>A quiet place for prayer</Text>
          <Text allowFontScaling style={styles.featureCopy}>
            Add an intention when you are ready. Closing the app or signing out clears this temporary journal.
          </Text>
        </View>
      )}

      <PrimaryButton label="Add a private intention" onPress={onAdd} />
      <PrimaryButton label="Open connected intentions" onPress={onConnected} />
      <PrimaryButton label="Home" onPress={onHome} />
    </View>
  );
}

export function IntentionComposer({draft, onTextChange, onContinue, onList, onHome, disabled}) {
  return (
    <View style={styles.flow}>
      <View style={styles.hero}>
        <Text accessibilityRole="header" allowFontScaling style={styles.heroTitle}>A quiet intention</Text>
        <Text allowFontScaling style={styles.heroCopy}>
          Begin privately. You will review the intended audience before saving this temporary session copy.
        </Text>
      </View>

      <Notice>
        Nothing leaves this device session. Do not use this journal for emergencies, abuse reports, medical records, confession content, or contact details intended for pastoral follow-up.
      </Notice>

      <LabeledInput
        label="Prayer intention"
        value={draft.text}
        onChangeText={onTextChange}
        placeholder="For patience and peace in our family…"
        multiline
        maxLength={800}
        accessibilityHint="Write a private prayer intention of at least four characters"
      />

      <PrimaryButton label="Continue to audience" onPress={onContinue} disabled={disabled} />
      <PrimaryButton label="Your private intentions" onPress={onList} disabled={disabled} />
      <PrimaryButton label="Home" onPress={onHome} disabled={disabled} />
    </View>
  );
}

export function IntentionVisibility({draft, audiences, onAudienceChange, onDisplayNameChange, onAudienceUnderstoodChange, onReview, onEdit, onHome, disabled}) {
  const audience = audiences.find((item) => item.id === draft.audience);
  return (
    <View style={styles.flow}>
      <View style={styles.hero}>
        <Text accessibilityRole="header" allowFontScaling style={styles.heroTitle}>Prayer intention visibility</Text>
        <Text allowFontScaling style={styles.heroCopy}>
          Choose an intended audience. In this frontend fixture, effective visibility always remains private.
        </Text>
      </View>

      <Notice>
        Group and public choices are preferences for a future authorized review only. This screen cannot find a group, request moderation, submit, publish, notify anyone, or add an intention to a feed.
      </Notice>

      <View accessibilityRole="radiogroup" accessibilityLabel="Intended prayer intention audience" style={styles.group}>
        {audiences.map((option) => (
          <AudienceChoice
            key={option.id}
            option={option}
            selected={option.id === draft.audience}
            onPress={() => onAudienceChange(option.id)}
          />
        ))}
      </View>

      <View accessibilityLabel="Audience acknowledgement" style={styles.group}>
        <ConsentChoice
          checked={draft.displayNameRequested}
          label="Request my display name in a future review"
          description="This records a local preference only. No name is submitted or published."
          onPress={() => onDisplayNameChange(!draft.displayNameRequested)}
        />
        <ConsentChoice
          checked={draft.audienceUnderstood}
          label={`I understand the ${audience?.label || 'selected audience'} choice`}
          description="It is an intended audience only. Effective visibility remains private, and no sharing or publication occurs."
          onPress={() => onAudienceUnderstoodChange(!draft.audienceUnderstood)}
        />
      </View>

      <PrimaryButton label="Review this private session copy" onPress={onReview} disabled={disabled} />
      <PrimaryButton label="Edit intention" onPress={onEdit} disabled={disabled} />
      <PrimaryButton label="Home" onPress={onHome} disabled={disabled} />
    </View>
  );
}

export function IntentionReview({state, audiences, onSave, onEdit, onList, onHome, disabled}) {
  const reviewed = state.draft.reviewedDraft;
  const audience = audiences.find((item) => item.id === reviewed?.requestedAudience);
  return (
    <View style={styles.flow}>
      <View style={styles.hero}>
        <Text accessibilityRole="header" allowFontScaling style={styles.heroTitle}>Review your intention</Text>
        <Text allowFontScaling style={styles.heroCopy}>
          Confirm the wording and audience preference before saving only to this app session.
        </Text>
      </View>

      {state.phase === 'denied' || state.phase === 'error' ? (
        <View accessible accessibilityRole="alert" accessibilityLiveRegion="assertive" style={styles.denied}>
          <Text allowFontScaling style={styles.deniedTitle}>Local review stopped</Text>
          <Text allowFontScaling style={styles.deniedCopy}>{state.message}</Text>
        </View>
      ) : null}

      {reviewed ? (
        <>
          <Card title="Intention" meta={reviewed.text} />
          <Card
            title={audience?.label || reviewed.requestedAudience}
            meta={`Requested audience only · effective visibility: private\nDisplay name requested: ${reviewed.displayNameRequested ? 'yes' : 'no'} · submitted: no · published: no`}
          />
          <Notice>
            Nothing was sent, durably stored, submitted for moderation, published, or included in a shared feed. Saving creates only a volatile session item.
          </Notice>
        </>
      ) : (
        <Notice>{state.message}</Notice>
      )}

      <PrimaryButton label="Save for this session" onPress={onSave} disabled={disabled || !reviewed} />
      <PrimaryButton label="Edit intention" onPress={onEdit} disabled={disabled} />
      <PrimaryButton label="Your private intentions" onPress={onList} disabled={disabled} />
      <PrimaryButton label="Home" onPress={onHome} disabled={disabled} />
    </View>
  );
}

export function IntentionSaved({state, onOpen, onAnother, onList, onHome}) {
  const item = state.selectedItem;
  return (
    <View style={styles.flow}>
      <View style={styles.hero}>
        <Text accessibilityRole="header" allowFontScaling style={styles.heroTitle}>Intention saved for this session</Text>
        <Text allowFontScaling style={styles.heroCopy}>
          It remains private and disappears when this temporary app session is cleared.
        </Text>
      </View>

      <Notice>
        Private intentions are excluded from shared feeds. No reminder, group request, moderation review, backend record, or publication was created.
      </Notice>
      {item ? <Card title="Private intention" meta={`${item.text}\nEffective visibility: private · revision ${item.revision}`} /> : null}

      {item ? <PrimaryButton label="View this intention" onPress={() => onOpen(item.localId)} /> : null}
      <PrimaryButton label="Add another private intention" onPress={onAnother} />
      <PrimaryButton label="Your private intentions" onPress={onList} />
      <PrimaryButton label="Home" onPress={onHome} />
    </View>
  );
}

export function IntentionDetail({state, onEdit, onRequestClear, onCancelClear, onConfirmClear, onList, onHome}) {
  const item = state.selectedItem;
  const clearing = Boolean(item && state.withdrawalPendingId === item.localId);
  return (
    <View style={styles.flow}>
      <View style={styles.hero}>
        <Text accessibilityRole="header" allowFontScaling style={styles.heroTitle}>Private intention</Text>
        <Text allowFontScaling style={styles.heroCopy}>Temporary session journal. Nothing was submitted or published.</Text>
      </View>

      {item ? (
        <>
          <Card
            title="Effective visibility: private"
            meta={`${item.text}\nRequested audience: ${item.requestedAudience} · revision ${item.revision} · shared feed: no`}
          />
          <Notice>
            Editing requires a fresh audience acknowledgement. Clearing affects only this in-memory copy and is not a server withdrawal.
          </Notice>
        </>
      ) : (
        <Notice>Choose a private session intention first.</Notice>
      )}

      {clearing ? (
        <View accessible accessibilityRole="alert" accessibilityLiveRegion="assertive" style={styles.withdrawal}>
          <Text accessibilityRole="header" allowFontScaling style={styles.sectionTitle}>Clear this temporary intention?</Text>
          <Text allowFontScaling style={styles.featureCopy}>
            This removes the session copy from app memory. No backend, group, moderator, or publication record will be changed.
          </Text>
          <PrimaryButton label="Confirm and clear session copy" onPress={onConfirmClear} />
          <PrimaryButton label="Keep this intention" onPress={onCancelClear} />
        </View>
      ) : item ? (
        <>
          <PrimaryButton label="Edit or correct intention" onPress={() => onEdit(item.localId)} />
          <PrimaryButton label="Clear this session copy" onPress={() => onRequestClear(item.localId)} />
        </>
      ) : null}

      <PrimaryButton label="Your private intentions" onPress={onList} />
      <PrimaryButton label="Home" onPress={onHome} />
    </View>
  );
}

const styles = StyleSheet.create({
  brand: {flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44},
  brandPressed: {opacity: 0.72},
  emblem: {width: 32, height: 29},
  brandCopy: {gap: 0},
  brandTitle: {color: theme.ink, fontFamily: headingFont, fontSize: 23, lineHeight: 25},
  brandSubtitle: {color: theme.muted, fontSize: 11, lineHeight: 15},
  hero: {gap: 8, paddingTop: 6, paddingBottom: 2},
  heroTitle: {color: theme.ink, fontFamily: headingFont, fontSize: 34, lineHeight: 39},
  heroCopy: {color: theme.muted, fontSize: 15, lineHeight: 22},
  featureCard: {
    minHeight: 118,
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    borderColor: theme.line,
    borderWidth: 1,
    borderRadius: 20,
    padding: 20
  },
  featureCardPressed: {backgroundColor: theme.surface},
  featureTitle: {color: theme.ink, fontFamily: headingFont, fontSize: 23, lineHeight: 28},
  featureCopy: {color: theme.muted, fontSize: 15, lineHeight: 22},
  emptyCard: {
    minHeight: 132,
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    borderColor: theme.line,
    borderWidth: 1,
    borderRadius: 20,
    padding: 20
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderColor: theme.line,
    borderWidth: 1,
    borderRadius: 18,
    padding: 4
  },
  tab: {flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 14},
  tabSelected: {backgroundColor: theme.surfaceStrong},
  tabPressed: {opacity: 0.7},
  tabLabel: {color: theme.muted, fontSize: 12, fontWeight: '600'},
  tabLabelSelected: {color: theme.wine, fontWeight: '800'},
  entryScreen: {minHeight: 610, gap: 12},
  accessScreen: {minHeight: 650, gap: 14},
  entrySpacer: {flexGrow: 1, minHeight: 32},
  accessCard: {
    minHeight: 128,
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#ffffff',
    borderColor: theme.line,
    borderWidth: 1,
    borderRadius: 16,
    padding: 16
  },
  accessCardStrong: {backgroundColor: theme.surface},
  flow: {gap: 12},
  group: {gap: 10},
  sectionTitle: {color: theme.ink, fontFamily: headingFont, fontSize: 23, lineHeight: 28},
  field: {gap: 6},
  label: {color: theme.ink, fontSize: 15, fontWeight: '700'},
  input: {
    minHeight: theme.minTarget,
    borderColor: theme.line,
    borderWidth: 1,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    color: theme.ink,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16
  },
  textArea: {minHeight: 168, lineHeight: 23},
  counter: {alignSelf: 'flex-end', color: theme.muted, fontSize: 12},
  choice: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderColor: theme.line,
    borderWidth: 1,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    padding: 14
  },
  choiceSelected: {borderColor: theme.wine, backgroundColor: theme.surface},
  choicePressed: {opacity: 0.72},
  choiceCopy: {flex: 1, gap: 3},
  choiceTitle: {color: theme.ink, fontSize: 16, fontWeight: '700'},
  choiceDescription: {color: theme.muted, fontSize: 13, lineHeight: 19},
  radio: {width: 22, height: 22, borderRadius: 11, borderColor: theme.line, borderWidth: 2},
  radioSelected: {borderColor: theme.wine, borderWidth: 7},
  consent: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    borderColor: theme.line,
    borderWidth: 1,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    padding: 14
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 5,
    borderColor: theme.line,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center'
  },
  checkboxSelected: {backgroundColor: theme.wine, borderColor: theme.wine},
  checkmark: {color: '#ffffff', fontSize: 16, fontWeight: '900', lineHeight: 19},
  consentTitle: {color: theme.ink, fontSize: 15, fontWeight: '700', lineHeight: 20},
  denied: {gap: 6, borderColor: '#8e253c', borderWidth: 1, borderRadius: 14, backgroundColor: '#fff1f4', padding: 14},
  deniedTitle: {color: '#8e253c', fontSize: 17, fontWeight: '800'},
  deniedCopy: {color: '#6e1f32', fontSize: 14, lineHeight: 21},
  withdrawal: {gap: 10, borderColor: theme.wine, borderWidth: 1, borderRadius: 16, backgroundColor: theme.surface, padding: 14}
});
