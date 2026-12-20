// The camera behind the menus: a slow orbit over the region's first airstrip so the board sits
// on a live, bright view of the stage instead of a blank page.

export function placeBackdropCamera(camera, world, time) {
  const strip = world.strips[0];
  const angle = (strip.heading * Math.PI) / 180 + Math.PI + Math.sin(time * 0.05) * 0.25;
  const distance = 900;
  const x = strip.x + Math.sin(angle) * distance;
  const z = strip.z - Math.cos(angle) * distance;
  const ground = world.heightAt(x, z);
  camera.position.set(x, Math.max(ground, strip.elevation) + 260, z);
  camera.lookAt(strip.x, strip.elevation + 40, strip.z);
}
