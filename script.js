// ======================================
// PERSONAL EXPENSE TRACKER
// ======================================

// Get HTML elements

const form = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const balanceDisplay = document.getElementById("balance");
const incomeDisplay = document.getElementById("income");
const expenseDisplay = document.getElementById("expense");

const transactionList = document.getElementById("transaction-list");
const searchInput = document.getElementById("search");
const filterInput = document.getElementById("filter");
const breakdown = document.getElementById("category-breakdown");

// Load saved transactions

let transactions = [];

try {
    const savedData = JSON.parse(
        localStorage.getItem("transactions") || "[]"
    );

    if (Array.isArray(savedData)) {
        transactions = savedData.filter(item =>
            item &&
            typeof item.description === "string" &&
            Number.isFinite(item.amount) &&
            item.amount > 0 &&
            ["income", "expense"].includes(item.type)
        );
    }
} catch (error) {
    console.error("Unable to load saved transactions:", error);
}

// Set today's date as default

dateInput.value = new Date().toISOString().split("T")[0];

// Save transactions in LocalStorage

function saveTransactions() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );
}

// Format currency

function formatCurrency(amount) {
    return "₹" + amount.toFixed(2);
}

// Add a new transaction

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const description = descriptionInput.value.trim();
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    if (
        !description ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !date
    ) {
        alert("Please enter valid transaction details.");
        return;
    }

    const transaction = {
        id: Date.now().toString() + Math.random().toString(36).slice(2),
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: date
    };

    transactions.push(transaction);

    saveTransactions();

    form.reset();

    dateInput.value = new Date().toISOString().split("T")[0];

    updateDashboard();

});

// Calculate income, expenses and balance

function updateDashboard() {

    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((sum, item) => sum + item.amount, 0);

    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((sum, item) => sum + item.amount, 0);

    const balance = totalIncome - totalExpense;

    balanceDisplay.textContent = formatCurrency(balance);
    incomeDisplay.textContent = formatCurrency(totalIncome);
    expenseDisplay.textContent = formatCurrency(totalExpense);

    displayTransactions();
    displayBreakdown();

}

// Display transaction history

function displayTransactions() {

    transactionList.replaceChildren();

    const searchText = searchInput.value.toLowerCase();

    const selectedFilter = filterInput.value;

    const filteredTransactions = transactions.filter(item => {

        const matchesSearch =
            item.description.toLowerCase().includes(searchText) ||
            item.category.toLowerCase().includes(searchText);

        const matchesFilter =
            selectedFilter === "all" ||
            item.type === selectedFilter;

        return matchesSearch && matchesFilter;

    });

    // Sort newest transactions first

    filteredTransactions.sort((a, b) =>
        b.date.localeCompare(a.date) ||
        b.id.localeCompare(a.id)
    );

    if (filteredTransactions.length === 0) {

        const emptyMessage = document.createElement("li");
        emptyMessage.className = "empty";
        emptyMessage.textContent = "No transactions found.";

        transactionList.appendChild(emptyMessage);
        return;

    }

    filteredTransactions.forEach(item => {

        const li = document.createElement("li");
        li.className = "transaction";

        const info = document.createElement("div");
        info.className = "transaction-info";

        const title = document.createElement("strong");
        title.textContent = item.description;

        const details = document.createElement("p");
        details.textContent =
            item.category + " | " + item.date;

        info.appendChild(title);
        info.appendChild(details);

        const rightSide = document.createElement("div");

        const amount = document.createElement("span");

        amount.className =
            "transaction-amount " +
            (item.type === "income" ? "positive" : "negative");

        amount.textContent =
            (item.type === "income" ? "+" : "-") +
            formatCurrency(item.amount);

        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(item.id);
        });

        rightSide.appendChild(amount);
        rightSide.appendChild(deleteButton);

        li.appendChild(info);
        li.appendChild(rightSide);

        transactionList.appendChild(li);

    });

}

// Delete a transaction

function deleteTransaction(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this transaction?"
    );

    if (!confirmDelete) return;

    transactions = transactions.filter(
        item => item.id !== id
    );

    saveTransactions();

    updateDashboard();

}

// Display category-wise expense breakdown

function displayBreakdown() {

    breakdown.replaceChildren();

    const expenses = transactions.filter(
        item => item.type === "expense"
    );

    const total = expenses.reduce(
        (sum, item) => sum + item.amount,
        0
    );

    if (expenses.length === 0) {

        const message = document.createElement("p");
        message.className = "empty";
        message.textContent = "No expenses recorded yet.";

        breakdown.appendChild(message);
        return;

    }

    const categoryTotals = {};

    expenses.forEach(item => {

        if (!categoryTotals[item.category]) {
            categoryTotals[item.category] = 0;
        }

        categoryTotals[item.category] += item.amount;

    });

    Object.entries(categoryTotals).forEach(([category, amount]) => {

        const percentage = (amount / total) * 100;

        const row = document.createElement("div");
        row.className = "category-row";

        const label = document.createElement("div");
        label.className = "category-label";

        const name = document.createElement("span");
        name.textContent = category;

        const value = document.createElement("span");
        value.textContent = formatCurrency(amount);

        label.appendChild(name);
        label.appendChild(value);

        const progress = document.createElement("div");
        progress.className = "progress";

        const fill = document.createElement("div");
        fill.className = "progress-fill";
        fill.style.width = percentage + "%";

        progress.appendChild(fill);

        row.appendChild(label);
        row.appendChild(progress);

        breakdown.appendChild(row);

    });

}

// Search transactions

searchInput.addEventListener("input", displayTransactions);

// Filter transactions

filterInput.addEventListener("change", displayTransactions);

// Initial dashboard update

updateDashboard();
