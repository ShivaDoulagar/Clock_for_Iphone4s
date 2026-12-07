(function () {
  var app = document.getElementById('clockApp');
  var timeEl = document.getElementById('time');
  var secondsEl = document.getElementById('seconds');
  var weekdayEl = document.getElementById('weekday');
  var monthEl = document.getElementById('month');
  var dayEl = document.getElementById('day');
  var periodEl = document.getElementById('period');
  var themeNameEl = document.getElementById('themeName');
  var toast = document.getElementById('themeToast');
  var dots = document.getElementById('themeDots');
  var names = ['Standby', 'Pixel', 'Classic', 'Color Pop', 'Calendar'];
  var themes = ['theme-standby', 'theme-pixel', 'theme-classic', 'theme-color', 'theme-calendar'];
  var currentTheme = 0;
  var isDim = false;
  var is24Hour = false;
  var toastTimer;
  var months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  var weekdays = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];

  function pad(value) { return value < 10 ? '0' + value : String(value); }
  function updateClock() {
    var now = new Date();
    var hours = now.getHours();
    var displayHours = is24Hour ? hours : (hours % 12 || 12);
    timeEl.textContent = pad(displayHours) + ':' + pad(now.getMinutes());
    secondsEl.textContent = pad(now.getSeconds());
    weekdayEl.textContent = weekdays[now.getDay()];
    monthEl.textContent = months[now.getMonth()];
    dayEl.textContent = pad(now.getDate());
    periodEl.textContent = is24Hour ? '24 HOUR' : (hours >= 12 ? 'PM' : 'AM');
    periodEl.style.display = is24Hour ? 'block' : '';
    document.getElementById('colorHour').textContent = is24Hour ? pad(hours) : String(hours % 12 || 12);
    document.getElementById('colorMinute').textContent = pad(now.getMinutes());
    document.getElementById('hourHand').style.webkitTransform = document.getElementById('hourHand').style.transform = 'rotate(' + ((hours % 12) * 30 + now.getMinutes() * .5) + 'deg)';
    document.getElementById('minuteHand').style.webkitTransform = document.getElementById('minuteHand').style.transform = 'rotate(' + (now.getMinutes() * 6) + 'deg)';
    document.getElementById('secondHand').style.webkitTransform = document.getElementById('secondHand').style.transform = 'rotate(' + (now.getSeconds() * 6) + 'deg)';
    updateCalendar(now);
  }
  function updateCalendar(now) {
    var year = now.getFullYear(), month = now.getMonth(), first = new Date(year, month, 1).getDay(), count = new Date(year, month + 1, 0).getDate();
    var labels = ['S','M','T','W','T','F','S'], html = '', i;
    document.getElementById('calendarMonth').textContent = ['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'][month];
    for (i = 0; i < 7; i++) html += '<span class="day-label">' + labels[i] + '</span>';
    for (i = 0; i < first; i++) html += '<span></span>';
    for (i = 1; i <= count; i++) html += '<span class="calendar-day' + (i === now.getDate() ? ' today' : '') + '">' + i + '</span>';
    document.getElementById('calendarGrid').innerHTML = html;
  }
  (function buildTicks() {
    var html = '', i;
    for (i = 0; i < 60; i++) {
      var angle = i * 6, rad = angle * Math.PI / 180, radius = 45;
      var left = 50 + Math.sin(rad) * radius, top = 50 - Math.cos(rad) * radius;
      html += '<i class="tick' + (i % 5 === 0 ? ' major' : '') + '" style="left:' + left + '%;top:' + top + '%;-webkit-transform:translate(-50%,-50%) rotate(' + angle + 'deg);transform:translate(-50%,-50%) rotate(' + angle + 'deg)"></i>';
    }
    for (i = 1; i <= 12; i++) {
      var numAngle = i * 30 * Math.PI / 180;
      var numLeft = 50 + Math.sin(numAngle) * 34, numTop = 50 - Math.cos(numAngle) * 34;
      html += '<span class="dial-number" style="left:' + numLeft + '%;top:' + numTop + '%">' + i + '</span>';
    }
    document.getElementById('clockTicks').innerHTML = html;
  }());
  function renderDots() {
    var html = '';
    for (var i = 0; i < themes.length; i++) html += '<button class="theme-dot' + (i === currentTheme ? ' active' : '') + '" data-theme="' + i + '" aria-label="' + names[i] + ' theme"></button>';
    dots.innerHTML = html;
  }
  function setTheme(index) {
    currentTheme = (index + themes.length) % themes.length;
    for (var i = 0; i < themes.length; i++) app.classList.remove(themes[i]);
    app.classList.add(themes[currentTheme]);
    themeNameEl.textContent = names[currentTheme].toUpperCase();
    renderDots();
    toast.textContent = names[currentTheme] + ' style';
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 1100);
  }
  function toggleDim() {
    isDim = !isDim;
    app.classList.toggle('dimmed', isDim);
    document.getElementById('dimIcon').textContent = isDim ? '☀' : '☾';
  }
  document.getElementById('themeButton').onclick = function () { setTheme(currentTheme + 1); };
  document.getElementById('dimButton').onclick = toggleDim;
  dots.onclick = function (event) {
    var target = event.target || event.srcElement;
    if (target && target.getAttribute('data-theme') !== null) setTheme(parseInt(target.getAttribute('data-theme'), 10));
  };
  timeEl.onclick = function () { is24Hour = !is24Hour; updateClock(); };
  var touchStartX = null;
  app.addEventListener('touchstart', function (event) { if (event.touches && event.touches.length) touchStartX = event.touches[0].clientX; }, false);
  app.addEventListener('touchend', function (event) {
    if (touchStartX === null || !event.changedTouches || !event.changedTouches.length) return;
    var dx = event.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 45) setTheme(currentTheme + (dx < 0 ? 1 : -1));
    touchStartX = null;
  }, false);
  document.addEventListener('keydown', function (event) {
    if (event.keyCode === 37) setTheme(currentTheme - 1);
    if (event.keyCode === 39) setTheme(currentTheme + 1);
    if (event.keyCode === 68) toggleDim();
    if (event.keyCode === 84) { is24Hour = !is24Hour; updateClock(); }
  }, false);
  updateClock();
  setInterval(updateClock, 250);
  renderDots();
}());
