import {APP_NOTICE} from '../../shared/theme.mjs';

export const MYSTERIES = ['Joyful', 'Sorrowful', 'Glorious', 'Luminous'];
const DECADE_BEADS = 10;

export function createRosaryShell({session} = {}) {
  if (!session) throw new Error('Rosary session is required');
  let route = session.getSession() ? 'home' : 'sign-in';
  let displayName = session.getSession()?.display_name || '';
  let mystery = 'Joyful';
  let bead = 0;
  let error = null;
  let status = APP_NOTICE;

  function view() {
    return {
      app: 'rosary',
      route,
      displayName,
      mystery,
      bead,
      totalBeads: DECADE_BEADS,
      mysteries: MYSTERIES,
      hardware: {
        available: false,
        lighting: false,
        crucifix_counts: false,
        reason: 'No supported hardware matrix is recorded.'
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

  return {
    getView: view,
    setDisplayName(value) {
      displayName = value;
      return view();
    },
    signIn() {
      error = null;
      session.signIn({displayName});
      route = 'home';
      status = 'Local session stub only. Hardware pairing is unavailable.';
      return view();
    },
    signOut() {
      session.signOut();
      route = 'sign-in';
      bead = 0;
      error = null;
      status = APP_NOTICE;
      return view();
    },
    openPray() {
      route = 'pray';
      bead = 0;
      status = 'Guided decade only. Illuminated beads require a recorded device matrix.';
      return view();
    },
    selectMystery(name) {
      if (!MYSTERIES.includes(name)) throw new Error('Mystery is not available.');
      mystery = name;
      bead = 0;
      return view();
    },
    advanceBead() {
      if (bead >= DECADE_BEADS) throw new Error('This decade is complete.');
      bead += 1;
      status = bead === DECADE_BEADS
        ? `${mystery} decade complete locally. Nothing was sent to a server.`
        : `${mystery} bead ${bead} of ${DECADE_BEADS}.`;
      return view();
    },
    openDevices() {
      route = 'devices';
      status = 'No supported hardware matrix is recorded. Lighting and crucifix counts stay unavailable.';
      return view();
    },
    openHome() {
      route = 'home';
      return view();
    }
  };
}
