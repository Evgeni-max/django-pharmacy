// OOP: Клиенты банка
document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('bank-clients-root');
  if (!root) return;
  const form = root.querySelector('form');
  const listEl = document.getElementById('bank-clients-list');
  const resultEl = document.getElementById('bank-clients-result');

  // Вариант 1: прототипное наследование
  function ClientBase(lastName, firstName, middleName) {
    this.lastName = lastName;
    this.firstName = firstName;
    this.middleName = middleName;
  }
  ClientBase.prototype.getFullName = function () {
    return `${this.lastName} ${this.firstName} ${this.middleName}`;
  };

  function BankClient(lastName, firstName, middleName, account, amount) {
    ClientBase.call(this, lastName, firstName, middleName);
    this.account = account;
    this.amount = amount;
  }
  BankClient.prototype = Object.create(ClientBase.prototype);
  BankClient.prototype.constructor = BankClient;

  BankClient.prototype.getKey = function () {
    return this.getFullName();
  };

  // Вариант 2: class / extends
  class ClientBaseClass {
    constructor(lastName, firstName, middleName) {
      this.lastName = lastName;
      this.firstName = firstName;
      this.middleName = middleName;
    }
    get fullName() {
      return `${this.lastName} ${this.firstName} ${this.middleName}`;
    }
    set fullName(v) {
      const parts = v.split(' ');
      [this.lastName, this.firstName, this.middleName] = parts;
    }
  }

  class BankClientClass extends ClientBaseClass {
    constructor(lastName, firstName, middleName, account, amount) {
      super(lastName, firstName, middleName);
      this.account = account;
      this.amount = amount;
    }
  }

  const clientsProto = [];
  const clientsClass = [];

  function renderLists() {
    listEl.innerHTML = '';
    const ul1 = document.createElement('ul');
    ul1.innerHTML = '<h4>Прототипное наследование</h4>';
    clientsProto.forEach((c) => {
      const li = document.createElement('li');
      li.textContent = `${c.getFullName()} — счёт ${c.account}, вклад ${c.amount}`;
      ul1.appendChild(li);
    });
    const ul2 = document.createElement('ul');
    ul2.innerHTML = '<h4>class / extends</h4>';
    clientsClass.forEach((c) => {
      const li = document.createElement('li');
      li.textContent = `${c.fullName} — счёт ${c.account}, вклад ${c.amount}`;
      ul2.appendChild(li);
    });
    listEl.appendChild(ul1);
    listEl.appendChild(ul2);
  }

  function calculateResult() {
    const map = new Map();
    clientsClass.forEach((c) => {
      const key = c.fullName;
      const prev = map.get(key) || 0;
      map.set(key, prev + Number(c.amount));
    });
    const multiple = Array.from(map.entries()).filter(
      ([_, total]) => total > 0
    );
    if (multiple.length === 0) {
      resultEl.textContent =
        'Нет клиентов с несколькими счетами (по введённым данным).';
      return;
    }
    resultEl.innerHTML =
      '<h4>Клиенты с несколькими счетами и общей суммой вкладов:</h4>';
    const ul = document.createElement('ul');
    multiple.forEach(([name, total]) => {
      const li = document.createElement('li');
      li.textContent = `${name}: общая сумма вкладов ${total.toFixed(2)}`;
      ul.appendChild(li);
    });
    resultEl.appendChild(ul);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const lastName = form.last_name.value.trim();
    const firstName = form.first_name.value.trim();
    const middleName = form.middle_name.value.trim();
    const account = form.account.value.trim();
    const amount = parseFloat(form.amount.value);
    if (!lastName || !firstName || !account || isNaN(amount)) return;

    const c1 = new BankClient(lastName, firstName, middleName, account, amount);
    const c2 = new BankClientClass(
      lastName,
      firstName,
      middleName,
      account,
      amount
    );
    clientsProto.push(c1);
    clientsClass.push(c2);
    renderLists();
    calculateResult();
    form.reset();
  });
});

