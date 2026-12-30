'use strict';
// Both the game and the proof copy put the response at the same point
// in the conversation. A replay can only use an existing decision.
const Dialogue = (() => {
  function render(job, index, line, branch) {
    const {lines, echo} = job.steps[index];
    const at = echo?.after ?? 0;
    for (let i = 0; i <= lines.length; i++) {
      if (echo && i === at) branch(echo, job.steps[echo.from].options);
      if (i < lines.length) line(lines[i]);
    }
  }
  function spoken(job, index, decisions) {
    const lines = [];
    render(job, index, pair => lines.push(pair), echo => {
      const choice = decisions[job.id + '@' + echo.from];
      if (choice) lines.push(echo.lines[choice.index]);
    });
    return lines;
  }
  return {render, spoken};
})();
if (typeof module !== 'undefined') module.exports = Dialogue;
