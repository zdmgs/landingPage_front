// v0.15
var COUNTRIES = "afghanistan,aland islands,albania,algeria,american samoa,andorra,angola,anguilla,antarctica,antigua and barbuda,argentina,armenia,aruba,australia,austria,azerbaijan,bahamas,bahrain,bangladesh,barbados,belarus,belgium,belize,benin,bermuda,bhutan,bolivia,bosnia and herzegovina,botswana,bouvet island,brazil,british indian ocean territory,british virgin islands,brunei,bulgaria,burkina faso,burundi,cabo verde,cambodia,cameroon,canada,caribbean netherlands,cayman islands,central african republic,chad,chile,china,christmas island,cocos islands,colombia,comoros,congo,cook islands,costa rica,croatia,cuba,curacao,cyprus,czechia,democratic republic of the congo,denmark,djibouti,dominica,dominican republic,ecuador,egypt,el salvador,england,equatorial guinea,eritrea,estonia,eswatini,ethiopia,falkland islands,faroe islands,fiji,finland,france,french guiana,french polynesia,french southern territories,gabon,gambia,georgia,germany,ghana,gibraltar,greece,greenland,grenada,guadeloupe,guam,guatemala,guernsey,guinea,guinea-bissau,guyana,haiti,heard island and mcdonald islands,honduras,hong kong,hungary,iceland,india,indonesia,iran,iraq,ireland,isle of man,israel,italy,ivory coast,jamaica,japan,jersey,jordan,kazakhstan,kenya,kiribati,kosovo,kuwait,kyrgyzstan,laos,latvia,lebanon,lesotho,liberia,libya,liechtenstein,lithuania,luxembourg,macau,madagascar,malawi,malaysia,maldives,mali,malta,marshall islands,martinique,mauritania,mauritius,mayotte,mexico,micronesia,moldova,monaco,mongolia,montenegro,montserrat,morocco,mozambique,myanmar,namibia,nauru,nepal,netherlands,new caledonia,new zealand,nicaragua,niger,nigeria,niue,norfolk island,north korea,north macedonia,northern ireland,northern mariana islands,norway,oman,pakistan,palau,palestine,panama,papua new guinea,paraguay,peru,philippines,pitcairn islands,poland,portugal,puerto rico,qatar,reunion,romania,russia,rwanda,saint barthelemy,saint helena,saint kitts and nevis,saint lucia,saint martin,saint pierre and miquelon,saint vincent and the grenadines,samoa,san marino,sao tome and principe,saudi arabia,scotland,senegal,serbia,seychelles,sierra leone,singapore,sint maarten,slovakia,slovenia,solomon islands,somalia,south africa,south georgia and the south sandwich islands,south korea,south sudan,spain,sri lanka,sudan,suriname,svalbard and jan mayen,sweden,switzerland,syria,taiwan,tajikistan,tanzania,thailand,timor-leste,togo,tokelau,tonga,trinidad and tobago,tunisia,turkey,turkmenistan,turks and caicos islands,tuvalu,uganda,ukraine,united arab emirates,united states,united states minor outlying islands,uruguay,us virgin islands,uzbekistan,vanuatu,vatican city,venezuela,vietnam,wales,wallis and futuna,western sahara,yemen,zambia,zimbabwe".split(",");
var CURRENCIES = ["usd", "eur", "gbp", "brl"].concat("aed,afn,all,amd,aoa,ars,aud,awg,azn,bam,bbd,bdt,bgn,bhd,bif,bmd,bnd,bob,bsd,btn,bwp,byn,bzd,cad,cdf,chf,clp,cny,cop,crc,cup,cve,czk,djf,dkk,dop,dzd,egp,ern,etb,fjd,fkp,gel,ghs,gip,gmd,gnf,gtq,gyd,hkd,hnl,htg,huf,idr,ils,inr,iqd,irr,isk,jmd,jod,jpy,kes,kgs,khr,kmf,kpw,krw,kwd,kyd,kzt,lak,lbp,lkr,lrd,lsl,lyd,mad,mdl,mga,mkd,mmk,mnt,mop,mru,mur,mvr,mwk,mxn,myr,mzn,nad,ngn,nio,nok,npr,nzd,omr,pab,pen,pgk,php,pkr,pln,pyg,qar,ron,rsd,rub,rwf,sar,sbd,scr,sdg,sek,sgd,shp,sle,sll,sos,srd,ssp,stn,svc,syp,szl,thb,tjs,tmt,tnd,top,try,ttd,twd,tzs,uah,ugx,uyu,uzs,ves,vnd,vuv,wst,xaf,xcd,xcg,xof,xpf,yer,zar,zmw,zwg".split(","));
var FIXED = ["usd", "eur", "gbp", "brl"];
var CATEGORIES = ["experiência", "comunicação", "transporte", "hospedagem", "alimentação", "saúde", "compras", "saques"];
var editingId = null;
var editingExpenseId = null;

var loginScreen = document.querySelector("#login-screen");
var appScreen = document.querySelector("#app-screen");
var loginForm = document.querySelector("#login-form");
var loginError = document.querySelector("#login-error");
var loggedIn = document.querySelector("#logged-in");
var network = document.querySelector("#network");
var logoutButton = document.querySelector("#logout");
var passwordButton = document.querySelector("#open-password");
var passwordForm = document.querySelector("#password-form");
var passwordError = document.querySelector("#password-error");
var activeTrip = document.querySelector("#active-trip");
var tripCurrencies = document.querySelector("#trip-currencies");
var queueStatus = document.querySelector("#queue-status");
var tripActions = document.querySelector("#trip-actions");
var tripList = document.querySelector("#trip-list");
var tripForm = document.querySelector("#trip-form");
var formTitle = document.querySelector("#form-title");
var citiesBox = document.querySelector("#cities");
var tripError = document.querySelector("#trip-error");
var menu = document.querySelector("#menu");
var tabs = document.querySelector("#tabs");
var tripTotalsBox = document.querySelector("#trip-totals");
var currentPage = "register";
var cityTabId = "";
var screenTrip = null;
var screenExpenses = [];
var expenseForm = document.querySelector("#expense-form");
var expenseError = document.querySelector("#expense-error");
var expenseCount = document.querySelector("#expense-count");
var expenseList = document.querySelector("#expense-list");
var expenseTotals = document.querySelector("#totals");
var saveExpenseButton = document.querySelector("#save-expense");
var cancelExpenseButton = document.querySelector("#cancel-expense");
var confirmOverlay = document.querySelector("#confirm-overlay");
var confirmText = document.querySelector("#confirm-text");
var confirmOk = document.querySelector("#confirm-ok");
var confirmCancel = document.querySelector("#confirm-cancel");

