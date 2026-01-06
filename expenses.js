import { db, auth } from "./firebase.js";
import {
  collection, addDoc, getDocs,
  deleteDoc, updateDoc, doc,
  query, where
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

let pieChart, barChart;

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("expenseForm");
  const list = document.getElementById("expenseList");
  const monthFilter = document.getElementById("monthFilter");
  const pieChartEl = document.getElementById("pieChart");
  const barChartEl = document.getElementById("barChart");

  async function loadExpenses() {
    if (!auth.currentUser) return;

    list.innerHTML = "";
    let total = 0, count = 0;
    let categories = {};

    const q = query(
      collection(db, "expenses"),
      where("uid", "==", auth.currentUser.uid)
    );

    const snapshot = await getDocs(q);

    snapshot.forEach(d => {
      const e = d.data();
      const month = new Date(e.date).getMonth();

      if (monthFilter.value !== "all" &&
          month.toString() !== monthFilter.value) return;

      total += e.amount;
      count++;
      categories[e.category] = (categories[e.category] || 0) + e.amount;

      list.innerHTML += `
        <div class="flex justify-between bg-[#020617] p-3 rounded border border-slate-700">
          <div>
            <p class="font-medium">${e.category}</p>
            <p class="text-sm text-gray-400">${e.note || ""}</p>
          </div>
          <div class="flex gap-3 items-center">
            <p class="text-teal-400 font-bold">₹${e.amount}</p>
            <button onclick="editExpense('${d.id}','${e.amount}','${e.category}','${e.date}','${e.note || ""}')">✏️</button>
            <button onclick="deleteExpense('${d.id}')">🗑</button>
          </div>
        </div>
      `;
    });

    document.getElementById("totalSpent").innerText = `₹${total}`;
    document.getElementById("expenseCount").innerText = count;

    const top = Object.entries(categories).sort((a,b)=>b[1]-a[1])[0];
    document.getElementById("topCategory").innerText = top ? top[0] : "-";

    drawCharts(categories);
  }

  form.onsubmit = async e => {
    e.preventDefault();
    await addDoc(collection(db, "expenses"), {
      uid: auth.currentUser.uid,
      amount: Number(amount.value),
      category: category.value,
      date: date.value,
      note: note.value
    });
    form.reset();
    loadExpenses();
  };

  window.deleteExpense = async id => {
    await deleteDoc(doc(db, "expenses", id));
    loadExpenses();
  };

  window.editExpense = (id, amount, category, date, note) => {
    amount.value = amount;
    category.value = category;
    date.value = date;
    note.value = note;

    form.onsubmit = async e => {
      e.preventDefault();
      await updateDoc(doc(db, "expenses", id), {
        amount: Number(amount.value),
        category: category.value,
        date: date.value,
        note: note.value
      });
      form.reset();
      loadExpenses();
    };
  };

  auth.onAuthStateChanged(loadExpenses);
  monthFilter.onchange = loadExpenses;

  function drawCharts(categories) {
    pieChart?.destroy();
    barChart?.destroy();

    const labels = Object.keys(categories);
    const data = Object.values(categories);

    pieChart = new Chart(pieChartEl, {
      type: "pie",
      data: {
        labels,
        datasets: [{
          data,
          backgroundColor: [
            "#14b8a6",
            "#8b5cf6",
            "#22c55e",
            "#f97316",
            "#0ea5e9",
            "#e879f9"
          ]
        }]
      },
      options: {
        plugins: { legend: { position: "bottom" } }
      }
    });

    barChart = new Chart(barChartEl, {
      type: "bar",
      data: {
        labels,
        datasets: [{
          label: "Amount ₹",
          data,
          backgroundColor: "#14b8a6"
        }]
      },
      options: {
        plugins: { legend: { display: false } }
      }
    });
  }
});
