// DOM Elements
const input = document.getElementById('conditionInput');
const btnSearch = document.getElementById('btnSearch');
const btnClear = document.getElementById('btnClear');
let resultDiv = document.getElementById('result');

if (!resultDiv) {
  resultDiv = document.createElement('div');
  resultDiv.id = 'result';
  document.body.appendChild(resultDiv);
}

// Position results under input
function positionResultDiv() {
  const rect = input.getBoundingClientRect();
  resultDiv.style.top = rect.bottom + window.scrollY + 'px';
  resultDiv.style.left = rect.left + window.scrollX + 'px';
  resultDiv.style.width = rect.width + 'px';
}

// Fetch JSON
let travelData = {};
fetch('./travel_recommendation_api.json')
  .then(res => res.json())
  .then(data => travelData = data)
  .catch(err => {
    console.error('Error loading travel data', err);
    resultDiv.innerHTML = '<p>Failed to load travel data.</p>';
  });

// Keyword mapping
const keywordMap = {
  beach: 'beaches',
  beaches: 'beaches',
  temple: 'temples',
  temples: 'temples',
  country: 'countries',
  countries: 'countries'
};

// Display results
function displayPlaces(places) {
  resultDiv.innerHTML = '';

  if (!places || places.length === 0) {
    resultDiv.innerHTML = '<p>No results found.</p>';
    return;
  }

  places.forEach(place => {
    const card = document.createElement('div');
    card.classList.add('place');

    card.innerHTML = `
      <img src="${place.imageUrl}" alt="${place.name}">
      <div>
        <h3>${place.name}</h3>
        <p>${place.description}</p>
      </div>
    `;

    resultDiv.appendChild(card);
  });

  positionResultDiv();
}

// Search function
function searchPlaces() {
    const query = input.value.toLowerCase().trim();
    if (!query) return displayPlaces([]);
  
    let results = [];
  
    // Check if query matches a keyword (substring match)
    let matched = false;
    for (const key in keywordMap) {
      if (query.includes(key)) {  // <-- substring match
        matched = true;
        const section = keywordMap[key];
  
        if (section === 'countries') {
          travelData.countries.forEach(country => {
            country.cities.forEach(city => results.push(city));
          });
        } else {
          results = travelData[section] || [];
        }
  
        break; // stop at first matched keyword
      }
    }
  
    // If no keyword matched, search by name in all sections
    if (!matched) {
      for (const section in travelData) {
        travelData[section].forEach(item => {
          if (item.cities) {
            item.cities.forEach(city => {
              if (city.name.toLowerCase().includes(query)) results.push(city);
            });
          } else {
            if (item.name.toLowerCase().includes(query)) results.push(item);
          }
        });
      }
    }
  
    displayPlaces(results);
  }
  
// Clear search
function clearResults() {
  input.value = '';
  resultDiv.innerHTML = '';
}

// Event listeners
btnSearch.addEventListener('click', searchPlaces);
btnClear.addEventListener('click', clearResults);
input.addEventListener('input', searchPlaces);
window.addEventListener('resize', positionResultDiv);
