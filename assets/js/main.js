// Active state configuration for item displays
let activeItemState = {
    name: "Classic Cappuccino",
    price: 4.95,
    image: "../assets/image/cappuccino.png"
};

document.addEventListener("DOMContentLoaded", () => {
    // Initialize UI states on startup
    if (typeof renderCartUI === 'function') {
        renderCartUI();
    }
});

/**
 * Handles mapping food and drink parameters directly into the showcase window
 */
function showItem(name, description, price, imageSrc, tagsArray) {
    activeItemState = { name: name, price: price, image: imageSrc };

    document.getElementById('showcase-title').innerText = name;
    document.getElementById('showcase-desc').innerText = description;
    document.getElementById('showcase-price').innerText = `$${price.toFixed(2)}`;
    
    const showcaseImg = document.getElementById('showcase-img');
    showcaseImg.src = imageSrc;
    showcaseImg.alt = name;

    const tagsContainer = document.getElementById('showcase-tags');
    tagsContainer.innerHTML = ''; 
    
    tagsArray.forEach(tag => {
        const tagElement = document.createElement('div');
        tagElement.className = "flex items-center gap-2 text-xs text-stone-700";
        tagElement.innerHTML = `<span class="text-[#a37437]"><img src="../assets/icons/star.png" alt="Star Icon" class="w-4 h-4"></span> ${tag}`;
        tagsContainer.appendChild(tagElement);
    });
}



const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// UI Elements
const recipeNameHTML = document.getElementById('recipeName');
const recipeDetailsHTML = document.getElementById('recipeDetails');
const scoreDisplayHTML = document.getElementById('scoreDisplay');
const feedbackOverlay = document.getElementById('feedbackOverlay');
const feedbackRating = document.getElementById('feedbackRating');
const feedbackMessage = document.getElementById('feedbackMessage');

// Game State Values
let score = 0;
let currentRecipe = {};
let activePourIngredient = null;

// The Cup Volume state setup (Max Capacity = 100 units)
let cupState = {
    espresso: 0,
    milk: 0,
    foam: 0
};

// Recipe Database Book
const recipes = [
    {
        name: "Espresso Solo",
        espresso: 60, milk: 0, foam: 0,
        desc: "Pure extract shot. Fill Espresso around 60%."
    },
    {
        name: "Classic Latte",
        espresso: 30, milk: 50, foam: 10,
        desc: "Smooth profile. 30% Espresso, 50% Milk, 10% Foam topping."
    },
    {
        name: "Traditional Cappuccino",
        espresso: 30, milk: 30, foam: 30,
        desc: "Balanced thirds. 30% Espresso, 30% Milk, and 30% fluffy Foam."
    },
    {
        name: "Macchiato",
        espresso: 50, milk: 0, foam: 20,
        desc: "Bold style. 50% Heavy Espresso stained with a 20% dollop of Foam."
    }
];

// Pour Button Event Handler Setup
const controls = {
    'espresso': document.getElementById('pourEspresso'),
    'milk': document.getElementById('pourMilk'),
    'foam': document.getElementById('pourFoam')
};

// Map touch/mouse down events across buttons
Object.keys(controls).forEach(ingredient => {
    const btn = controls[ingredient];
    if (btn) {
        // Desktop Listeners
        btn.addEventListener('mousedown', () => activePourIngredient = ingredient);
        btn.addEventListener('mouseup', () => activePourIngredient = null);
        btn.addEventListener('mouseleave', () => activePourIngredient = null);
        
        // Mobile listeners
        btn.addEventListener('touchstart', (e) => { e.preventDefault(); activePourIngredient = ingredient; });
        btn.addEventListener('touchend', () => activePourIngredient = null);
    }
});

// Pick a random customer recipe
function loadNewRecipe() {
    const randomIndex = Math.floor(Math.random() * recipes.length);
    currentRecipe = recipes[randomIndex];
    
    // Reset cup values
    cupState = { espresso: 0, milk: 0, foam: 0 };
    
    // Update text interface labels
    recipeNameHTML.innerText = currentRecipe.name;
    recipeDetailsHTML.innerHTML = `
        <li><span class="text-amber-600 font-bold">Espresso target:</span> ${currentRecipe.espresso}%</li>
        <li><span class="text-amber-100 font-bold">Milk target:</span> ${currentRecipe.milk}%</li>
        <li><span class="text-stone-400 font-bold">Foam target:</span> ${currentRecipe.foam}%</li>
        <p class="text-xs text-stone-500 italic mt-2">${currentRecipe.desc}</p>
    `;
    feedbackOverlay.classList.add('hidden');
}