function clean(text) {
  return String(text).replace(/[<>]/g, "").replace(/"/g, "'");
}

function confirmBox(text) {
  return new Promise(function (resolve) {
    function finish(answer) {
      confirmOverlay.hidden = true;
      confirmOk.removeEventListener("click", yes);
      confirmCancel.removeEventListener("click", no);
      resolve(answer);
    }
    function yes() { finish(true); }
    function no() { finish(false); }
    confirmText.textContent = text;
    confirmOk.addEventListener("click", yes);
    confirmCancel.addEventListener("click", no);
    confirmOverlay.hidden = false;
    confirmCancel.focus();
  });
}

function alertBox(text) {
  var okLabel = confirmOk.textContent;
  confirmCancel.hidden = true;
  confirmOk.textContent = "ok";
  return confirmBox(text).then(function () {
    confirmCancel.hidden = false;
    confirmOk.textContent = okLabel;
  });
}

var popupChain = Promise.resolve();

function popupMessage(text) {
  popupChain = popupChain.then(function () {
    return new Promise(function (resolve) {
      function tryNow() {
        if (confirmOverlay.hidden) alertBox(text).then(resolve);
        else setTimeout(tryNow, 200);
      }
      tryNow();
    });
  });
}

Array.prototype.forEach.call(document.querySelectorAll(".error"), function (element) {
  new MutationObserver(function () {
    var text = element.textContent.trim();
    if (!text || /…$/.test(text) || text === "editing an expense") return;
    element.textContent = "";
    popupMessage(text);
  }).observe(element, { childList: true, characterData: true, subtree: true });
});

function placeMenuFill() {
  menu.style.transform = "";
  var gap = document.documentElement.clientHeight - menu.getBoundingClientRect().bottom;
  if (gap > 0) menu.style.transform = "translateY(" + gap + "px)";
}

function placeMenuFillSoon() {
  placeMenuFill();
  [100, 300, 600].forEach(function (ms) { setTimeout(placeMenuFill, ms); });
}

window.addEventListener("resize", placeMenuFill);
window.addEventListener("scroll", placeMenuFill);
document.addEventListener("focusin", placeMenuFillSoon);
document.addEventListener("focusout", placeMenuFillSoon);
if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", placeMenuFill);
  window.visualViewport.addEventListener("scroll", placeMenuFill);
}
placeMenuFill();

function showNetwork() {
  network.textContent = navigator.onLine ? "network: online" : "network: offline";
  network.className = navigator.onLine ? "online" : "offline";
}

function showLogin(text) {
  activeTrip.textContent = "";
  loginScreen.hidden = false;
  appScreen.hidden = true;
  loginError.textContent = text || "";
}

