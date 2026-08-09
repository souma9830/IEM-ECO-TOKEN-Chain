#include <SPI.h>
#include <MFRC522.h>
#include "HX711.h"

// Pin Definitions
#define SS_PIN 10
#define RST_PIN 9
#define LOADCELL_DOUT_PIN 3
#define LOADCELL_SCK_PIN 2

// Objects (AFTER defines)
MFRC522 rfid(SS_PIN, RST_PIN);
HX711 scale;

// State Definitions
enum SystemState {
  STATE_1_WAITING_FOR_RFID,
  STATE_2_TIMER_ACTIVE,
  STATE_3_READ_WEIGHT,
  STATE_4_SEND_DATA,
  STATE_5_RESET_SYSTEM
};

SystemState currentState = STATE_1_WAITING_FOR_RFID;

unsigned long depositTimerStart = 0;
const unsigned long dropWindow = 10000;

String currentUid = "";
float currentWeight = 0; 
float previousWeight = 0;
float actualWeight = 0;

float calibration_factor = -264.6; 
// Calculated perfectly from your successful upload: -1857.0 * (2.85g / 20g) = -264.6

void setup() {
  Serial.begin(9600);
  SPI.begin();
  rfid.PCD_Init();
  
  scale.begin(LOADCELL_DOUT_PIN, LOADCELL_SCK_PIN);
  
  Serial.println("======================================");
  Serial.print("UPLOAD SUCCESS! Current calibration factor: ");

  Serial.println("======================================");
  
  Serial.println("Calibrating scale... please wait.");
  scale.set_scale(calibration_factor); 
  scale.tare();                        


  Serial.println("System Ready: Scan RFID to start");
}

void loop() {

  switch (currentState) {

    case STATE_1_WAITING_FOR_RFID:
      if (rfid.PICC_IsNewCardPresent() && rfid.PICC_ReadCardSerial()) {

        currentUid = "";
        for (byte i = 0; i < rfid.uid.size; i++) {
          currentUid += String(rfid.uid.uidByte[i] < 0x10 ? "0" : "");
          currentUid += String(rfid.uid.uidByte[i], HEX);
        }
        currentUid.toUpperCase();

        Serial.println("Card detected");
        Serial.println("Drop waste now...");

        depositTimerStart = millis();
        currentState = STATE_2_TIMER_ACTIVE;

        rfid.PICC_HaltA();
        rfid.PCD_StopCrypto1();
      }
      break;

    case STATE_2_TIMER_ACTIVE:
      if (millis() - depositTimerStart >= dropWindow) {
        currentState = STATE_3_READ_WEIGHT;
      }
      break;

    case STATE_3_READ_WEIGHT:
      // Average over 10 readings for better stability
      currentWeight = scale.get_units(10); 
      
      // Print debug info so we can see what the load cell is actually doing
      Serial.print("DEBUG_RAW: ");
      Serial.println(scale.read_average(10));
      Serial.print("DEBUG_WEIGHT: ");
      Serial.println(currentWeight, 3);

      // 3) Calculate actual weight
      actualWeight = currentWeight - previousWeight;

      // 4) Ignore small noise (both positive and negative)
      if (abs(actualWeight) < 1) {
        Serial.println("Weight change too small. Ignored.");
        currentState = STATE_5_RESET_SYSTEM;
        break;
      }
      
      currentState = STATE_4_SEND_DATA;
      break;

    case STATE_4_SEND_DATA:
      // 6) Send correct data
      Serial.print(currentUid);
      Serial.print(",");
      Serial.println(actualWeight, 2); // Print actualWeight with 2 decimal places
      
      // 7) Update previous weight
      if (actualWeight > 0) {
        previousWeight = currentWeight;
      } else if (actualWeight < 0) {
        // 8) Reset completely when bin is emptied (IMPORTANT)
        if (currentWeight < 5) {
          previousWeight = 0;
        } else {
          previousWeight = currentWeight;
        }
      }

      currentState = STATE_5_RESET_SYSTEM;
      break;

    case STATE_5_RESET_SYSTEM:
      delay(5000);
      currentUid = "";
      currentWeight = 0;
      Serial.println("System Reset. Ready for next scan.");
      currentState = STATE_1_WAITING_FOR_RFID;
      break;
  }
}