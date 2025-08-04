export function drawScene1() {
	d3.csv("data/annual-co2-emissions-per-country.csv").then(raw => {
		// Clean and filter: exclude 'World', only 1990 to present, valid CO2 values
		const data = raw
			.filter(d =>
				d.Entity !== "World" &&
				d.CO2 &&
				+d.Year >= 1990
			)
			.map(d => ({
				year: +d.Year,
				co2: +d.CO2
			}));

		// Aggregate CO₂ totals by year
		const totals = d3.rollups(
			data,
			v => d3.sum(v, d => d.co2),
			d => d.year
		).map(([year, co2]) => ({
			year,
			co2
		}));

		totals.sort((a, b) => a.year - b.year);

		drawGlobalLineChart(totals);
	});
}

function drawGlobalLineChart(data) {
	const margin = {
		top: 60,
		right: 40,
		bottom: 40,
		left: 200
	};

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
		.domain([0, d3.max(data, d => d.co2)]).nice()
		.range([height, 0]);

	svg.append("g")
		.attr("transform", `translate(0,${height})`)
		.call(d3.axisBottom(x).tickFormat(d3.format("d")));

	svg.append("g")
		.call(d3.axisLeft(y).tickFormat(d => d / 1e9 + "B"));

	const line = d3.line()
		.x(d => x(d.year))
		.y(d => y(d.co2));

	svg.append("path")
		.datum(data)
		.attr("fill", "none")
		.attr("stroke", "#007ACC")
		.attr("stroke-width", 2)
		.attr("d", line);

	svg.append("text")
		.attr("x", width / 2)
		.attr("y", -30)
		.attr("text-anchor", "middle")
		.attr("font-size", "18px")
		.text("Annual Global CO₂ Emissions");

	// Define annotations
	const annotations = [{
			note: {
				title: "2008 Financial Crisis",
				label: "A temporary decline due to global recession",
				wrap: 150
			},
			data: {
				year: 2008
			},
			x: x(2008),
			y: y(data.find(d => d.year === 2008).co2),
			dy: 40,
			dx: 30,
			connector: {
				end: "dot"
			},
			color: "#d62728"
		},
		{
			note: {
				title: "2020 COVID-19",
				label: "Major drop from global lockdowns",
				wrap: 150
			},
			data: {
				year: 2020
			},
			x: x(2020),
			y: y(data.find(d => d.year === 2020).co2),
			dy: -50,
			dx: 10,
			connector: {
				end: "arrow"
			},
			color: "#2ca02c"
		}
	];

	// Create and add the annotation
	const makeAnnotations = d3.annotation()
		.type(d3.annotationLabel)
		.annotations(annotations);

	svg.append("g")
		.attr("class", "annotation-group")
		.call(makeAnnotations);

}