function showPage(name) {
  var changed = name !== currentPage;
  currentPage = name;
  ["register", "expenses", "trip", "settings"].forEach(function (p) {
    document.querySelector("#page-" + p).hidden = p !== name;
  });
  Array.prototype.forEach.call(menu.querySelectorAll("button"), function (button) {
    var active = button.dataset.page === name;
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  if (changed) window.scrollTo(0, 0);
}

Array.prototype.forEach.call(menu.querySelectorAll("button"), function (button) {
  button.addEventListener("click", function () {
    showPage(button.dataset.page);
  });
});

function showApp(session) {
  currentPage = "register";
  loginScreen.hidden = true;
  appScreen.hidden = false;
  loggedIn.textContent = "signed in as " + session.user;
  showNetwork();
  updateInstallNotice();
  requestPersistence(false);
  return prepareTrip();
}

function failureText(error) {
  if (!navigator.onLine) return "no network. sign in once with internet.";
  if (error && error.message === "missing script url") return "paste the script url in config.js";
  return "could not reach the script";
}

function options(items, selected) {
  var html = "<option value=\"\">choose</option>";
  items.forEach(function (item) {
    html += "<option value=\"" + item + "\"" + (item === selected ? " selected" : "") + ">" + item + "</option>";
  });
  return html;
}

function currenciesOf(trip) {
  var all = FIXED.slice();
  (trip.cities || []).forEach(function (city) {
    if (all.indexOf(city.currency) === -1) all.push(city.currency);
  });
  return all;
}

function cityLabel(city) {
  return city.name + ", " + city.country;
}

function today() {
  var d = new Date();
  var month = String(d.getMonth() + 1).padStart(2, "0");
  var day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + month + "-" + day;
}

function normalizeAmount(text) {
  var plain = String(text || "").trim().replace(/\s/g, "");
  if (!plain || plain === "," || plain === ".") return { error: "enter the amount" };
  if (plain.indexOf("-") !== -1) return { error: "the amount cannot be negative" };
  if (plain.indexOf(".") !== -1 && plain.indexOf(",") !== -1) return { error: "use only a dot or only a comma" };
  var parts = plain.split(/[.,]/);
  if (parts.length > 2) return { error: "use only one separator" };
  if (parts[0] === "") parts[0] = "0";
  if (!/^\d+$/.test(parts[0]) || (parts[1] && !/^\d+$/.test(parts[1]))) return { error: "invalid amount" };
  if (parts[1] && parts[1].length > 2) return { error: "at most two decimal places" };
  var whole = parts[0].replace(/^0+(?=\d)/, "");
  if (whole.length > 25) return { error: "the amount is too large. maximum is 9999999999999999999999999,99" };
  return { value: whole + "," + (parts[1] || "").padEnd(2, "0") };
}

function updateQueue() {
  return list("queue").then(function (items) {
    queueStatus.textContent = "changes only on this device: " + items.length;
  });
}

function activeTripId() {
  return localStorage.getItem("norbertinho-active-trip") || "";
}

function setActive(id) {
  if (id) localStorage.setItem("norbertinho-active-trip", id);
  else localStorage.removeItem("norbertinho-active-trip");
}

function liveTrips(items) {
  return items.filter(function (item) { return !item.deletedAt; });
}

function liveExpenses(items, tripId) {
  return items.filter(function (item) {
    return !item.deletedAt && item.tripId === tripId;
  });
}

function leaveEditing() {
  editingExpenseId = null;
  expenseForm.classList.remove("editing");
  saveExpenseButton.textContent = "save expense";
  cancelExpenseButton.hidden = true;
}

function cents(amount) {
  var p = String(amount).split(",");
  return BigInt(p[0]) * BigInt(100) + BigInt(p[1] || "0");
}

function formatCents(total) {
  var whole = total / BigInt(100);
  var rest = String(total % BigInt(100)).padStart(2, "0");
  return String(whole).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "," + rest;
}

function brDate(iso) {
  var p = String(iso).split("-");
  return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : iso;
}

function writeTotals(box, title, totals) {
  box.innerHTML = "";
  var currencies = Object.keys(totals).sort();
  if (!currencies.length) return;
  var t = document.createElement("p");
  t.className = "subtitle";
  t.textContent = title;
  box.appendChild(t);
  currencies.forEach(function (currency) {
    var p = document.createElement("p");
    p.textContent = "total " + currency + ": " + formatCents(totals[currency]);
    p.style.fontWeight = "600";
    box.appendChild(p);
  });
}

function drawExpenses(trip, live) {
  screenTrip = trip;
  screenExpenses = live;
  var ids = trip.cities.map(function (city) { return city.id; });
  if (ids.indexOf(cityTabId) === -1) {
    var last = localStorage.getItem("norbertinho-last-city-" + trip.id);
    cityTabId = ids.indexOf(last) !== -1 ? last : ids[0];
  }
  var labels = {};
  trip.cities.forEach(function (city) { labels[city.id] = cityLabel(city); });
  var count = {};
  var cityTotals = {};
  var tripTotals = {};
  live.forEach(function (expense) {
    count[expense.cityId] = (count[expense.cityId] || 0) + 1;
    tripTotals[expense.currency] = (tripTotals[expense.currency] || BigInt(0)) + cents(expense.amount);
    if (expense.cityId === cityTabId) {
      cityTotals[expense.currency] = (cityTotals[expense.currency] || BigInt(0)) + cents(expense.amount);
    }
  });

  tabs.innerHTML = "";
  trip.cities.forEach(function (city) {
    var button = document.createElement("button");
    button.type = "button";
    button.setAttribute("role", "tab");
    button.textContent = cityLabel(city) + " (" + (count[city.id] || 0) + ")";
    var active = city.id === cityTabId;
    button.className = active ? "active" : "";
    button.setAttribute("aria-selected", active ? "true" : "false");
    button.addEventListener("click", function () {
      cityTabId = city.id;
      drawExpenses(screenTrip, screenExpenses);
    });
    tabs.appendChild(button);
  });

  var ofCity = live.filter(function (expense) { return expense.cityId === cityTabId; });
  ofCity.sort(function (x, y) {
    if (x.date !== y.date) return x.date < y.date ? -1 : 1;
    return x.createdAt < y.createdAt ? -1 : 1;
  });

  expenseList.innerHTML = "";
  ofCity.forEach(function (expense) {
    var row = document.createElement("div");
    row.className = "expense";
    var meta = document.createElement("p");
    meta.className = "meta";
    meta.textContent = brDate(expense.date) + " · " + expense.place + " - " + expense.description;
    var line = document.createElement("p");
    line.className = "amount-line";
    var amount = document.createElement("strong");
    amount.className = "amount";
    amount.textContent = expense.amount + " " + expense.currency;
    var chip = document.createElement("span");
    chip.className = "chip";
    chip.textContent = expense.category;
    line.appendChild(amount);
    line.appendChild(chip);
    row.appendChild(meta);
    row.appendChild(line);
    var actions = document.createElement("div");
    actions.className = "expense-actions";
    var edit = document.createElement("button");
    edit.type = "button";
    edit.className = "secondary";
    edit.textContent = "edit";
    edit.addEventListener("click", function () { startEditExpense(expense); });
    var del = document.createElement("button");
    del.type = "button";
    del.className = "secondary delete";
    del.textContent = "[x]";
    del.setAttribute("aria-label", "delete expense");
    del.addEventListener("click", function () { deleteExpense(expense); });
    actions.appendChild(edit);
    actions.appendChild(del);
    row.appendChild(actions);
    expenseList.appendChild(row);
  });
  if (!ofCity.length) {
    var empty = document.createElement("p");
    empty.className = "subtitle empty";
    empty.textContent = "no expenses in this city";
    expenseList.appendChild(empty);
  }

  writeTotals(expenseTotals, "city total", cityTotals);
  writeTotals(tripTotalsBox, "trip total", tripTotals);
}

function startEditExpense(expense) {
  editingExpenseId = expense.id;
  expenseForm.classList.add("editing");
  document.querySelector("#expense-city").value = expense.cityId;
  document.querySelector("#expense-currency").value = expense.currency;
  document.querySelector("#expense-place").value = expense.place;
  document.querySelector("#expense-what").value = expense.description;
  document.querySelector("#expense-amount").value = expense.amount;
  document.querySelector("#expense-category").value = expense.category;
  document.querySelector("#expense-date").value = expense.date;
  saveExpenseButton.textContent = "save changes";
  cancelExpenseButton.hidden = false;
  expenseError.textContent = "editing an expense";
  showPage("register");
}

function deleteExpense(expense) {
  confirmBox("delete this expense?").then(function (ok) {
    if (!ok) return;
    var now = new Date().toISOString();
    var copy = Object.assign({}, expense, { deletedAt: now, updatedAt: now });
    return saveExpense(copy).then(function () {
      if (editingExpenseId === expense.id) {
        leaveEditing();
        clearExpenseForm();
      }
      return prepareTrip();
    }).catch(function () {
      expenseError.textContent = "could not delete";
    });
  });
}

function clearExpenseForm() {
  document.querySelector("#expense-place").value = "";
  document.querySelector("#expense-what").value = "";
  document.querySelector("#expense-amount").value = "";
  document.querySelector("#expense-category").value = "";
  document.querySelector("#expense-date").value = today();
}

function showTripDetails(trip) {
  tripCurrencies.textContent = "";
  var title = document.createElement("p");
  title.className = "subtitle";
  title.textContent = "current trip details";
  var cities = document.createElement("p");
  cities.textContent = "cities: " + trip.cities.map(cityLabel).join(" · ");
  var row = document.createElement("p");
  row.className = "chip-row";
  row.appendChild(document.createTextNode("currencies:"));
  currenciesOf(trip).forEach(function (currency) {
    var chip = document.createElement("span");
    chip.className = "chip currency";
    chip.textContent = currency;
    row.appendChild(chip);
  });
  tripCurrencies.appendChild(title);
  tripCurrencies.appendChild(cities);
  tripCurrencies.appendChild(row);
}

function prepareTrip() {
  tripError.textContent = "";
  tripList.hidden = true;
  return restoreMirror().then(function () {
    return list("trips");
  }).then(function (items) {
    var live = liveTrips(items);
    var active = live.filter(function (item) { return item.id === activeTripId(); })[0];
    if (!active && live.length === 1) {
      setActive(live[0].id);
      active = live[0];
    }
    if (!active) {
      menu.hidden = false;
      placeMenuFill();
      showPage(currentPage);
      tripActions.hidden = false;
      tripForm.hidden = true;
      activeTrip.textContent = live.length ? "choose a trip" : "create a trip to start";
      tripCurrencies.textContent = "";
      if (live.length) showList(live);
      return finishPrepare();
    }
    tripActions.hidden = false;
    tripForm.hidden = true;
    menu.hidden = false;
    placeMenuFill();
    showPage(currentPage);
    activeTrip.textContent = "trip: " + active.name;
    showTripDetails(active);
    return showExpenseForm(active).then(finishPrepare);
  });
}

function showList(live) {
  tripList.hidden = false;
  tripList.innerHTML = "";
  var title = document.createElement("p");
  title.className = "subtitle";
  title.textContent = "saved trips";
  tripList.appendChild(title);
  live.forEach(function (trip) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "secondary";
    var name = document.createElement("span");
    name.textContent = trip.name;
    button.appendChild(name);
    if (trip.id === activeTripId()) {
      var badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = "active";
      button.appendChild(badge);
    }
    button.addEventListener("click", function () {
      setActive(trip.id);
      tripList.hidden = true;
      currentPage = "register";
      prepareTrip();
    });
    tripList.appendChild(button);
  });
}

function attachSuggest(input, items) {
  var box = input.nextElementSibling;
  function render() {
    var q = input.value.trim().toLowerCase();
    box.innerHTML = "";
    if (!q) {
      box.hidden = true;
      return;
    }
    var starts = items.filter(function (item) { return item.indexOf(q) === 0; });
    var inside = items.filter(function (item) { return item.indexOf(q) > 0; });
    var found = starts.concat(inside).slice(0, 6);
    if (!found.length) {
      box.hidden = true;
      return;
    }
    found.forEach(function (item) {
      var option = document.createElement("button");
      option.type = "button";
      option.textContent = item;
      option.addEventListener("mousedown", function (event) { event.preventDefault(); });
      option.addEventListener("click", function () {
        input.value = item;
        box.hidden = true;
      });
      box.appendChild(option);
    });
    box.hidden = false;
  }
  input.addEventListener("input", render);
  input.addEventListener("focus", render);
  input.addEventListener("blur", function () {
    setTimeout(function () { box.hidden = true; }, 200);
  });
}

function addCity(data) {
  data = data || {};
  var block = document.createElement("div");
  block.className = "city";
  if (data.id) block.dataset.id = data.id;
  block.innerHTML = "<label>city</label><input class=\"city-name\" autocomplete=\"off\" autocapitalize=\"none\"><label>country</label><div class=\"suggest\"><input class=\"city-country\" placeholder=\"type to search\" autocomplete=\"off\" autocapitalize=\"none\" autocorrect=\"off\" spellcheck=\"false\"><div class=\"suggest-list\" hidden></div></div><label>currency</label><div class=\"suggest\"><input class=\"city-currency\" placeholder=\"type to search\" autocomplete=\"off\" autocapitalize=\"none\" autocorrect=\"off\" spellcheck=\"false\"><div class=\"suggest-list\" hidden></div></div><button type=\"button\" class=\"secondary remove-city\">remove city</button>";
  block.querySelector(".city-name").value = data.name || "";
  block.querySelector(".city-country").value = data.country || "";
  block.querySelector(".city-currency").value = data.currency || "";
  attachSuggest(block.querySelector(".city-country"), COUNTRIES);
  attachSuggest(block.querySelector(".city-currency"), CURRENCIES);
  block.querySelector(".remove-city").addEventListener("click", function () {
    if (citiesBox.children.length === 1) {
      tripError.textContent = "the trip needs a city";
      return;
    }
    var cityId = block.dataset.id;
    var proceed = function () {
      confirmBox("remove this city?").then(function (ok) {
        if (ok) block.remove();
      });
    };
    if (!cityId) {
      proceed();
      return;
    }
    list("expenses").then(function (items) {
      var has = items.some(function (e) { return e.cityId === cityId && !e.deletedAt; });
      if (has) tripError.textContent = "this city has expenses and cannot be removed";
      else proceed();
    });
  });
  citiesBox.appendChild(block);
}

function openForm(trip) {
  editingId = trip ? trip.id : null;
  formTitle.textContent = trip ? "edit trip" : "new trip";
  tripForm.hidden = false;
  document.querySelector("#trip-name").value = trip ? trip.name : "";
  citiesBox.innerHTML = "";
  if (trip && trip.cities.length) trip.cities.forEach(addCity);
  else addCity();
  tripList.hidden = true;
}

function showExpenseForm(trip) {
  var selectedCity = localStorage.getItem("norbertinho-last-city-" + trip.id) || "";
  var selectCity = document.querySelector("#expense-city");
  selectCity.innerHTML = "";
  trip.cities.forEach(function (city) {
    var option = document.createElement("option");
    option.value = city.id;
    option.textContent = cityLabel(city);
    option.dataset.currency = city.currency;
    selectCity.appendChild(option);
  });
  if (selectedCity) {
    var exists = Array.prototype.some.call(selectCity.options, function (o) { return o.value === selectedCity; });
    if (exists) selectCity.value = selectedCity;
  }
  var selectCurrency = document.querySelector("#expense-currency");
  var previousCurrency = selectCurrency.value;
  var currencies = currenciesOf(trip);
  selectCurrency.innerHTML = currencies.map(function (currency) {
    return "<option value=\"" + currency + "\">" + currency + "</option>";
  }).join("");
  var cityCurrency = selectCity.selectedOptions[0].dataset.currency;
  selectCurrency.value = cityCurrency;
  var selectCategory = document.querySelector("#expense-category");
  if (!selectCategory.options.length) selectCategory.innerHTML = options(CATEGORIES, "");
  if (!document.querySelector("#expense-date").value) document.querySelector("#expense-date").value = today();
  return Promise.all([list("expenses"), list("queue")]).then(function (d) {
    var live = liveExpenses(d[0], trip.id);
    expenseCount.textContent = "expenses in this trip: " + live.length;
    drawBackupStatus(trip, d[0], d[1]);
    drawExpenses(trip, live);
  });
}

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();
  loginError.textContent = "signing in…";
  var user = loginForm.username.value.trim().toLowerCase();
  callScript("signIn", { user: user, password: loginForm.password.value }).then(function (response) {
    if (!response.ok) {
      loginError.textContent = response.error || "incorrect username or password";
      return;
    }
    return saveSession(response.user, response.token).then(function () {
      loginForm.reset();
      return showApp(response);
    });
  }).catch(function (error) {
    loginError.textContent = failureText(error);
  });
});

