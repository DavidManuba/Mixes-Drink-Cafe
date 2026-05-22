// Cart memory state arrays
let cartDataArray = JSON.parse(localStorage.getItem('roastroom_cart')) || [];

function toggleCart(openState) {
    const overlay = document.getElementById('cart-overlay');
    const sidebar = document.getElementById('cart-sidebar');
    
    if (openState) {
        overlay.classList.remove('invisible');
        setTimeout(() => sidebar.classList.remove('translate-x-full'), 10);
    } else {
        sidebar.classList.add('translate-x-full');
        setTimeout(() => overlay.classList.add('invisible'), 300);
    }
}

function addActiveItemToCart() {
    const existingProduct = cartDataArray.find(item => item.name === activeItemState.name);
    
    if (existingProduct) {
        existingProduct.quantity += 1;
    } else {
        cartDataArray.push({
            name: activeItemState.name,
            price: activeItemState.price,
            image: activeItemState.image,
            quantity: 1
        });
    }
    
    saveCartToMemory();
    renderCartUI();
    toggleCart(true); 
}

function modifyQuantity(itemName, deltaChange) {
    const targetItem = cartDataArray.find(item => item.name === itemName);
    if (!targetItem) return;

    targetItem.quantity += deltaChange;
    if (targetItem.quantity <= 0) {
        cartDataArray = cartDataArray.filter(item => item.name !== itemName);
    }
    
    saveCartToMemory();
    renderCartUI();
}

function saveCartToMemory() {
    localStorage.setItem('roastroom_cart', JSON.stringify(cartDataArray));
}

function renderCartUI() {
    const listContainer = document.getElementById('cart-items-list');
    const totalCountBadge = document.getElementById('nav-cart-count');
    const emptyMsg = document.getElementById('cart-empty-msg');
    const subtotalText = document.getElementById('cart-subtotal');
    
    if (!listContainer) return;
    
    listContainer.innerHTML = '';
    
    let runningTotal = 0;
    let unitsCalculated = 0;
    
    if (cartDataArray.length === 0) {
        if (emptyMsg) emptyMsg.style.display = 'block';
        listContainer.appendChild(emptyMsg || document.createTextNode('Your cart is currently empty.'));
        if (totalCountBadge) totalCountBadge.classList.add('scale-0');
        if (subtotalText) subtotalText.innerText = '$0.00';
        return;
    }
    
    if (emptyMsg) emptyMsg.style.display = 'none';
    
    cartDataArray.forEach(item => {
        runningTotal += (item.price * item.quantity);
        unitsCalculated += item.quantity;
        
        const cardItemRow = document.createElement('div');
        cardItemRow.className = "flex items-center justify-between border-b border-stone-100 pb-3";
        cardItemRow.innerHTML = `
            <div class="flex items-center gap-3">
                <div class="w-12 h-12 rounded-xl overflow-hidden border bg-stone-100">
                    <img src="${item.image}" alt="${item.name}" class="w-full h-full object-cover">
                </div>
                <div>
                    <h4 class="font-medium text-sm text-stone-900">${item.name}</h4>
                    <p class="text-xs text-[#a37437] font-bold">$${item.price.toFixed(2)}</p>
                </div>
            </div>
            <div class="flex items-center gap-2.5">
                <button onclick="modifyQuantity('${item.name}', -1)" class="w-7 h-7 rounded-lg border border-stone-200 flex items-center justify-center text-stone-500 hover:bg-stone-50 font-bold">-</button>
                <span class="text-sm font-semibold text-stone-800 w-4 text-center">${item.quantity}</span>
                <button onclick="modifyQuantity('${item.name}', 1)" class="w-7 h-7 rounded-lg border border-stone-200 flex items-center justify-center text-stone-500 hover:bg-stone-50 font-bold">+</button>
            </div>
        `;
        listContainer.appendChild(cardItemRow);
    });
    
    if (subtotalText) subtotalText.innerText = `$${runningTotal.toFixed(2)}`;
    
    if (totalCountBadge) {
        totalCountBadge.innerText = unitsCalculated;
        if (unitsCalculated > 0) {
            totalCountBadge.classList.remove('scale-0');
        } else {
            totalCountBadge.classList.add('scale-0');
        }
    }
}
