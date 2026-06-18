var b = require('bonescript');

var leds = ["USR0", "USR1", "USR2", "USR3", "P9_14"];

for (var i=0; i<leds.length; i++) {
    b.pinMode(leds[i], b.OUTPUT);
}

var state = b.LOW;

function toggle() {
    state = (state == b.LOW) ? b.HIGH : b.LOW;
    for (var i=0; i<leds.length; i++) {
        b.digitalWrite(leds[i], state);
    }
}

setInterval(toggle, 1000);