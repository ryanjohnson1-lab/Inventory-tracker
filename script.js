// ===============================
// Inventory Tracker
// Part 1 - Setup
// ===============================

// -------------------------------
// Data
// -------------------------------

let categories = [];
let items = [];
let cart = [];

let editingItem = null;

// -------------------------------
// HTML Elements
// -------------------------------

const categoryName = document.getElementById("categoryName");
const addCategoryBtn = document.getElementById("addCategoryBtn");
const categoryList = document.getElementById("categoryList");

const itemName = document.getElementById("itemName");
const itemCategory = document.getElementById("itemCategory");
const itemPrice = document.getElementById("itemPrice");
const itemStock = document.getElementById("itemStock");
const itemImage = document.getElementById("itemImage");
const addItemBtn = document.getElementById("addItemBtn");

const itemContainer = document.getElementById("itemContainer");
const searchBox = document.getElementById("searchBox");

const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const completeSaleBtn = document.getElementById("completeSaleBtn");
const clearCartBtn = document.getElementById("clearCartBtn");

const editModal = document.getElementById("editModal");
const editName = document.getElementById("editName");
const editCategory = document.getElementById("editCategory");
const editPrice = document.getElementById("editPrice");
const editStock = document.getElementById("editStock");
const editImage = document.getElementById("editImage");

const saveEditBtn = document.getElementById("saveEditBtn");
const cancelEditBtn = document.getElementById("cancelEditBtn");

// -------------------------------
// Save everything
// -------------------------------

function saveData(){

    localStorage.setItem(
        "inventoryCategories",
        JSON.stringify(categories)
    );

    localStorage.setItem(
        "inventoryItems",
        JSON.stringify(items)
    );

    localStorage.setItem(
        "inventoryCart",
        JSON.stringify(cart)
    );

}

// -------------------------------
// Load everything
// -------------------------------

function loadData(){

    const savedCategories =
        localStorage.getItem("inventoryCategories");

    const savedItems =
        localStorage.getItem("inventoryItems");

    const savedCart =
        localStorage.getItem("inventoryCart");

    if(savedCategories){
        categories = JSON.parse(savedCategories);
    }

    if(savedItems){
        items = JSON.parse(savedItems);
    }

    if(savedCart){
        cart = JSON.parse(savedCart);
    }

}

// -------------------------------
// Money Formatting
// -------------------------------

function formatMoney(amount){

    return "$" + Number(amount).toFixed(2);

}

// -------------------------------
// Generate a unique ID
// -------------------------------

function generateID(){

    return Date.now() + Math.random();

}

// -------------------------------
// Refresh the entire page
// -------------------------------

function refresh(){

    renderCategories();
    renderCategoryDropdown();
    renderItems();
    renderCart();
    saveData();

}

// -------------------------------
// Start the application
// -------------------------------

loadData();
refresh();

// ===============================
// Part 2 - Categories
// ===============================

// -------------------------------
// Add Category
// -------------------------------

addCategoryBtn.addEventListener("click", addCategory);

categoryName.addEventListener("keypress", function(e){

    if(e.key === "Enter"){
        addCategory();
    }

});

function addCategory(){

    const name = categoryName.value.trim();

    if(name === ""){
        alert("Please enter a category name.");
        return;
    }

    // Prevent duplicate category names
    if(categories.some(category =>
        category.name.toLowerCase() === name.toLowerCase()
    )){
        alert("That category already exists.");
        return;
    }

    categories.push({

        id: generateID(),
        name: name

    });

    categoryName.value = "";

    refresh();

}

// -------------------------------
// Delete Category
// -------------------------------

function deleteCategory(id){

    const category = categories.find(c => c.id === id);

    if(!category) return;

    const confirmed = confirm(
        `Delete "${category.name}"?\n\nAll items in this category will also be deleted.`
    );

    if(!confirmed) return;

    // Remove items in this category
    items = items.filter(item => item.category !== category.name);

    // Remove category
    categories = categories.filter(c => c.id !== id);

    refresh();

}

