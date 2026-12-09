import {APP_NOTICE} from '../../shared/theme.mjs';
import {newRequestId} from '../../shared/ids.mjs';

export const MYSTERIES = ['Joyful', 'Sorrowful', 'Glorious', 'Luminous'];
const MYSTERY_SET = {
  Joyful: 'JOYFUL',
  Sorrowful: 'SORROWFUL',
  Glorious: 'GLORIOUS',
  Luminous: 'LUMINOUS'
};
export const TOTAL_BEADS = 59;

export function createRosaryShell({session, client} = {}) {
  if (!session || !client) throw new Error('Rosary session and client are required');
  let route = session.getSession() ? 'home' : 'sign-in';
  let phase = 'empty';
  let displayName = session.getSession()?.display_name || '';
  let account = null;
  let mystery = 'Joyful';
  let prayer = null;
  let error = null;
  let status = APP_NOTICE;

  function view() {
    return {
      app: 'rosary',
      route,
      phase,
      displayName,
      account,
      mystery,
      mysteries: MYSTERIES,
      prayer,
      bead: prayer?.bead_index ?? 0,
      totalBeads: TOTAL_BEADS,
      hardware: {
        available: false,
        lighting: false,
        crucifix_counts: false,
        illuminated: false,
        reason: 'No supported hardware matrix is recorded. This app never claims illuminated beads.'
      },
      error,
      status,
      session: session.getSession(),
      charged: false,
      live_email: false,
      app_store_submit: false,
      website_listed: false
    };
  }

  async function run(work) {
    phase = 'loading';
    error = null;
    try {
      await work();
      return view();
    } catch (caught) {
      phase = 'error';
      error = caught.message;
      return view();
    }
  }

  return {
    getView: view,
    setDisplayName(value) {
      displayName = value;
      return view();
    },
    async signIn() {
      return run(async () => {
        session.signIn({displayName});
        account = await client.createAccount({
          requestId: newRequestId('ros'),
          displayName
        });
        route = 'home';
        phase = 'success';
        status = 'Member prayer account is local to this app. Hardware pairing is unavailable.';
      });
    },
    signOut() {
      session.signOut();
      route = 'sign-in';
      phase = 'empty';
      account = null;
      prayer = null;
      error = null;
      status = APP_NOTICE;
      return view();
    },
    selectMystery(name) {
      if (!MYSTERIES.includes(name)) throw new Error('Mystery is not available.');
      mystery = name;
      return view();
    },
    async startPray() {
      return run(async () => {
        prayer = await client.startPrayer({
          requestId: newRequestId('ros'),
          mysterySet: MYSTERY_SET[mystery]
        });
        if (prayer.illuminated) throw new Error('Rosary app refused a hardware lighting claim.');
        route = 'pray';
        phase = 'success';
        status = `${mystery} mysteries. Bead ${prayer.bead_index} of ${TOTAL_BEADS}. No hardware.`;
      });
    },
    async advanceBead() {
      if (!prayer?.session_id) throw new Error('Start a prayer session first.');
      return run(async () => {
        prayer = await client.advancePrayer({
          requestId: newRequestId('ros'),
          sessionId: prayer.session_id
        });
        route = 'pray';
        phase = 'success';
        status = prayer.bead_index >= TOTAL_BEADS
          ? `${mystery} complete. You may finish this session.`
          : `${mystery} bead ${prayer.bead_index} of ${TOTAL_BEADS}.`;
      });
    },
    async completePray() {
      if (!prayer?.session_id) throw new Error('Start a prayer session first.');
      return run(async () => {
        prayer = await client.completePrayer({
          requestId: newRequestId('ros'),
          sessionId: prayer.session_id
        });
        route = 'pray';
        phase = prayer.status === 'COMPLETED' ? 'success' : 'error';
        status = 'Prayer session completed on the Worker. Nothing was emailed.';
      });
    },
    openDevices() {
      route = 'devices';
      phase = 'empty';
      status = 'No supported hardware matrix is recorded. Lighting and crucifix counts stay unavailable.';
      return view();
    },
    openHome() {
      route = 'home';
      phase = account ? 'success' : 'empty';
      return view();
    }
  };
}
