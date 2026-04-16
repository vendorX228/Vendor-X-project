// Cart state management
let cart = [
    { id: 1, name: 'Silk Evening Dress', price: 289, quantity: 1, image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=200' },
    { id: 2, name: 'Leather Crossbody Bag', price: 195, quantity: 1, image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=200' },
    { id: 3, name: 'Designer Sunglasses', price: 165, quantity: 1, image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=200' }
];

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadTheme();
    if (document.querySelector('.cart-count')) updateCart();
    setupQuantityControls();
    setupNavigation();
    initDraggableSupport();
});

// Theme Toggle Functions
function toggleTheme() {
    const html = document.documentElement;
    const isDark = html.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    const html = document.documentElement;
    
    // Check saved theme or system preference
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
        html.classList.add('dark');
    } else {
        html.classList.remove('dark');
    }
}

function updateThemeIcon(theme) {
    // Icon visibility is now controlled by CSS based on data-theme attribute
}

// Toggle cart sidebar
function toggleCart() {
    const cartSidebar = document.getElementById('cartSidebar');
    const accountSidebar = document.getElementById('accountSidebar');
    const overlay = document.querySelector('.overlay');

    accountSidebar.classList.remove('active');
    cartSidebar.classList.toggle('active');
    overlay.classList.toggle('active', cartSidebar.classList.contains('active'));
}

function toggleAccount() {
    const cartSidebar = document.getElementById('cartSidebar');
    const accountSidebar = document.getElementById('accountSidebar');
    const overlay = document.querySelector('.overlay');

    cartSidebar.classList.remove('active');
    accountSidebar.classList.toggle('active');
    overlay.classList.toggle('active', accountSidebar.classList.contains('active'));
}

function closePanels() {
    const cartSidebar = document.getElementById('cartSidebar');
    const accountSidebar = document.getElementById('accountSidebar');
    const searchModal = document.getElementById('searchModal');
    const overlay = document.querySelector('.overlay');

    if (cartSidebar) cartSidebar.classList.remove('active');
    if (accountSidebar) accountSidebar.classList.remove('active');
    if (searchModal) searchModal.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
    document.body.style.overflow = '';
}

function toggleSearch() {
    const searchModal = document.getElementById('searchModal');
    const isBecomingActive = !searchModal.classList.contains('active');
    
    closePanels();
    
    if (isBecomingActive) {
        searchModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        setTimeout(() => {
            const input = searchModal.querySelector('input');
            if (input) input.focus();
        }, 100);
    }
}

// Add item to cart
function addToCart(productName, price) {
    const existingItem = cart.find(item => item.name === productName);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({
            id: Date.now(),
            name: productName,
            price: price,
            quantity: 1,
            image: getProductImage(productName)
        });
    }
    
    updateCart();
    showNotification(`${productName} added to cart!`);
}

// Get product image based on name
function getProductImage(productName) {
    const imageMap = {
        'Silk Evening Dress': 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=200',
        'Classic Trench Coat': 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=200',
        'Leather Crossbody Bag': 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=200',
        'Designer Sunglasses': 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=200',
        'Gold Minimalist Watch': 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=200',
        'Premium Sneakers': 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=200'
    };
    return imageMap[productName] || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200';
}