function endLocalSession(reason) {
  return list("queue").then(function (queue) {
    if (queue.length) {
      return clearSession().then(function () {
        showLogin(reason + " there are changes not yet sent to the spreadsheet: sign in again to send them.");
      });
    }
    return clearAll().then(function () { showLogin(reason); });
  });
}

logoutButton.addEventListener("click", function () {
  syncNow().then(function () {
    return list("queue");
  }).then(function (queue) {
    var ask = queue.length
      ? confirmBox("there are " + queue.length + " change(s) not yet sent to the spreadsheet. signing out erases the data on this device. sign out anyway?")
      : Promise.resolve(true);
    return ask.then(function (ok) {
      if (!ok) return null;
      return readSession().then(function (session) {
        if (!session) return clearAll();
        if (!navigator.onLine) {
          localStorage.setItem("norbertinho-revoke", JSON.stringify({ user: session.user, token: session.token }));
          return clearAll();
        }
        return callScript("signOut", session).catch(function () {
          localStorage.setItem("norbertinho-revoke", JSON.stringify(session));
        }).then(clearAll);
      }).then(function () {
        showLogin("signed out of this device");
      });
    });
  });
});

passwordButton.addEventListener("click", function () {
  passwordForm.hidden = !passwordForm.hidden;
});

passwordForm.addEventListener("submit", function (event) {
  event.preventDefault();
  passwordError.textContent = "saving…";
  syncNow().then(readSession).then(function (session) {
    return callScript("changePassword", {
      user: session.user,
      token: session.token,
      currentPassword: document.querySelector("#current-password").value,
      newPassword: document.querySelector("#new-password").value
    });
  }).then(function (response) {
    if (response.error === "password changed. sign in again." || response.errorCode === "revoked") {
      return endLocalSession("password changed. sign in again.");
    }
    passwordError.textContent = response.ok ? "password saved" : (response.error || "could not change the password");
  }).catch(function (error) {
    passwordError.textContent = failureText(error);
  });
});

