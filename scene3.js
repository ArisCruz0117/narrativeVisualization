export function drawScene3() {
  const topCountries = ["China", "United States", "India", "Russia", "Japan"];

  d3.csv("data/annual-co2-emissions-per-country.csv").then(raw => {
    const cleaned = raw
      .filter(d => d.CO2 && +d.Year >= 1990)
      .map(d => ({
        year: +d.Year,
        country: d.Entity,
        co2: +d.CO2
      }));

    // Group by year: {year -> [records]}
    const dataByYear = d3.group(cleaned, d => d.year);

    // Rebuild data per year with top countries + Rest
    const formatted = [];

    dataByYear.forEach((entries, year) => {
      const totals = d3.rollups(entries, v => d3.sum(v, d => d.co2), d => d.country);
      const totalCO2 = d3.sum(totals, ([, val]) => val);

      const row = {
        year
      };

      let restSum = 0;
      totals.forEach(([country, value]) => {
        const pct = (value / totalCO2) * 100;
        if (topCountries.includes(country)) {
          row[country] = pct;
        } else {
          restSum += pct;
        }
      });

      row["Rest of World"] = restSum;
      formatted.push(row);
    });

    drawStackedAreaPercent(formatted, [...topCountries, "Rest of World"]);
  });
}

function drawStackedAreaPercent(data, keys) {
  d3.select("#chart").html("");

  const margin = { top: 60, right: 150, bottom: 40, left: 60 };
  const width = 800 - margin.left - margin.right;
  const height = 400 - margin.top - margin.bottom;

  const svg = d3.select("#chart")
    .append("svg")
    .attr("width", width + margin.left + margin.right)
    .attr("height", height + margin.top + margin.bottom)
    .append("g")
    .attr("transform", `translate(${margin.left},${margin.top})`);

  const x = d3.scaleLinear()
    .domain(d3.extent(data, d => d.year))
    .range([0, width]);

  const y = d3.scaleLinear()
    .domain([0, 100])
    .range([height, 0]);

  const color = d3.scaleOrdinal()
    .domain(keys)
    .range(d3.schemeCategory10);

  const stack = d3.stack()
    .keys(keys)
    .order(d3.stackOrderNone)
    .offset(d3.stackOffsetNone);

  const stackedData = stack(data);

  const area = d3.area()
    .x(d => x(d.data.year))
    .y0(d => y(d[0]))
    .y1(d => y(d[1]));

  svg.append("g")
    .attr("transform", `translate(0,${height})`)
    .call(d3.axisBottom(x).tickFormat(d3.format("d")));

  svg.append("g")
    .call(d3.axisLeft(y).tickFormat(d => d + "%"));

  svg.selectAll(".layer")
    .data(stackedData)
    .enter()
    .append("path")
    .attr("fill", d => color(d.key))
    .attr("d", area);

  // Title
  svg.append("text")
    .attr("x", width / 2)
    .attr("y", -25)
    .attr("text-anchor", "middle")
    .attr("font-size", "18px")
    .text("CO₂ Emissions Share by Country (1990–Present)");

  // Legend
  const legend = svg.append("g")
    .attr("transform", `translate(${width + 20}, 0)`);

  keys.forEach((country, i) => {
    const yOffset = i * 20;
    legend.append("rect")
      .attr("x", 0)
      .attr("y", yOffset)
      .attr("width", 15)
      .attr("height", 15)
      .attr("fill", color(country));
    legend.append("text")
      .attr("x", 20)
      .attr("y", yOffset + 12)
      .text(country);
  });

    // === Annotations ===
  const annotationData = [
    {
      note: {
        title: "China surpasses USA",
        label: "China's emissions share became #1 in mid-2000s",
        wrap: 150
      },
      x: x(2022),
      y: y(20),
      dy: -40,
      dx: 100,
      connector: { end: "dot" },
      color: color("China")
    },
    {
      note: {
        title: "India's Share Grows",
        label: "India's emissions share has steadily risen",
        wrap: 140
      },
      x: x(2000),
      y: y(80),
      dy: 50,
      dx: 20,
      connector: { end: "arrow" },
      color: color("India")
    },
    {
      note: {
        title: "Rest of World Shrinks",
        label: "Non-top emitters account for less over time",
        wrap: 160
      },
      x: x(2015),
      y: y(95),
      dy: 80,
      dx: -20,
      connector: { end: "dot" },
      color: color("Rest of World")
    }
  ];

  const makeAnnotations = d3.annotation()
    .type(d3.annotationLabel)
    .annotations(annotationData);

  svg.append("g")
    .attr("class", "annotation-group")
    .call(makeAnnotations);

}


