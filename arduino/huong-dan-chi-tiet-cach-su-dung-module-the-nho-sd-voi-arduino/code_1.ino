#include <SPI.h>
#include <SD.h>

const int chipSelect = 4;

void setup() {
  SD.begin(chipSelect);
}