document.querySelector("#add-city").addEventListener("click", function () {
  tripError.textContent = "";
  addCity();
});

document.querySelector("#new-trip").addEventListener("click", function () {
  tripError.textContent = "";
  openForm(null);
});

document.querySelector("#edit-trip").addEventListener("click", function () {
  list("trips").then(function (items) {
    var active = liveTrips(items).filter(function (item) { return item.id === activeTripId(); })[0];
    if (active) openForm(active);
  });
});

document.querySelector("#switch-trip").addEventListener("click", function () {
  list("trips").then(function (items) {
    var live = liveTrips(items);
    if (live.length < 2) {
      tripError.textContent = "only this trip exists";
      return;
    }
    tripForm.hidden = true;
    showList(live);
  });
});

document.querySelector("#delete-trip").addEventListener("click", function () {
  confirmBox("delete this trip?").then(function (ok) {
    if (!ok) return;
    return list("trips").then(function (items) {
      var active = liveTrips(items).filter(function (item) { return item.id === activeTripId(); })[0];
      if (!active) return;
      return deleteTrip(active);
    }).then(function () {
      setActive("");
      return prepareTrip();
    });
  });
});

document.querySelector("#cancel-trip").addEventListener("click", function () {
  if (!activeTripId()) {
    tripError.textContent = "create a trip to start";
    return;
  }
  tripForm.hidden = true;
  prepareTrip();
});

function saveReadyTrip(old, session, name, cities, now) {
  var trip = {
    id: old ? old.id : newId(session.user),
    creationMark: old ? old.creationMark : null,
    creator: old ? old.creator : session.user,
    name: name,
    cities: cities,
    createdAt: old ? old.createdAt : now,
    updatedAt: now,
    deletedAt: null
  };
  if (!trip.creationMark) trip.creationMark = trip.id;
  return saveTrip(trip).then(function () {
    setActive(trip.id);
    tripForm.hidden = true;
    currentPage = "register";
    return prepareTrip();
  });
}

tripForm.addEventListener("submit", function (event) {
  event.preventDefault();
  tripError.textContent = "saving…";
  readSession().then(function (session) {
    var name = clean(document.querySelector("#trip-name").value).trim().toLowerCase();
    if (!name) throw new Error("give the trip a name");
    var seen = {};
    var cities = [];
    Array.prototype.forEach.call(citiesBox.children, function (block) {
      var cityName = clean(block.querySelector(".city-name").value).trim().toLowerCase().replace(/\s+/g, " ");
      var country = block.querySelector(".city-country").value.trim().toLowerCase();
      var currency = block.querySelector(".city-currency").value.trim().toLowerCase();
      if (!cityName || !country || !currency) throw new Error("each city needs a name, country and currency");
      if (COUNTRIES.indexOf(country) === -1) throw new Error("choose the country from the list");
      if (CURRENCIES.indexOf(currency) === -1) throw new Error("choose the currency from the list");
      var key = cityName + "|" + country;
      if (seen[key]) throw new Error("this city is already in the trip");
      seen[key] = true;
      cities.push({
        id: block.dataset.id || newId(session.user),
        name: cityName,
        country: country,
        currency: currency
      });
    });
    if (!cities.length) throw new Error("add a city");
    return list("trips").then(function (items) {
      var now = new Date().toISOString();
      var old = editingId ? items.filter(function (item) { return item.id === editingId; })[0] : null;
      if (!old) return saveReadyTrip(null, session, name, cities, now);
      var newIds = cities.map(function (city) { return city.id; });
      return list("expenses").then(function (expenses) {
        var blocked = (old.cities || []).some(function (city) {
          return newIds.indexOf(city.id) === -1 && expenses.some(function (e) {
            return e.cityId === city.id && !e.deletedAt;
          });
        });
        if (blocked) throw new Error("this city has expenses and cannot be removed");
        return saveReadyTrip(old, session, name, cities, now);
      });
    });
  }).catch(function (error) {
    tripError.textContent = error.message || "could not save";
  });
});

document.querySelector("#expense-city").addEventListener("change", function (event) {
  var currency = event.target.selectedOptions[0].dataset.currency;
  if (currency) document.querySelector("#expense-currency").value = currency;
});

cancelExpenseButton.addEventListener("click", function () {
  leaveEditing();
  clearExpenseForm();
  expenseError.textContent = "";
  prepareTrip();
});

expenseForm.addEventListener("submit", function (event) {
  event.preventDefault();
  expenseError.textContent = "";
  var editing = editingExpenseId;
  readSession().then(function (session) {
    var cityId = document.querySelector("#expense-city").value;
    var place = clean(document.querySelector("#expense-place").value).trim().toLowerCase();
    var what = clean(document.querySelector("#expense-what").value).trim().toLowerCase();
    var currency = document.querySelector("#expense-currency").value;
    var category = document.querySelector("#expense-category").value;
    var date = document.querySelector("#expense-date").value;
    var amount = normalizeAmount(document.querySelector("#expense-amount").value);
    if (!cityId) throw new Error("choose the city");
    if (!place) throw new Error("enter the place");
    if (!what) throw new Error("enter what it was");
    if (amount.error) throw new Error(amount.error);
    if (!category) throw new Error("choose the category");
    if (!date) throw new Error("enter the date");
    var now = new Date().toISOString();
    var fields = {
      cityId: cityId,
      place: place,
      description: what,
      currency: currency,
      amount: amount.value,
      category: category,
      date: date,
      updatedAt: now
    };
    var prepare = Promise.resolve(null);
    if (editing) {
      prepare = list("expenses").then(function (items) {
        return items.filter(function (item) { return item.id === editing; })[0] || null;
      });
    }
    return prepare.then(function (old) {
      var expense;
      if (old) {
        expense = Object.assign({}, old, fields);
      } else {
        var id = newId(session.user);
        expense = Object.assign({
          id: id,
          creationMark: id,
          creator: session.user,
          tripId: activeTripId(),
          createdAt: now,
          deletedAt: null
        }, fields);
      }
      return saveExpense(expense).then(function () {
        if (!old) localStorage.setItem("norbertinho-last-city-" + expense.tripId, cityId);
        cityTabId = cityId;
        leaveEditing();
        clearExpenseForm();
        if (old) currentPage = "expenses";
        return prepareTrip();
      }).then(function () {
        if (old) expenseError.textContent = "changes saved";
        else alertBox("expense saved");
      });
    });
  }).catch(function (error) {
    alertBox(error.message || "could not save");
  });
});

