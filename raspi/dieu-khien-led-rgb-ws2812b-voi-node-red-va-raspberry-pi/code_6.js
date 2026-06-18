var numberOfLEDs = 14; // Thay đổi số 14 thành số LED của bạn

for(i=0; i<255; i++){
    for(j=0; j<numberOfLEDs; j++){
        var pos = 0;
        pos = Math.round((j*255/numberOfLEDs)+i);
        if(pos<0) var pos2 = pos; // ... (phần còn lại của logic)
    }
}