// Update cart display and totals
function updateCart() {
    const cartCount = document.querySelector('.cart-count');
    const cartHeader = document.querySelector('.cart-header h3');
    const cartItemsContainer = document.querySelector('.cart-items');
    const cartTotal = document.querySelector('.cart-total span:last-child');
    
    // Update cart count
    if (cartCount) cartCount.textContent = cart.length;
    if (cartHeader) cartHeader.textContent = `Your Cart (${cart.length})`;
    
    // Calculate total
    let total = 0;
    cart.forEach(item => {
        total += item.price * item.quantity;
    });
    if (cartTotal) cartTotal.textContent = `$${total}`;
    
    if (cartItemsContainer) renderCartItems();
    
    // Save cart to localStorage
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Render cart items in sidebar
function renderCartItems() {
    const cartItemsContainer = document.querySelector('.cart-items');
    cartItemsContainer.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p style="text-align: center; color: #999; padding: 2rem;">Your cart is empty</p>';
        return;
    }
    
    cart.forEach((item, index) => {
        const cartItemEl = document.createElement('div');
        cartItemEl.className = 'cart-item';
        cartItemEl.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="cart-item-details" style="flex: 1;">
                <h4>${item.name}</h4>
                <p>$${item.price}</p>
                <div class="quantity-control">
                    <button onclick="decreaseQuantity(${index})">−</button>
                    <span>${item.quantity}</span>
                    <button onclick="increaseQuantity(${index})">+</button>
                </div>
            </div>
            <button onclick="removeFromCart(${index})" style="background: none; border: none; cursor: pointer; font-size: 1.2rem; color: #999;">×</button>
        `;
        cartItemsContainer.appendChild(cartItemEl);
    });
}

// Increase item quantity
function increaseQuantity(index) {
    if (cart[index]) {
        cart[index].quantity++;
        updateCart();
    }
}

// Decrease item quantity
function decreaseQuantity(index) {
    if (cart[index]) {
        if (cart[index].quantity > 1) {
            cart[index].quantity--;
        } else {
            cart.splice(index, 1);
        }
        updateCart();
    }
}

// Remove item from cart
function removeFromCart(index) {
    if (cart[index]) {
        const itemName = cart[index].name;
        cart.splice(index, 1);
        updateCart();
        showNotification(`${itemName} removed from cart`);
    }
}

// Show notification
function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: #2ecc71;
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 4px;
        z-index: 3000;
        animation: slideInRight 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Add animation keyframes
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);

// Setup navigation smooth scrolling
function setupNavigation() {
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
    
    // Same for CTA buttons
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href && href.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
}

// Setup quantity controls in product cards
function setupQuantityControls() {
    // This is handled by onclick attributes in HTML
    // But we can add keyboard shortcuts here
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closePanels();
        }
    });
}

// Checkout handler
document.addEventListener('DOMContentLoaded', function() {
    const checkoutBtn = document.querySelector('.checkout-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            if (cart.length === 0) {
                alert('Your cart is empty');
                return;
            }
            
            let orderSummary = 'Order Summary:\n\n';
            let total = 0;
            
            cart.forEach(item => {
                const itemTotal = item.price * item.quantity;
                orderSummary += `${item.name} x${item.quantity}: $${itemTotal}\n`;
                total += itemTotal;
            });
            
            orderSummary += `\nTotal: $${total}`;
            orderSummary += '\n\nThank you for your purchase! Proceeding to payment...';
            
            alert(orderSummary);
            cart = [];
            updateCart();
            toggleCart();
        });
    }
});

// Load cart from localStorage on page load
window.addEventListener('load', function() {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
        try {
            cart = JSON.parse(savedCart);
            updateCart();
        } catch (e) {
            console.log('Could not load saved cart');
        }
    }
});

// Filter Categories
function filterCategory(categoryName) {
    const shopSection = document.getElementById('shop');
    if (shopSection) {
        shopSection.scrollIntoView({ behavior: 'smooth' });
    }
    
    // In a real app we'd filter the DOM elements, but for the demo we'll show a notification
    showNotification(`Filtering shop by: ${categoryName}`);
}

// Support Chat Logic
function toggleSupportChat() {
    const supportChat = document.getElementById('supportChat');
    const isBecomingActive = !supportChat.classList.contains('active');
    
    if (isBecomingActive) {
        supportChat.classList.add('active');
        setTimeout(() => {
            const input = document.getElementById('chatInput');
            if(input) input.focus();
        }, 300);
    } else {
        supportChat.classList.remove('active');
    }
}

function handleSupportMessage(event) {
    event.preventDefault();
    const input = document.getElementById('chatInput');
    const messageText = input.value.trim();
    
    if (!messageText) return;
    
    const chatMessages = document.getElementById('chatMessages');
    
    // Add user message
    const userMessageEl = document.createElement('div');
    userMessageEl.className = 'message user-message';
    userMessageEl.textContent = messageText;
    chatMessages.appendChild(userMessageEl);
    
    // Clear input and scroll to bottom
    input.value = '';
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    // Simulate bot response
    setTimeout(() => {
        const botMessageEl = document.createElement('div');
        botMessageEl.className = 'message bot-message';
        botMessageEl.textContent = "Thank you for reaching out! One of our styling experts will be with you shortly. For immediate assistance regarding orders, please have your order number ready.";
        chatMessages.appendChild(botMessageEl);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 1000);
}

// Draggable Support Button Logic
function initDraggableSupport() {
    const fab = document.querySelector('.support-fab');
    if (!fab) return;

    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    let isDragging = false;
    let startX = 0, startY = 0;

    fab.addEventListener('mousedown', (e) => {
        startX = e.clientX;
        startY = e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;
        isDragging = false;
        
        document.onmouseup = closeDragElement;
        document.onmousemove = elementDrag;
        
        fab.style.transition = 'none';
    });

    function elementDrag(e) {
        // Threshold to distinguish click from drag
        const dx = e.clientX - startX;
        const dy = e.clientY - startY;
        if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
            isDragging = true;
        }

        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;
        pos3 = e.clientX;
        pos4 = e.clientY;
        
        fab.style.bottom = 'auto';
        fab.style.right = 'auto';
        fab.style.top = (fab.offsetTop - pos2) + "px";
        fab.style.left = (fab.offsetLeft - pos1) + "px";
    }

    function closeDragElement() {
        document.onmouseup = null;
        document.onmousemove = null;
        fab.style.transition = 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), box-shadow 0.3s ease';
    }

    // Override onclick to prevent opening chat if we were dragging
    const originalOnClick = fab.onclick;
    fab.onclick = (e) => {
        if (isDragging) {
            e.preventDefault();
            e.stopImmediatePropagation();
            return;
        }
    };
}
