import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js";
import { getDatabase, ref, onValue, set, remove, query, orderByKey, limitToLast, onChildAdded, endAt, get } from "https://www.gstatic.com/firebasejs/11.6.0/firebase-database.js";
import { createTemperatureChart, createHumidityChart, createPressureChart } from "./charts-definition.js";
import { createTemperatureGauge, createHumidityGauge } from "./gauges-definition.js";

// THAY THẾ BẰNG CẤU HÌNH FIREBASE CỦA BẠN
const firebaseConfig = {
  apiKey: "REPLACE_WITH_YOUR_Firebase_CONFIGURATION",
  authDomain: "REPLACE_WITH_YOUR_Firebase_CONFIGURATION",
  databaseURL: "REPLACE_WITH_YOUR_Firebase_CONFIGURATION",
  projectId: "REPLACE_WITH_YOUR_Firebase_CONFIGURATION",
  storageBucket: "REPLACE_WITH_YOUR_Firebase_CONFIGURATION",
  messagingSenderId: "REPLACE_WITH_YOUR_Firebase_CONFIGURATION",
  appId: "REPLACE_WITH_YOUR_Firebase_CONFIGURATION"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const database = getDatabase(app);

export { auth };

const epochToJsDate = (epochTime) => new Date(epochTime * 1000);

const epochToDateTime = (epochTime) => {
  if (!epochTime) return 'N/A';
  const date = epochToJsDate(epochTime);
  return `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`;
};

const formatReading = (value) => (typeof value === 'number' ? value.toFixed(2) : 'N/A');

const plotValues = (chart, timestamp, value) => {
  if (!timestamp || typeof value !== 'number') return;
  const x = epochToJsDate(timestamp).getTime();
  const y = Number(value);
  const shift = chart.series[0].data.length > 40;
  chart.series[0].addPoint([x, y], true, shift, true);
};

const loginElement = document.querySelector('#login-form');
const contentElement = document.querySelector('#content-sign-in');
const userDetailsElement = document.querySelector('#user-details');
const authBarElement = document.querySelector('#authentication-bar');
const deleteButtonElement = document.getElementById('delete-button');
const deleteModalElement = document.getElementById('delete-modal');
const deleteDataFormElement = document.querySelector('#delete-data-form');
const viewDataButtonElement = document.getElementById('view-data-button');
const hideDataButtonElement = document.getElementById('hide-data-button');
const tableContainerElement = document.querySelector('#table-container');
const chartsRangeInputElement = document.getElementById('charts-range');
const loadDataButtonElement = document.getElementById('load-data');
const cardsCheckboxElement = document.querySelector('input[name=cards-checkbox]');
const gaugesCheckboxElement = document.querySelector('input[name=gauges-checkbox]');
const chartsCheckboxElement = document.querySelector('input[name=charts-checkbox]');
const cardsReadingsElement = document.querySelector('#cards-div');
const gaugesReadingsElement = document.querySelector('#gauges-div');
const chartsDivElement = document.querySelector('#charts-div');
const tempElement = document.getElementById('temp');
const humElement = document.getElementById('hum');
const presElement = document.getElementById('pres');
const updateElement = document.getElementById('lastUpdate');

let chartT, chartH, chartP;
let gaugeT, gaugeH;

const setupUI = (user) => {
  if (user) {
    loginElement.style.display = 'none';
    contentElement.style.display = 'block';
    authBarElement.style.display = 'block';
    userDetailsElement.style.display = 'block';
    userDetailsElement.innerHTML = user.email;

    const uid = user.uid;
    const dbPath = `UsersData/${uid}/readings`;
    const chartPath = `UsersData/${uid}/charts/range`;

    const dbRef = ref(database, dbPath);
    const chartRef = ref(database, chartPath);

    gaugeT = createTemperatureGauge();
    gaugeH = createHumidityGauge();
    gaugeT.draw();
    gaugeH.draw();

    onValue(chartRef, (snapshot) => {
      const rawValue = snapshot.val();
      const chartRange = Number.isInteger(Number(rawValue)) && Number(rawValue) > 0 ? Number(rawValue) : 100;

      if (chartT) chartT.destroy();
      if (chartH) chartH.destroy();
      if (chartP) chartP.destroy();

      chartT = createTemperatureChart();
      chartH = createHumidityChart();
      chartP = createPressureChart();

      const readingsQuery = query(dbRef, orderByKey(), limitToLast(chartRange));
      onChildAdded(readingsQuery, (snapshot) => {
        const data = snapshot.val();
        if (data && typeof data === 'object') {
          const { temperature, humidity, pressure, timestamp } = data;
          plotValues(chartT, timestamp, temperature);
          plotValues(chartH, timestamp, humidity);
          plotValues(chartP, timestamp, pressure);
        }
      });
    });

    chartsRangeInputElement.addEventListener('change', () => {
      const newValue = Number(chartsRangeInputElement.value);
      if (Number.isInteger(newValue) && newValue > 0) {
        set(chartRef, newValue);
      } else {
        chartsRangeInputElement.value = '';
      }
    });

    cardsCheckboxElement.addEventListener('change', () => {
      cardsReadingsElement.style.display = cardsCheckboxElement.checked ? 'block' : 'none';
    });

    gaugesCheckboxElement.addEventListener('change', () => {
      gaugesReadingsElement.style.display = gaugesCheckboxElement.checked ? 'block' : 'none';
    });

    chartsCheckboxElement.addEventListener('change', () => {
      chartsDivElement.style.display = chartsCheckboxElement.checked ? 'block' : 'none';
    });

    const lastReadingQuery = query(dbRef, orderByKey(), limitToLast(1));
    onChildAdded(lastReadingQuery, (snapshot) => {
      const data = snapshot.val();
      if (data && typeof data === 'object') {
        const { temperature, humidity, pressure, timestamp } = data;
        tempElement.innerHTML = formatReading(temperature);
        humElement.innerHTML = formatReading(humidity);
        presElement.innerHTML = formatReading(pressure);
        updateElement.innerHTML = epochToDateTime(timestamp);
      } else {
        tempElement.innerHTML = 'N/A';
        humElement.innerHTML = 'N/A';
        presElement.innerHTML = 'N/A';
        updateElement.innerHTML = 'N/A';
      }
    });

    onChildAdded(lastReadingQuery, (snapshot) => {
      const data = snapshot.val();
      if (data && typeof data === 'object') {
        const { temperature, humidity, timestamp } = data;
        gaugeT.value = typeof temperature === 'number' ? temperature : 0;
        gaugeH.value = typeof humidity === 'number' ? humidity : 0;
        updateElement.innerHTML = epochToDateTime(timestamp);
      }
    });

    deleteButtonElement.addEventListener('click', (e) => {
      e.preventDefault();
      deleteModalElement.style.display = 'block';
    });

    deleteDataFormElement.addEventListener('submit', (e) => {
      e.preventDefault();
      remove(dbRef);
      deleteModalElement.style.display = 'none';
      tempElement.innerHTML = 'N/A';
      humElement.innerHTML = 'N/A';
      presElement.innerHTML = 'N/A';
      updateElement.innerHTML = 'N/A';
      gaugeT.value = 0;
      gaugeH.value = 0;
    });

    let lastReadingTimestamp;
    const createTable = () => {
      const tableQuery = query(dbRef, orderByKey(), limitToLast(100));
      let firstRun = true;
      onChildAdded(tableQuery, (snapshot) => {
        const data = snapshot.val();
        if (data && typeof data === 'object') {
          const { temperature, humidity, pressure, timestamp } = data;
          const content = `<tr><td>${epochToDateTime(timestamp)}</td><td>${formatReading(temperature)}</td><td>${formatReading(humidity)}</td><td>${formatReading(pressure)}</td></tr>`;
          $('#tbody').prepend(content);
          if (firstRun && timestamp) {
            lastReadingTimestamp = timestamp;
            firstRun = false;
          }
        }
      });
    };

    const appendToTable = async () => {
      const tableQuery = query(dbRef, orderByKey(), limitToLast(100), endAt(String(lastReadingTimestamp)));
      const snapshot = await get(tableQuery);
      const dataList = [];
      snapshot.forEach((child) => {
        const data = child.val();
        if (data && typeof data === 'object') {
          dataList.push(data);
        }
      });
      if (dataList.length > 0) {
        lastReadingTimestamp = dataList[0].timestamp;
        const reversedList = dataList.reverse();
        reversedList.forEach((element, index) => {
          if (index === 0) return;
          const { temperature, humidity, pressure, timestamp } = element;
          const content = `<tr><td>${epochToDateTime(timestamp)}</td><td>${formatReading(temperature)}</td><td>${formatReading(humidity)}</td><td>${formatReading(pressure)}</td></tr>`;
          $('#tbody').append(content);
        });
      }
    };

    viewDataButtonElement.addEventListener('click', () => {
      tableContainerElement.style.display = 'block';
      viewDataButtonElement.style.display = 'none';
      hideDataButtonElement.style.display = 'inline-block';
      loadDataButtonElement.style.display = 'inline-block';
      createTable();
    });

    loadDataButtonElement.addEventListener('click', appendToTable);

    hideDataButtonElement.addEventListener('click', () => {
      tableContainerElement.style.display = 'none';
      viewDataButtonElement.style.display = 'inline-block';
      hideDataButtonElement.style.display = 'none';
      loadDataButtonElement.style.display = 'none';
    });

    get(chartRef).then((snapshot) => {
      if (!snapshot.exists()) {
        set(chartRef, 100);
      }
    });
  } else {
    loginElement.style.display = 'block';
    authBarElement.style.display = 'none';
    userDetailsElement.style.display = 'none';
    contentElement.style.display = 'none';
    if (gaugeT) gaugeT.destroy();
    if (gaugeH) gaugeH.destroy();
    gaugeT = null;
    gaugeH = null;
  }
};

window.setupUI = setupUI;