var csvPanel = document.querySelector("#csv-panel");
var csvMsg = document.querySelector("#csv-msg");
var csvSep = document.querySelector("#csv-sep");
var csvDec = document.querySelector("#csv-dec");

function csvField(text, sep) {
  var t = String(text);
  if (t.indexOf(sep) !== -1 || /["\r\n]/.test(t)) {
    t = "\"" + t.replace(/"/g, "\"\"") + "\"";
  }
  return t;
}

function buildCsv(sep, dec) {
  var labels = {};
  screenTrip.cities.forEach(function (city) { labels[city.id] = cityLabel(city); });
  var sorted = screenExpenses.slice().sort(function (x, y) {
    if (x.date !== y.date) return x.date < y.date ? -1 : 1;
    return x.createdAt < y.createdAt ? -1 : 1;
  });
  var rows = [["date", "place", "description", "category", "city", "currency", "amount"]];
  sorted.forEach(function (e) {
    rows.push([
      brDate(e.date),
      e.place,
      e.description,
      e.category,
      labels[e.cityId] || "",
      e.currency,
      dec === "." ? e.amount.replace(",", ".") : e.amount
    ]);
  });
  return "\uFEFF" + rows.map(function (row) {
    return row.map(function (field) { return csvField(field, sep); }).join(sep);
  }).join("\r\n") + "\r\n";
}

function csvName() {
  var d = new Date();
  var two = function (n) { return String(n).padStart(2, "0"); };
  var stamp = d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate()) + "-" + two(d.getHours()) + two(d.getMinutes());
  var slug = slugText(screenTrip.name);
  return "expenses-" + slug + "-" + stamp + ".csv";
}

function exportCsv() {
  if (!screenTrip || !screenExpenses.length) {
    csvMsg.textContent = "no expenses to export";
    return;
  }
  var sep = csvSep.value;
  var dec = csvDec.value;
  localStorage.setItem("norbertinho-csv-sep", sep);
  localStorage.setItem("norbertinho-csv-dec", dec);
  var name = csvName();
  var blob = new Blob([buildCsv(sep, dec)], { type: "text/csv;charset=utf-8" });
  var file = new File([blob], name, { type: "text/csv" });
  if (!(navigator.canShare && navigator.canShare({ files: [file] }))) {
    csvMsg.textContent = "this device cannot share files";
    return;
  }
  navigator.share({ files: [file], title: name }).then(function () {
    csvMsg.textContent = "shared: " + name;
  }).catch(function (error) {
    if (error && error.name === "AbortError") csvMsg.textContent = "cancelled";
    else csvMsg.textContent = "the device refused to share the file";
  });
}

document.querySelector("#open-csv").addEventListener("click", function () {
  csvSep.value = localStorage.getItem("norbertinho-csv-sep") || ";";
  csvDec.value = localStorage.getItem("norbertinho-csv-dec") || ",";
  csvMsg.textContent = screenExpenses.length ? "" : "no expenses to export";
  csvPanel.hidden = false;
});
document.querySelector("#csv-share").addEventListener("click", exportCsv);
document.querySelector("#csv-close").addEventListener("click", function () { csvPanel.hidden = true; });