// -------------------------------
// Rename Category
// -------------------------------

function renameCategory(id){

    const category = categories.find(c => c.id === id);

    if(!category) return;

    const newName = prompt(
        "Enter the new category name:",
        category.name
    );

    if(newName === null) return;

    const trimmed = newName.trim();

    if(trimmed === ""){
        alert("Category name cannot be blank.");
        return;
    }

    if(categories.some(c =>
        c.id !== id &&
        c.name.toLowerCase() === trimmed.toLowerCase()
    )){
        alert("A category with that name already exists.");
        return;
    }

    // Update all items using this category
    items.forEach(item => {

        if(item.category === category.name){
            item.category = trimmed;
        }

    });

    category.name = trimmed;

    refresh();

}

// -------------------------------
// Category List
// -------------------------------

function renderCategories(){

    categoryList.innerHTML = "";

    categories.forEach(category => {

        const card = document.createElement("li");
        card.className = "categoryCard";

        const name = document.createElement("span");
        name.textContent = category.name;

        const buttons = document.createElement("div");
        buttons.className = "categoryButtons";

        const renameBtn = document.createElement("button");
        renameBtn.textContent = "Rename";
        renameBtn.onclick = () => renameCategory(category.id);

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "deleteBtn";
        deleteBtn.onclick = () => deleteCategory(category.id);

        buttons.appendChild(renameBtn);
        buttons.appendChild(deleteBtn);

        card.appendChild(name);
        card.appendChild(buttons);

        categoryList.appendChild(card);

    });

}

// -------------------------------
// Category Dropdown
// -------------------------------

function renderCategoryDropdown(){

    itemCategory.innerHTML =
        '<option value="">Select Category</option>';

    editCategory.innerHTML = "";

    categories.forEach(category => {

        const option = document.createElement("option");
        option.value = category.name;
        option.textContent = category.name;

        itemCategory.appendChild(option);

        const editOption = option.cloneNode(true);
        editCategory.appendChild(editOption);

    });

}

// ===============================
// Part 3A - Add Items
// ===============================

// -------------------------------
// Add Item
// -------------------------------

addItemBtn.addEventListener("click", addItem);

function addItem(){

    const name = itemName.value.trim();
    const category = itemCategory.value;
    const price = parseFloat(itemPrice.value);
    const stock = parseInt(itemStock.value);

    if(name === ""){
        alert("Please enter an item name.");
        return;
    }

    if(category === ""){
        alert("Please choose a category.");
        return;
    }

    if(isNaN(price) || price < 0){
        alert("Please enter a valid price.");
        return;
    }

    if(isNaN(stock) || stock < 0){
        alert("Please enter a valid stock amount.");
        return;
    }

    // No image selected
    if(itemImage.files.length === 0){

        createItem(
            name,
            category,
            price,
            stock,
            ""
        );

        return;
    }

    // Convert image to Base64
    const reader = new FileReader();

    reader.onload = function(e){

        createItem(
            name,
            category,
            price,
            stock,
            e.target.result
        );

    };

    reader.readAsDataURL(itemImage.files[0]);

}

// -------------------------------
// Actually Create Item
// -------------------------------

function createItem(name, category, price, stock, image){

    items.push({

        id: generateID(),

        name: name,

        category: category,

        price: price,

        stock: stock,

        image: image

    });

    clearItemForm();

    refresh();

}

// -------------------------------
// Clear Form
// -------------------------------

function clearItemForm(){

    itemName.value = "";
    itemCategory.selectedIndex = 0;
    itemPrice.value = "";
    itemStock.value = "";
    itemImage.value = "";

}

// ===============================
// Part 3B - Display Items
// ===============================

