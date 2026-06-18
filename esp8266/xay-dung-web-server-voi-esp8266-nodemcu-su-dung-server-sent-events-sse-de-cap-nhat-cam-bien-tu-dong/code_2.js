var source = new EventSource('/events');
source.addEventListener('temperature', function(e) {
  document.getElementById("temp").innerHTML = e.data;
}, false);