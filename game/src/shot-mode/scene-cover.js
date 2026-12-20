// Cover scene: sortie 1 in the canyon, chase view. The autopilot flies the gates at 115 knots;
// the bends make it bank past what the cargo net holds, the load slides and the decision card
// comes up while the streak popup of the last gate is still on screen.

export const coverScene = {
  missionId: 'tessaly-gates',
  airframeId: 'dunlin',
  camera: 'chase',
  steps: 1380,
  autopilot: { cruiseSpeed: 60, maxBank: 0.75, minAgl: 35 },
  drive(session, pilot) {
    const target = session.rule.target(session.state);
    pilot.steer(session.state, { x: target.x, y: target.y, z: target.z, speed: 59 }, session.controls, 1 / 60, session.env);
  },
  info(session) {
    return { gate: session.rule.current, streak: session.rule.streak, heading: Math.round(session.state.heading) };
  },
};
