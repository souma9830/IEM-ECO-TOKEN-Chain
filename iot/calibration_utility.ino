#include "HX711.h"

#define LOADCELL_DOUT_PIN 3
#define LOADCELL_SCK_PIN 2

HX711 scale;

void setup() {
  Serial.begin(9600);
  scale.begin(LOADCELL_DOUT_PIN, LOADCELL_SCK_PIN);
  
  Serial.println("=== HX711 Calibration Utility ===");
  Serial.println("1. Clear the scale (remove all items).");
  Serial.println("2. Taring... please wait.");
  
  delay(2000);
  scale.set_scale();
  scale.tare(); // Reset the scale to 0
  
  Serial.println("Tare complete.");
  Serial.println("3. Now, place an object of KNOWN weight (e.g. a 100g weight, water bottle, etc.) on the scale.");
  Serial.println("4. Open Serial Monitor, type the weight of the object in grams (e.g. 100 or 500) and press Enter.");
}

void loop() {
  if (Serial.available() > 0) {
    float known_weight = Serial.parseFloat();
    if (known_weight > 0) {
      Serial.print("Received known weight: ");
      Serial.print(known_weight);
      Serial.println("g");
      
      // Get the raw average reading (raw value - tare offset)
      long raw_value = scale.get_value(10);
      
      // Calculate the calibration factor
      float calculated_factor = (float)raw_value / known_weight;
      
      Serial.println("\n-------------------------------------------");
      Serial.print("Calculated Calibration Factor: ");
      Serial.println(calculated_factor, 2);
      Serial.println("-------------------------------------------");
      Serial.println("Copy this number (keep the negative sign if negative) and put it in your main code:");
      Serial.print("float calibration_factor = ");
      Serial.print(calculated_factor, 2);
      Serial.println(";");
      Serial.println("-------------------------------------------\n");
      
      Serial.println("You can place another item or type another weight to try again.");
    }
  }
}