function renderItems(){

    itemContainer.innerHTML = "";

    const search = searchBox.value.toLowerCase();

    items.forEach(item=>{

        if(
            !item.name.toLowerCase().includes(search) &&
            !item.category.toLowerCase().includes(search)
        ){
            return;
        }

        const card = document.createElement("div");
        card.className = "itemCard";

        const image = document.createElement("img");

if(item.image){
    image.src = item.image;
}else{
    image.src =
        "data:image/svg+xml;utf8," +
        encodeURIComponent(`
        <svg xmlns="http://www.w3.org/2000/svg"
             width="300"
             height="200">
            <rect width="100%" height="100%" fill="#dddddd"/>
            <text x="50%" y="50%"
                dominant-baseline="middle"
                text-anchor="middle"
                font-size="24"
                fill="#555">
                No Image
            </text>
        </svg>
    `);
}

        const info = document.createElement("div");
        info.className = "itemInfo";

        info.innerHTML = `
            <h3>${item.name}</h3>
            <p><b>Category:</b> ${item.category}</p>
            <p><b>Price:</b> ${formatMoney(item.price)}</p>
            <p class="${item.stock>0 ? "stock":"outStock"}">
                Stock: ${item.stock}
            </p>
        `;

        const buttons = document.createElement("div");
        buttons.className = "itemButtons";

        // Add Stock

        const addStock = document.createElement("button");
        addStock.textContent = "+ Stock";
        addStock.className = "stockBtn";
        addStock.onclick = ()=>changeStock(item.id,1);

        // Remove Stock

        const removeStock = document.createElement("button");
        removeStock.textContent = "- Stock";
        removeStock.className = "removeBtn";
        removeStock.onclick = ()=>changeStock(item.id,-1);

        // Edit

        const edit = document.createElement("button");
        edit.textContent = "Edit";
        edit.className = "editBtn";
        edit.onclick = ()=>openEdit(item.id);

        // Delete

        const del = document.createElement("button");
        del.textContent = "Delete";
        del.className = "deleteBtn";
        del.onclick = ()=>deleteItem(item.id);

        // Add To Cart

        const cartButton = document.createElement("button");
        cartButton.textContent = "Add To Cart";
        cartButton.className = "cartBtn";
        cartButton.onclick = ()=>addToCart(item.id);

        buttons.appendChild(addStock);
        buttons.appendChild(removeStock);
        buttons.appendChild(edit);
        buttons.appendChild(del);
        buttons.appendChild(cartButton);

        card.appendChild(image);
        card.appendChild(info);
        card.appendChild(buttons);

        itemContainer.appendChild(card);

    });

}

// Update search live
searchBox.addEventListener("input", renderItems);

// ===============================
// Part 3C - Item Actions
// ===============================

// -------------------------------
// Change Stock
// -------------------------------

function changeStock(id, amount){

    const item = items.find(i => i.id === id);

    if(!item) return;

    item.stock += amount;

    if(item.stock < 0){
        item.stock = 0;
    }

    refresh();

}

// -------------------------------
// Delete Item
// -------------------------------

function deleteItem(id){

    const item = items.find(i => i.id === id);

    if(!item) return;

    if(!confirm(`Delete "${item.name}"?`)){
        return;
    }

    // Remove from cart first
    cart = cart.filter(c => c.id !== id);

    // Remove from inventory
    items = items.filter(i => i.id !== id);

    refresh();

}

// -------------------------------
// Open Edit Window
// -------------------------------

function openEdit(id){

    editingItem = items.find(i => i.id === id);

    if(!editingItem) return;

    editName.value = editingItem.name;
    editCategory.value = editingItem.category;
    editPrice.value = editingItem.price;
    editStock.value = editingItem.stock;

    editImage.value = "";

    editModal.classList.remove("hidden");

}

// -------------------------------
// Close Edit Window
// -------------------------------

cancelEditBtn.addEventListener("click", ()=>{

    editModal.classList.add("hidden");

});

// -------------------------------
// Save Edit
// -------------------------------

saveEditBtn.addEventListener("click", saveEdit);

function saveEdit(){

    if(!editingItem) return;

    editingItem.name = editName.value.trim();
    editingItem.category = editCategory.value;
    editingItem.price = parseFloat(editPrice.value);
    editingItem.stock = parseInt(editStock.value);

    // New image?
    if(editImage.files.length > 0){

        const reader = new FileReader();

        reader.onload = function(e){

            editingItem.image = e.target.result;

            finishEdit();

        };

        reader.readAsDataURL(editImage.files[0]);

    }else{

        finishEdit();

    }

}