// ==== pure:start ====
function isText(x) {
  return typeof x === "string" && x.length > 0 && x.length <= 300 && !/[<>"]/.test(x);
}

function validIso(x) {
  return typeof x === "string" && !isNaN(Date.parse(x));
}

function validateFile(obj) {
  if (!obj || obj.format !== "norbertinho-backup" || obj.version !== 1) return "not a norbertinho backup";
  var t = obj.trip;
  if (!t || !isText(t.id) || !isText(t.creationMark) || !isText(t.name) || !isText(t.creator)) return "invalid trip data";
  if (!validIso(t.createdAt) || !validIso(t.updatedAt)) return "invalid trip dates";
  if (t.deletedAt !== null && t.deletedAt !== undefined && !validIso(t.deletedAt)) return "invalid trip dates";
  if (!Array.isArray(t.cities) || !t.cities.length || t.cities.length > 100) return "invalid cities";
  var cityIds = {};
  var currencies = FIXED.slice();
  for (var i = 0; i < t.cities.length; i++) {
    var c = t.cities[i];
    if (!c || !isText(c.id) || !isText(c.name) || COUNTRIES.indexOf(c.country) === -1 || CURRENCIES.indexOf(c.currency) === -1) return "invalid city";
    cityIds[c.id] = true;
    if (currencies.indexOf(c.currency) === -1) currencies.push(c.currency);
  }
  if (!Array.isArray(obj.expenses) || obj.expenses.length > 20000) return "invalid expense list";
  var seen = {};
  for (var j = 0; j < obj.expenses.length; j++) {
    var e = obj.expenses[j];
    var n = "expense " + (j + 1) + ": ";
    if (!e || !isText(e.id) || !isText(e.creationMark) || !isText(e.creator)) return n + "invalid identification";
    if (seen[e.id]) return n + "duplicate id";
    seen[e.id] = true;
    if (e.tripId !== t.id) return n + "does not belong to the trip";
    if (!cityIds[e.cityId]) return n + "unknown city";
    if (!isText(e.place) || !isText(e.description)) return n + "invalid text";
    if (currencies.indexOf(e.currency) === -1) return n + "invalid currency";
    if (typeof e.amount !== "string" || !/^\d{1,25},\d{2}$/.test(e.amount)) return n + "invalid amount";
    if (CATEGORIES.indexOf(e.category) === -1) return n + "invalid category";
    if (typeof e.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(e.date) || isNaN(Date.parse(e.date))) return n + "invalid date";
    if (!validIso(e.createdAt) || !validIso(e.updatedAt)) return n + "invalid dates";
    if (e.deletedAt !== null && e.deletedAt !== undefined && !validIso(e.deletedAt)) return n + "invalid dates";
  }
  return "";
}

function planMerge(file, localTrips, localExpenses) {
  var t = file.trip;
  var expenses = file.expenses;
  var plan = { trips: [], expenses: [] };
  var count = { added: 0, updated: 0, same: 0, conflicts: 0 };
  var tripState = "already existed";
  var local = localTrips.filter(function (x) { return x.id === t.id; })[0];

  if (local && local.creationMark !== t.creationMark) {
    var freshId = newId(t.creator);
    t = Object.assign({}, t, { id: freshId });
    expenses = expenses.map(function (e) {
      return Object.assign({}, e, { id: newId(e.creator), tripId: freshId });
    });
    local = null;
    count.conflicts++;
  }

  var finalTrip;
  if (!local) {
    finalTrip = t;
    plan.trips.push(t);
    tripState = "new";
  } else {
    var main = t.updatedAt > local.updatedAt ? t : local;
    var other = main === t ? local : t;
    var cities = main.cities.slice();
    var ids = {};
    cities.forEach(function (city) { ids[city.id] = true; });
    other.cities.forEach(function (city) {
      if (!ids[city.id]) cities.push(city);
    });
    finalTrip = Object.assign({}, main, { cities: cities });
    if (main === t || cities.length !== local.cities.length) {
      plan.trips.push(finalTrip);
      tripState = "updated";
    }
  }

  var byId = {};
  localExpenses.forEach(function (e) { byId[e.id] = e; });
  expenses.forEach(function (e) {
    var l = byId[e.id];
    if (!l) {
      plan.expenses.push(e);
      count.added++;
    } else if (l.creationMark !== e.creationMark) {
      plan.expenses.push(Object.assign({}, e, { id: newId(e.creator) }));
      count.conflicts++;
    } else if (e.updatedAt > l.updatedAt) {
      plan.expenses.push(e);
      count.updated++;
    } else {
      count.same++;
    }
  });

  return {
    plan: plan,
    tripId: finalTrip.id,
    summary: "trip " + tripState + "; expenses: " + count.added + " new, " + count.updated + " updated, " + count.same + " already existed, " + count.conflicts + " conflicts kept"
  };
}

function pendingSummary(tripId, expenses, last, now, inQueue) {
  var pending = expenses.filter(function (e) {
    if (e.tripId !== tripId) return false;
    if (inQueue && !inQueue[e.id]) return false;
    return last ? e.updatedAt > last : !e.deletedAt;
  });
  var reference = last || (pending.length ? pending.map(function (e) { return e.createdAt; }).sort()[0] : "");
  var age = reference ? now - Date.parse(reference) : 0;
  return { n: pending.length, alert: pending.length >= 10 || (pending.length > 0 && age > 86400000) };
}

function queueMap(queue) {
  var map = {};
  queue.forEach(function (item) {
    if (item.entity === "expenses") map[item.entityId] = true;
  });
  return map;
}

function slugText(text) {
  return String(text).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "trip";
}
// ==== pure:end ====

var backupCache = [];
var backupStatusBox = document.querySelector("#backup-status");
var backupNowButton = document.querySelector("#backup-now");
var restoreInput = document.querySelector("#restore-file");

function sequential(items, fn) {
  return items.reduce(function (p, item) {
    return p.then(function () { return fn(item); });
  }, Promise.resolve());
}

function dateTimeBr(iso) {
  var d = new Date(iso);
  var z = function (n) { return String(n).padStart(2, "0"); };
  return z(d.getDate()) + "/" + z(d.getMonth() + 1) + " " + z(d.getHours()) + ":" + z(d.getMinutes());
}

function lastBackup(tripId) {
  return localStorage.getItem("norbertinho-last-backup-" + tripId) || "";
}

function backupMessage(text) {
  Array.prototype.forEach.call(document.querySelectorAll(".backup-msg"), function (p) {
    p.textContent = text;
  });
}

function drawBackupStatus(trip, expenses, queue) {
  var last = lastBackup(trip.id);
  var r = pendingSummary(trip.id, expenses, last, Date.now(), queueMap(queue));
  backupStatusBox.textContent = "expenses without backup: " + r.n + " - last backup: " + (last ? dateTimeBr(last) : "never") + (r.alert ? " - make a backup now" : "");
  backupStatusBox.className = r.alert ? "alert" : "";
  backupNowButton.hidden = r.n === 0;
}

function updateBackupCache() {
  return Promise.all([list("trips"), list("expenses"), readSession(), list("queue")]).then(function (d) {
    var user = d[2] ? d[2].user : "";
    var summary = document.querySelector("#backup-summary");
    summary.innerHTML = "";
    backupCache = liveTrips(d[0]).map(function (trip) {
      var file = buildFile(trip, d[1], user);
      var last = lastBackup(trip.id);
      var r = pendingSummary(trip.id, d[1], last, Date.now(), queueMap(d[3]));
      var p = document.createElement("p");
      p.textContent = trip.name + ": " + r.n + " without backup - last: " + (last ? dateTimeBr(last) : "never");
      summary.appendChild(p);
      return {
        tripId: trip.id,
        name: "norbertinho-" + slugText(trip.name) + ".json",
        text: JSON.stringify(file, null, 1),
        generatedAt: file.generatedAt
      };
    });
  });
}

function finishPrepare() {
  return updateQueue().then(updateBackupCache).then(updateStorage);
}

// sharing must happen right after the tap, so the text is already prepared
function makeBackup(all) {
  var items = backupCache.filter(function (e) { return all || e.tripId === activeTripId(); });
  if (!items.length) {
    backupMessage("there is no trip to save");
    return;
  }
  var types = ["application/json", "text/plain"];
  var files = null;
  for (var i = 0; i < types.length && !files; i++) {
    var attempt = items.map(function (e) { return new File([e.text], e.name, { type: types[i] }); });
    if (navigator.canShare && navigator.canShare({ files: attempt })) files = attempt;
  }
  if (!files) {
    backupMessage("this device cannot share json files");
    return;
  }
  navigator.share({ files: files, title: "norbertinho backup" }).then(function () {
    items.forEach(function (e) {
      localStorage.setItem("norbertinho-last-backup-" + e.tripId, e.generatedAt);
    });
    backupMessage("backup shared: " + items.length + " file(s)");
    return prepareTrip();
  }).catch(function (error) {
    if (error && error.name === "AbortError") backupMessage("cancelled. the backup was not made");
    else backupMessage("the device refused to share the backup");
  });
}

document.querySelector("#backup-now").addEventListener("click", function () { makeBackup(false); });
document.querySelector("#backup-all").addEventListener("click", function () { makeBackup(true); });

function restoreOne(file, user) {
  if (file.size > 5 * 1024 * 1024) return Promise.resolve(file.name + ": file too large");
  return file.text().then(function (text) {
    var obj;
    try { obj = JSON.parse(text); } catch (e) { return file.name + ": not a valid json"; }
    var error = validateFile(obj);
    if (error) return file.name + ": rejected, " + error;
    return Promise.all([list("trips"), list("expenses")]).then(function (d) {
      var r = planMerge(obj, d[0], d[1]);
      return applyMerge(r.plan, user).then(function () {
        if (!activeTripId()) setActive(r.tripId);
        return file.name + ": " + r.summary;
      });
    });
  });
}

document.querySelector("#restore").addEventListener("click", function () {
  restoreInput.value = "";
  restoreInput.click();
});

restoreInput.addEventListener("change", function () {
  var files = Array.prototype.slice.call(restoreInput.files);
  if (!files.length) return;
  backupMessage("reading…");
  var reports = [];
  readSession().then(function (session) {
    return sequential(files, function (file) {
      return restoreOne(file, session.user).then(function (text) { reports.push(text); });
    });
  }).then(function () {
    return prepareTrip();
  }).then(function () {
    backupMessage(reports.join(" | "));
  }).catch(function () {
    backupMessage("could not restore");
  });
});

// if the main database is gone but the internal copy remains, bring it back
function restoreMirror() {
  return list("trips").then(function (trips) {
    if (trips.length) return;
    return opfs("list").then(function (response) {
      if (!response.ok) return;
      var names = response.names.filter(function (name) { return /^trip-.+\.json$/.test(name); });
      if (!names.length) return;
      return readSession().then(function (session) {
        var user = session ? session.user : "local";
        return sequential(names, function (name) {
          return opfs("read", { name: name }).then(function (reading) {
            if (!reading.ok) return;
            var obj;
            try { obj = JSON.parse(reading.text); } catch (e) { return; }
            if (validateFile(obj)) return;
            return Promise.all([list("trips"), list("expenses")]).then(function (d) {
              var r = planMerge(obj, d[0], d[1]);
              return applyMerge(r.plan, user);
            });
          });
        });
      }).then(function () {
        expenseError.textContent = "data recovered from the internal copy";
      });
    });
  }).catch(function () {});
}

function isInstalled() {
  return navigator.standalone === true || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
}

function updateInstallNotice() {
  document.querySelector("#install-notice").hidden = isInstalled();
}

function updateStorage() {
  askVersion();
  document.querySelector("#st-installed").textContent = "installed on home screen: " + (isInstalled() ? "yes" : "no");
  var persisted = navigator.storage && navigator.storage.persisted ? navigator.storage.persisted() : Promise.resolve(null);
  return persisted.then(function (ok) {
    document.querySelector("#st-persist").textContent = "persistence: " + (ok === null ? "unavailable on this device" : (ok ? "granted" : "not granted"));
    return opfs("list");
  }).then(function (r) {
    var when = localStorage.getItem("norbertinho-mirror");
    var text;
    if (!r.ok) text = "unavailable (" + (r.error || "no detail") + ")";
    else text = r.names.length + " file(s)" + (when && when !== "failed" ? ", updated " + dateTimeBr(when) : (when === "failed" ? ", last write failed" : ""));
    document.querySelector("#st-opfs").textContent = "internal copy (opfs): " + text;
  }).catch(function () {});
}

function requestPersistence(show) {
  var msg = document.querySelector("#persist-msg");
  if (!(navigator.storage && navigator.storage.persist && navigator.storage.persisted)) {
    if (show) msg.textContent = "this device does not offer persistence";
    return Promise.resolve();
  }
  return navigator.storage.persisted().then(function (already) {
    return already ? true : navigator.storage.persist();
  }).then(function (ok) {
    if (show) msg.textContent = ok ? "persistence granted" : "safari denied the request. this can happen. keep making backups.";
    return updateStorage();
  }).catch(function () {});
}

document.querySelector("#request-persistence").addEventListener("click", function () { requestPersistence(true); });

var hadController = !!(navigator.serviceWorker && navigator.serviceWorker.controller);

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.addEventListener("message", function (event) {
    if (event.data && event.data.version) {
      document.querySelector("#st-version").textContent = "app version: " + event.data.version;
    }
  });
  navigator.serviceWorker.addEventListener("controllerchange", function () {
    if (hadController) document.querySelector("#update-notice").hidden = false;
    hadController = true;
  });
}

