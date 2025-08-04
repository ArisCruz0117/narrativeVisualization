import { drawScene1 } from './scene1.js';
import { drawScene2 } from './scene2.js';
import { drawScene3 } from './scene3.js';

let currentScene = 0;
const scenes = [drawScene1, drawScene2, drawScene3];

// Dynamically generate pagination buttons with D3
const pagination = d3.select(".pagination");

pagination
  .selectAll("button.page")
  .data(scenes)
  .enter()
  .append("button")
  .attr("class", (d, i) => i === 0 ? "page active" : "page")
  .text((d, i) => i + 1)
  .on("click", function(event, d, i) {
  currentScene = scenes.indexOf(d);
  showScene(currentScene);
  updateActiveButton(currentScene);
});


// Add NEXT button
pagination
  .append("button")
  .attr("class", "next")
  .text("NEXT ▶")
  .on("click", () => {
    currentScene = (currentScene + 1) % scenes.length;
    showScene(currentScene);
    updateActiveButton(currentScene);
  });

// Helper to update active button style
function updateActiveButton(index) {
  d3.selectAll(".page").classed("active", (d, i) => i === index);
}

// Draw the selected scene
function showScene(index) {
  d3.select("#chart").html("");
  scenes[index]();
}

// Initialize
showScene(currentScene);