// Coast scene: sortie 2, chase view. The autopilot flies up the shore and releases a crate when
// the drift predictor puts it on the mark; fuel falls under a fifth and the divert card comes up
// while a crate is still under its chute.

export const coastDropScene = {
  missionId: 'bellwick-supply',
  airframeId: 'dunlin',
  camera: 'chase',
  steps: 2385,
  autopilot: { cruiseSpeed: 54, maxBank: 0.72, minAgl: 40 },
  drive(session, pilot) {
    const rule = session.rule;
    const state = session.state;
    const zone = rule.zones[Math.min(rule.current, rule.zones.length - 1)];
    // Steer for the release point: the mark minus how far a crate travels from here.
    const release = { x: zone.x - (rule.prediction.x - state.pos.x), z: zone.z - (rule.prediction.z - state.pos.z) };
    pilot.steer(state, { x: release.x, y: zone.y + 60, z: release.z, speed: 52 }, session.controls, 1 / 60, session.env);
    const miss = Math.hypot(rule.prediction.x - zone.x, rule.prediction.z - zone.z);
    const pending = session.stage.drops.objects.some((o) => !o.landed);
    session.controls.action = miss < zone.radius * 0.8 && !pending;
  },
  info(session) {
    return { hits: session.rule.hits, drops: session.rule.drops, fuel: Math.round(session.state.fuel) };
  },
};
