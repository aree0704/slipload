// Pause scene (a check, not one of the four screenshots): starts sortie 1 through the screen flow,
// then pauses it the way ESC does, so the pause screen is drawn over the live sortie.

export const pauseScene = {
  screen: 'pause',
  prepare(app, flow) {
    flow.fly('tessaly-gates');
    flow.pause();
  },
};