function askVersion() {
  var target = document.querySelector("#st-version");
  if (navigator.serviceWorker && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage("version");
  } else {
    target.textContent = "app version: loading, open again";
  }
}

document.querySelector("#reload").addEventListener("click", function () {
  location.reload();
});

document.querySelector("#check-update").addEventListener("click", function () {
  var msg = document.querySelector("#update-msg");
  if (!navigator.onLine) {
    msg.textContent = "no internet";
    return;
  }
  if (!navigator.serviceWorker) {
    msg.textContent = "this device does not update by itself";
    return;
  }
  msg.textContent = "searching…";
  navigator.serviceWorker.getRegistration().then(function (registration) {
    if (!registration) {
      msg.textContent = "the app has not finished loading. open again.";
      return;
    }
    return registration.update().then(function () {
      msg.textContent = "done. if there is a new version, a notice to reload appears.";
    });
  }).catch(function () {
    msg.textContent = "could not search now";
  });
});

function refreshScreensAfterSync() {
  var fields = ["#expense-place", "#expense-what", "#expense-amount"];
  var formEmpty = !editingExpenseId && fields.every(function (sel) { return !document.querySelector(sel).value; });
  if (formEmpty && currentPage !== "trip") return prepareTrip();
  return Promise.all([list("expenses"), list("queue")]).then(function (d) {
    if (screenTrip) {
      drawExpenses(screenTrip, liveExpenses(d[0], screenTrip.id));
      drawBackupStatus(screenTrip, d[0], d[1]);
    }
    return updateBackupCache();
  });
}

function onSynced(r) {
  if (r && r.code === "revoked") {
    endLocalSession("password changed. sign in again.");
    return;
  }
  if (!r || (!r.received && !r.sent)) return;
  refreshScreensAfterSync();
}

document.querySelector("#sync-now").addEventListener("click", function () {
  syncNow();
});

document.addEventListener("visibilitychange", function () {
  if (!document.hidden) scheduleSync(500);
});

setInterval(function () {
  if (!document.hidden && navigator.onLine) scheduleSync(100);
}, 90000);

window.addEventListener("online", function () {
  showNetwork();
  revokePending();
  scheduleSync(500);
});
window.addEventListener("offline", showNetwork);

function revokePending() {
  var raw = localStorage.getItem("norbertinho-revoke");
  if (!raw || !navigator.onLine) return Promise.resolve();
  return callScript("signOut", JSON.parse(raw)).then(function () {
    localStorage.removeItem("norbertinho-revoke");
  }).catch(function () {});
}

function wait(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

function validateSession(session, attempt) {
  attempt = attempt || 1;
  return callScript("validate", session).then(function (response) {
    if (response.ok || (response.errorCode !== "missing" && response.errorCode !== "busy") || attempt >= 3) return response;
    return wait(1500).then(function () {
      return validateSession(session, attempt + 1);
    });
  });
}

function start() {
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js");
  revokePending().then(readSession).then(function (session) {
    if (!session) {
      showLogin(navigator.onLine ? "" : "sign in once with internet.");
      return;
    }
    if (!navigator.onLine) {
      return showApp(session);
    }
    return validateSession(session).then(function (response) {
      if (response.errorCode === "revoked") {
        return endLocalSession("password changed. sign in again.");
      }
      return showApp(session).then(function () {
        if (!response.ok) tripError.textContent = "could not confirm the session now. the trip stays on this device.";
        scheduleSync(800);
      });
    }).catch(function () {
      return showApp(session);
    });
  }).catch(function (error) {
    showLogin(failureText(error));
  });
}

start();