// Compute submission layer accuracies
function serveCup() {
    activePourIngredient = null; // Stop any ongoing leaks

    // Measure offsets against targets
    const errorEspresso = Math.abs(cupState.espresso - currentRecipe.espresso);
    const errorMilk = Math.abs(cupState.milk - currentRecipe.milk);
    const errorFoam = Math.abs(cupState.foam - currentRecipe.foam);
    const totalError = errorEspresso + errorMilk + errorFoam;

    let rating = "";
    let msg = "";
    let pointsAwarded = 0;

    if (totalError <= 10) {
        rating = "⭐ ⭐ ⭐ Perfect Barista! ⭐ ⭐ ⭐";
        msg = "Flawless layers! The customer left a massive tip.";
        pointsAwarded = 100;
    } else if (totalError <= 25) {
        rating = "⭐ ⭐ Good Job! ⭐ ⭐";
        msg = "Nice pour balancing. Tastes solid!";
        pointsAwarded = 50;
    } else {
        rating = "❌ Sloppy Pour! ❌";
        msg = "The layers are mixed up or spilling over. Practice makes perfect!";
        pointsAwarded = 10;
    }

    score += pointsAwarded;
    scoreDisplayHTML.innerText = score;

    // Display feedback modal
    feedbackRating.innerText = rating;
    feedbackMessage.innerText = `${msg} (Your Error Variance: ${totalError}%)`;
    feedbackOverlay.classList.remove('hidden');
}

function nextOrder() {
    loadNewRecipe();
}

// Main Game Engine Loop
function updateAndRenderLoop() {
    // 1. Process liquid volume inputs
    if (activePourIngredient) {
        const totalVolume = cupState.espresso + cupState.milk + cupState.foam;
        if (totalVolume < 95) { // Prevent total overfills past 95% line
            cupState[activePourIngredient] += 0.4; 
        }
    }

    // 2. Background and Station Setup Drawing
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw wood counter top accent line
    ctx.fillStyle = '#44403c';
    ctx.fillRect(0, 380, canvas.width, 70);

    // 3. Render Stacked Liquid Volumes inside Cup Bounds
    const cupBottomY = 360;
    const cupLeftX = 170;
    const cupWidth = 160;
    
    let currentFillHeightY = cupBottomY;

    // Layer 1: Espresso Rendering Block
    if (cupState.espresso > 0) {
        ctx.fillStyle = '#5c4033'; // Deep Espresso Brown
        const h = cupState.espresso * 2.5; // Multiply scales for pixel visibility
        ctx.fillRect(cupLeftX + 5, currentFillHeightY - h, cupWidth - 10, h);
        currentFillHeightY -= h;
    }

    // Layer 2: Milk Rendering Block
    if (cupState.milk > 0) {
        ctx.fillStyle = '#f3eee6'; // Steamed warm cream white
        const h = cupState.milk * 2.5;
        ctx.fillRect(cupLeftX + 5, currentFillHeightY - h, cupWidth - 10, h);
        currentFillHeightY -= h;
    }

    // Layer 3: Foam Rendering Block
    if (cupState.foam > 0) {
        ctx.fillStyle = '#d6d3d1'; // Textured froth grey/white
        const h = cupState.foam * 2.5;
        ctx.fillRect(cupLeftX + 5, currentFillHeightY - h, cupWidth - 10, h);
        currentFillHeightY -= h;
    }

    // 4. Draw Glass Cup Outline Layer over liquids
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';

    ctx.beginPath();
    // Glass Cup Rim and walls shape configuration
    ctx.moveTo(cupLeftX, 120);                 // Left Rim top
    ctx.lineTo(cupLeftX, cupBottomY);          // Left Wall down
    ctx.lineTo(cupLeftX + cupWidth, cupBottomY); // Flat Base bottom line
    ctx.lineTo(cupLeftX + cupWidth, 120);      // Right wall up
    ctx.stroke();

    // Draw a coffee cup side handle loop line
    ctx.beginPath();
    ctx.arc(cupLeftX + cupWidth, 240, 30, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();

    // 5. Draw Live Digital Ingredient Gauges text overlays
    ctx.fillStyle = '#fff2da';
    ctx.font = '12px Inter, sans-serif';
    ctx.fillText(`☕ Espresso Current: ${Math.floor(cupState.espresso)}%`, 20, 40);
    ctx.fillText(`🥛 Steamed Milk Current: ${Math.floor(cupState.milk)}%`, 20, 60);
    ctx.fillText(`☁️ Foam Froth Current: ${Math.floor(cupState.foam)}%`, 20, 80);

    requestAnimationFrame(updateAndRenderLoop);
}

// Initial Boot operations
loadNewRecipe();
updateAndRenderLoop();