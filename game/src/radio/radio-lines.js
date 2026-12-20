// What Odalys Reyne, the Pelican Post dispatcher, says: several lines per event so she does not
// repeat herself, each with a priority and a minimum gap before the event may speak again.

export const DISPATCHER = { name: 'ODALYS', callsign: 'PELICAN BASE' };

export const RADIO_LINES = {
  start: { priority: 2, gap: 0, lines: ['Pelican Base to you: clear skies, the job is yours.', 'Good morning. Dispatch has you on the board.', 'Radio check is five by five. Off you go.'] },
  gate: { priority: 1, gap: 4, lines: ['Nice line.', 'Clean through.', 'That is the way.', 'Good gate.'] },
  gateCentre: { priority: 2, gap: 3, lines: ['Dead centre. Show-off.', 'Right through the middle.', 'Threaded it.'] },
  streak: { priority: 2, gap: 5, lines: ['Streak is building, keep it tight.', 'Multiplier is climbing. Do not blink.', 'You are on rails today.'] },
  gateMissed: { priority: 2, gap: 2, lines: ['Missed that one. Streak is gone.', 'Wide of the gate. Set up earlier.', 'Shake it off, next gate.'] },
  stall: { priority: 4, gap: 5, lines: ['Stall! Nose down, power up.', 'You are stalling. Unload the wing.', 'Airspeed! Push and add power.'] },
  slow: { priority: 3, gap: 8, lines: ['Watch your airspeed.', 'Getting slow. Mind the stall.', 'Speed is bleeding off.'] },
  sink: { priority: 3, gap: 6, lines: ['Watch your sink rate.', 'You are coming down fast.', 'Arrest that descent.'] },
  terrain: { priority: 4, gap: 5, lines: ['Terrain! Pull up!', 'Rock ahead. Climb!', 'Too low. Pull up now.'] },
  lowFuel: { priority: 3, gap: 30, lines: ['Fuel is under a fifth. Think about where you land.', 'You are into the low fuel band.', 'Fuel check: getting thin.'] },
  reserveFuel: { priority: 4, gap: 20, lines: ['You are on reserve. Land now.', 'Minutes of fuel left. Find a strip.'] },
  fuelOut: { priority: 5, gap: 60, lines: ['Engine is starved. You are a glider now. Best glide and pick a field.'] },
  engineOut: { priority: 5, gap: 60, lines: ['Engine failure! Trim for best glide, find the strip.', 'You have lost the engine. Fly the aeroplane first.'] },
  damage: { priority: 3, gap: 6, lines: ['That hurt the aeroplane.', 'Easy on my airframe.', 'I heard that from here.'] },
  overspeed: { priority: 3, gap: 8, lines: ['Too fast. Ease the power back.', 'You are past the red line.'] },
  overG: { priority: 3, gap: 8, lines: ['Gently. She is not an aerobat.', 'That was a lot of g.'] },
  touchdownGreat: { priority: 4, gap: 3, lines: ['Greased it. Lovely.', 'Did you even land? Beautiful.', 'Textbook touchdown.'] },
  touchdownGood: { priority: 3, gap: 3, lines: ['Good landing. On the ground.', 'Down and rolling. Nicely done.'] },
  touchdownHard: { priority: 3, gap: 3, lines: ['That was firm. Check the gear.', 'Arrival, more than landing.', 'The gear will remember that.'] },
  bounce: { priority: 2, gap: 4, lines: ['Bouncing. Hold the flare.', 'One landing is enough, thanks.'] },
  offStrip: { priority: 3, gap: 6, lines: ['You are down off the strip. Bold.', 'Not a runway, but it will do.'] },
  airborne: { priority: 1, gap: 20, lines: ['Wheels up. Have a good one.', 'Airborne. Climb out clean.'] },
  crash: { priority: 6, gap: 0, lines: ['Pelican Base, do you read? ... Rolling the truck.', 'No. No, no. Talk to me.', 'We lost the signal. Sending help.'] },
  boundary: { priority: 4, gap: 10, lines: ['You are leaving the charter area. Turn back.', 'That is the edge of our map. Come around.'] },
  dropHit: { priority: 2, gap: 3, lines: ['On target!', 'Right on the mark.', 'They have it. Good drop.'] },
  dropNear: { priority: 2, gap: 3, lines: ['Close enough, they are walking to it.', 'A little off, still counts.'] },
  dropMiss: { priority: 2, gap: 3, lines: ['That one went wide. Mind the wind.', 'Missed. Lead the drift next time.'] },
  scoop: { priority: 2, gap: 6, lines: ['Tank is filling. Hold her on the step.', 'Scooping. Keep it level.'] },
  tankFull: { priority: 2, gap: 6, lines: ['Tank full. Go put it on the fire.', 'Full load. Climb out.'] },
  fireOut: { priority: 3, gap: 3, lines: ['Fire is out! Next one.', 'That knocked it down.', 'Good hit, it is out.'] },
  fireHit: { priority: 2, gap: 4, lines: ['You wet it. One more pass.', 'Hit, still burning.'] },
  swimmerFound: { priority: 3, gap: 3, lines: ['You have eyes on them. Drop the raft.', 'Flare sighted. Set up the drop.'] },
  raftGood: { priority: 3, gap: 3, lines: ['Raft is with them. Well done.', 'They are aboard the raft.'] },
  raftFar: { priority: 2, gap: 3, lines: ['Raft is too far to swim. Again.', 'Closer than that. Go around.'] },
  laneGood: { priority: 2, gap: 6, lines: ['Even coverage. Farmer is happy.', 'Good lane. Low and steady.'] },
  tooHigh: { priority: 2, gap: 7, lines: ['Lower. You are spraying the sky.', 'Get down on the deck.'] },
  ceiling: { priority: 3, gap: 6, lines: ['Below the rim, please. That is the job.', 'You are above the ceiling. Drop down.'] },
  photoGood: { priority: 2, gap: 4, lines: ['Sharp frame. Next waypoint.', 'Got it, in focus.'] },
  photoBad: { priority: 2, gap: 4, lines: ['Blurred. Hold heading and height.', 'Out of the box. That frame is no good.'] },
  onGlide: { priority: 1, gap: 12, lines: ['On glideslope.', 'Looking good on final.'] },
  highFinal: { priority: 2, gap: 8, lines: ['High on final. Power back.', 'You are above the slope.'] },
  lowFinal: { priority: 3, gap: 8, lines: ['Low on final. Add power.', 'You are dragging it in. Power.'] },
  crosswind: { priority: 2, gap: 15, lines: ['Wind is across the strip. Crab into it.', 'Mind the crosswind on short final.'] },
  missionDone: { priority: 5, gap: 0, lines: ['Job done. Bring her home.', 'That is the contract. Well flown.', 'Marked complete. Coffee is on.'] },
  missionFail: { priority: 5, gap: 0, lines: ['That one is off the board for today.', 'We will try that contract again.'] },
  gearUp: { priority: 4, gap: 10, lines: ['Check your gear! Gear is up.', 'Three greens? I see none.'] },
  flapsSpeed: { priority: 2, gap: 15, lines: ['Flaps out and fast. Slow down or clean up.'] },
};

export function radioEventNames() {
  return Object.keys(RADIO_LINES);
}