function finishEdit(){

    editModal.classList.add("hidden");

    editingItem = null;

    refresh();

}

// ===============================
// Part 4 - Shopping Cart
// ===============================

// -------------------------------
// Add To Cart
// -------------------------------

function addToCart(id){

    const item = items.find(i => i.id === id);

    if(!item) return;

    if(item.stock <= 0){
        alert("This item is out of stock.");
        return;
    }

    const existing = cart.find(c => c.id === id);

    if(existing){

        if(existing.quantity >= item.stock){
            alert("Not enough stock available.");
            return;
        }

        existing.quantity++;

    }else{

        cart.push({

            id: item.id,
            quantity: 1

        });

    }

    refresh();

}

// -------------------------------
// Increase Quantity
// -------------------------------

function increaseCart(id){

    const cartItem = cart.find(c => c.id === id);
    const item = items.find(i => i.id === id);

    if(!cartItem || !item) return;

    if(cartItem.quantity < item.stock){

        cartItem.quantity++;

        refresh();

    }

}

// -------------------------------
// Decrease Quantity
// -------------------------------

function decreaseCart(id){

    const cartItem = cart.find(c => c.id === id);

    if(!cartItem) return;

    cartItem.quantity--;

    if(cartItem.quantity <= 0){

        cart = cart.filter(c => c.id !== id);

    }

    refresh();

}

// -------------------------------
// Remove From Cart
// -------------------------------

function removeFromCart(id){

    cart = cart.filter(c => c.id !== id);

    refresh();

}

// -------------------------------
// Render Cart
// -------------------------------

function renderCart(){

    cartItems.innerHTML = "";

    let total = 0;

    cart.forEach(cartItem=>{

        const item = items.find(i => i.id === cartItem.id);

        if(!item) return;

        total += item.price * cartItem.quantity;

        const row = document.createElement("div");
        row.className = "cartItem";

        const text = document.createElement("div");

        text.innerHTML = `
            <strong>${item.name}</strong><br>
            Qty: ${cartItem.quantity}<br>
            ${formatMoney(item.price * cartItem.quantity)}
        `;

        const buttons = document.createElement("div");
        buttons.className = "cartButtons";

        const plus = document.createElement("button");
        plus.textContent = "+";
        plus.onclick = ()=>increaseCart(item.id);

        const minus = document.createElement("button");
        minus.textContent = "-";
        minus.onclick = ()=>decreaseCart(item.id);

        const remove = document.createElement("button");
        remove.textContent = "X";
        remove.className = "deleteBtn";
        remove.onclick = ()=>removeFromCart(item.id);

        buttons.appendChild(plus);
        buttons.appendChild(minus);
        buttons.appendChild(remove);

        row.appendChild(text);
        row.appendChild(buttons);

        cartItems.appendChild(row);

    });

    cartTotal.textContent =
        "Total: " + formatMoney(total);

}

// ===============================
// Complete Sale
// ===============================

completeSaleBtn.addEventListener("click", completeSale);

function completeSale(){

    if(cart.length === 0){

        alert("Your cart is empty.");

        return;

    }

    for(const cartItem of cart){

        const item = items.find(i => i.id === cartItem.id);

        if(!item) continue;

        if(cartItem.quantity > item.stock){

            alert(item.name + " doesn't have enough stock.");

            return;

        }

    }

    for(const cartItem of cart){

        const item = items.find(i => i.id === cartItem.id);

        if(item){

            item.stock -= cartItem.quantity;

        }

    }

    alert("Sale Complete!");

    cart = [];

    refresh();

}

// ===============================
// Clear Cart
// ===============================

clearCartBtn.addEventListener("click", ()=>{

    if(cart.length === 0){

        return;

    }

    if(confirm("Clear the shopping cart?")){

        cart = [];

        refresh();

    }

});