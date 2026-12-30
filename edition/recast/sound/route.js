'use strict';
// Choose the surface of the connecting passage in either direction.
const WaySound = (() => {
  const near = {
    warehouse:'door', ferryman:'door', dye:'door', pots:'door',
    shrine:'brush', cave:'cavern', barn:'door', mill:'door', nest:'cavern'
  };
  function threshold(id) {
    return Object.hasOwn(near,id) ? near[id] : null;
  }
  function cross(from,to) {
    if (!from || !to || from === to) return null;
    const touches = (...ids) => ids.includes(from) || ids.includes(to);
    if (touches('grotto','kiln','gallery')) return 'cavern';
    if (touches('suite','hall','home','paper')) return 'door';
    if (touches('upper','lodge','loft','hold')) return 'woodwalk';
    if (touches('store','innhall')) return 'door';
    if (touches('forest','field','post')) return 'brush';
    if (touches('river','pier','deck')) return 'woodwalk';
    return 'stonewalk';
  }
  return {cross,threshold};
})();
if (typeof module !== 'undefined' && module.exports) module.exports = WaySound;
