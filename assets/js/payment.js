let currentSelectedPaymentMethod = 'COD';

function togglePayment(openState) {
    const overlay = document.getElementById('payment-overlay');
    const sidebar = document.getElementById('payment-sidebar');
    
    if (openState) {
        overlay.classList.remove('invisible');
        setTimeout(() => sidebar.classList.remove('-translate-x-full'), 10);
        buildPaymentBreakdownOrder();
    } else {
        sidebar.classList.add('-translate-x-full');
        setTimeout(() => overlay.classList.add('invisible'), 300);
    }
}

function openPayment() {
    if (typeof cartDataArray === 'undefined' || cartDataArray.length === 0) {
        alert("Your cart is empty. Please add items before checking out.");
        return;
    }
    toggleCart(false);
    togglePayment(true);
}

function selectPayment(method) {
    currentSelectedPaymentMethod = method;
    const codBtn = document.getElementById('cod-btn');
    const cardBtn = document.getElementById('card-btn');
    
    if (method === 'COD') {
        codBtn.className = "payment-btn flex-1 bg-[#a37437] text-white py-3 rounded-xl font-semibold";
        cardBtn.className = "payment-btn flex-1 border border-stone-300 py-3 rounded-xl font-semibold";
    } else {
        cardBtn.className = "payment-btn flex-1 bg-[#a37437] text-white py-3 rounded-xl font-semibold";
        codBtn.className = "payment-btn flex-1 border border-stone-300 py-3 rounded-xl font-semibold";
    }
}

function buildPaymentBreakdownOrder() {
    const checkItemsList = document.getElementById('payment-cart-items');
    const totalPaymentText = document.getElementById('payment-total');
    
    if (!checkItemsList) return;
    checkItemsList.innerHTML = '';
    
    let calculatedBillSum = 0;
    
    cartDataArray.forEach(item => {
        calculatedBillSum += (item.price * item.quantity);
        const receiptRow = document.createElement('div');
        receiptRow.className = "flex justify-between items-center text-sm text-stone-600";
        receiptRow.innerHTML = `<span>${item.name} <b class="text-stone-400">x${item.quantity}</b></span><span class="font-medium text-stone-900">$${(item.price * item.quantity).toFixed(2)}</span>`;
        checkItemsList.appendChild(receiptRow);
    });
    
    if (totalPaymentText) totalPaymentText.innerText = `$${calculatedBillSum.toFixed(2)}`;
    calculateChange();
}

function calculateChange() {
    const amountPaidField = document.getElementById('payment-amount');
    const changeDisplay = document.getElementById('payment-change');
    const totalPaymentText = document.getElementById('payment-total');
    
    if (!amountPaidField || !changeDisplay || !totalPaymentText) return;
    
    const billsValue = parseFloat(amountPaidField.value) || 0;
    const directTotalSum = parseFloat(totalPaymentText.innerText.replace('$', '')) || 0;
    
    const balanceDifference = billsValue - directTotalSum;
    
    if (balanceDifference >= 0) {
        changeDisplay.innerText = `$${balanceDifference.toFixed(2)}`;
        changeDisplay.className = "font-bold text-xl text-green-600";
    } else {
        changeDisplay.innerText = `$0.00`;
        changeDisplay.className = "font-bold text-xl text-stone-400";
    }
}

function completeOrder() {
    const addressInput = document.getElementById('buyer-location');
    const amountPaidField = document.getElementById('payment-amount');
    const totalPaymentText = document.getElementById('payment-total');
    
    if (!addressInput || !addressInput.value.trim()) {
        alert("Please enter your complete address location.");
        return;
    }
    
    const billsValue = parseFloat(amountPaidField.value) || 0;
    const directTotalSum = parseFloat(totalPaymentText.innerText.replace('$', '')) || 0;
    
    if (billsValue < directTotalSum) {
        alert("The amount paid is insufficient to cover the order total.");
        return;
    }
    
    togglePayment(false);
    
    // Reset Cart data clear state arrays
    cartDataArray = [];
    if (typeof saveCartToMemory === 'function') saveCartToMemory();
    if (typeof renderCartUI === 'function') renderCartUI();
    
    // Prompt confirmation panel message screen
    const thankYouCard = document.getElementById('thankyou-popup');
    if (thankYouCard) thankYouCard.classList.remove('invisible');
}

function closeThankYou() {
    const thankYouCard = document.getElementById('thankyou-popup');
    if (thankYouCard) thankYouCard.classList.add('invisible');
}
