let token = "";
const API = "http://YOUR_EC2_IP:5000";

function register() {
  fetch(API + "/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: user.value, password: pass.value })
  });
}

function login() {
  fetch(API + "/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username: user.value, password: pass.value })
  })
  .then(r => r.json())
  .then(d => token = d.token);
}

function add(type) {
  fetch(API + "/record", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": token
    },
    body: JSON.stringify({
      type,
      amount: Number(amount.value),
      month: month.value
    })
  }).then(load);
}

function load() {
  fetch(API + `/summary/${month.value}`, {
    headers: { "Authorization": token }
  })
  .then(r => r.json())
  .then(d => {
    result.innerText = `Income: ${d.income} | Expense: ${d.expense} | Balance: ${d.balance}`;
    new Chart(chart, {
      type: "bar",
      data: {
        labels: ["Income", "Expense"],
        datasets: [{ data: [d.income, d.expense] }]
      }
    });
  });
}
