// API Call
async function getPrice(ticker) {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}`
    const proxy = `https://api.allorigins.win/raw?url=${encodeURIComponent(url)}`
    // The actual process of fethching the data from the proxy after the request, and transfering it to a dict

    try {
        const response = await fetch(proxy)
        const data = await response.json()
        const price = data.chart.result[0].meta.regularMarketPrice;
        return price
    } catch(e) { // Null possiblity to stop app from crashing
        return null
    }
}

function getTickers(){
    const stored = localStorage.getItem('tickers')
    return stored ? JSON.parse(stored) : []; // If something is actually stored, parse it and return or else return nothing
}

function saveTickers(list){
    localStorage.setItem('tickers', JSON.stringify(list));
}

function addTicker(){

    const input = document.getElementById('ticker-input');
    const ticker = input.value.trim().toUpperCase();

    if(!ticker) return;

    const list = getTickers()

    if (list.includes(ticker)){
        alert(`${ticker} is already on the list`) 
        return;
    }else {
        list.push(ticker);
        saveTickers(list);
        input.value = ''; // Sets empty so that it refreshes the next input from user
        renderList();
    }
}

function removeTicker(ticker){
    const list = getTickers().filter(t => t !== ticker);
    saveTickers(list);
    renderList();

}

function refreshAll(){
    renderList();
}

async function renderList(){
    const list = getTickers();
    const ul = document.getElementById('ticker-list');

    if(list.length == 0){
        ul.innerHTML = '<li class="empty"> No Tickers yet. Add one above</li>';
    return
}
// Print the list elements
ul.innerHTML = list.map(ticker =>`
    <li> 
        <span class="ticker-name">${ticker}</span>
        <span class="ticker-price">Loading...</span>
        <button class="remove-btn" onclick= "removeTicker('${ticker}')">
    </li>
    `
).join('');
// Load all prices at the same time
const prices = await Promise.all(list.map(t => getPrice(t)))
// Fail safe for if a price doesnt load up. We dont want it to crash. 
ul.innerHTML = list.map((ticker, i) =>{
    const price = prices[i]

    const priceText = price !== null ? `$${price.toFixed(2)}` : 'error';
    return`
    <li> 
        <span class="ticker-name">${ticker}</span>
        <span class="ticker-price">${priceText}</span>
        <button class="remove-btn" onclick= "removeTicker('${ticker}')">Remove</button>
        </li>
    `;
}).join('');
}

renderList()