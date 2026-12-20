// Farm scene: sortie 21 over Marrow Downs. The autopilot lines up on the lanes in turn and flies
// each one at spray height with the boom on, so coverage, hopper and drift come from the rule.

export const farmDustingScene = {
  missionId: 'coldharbour-dusting',
  airframeId: 'tansy',
  camera: 'chase',
  steps: 1500,
  autopilot: { cruiseSpeed: 40, maxBank: 0.55, minAgl: 3 },
  drive(session, pilot, i, note) {
    const rule = session.rule;
    const state = session.state;
    const lane = rule.lanes[Math.min(rule.current, rule.lanes.length - 1)];
    // Two phases per lane: fly to a set-up point well before the lane on its line, then run the
    // lane to its far end and a little beyond.
    const dx = lane.bx - lane.ax;
    const dz = lane.bz - lane.az;
    const ux = dx / lane.length;
    const uz = dz / lane.length;
    if (note.forLane !== rule.current) {
      note.forLane = rule.current;
      note.phase = 'setup';
    }
    const setup = { x: lane.ax - ux * 600, z: lane.az - uz * 600 };
    if (note.phase === 'setup' && Math.hypot(state.pos.x - setup.x, state.pos.z - setup.z) < 220) note.phase = 'run';
    const t = ((state.pos.x - lane.ax) * dx + (state.pos.z - lane.az) * dz) / (lane.length * lane.length);
    if (note.phase === 'run' && t > 1.15) note.phase = 'setup';
    const onLane = note.phase === 'run' && t > -0.05 && t < 1;
    const aim = note.phase === 'run' ? { x: lane.bx + ux * 200, z: lane.bz + uz * 200 } : setup;
    const ground = session.world.heightAt(aim.x, aim.z);
    pilot.steer(state, { x: aim.x, y: ground + (note.phase === 'run' ? 4 : 12), z: aim.z, speed: 40 }, session.controls, 1 / 60, session.world);
    const want = onLane;
    if (want !== rule.boom) session.controls.action = true;
    note.lane = rule.current;
  },
  info(session) {
    return { lane: session.rule.current, hopper: Math.round(session.rule.hopper), wasted: Math.round(session.rule.wasted), boom: session.rule.boom };
  },
};
