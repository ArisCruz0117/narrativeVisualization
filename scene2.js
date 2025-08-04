export function drawScene2() {
    const countriesToShow = ["China", "United States", "India", "Germany", "Brazil", "United Kingdom", "France"];

    // Clear previous UI and chart
    d3.select("#chart").html("");

    // Add checkboxes for toggles
    const controls = d3.select("#chart")
        .append("div")
        .attr("class", "checkbox-controls")
        .style("margin-bottom", "20px");

    countriesToShow.forEach(country => {
        controls.append("label")
            .style("margin-right", "10px")
            .html(`<input type="checkbox" checked value="${country}"> ${country}`);
    });

    // Load and filter data
    d3.csv("data/annual-co2-emissions-per-country.csv").then(raw => {
        const parsed = raw
            .filter(d => countriesToShow.includes(d.Entity) && d.CO2 && +d.Year >= 1990)
            .map(d => ({
                country: d.Entity,
                year: +d.Year,
                co2: +d.CO2
            }));

        // Group data by country
        const countryData = d3.group(parsed, d => d.country);

        // Initial chart render
        renderLines(countryData, countriesToShow);

        // Listen to checkbox changes
        d3.selectAll(".checkbox-controls input").on("change", function () {
            const selected = [];
            d3.selectAll(".checkbox-controls input").each(function () {
                if (this.checked) selected.push(this.value);
            });
            renderLines(countryData, selected);
        });
    });
}

function renderLines(countryData, selectedCountries) {
    // Clear old chart (but not checkboxes)
    d3.select("#chart").select("svg")?.remove();

    const margin = {
        top: 60,
        right: 150,
        bottom: 40,
        left: 60
    };
    const width = 800 - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    const svg = d3.select("#chart")
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const allData = selectedCountries.flatMap(c => countryData.get(c) || []);

    const x = d3.scaleLinear()
        .domain(d3.extent(allData, d => d.year))
        .range([0, width]);

    const y = d3.scaleLinear()
        .domain([0, d3.max(allData, d => d.co2)]).nice()
        .range([height, 0]);

    const color = d3.scaleOrdinal()
        .domain(selectedCountries)
        .range(d3.schemeTableau10); // Use Tableau color scheme

    const line = d3.line()
        .x(d => x(d.year))
        .y(d => y(d.co2));

    svg.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x).tickFormat(d3.format("d")));

    svg.append("g")
        .call(d3.axisLeft(y).tickFormat(d => d / 1e9 + "B"));

    selectedCountries.forEach(country => {
        const values = countryData.get(country);
        if (!values) return;

        svg.append("path")
            .datum(values)
            .attr("fill", "none")
            .attr("stroke", color(country))
            .attr("stroke-width", 2)
            .attr("d", line);

        const last = values[values.length - 1];
        svg.append("text")
            .attr("x", x(last.year) + 5)
            .attr("y", y(last.co2))
            .attr("fill", color(country))
            .attr("font-size", "12px")
            .text(country);
    });

    svg.append("text")
        .attr("x", width / 2)
        .attr("y", -20)
        .attr("text-anchor", "middle")
        .attr("font-size", "18px")
        .text("CO₂ Emissions by Country (1990–Present)");
}