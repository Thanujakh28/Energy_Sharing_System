#include <ESP8266WiFi.h>
#include <PubSubClient.h>
#include <Wire.h>
#include <Adafruit_INA219.h>

// =====================================================
// HOUSE A - ESP8266
// =====================================================

// Wi-Fi
const char* WIFI_SSID = "vivo";
const char* WIFI_PASSWORD = "12345678";

// MQTT
const char* MQTT_SERVER = "10.253.166.132";
const int MQTT_PORT = 1883;

// =====================================================
// MQTT
// =====================================================

WiFiClient espClient;
PubSubClient mqttClient(espClient);

// =====================================================
// INA219
// =====================================================

// INA219 #1 = SOLAR
#define INA1_SDA D2
#define INA1_SCL D1

// INA219 #2 = LOAD
#define INA2_SDA D6
#define INA2_SCL D7

Adafruit_INA219 ina1(0x40);
Adafruit_INA219 ina2(0x40);

bool ina1OK = false;
bool ina2OK = false;

// =====================================================
// TIMERS
// =====================================================

const unsigned long SENSOR_INTERVAL = 5000;
const unsigned long MQTT_RETRY_INTERVAL = 5000;
const unsigned long WIFI_RETRY_INTERVAL = 10000;

unsigned long lastSensorRead = 0;
unsigned long lastMQTTAttempt = 0;
unsigned long lastEnergyMillis = 0;
unsigned long lastWiFiRetry = 0;

// =====================================================
// ENERGY
// =====================================================

double solarEnergyWh = 0.0;
double loadEnergyWh = 0.0;

// =====================================================
// I2C BUS
// =====================================================

void selectINA1Bus()
{
  Wire.begin(INA1_SDA, INA1_SCL);
  delay(5);
}

void selectINA2Bus()
{
  Wire.begin(INA2_SDA, INA2_SCL);
  delay(5);
}

// Adafruit BusIO calls Wire.begin() inside ina.begin(). Re-select the
// intended bus afterwards and probe address 0x40 directly so a missing
// sensor is never reported as detected.
bool verifyINAOnBus()
{
  Wire.beginTransmission(0x40);
  return Wire.endTransmission() == 0;
}

// =====================================================
// TCP TEST
// =====================================================

void testMQTT_TCP()
{
  Serial.println();
  Serial.println("================================");
  Serial.println("MQTT TCP NETWORK TEST - HOUSE A");
  Serial.println("================================");

  Serial.print("ESP8266 IP: ");
  Serial.println(WiFi.localIP());

  Serial.print("Testing: ");
  Serial.print(MQTT_SERVER);
  Serial.print(":");
  Serial.println(MQTT_PORT);

  WiFiClient testClient;

  unsigned long start = millis();

  if (testClient.connect(MQTT_SERVER, MQTT_PORT))
  {
    Serial.println("TCP PORT 1883: OPEN");
    Serial.println("ESP8266 CAN REACH MOSQUITTO");
  }
  else
  {
    Serial.println("TCP PORT 1883: FAILED");
    Serial.println("ESP8266 CANNOT REACH MOSQUITTO");
  }

  // Always close the test socket so repeated retries cannot exhaust FDs
  testClient.stop();

  Serial.print("Test time: ");
  Serial.print(millis() - start);
  Serial.println(" ms");

  Serial.println("================================");
}

// =====================================================
// WIFI
// =====================================================

void connectWiFi()
{
  if (WiFi.status() == WL_CONNECTED)
    return;

  // Back off between attempts so we don't block the loop every cycle
  if (lastWiFiRetry != 0 &&
      millis() - lastWiFiRetry < WIFI_RETRY_INTERVAL)
  {
    return;
  }

  lastWiFiRetry = millis();

  Serial.println();
  Serial.println("Connecting Wi-Fi...");

  WiFi.mode(WIFI_STA);

  WiFi.begin(
    WIFI_SSID,
    WIFI_PASSWORD
  );

  unsigned long startTime = millis();

  while (
    WiFi.status() != WL_CONNECTED &&
    millis() - startTime < 15000
  )
  {
    delay(500);
    Serial.print(".");
  }

  Serial.println();

  if (WiFi.status() == WL_CONNECTED)
  {
    Serial.println("Wi-Fi CONNECTED");

    Serial.print("IP: ");
    Serial.println(WiFi.localIP());

    Serial.print("Gateway: ");
    Serial.println(WiFi.gatewayIP());

    Serial.print("RSSI: ");
    Serial.print(WiFi.RSSI());
    Serial.println(" dBm");
  }
  else
  {
    Serial.println("Wi-Fi CONNECTION FAILED");
  }
}

// =====================================================
// MQTT CONNECT
// =====================================================

bool connectMQTT()
{
  if (mqttClient.connected())
    return true;

  // Close any half-open socket so the reconnect starts clean
  espClient.stop();

  Serial.println();
  Serial.println("Trying MQTT...");

  Serial.print("Broker: ");
  Serial.print(MQTT_SERVER);
  Serial.print(":");
  Serial.println(MQTT_PORT);

  String clientID = "HouseA-ESP8266-";
  clientID += String(ESP.getChipId(), HEX);

  if (
    mqttClient.connect(
      clientID.c_str()
    )
  )
  {
    Serial.println("MQTT CONNECTED");

    return true;
  }

  Serial.print(
    "MQTT failed, state = "
  );

  Serial.println(
    mqttClient.state()
  );

  return false;
}

// =====================================================
// MQTT CHECK
// =====================================================

void checkMQTT()
{
  if (WiFi.status() != WL_CONNECTED)
    return;

  if (mqttClient.connected())
  {
    mqttClient.loop();
    return;
  }

  if (
    millis() - lastMQTTAttempt >=
    MQTT_RETRY_INTERVAL
  )
  {
    lastMQTTAttempt = millis();

    testMQTT_TCP();
    connectMQTT();
  }
}

// =====================================================
// SETUP
// =====================================================

void setup()
{
  Serial.begin(115200);

  delay(1000);

  Serial.println();
  Serial.println("================================");
  Serial.println("SMART RESOURCE EQUITY GRID");
  Serial.println("HOUSE A - ESP8266");
  Serial.println("================================");

  // ===================================================
  // INA219 #1
  // ===================================================

  Serial.println();
  Serial.println("Initializing INA219 #1...");

  selectINA1Bus();

  ina1OK = ina1.begin();

  // Restore the custom pins after the library's Wire.begin() reset.
  selectINA1Bus();
  ina1OK = ina1OK && verifyINAOnBus();

  if (ina1OK)
  {
    // Low-current solar range: 16 V / 400 mA gives 20 uA/current LSB
    // and 0.4 mW power LSB, so small readings are not rounded to zero.
    ina1.setCalibration_16V_400mA();

    Serial.println(
      "INA219 #1 DETECTED"
    );
  }
  else
  {
    Serial.println(
      "INA219 #1 NOT DETECTED"
    );
  }

  // ===================================================
  // INA219 #2
  // ===================================================

  Serial.println();
  Serial.println("Initializing INA219 #2...");

  selectINA2Bus();

  ina2OK = ina2.begin();

  // Restore the custom pins after the library's Wire.begin() reset.
  selectINA2Bus();
  ina2OK = ina2OK && verifyINAOnBus();

  if (ina2OK)
  {
    // Same low-current range for the house load sensor.
    ina2.setCalibration_16V_400mA();

    Serial.println(
      "INA219 #2 DETECTED"
    );
  }
  else
  {
    Serial.println(
      "INA219 #2 NOT DETECTED"
    );
  }

  // ===================================================
  // WIFI
  // ===================================================

  // Keep the station link alive across brief router/MQTT interruptions.
  WiFi.setAutoReconnect(true);
  WiFi.persistent(false);

  connectWiFi();

  // ===================================================
  // MQTT
  // ===================================================

  mqttClient.setServer(
    MQTT_SERVER,
    MQTT_PORT
  );

  // Longer keepalive + socket timeout tolerate weak Wi-Fi without false drops.
  mqttClient.setKeepAlive(120);

  mqttClient.setSocketTimeout(10);

  mqttClient.setBufferSize(512);

  testMQTT_TCP();

  connectMQTT();

  // ===================================================
  // ENERGY
  // ===================================================

  lastEnergyMillis = millis();

  Serial.println();
  Serial.println("================================");
  Serial.println("HOUSE A READY");
  Serial.println("================================");
}

// =====================================================
// LOOP
// =====================================================

void loop()
{
  if (WiFi.status() != WL_CONNECTED)
  {
    connectWiFi();
  }

  checkMQTT();

  if (
    millis() - lastSensorRead >=
    SENSOR_INTERVAL
  )
  {
    lastSensorRead = millis();

    readSensors();
  }
}

// =====================================================
// SENSOR READING
// =====================================================

void readSensors()
{
  float solarBusVoltage = 0.0;
  float solarShuntVoltage = 0.0;
  float solarCurrent_mA = 0.0;
  float solarPower_mW = 0.0;

  float loadBusVoltage = 0.0;
  float loadShuntVoltage = 0.0;
  float loadCurrent_mA = 0.0;
  float loadPower_mW = 0.0;

  bool solarReadOK = false;
  bool loadReadOK = false;

  // ===================================================
  // SOLAR INA219
  // ===================================================

  if (ina1OK)
  {
    selectINA1Bus();

    solarBusVoltage =
      ina1.getBusVoltage_V();

    solarShuntVoltage =
      ina1.getShuntVoltage_mV();

    solarCurrent_mA =
      ina1.getCurrent_mA();

    solarPower_mW =
      ina1.getPower_mW();

    // Never publish stale/uninitialized data if the I2C read failed.
    solarReadOK = ina1.success();

    if (!solarReadOK)
    {
      solarBusVoltage = 0.0;
      solarShuntVoltage = 0.0;
      solarCurrent_mA = 0.0;
      solarPower_mW = 0.0;
    }
  }

  // ===================================================
  // LOAD INA219
  // ===================================================

  if (ina2OK)
  {
    selectINA2Bus();

    loadBusVoltage =
      ina2.getBusVoltage_V();

    loadShuntVoltage =
      ina2.getShuntVoltage_mV();

    loadCurrent_mA =
      ina2.getCurrent_mA();

    loadPower_mW =
      ina2.getPower_mW();

    // Never publish stale/uninitialized data if the I2C read failed.
    loadReadOK = ina2.success();

    if (!loadReadOK)
    {
      loadBusVoltage = 0.0;
      loadShuntVoltage = 0.0;
      loadCurrent_mA = 0.0;
      loadPower_mW = 0.0;
    }
  }

  if (!solarReadOK || !loadReadOK)
  {
    Serial.println(
      "WARNING: one or more INA219 reads failed"
    );
  }

  float solarPower_W =
    solarPower_mW / 1000.0;

  float loadPower_W =
    loadPower_mW / 1000.0;

  // ===================================================
  // ENERGY
  // ===================================================

  unsigned long now = millis();

  double hoursElapsed =
    (now - lastEnergyMillis)
    / 3600000.0;

  lastEnergyMillis = now;

  solarEnergyWh +=
    solarPower_W * hoursElapsed;

  loadEnergyWh +=
    loadPower_W * hoursElapsed;

  float surplus_W =
    solarPower_W - loadPower_W;

  // ===================================================
  // SERIAL
  // ===================================================

  Serial.println();
  Serial.println("================================");
  Serial.println("HOUSE A");
  Serial.println("================================");

  Serial.println("--- SOLAR ---");

  Serial.print("Voltage: ");
  Serial.print(solarBusVoltage, 3);
  Serial.println(" V");

  Serial.print("Shunt: ");
  Serial.print(solarShuntVoltage, 3);
  Serial.println(" mV");

  Serial.print("Current: ");
  Serial.print(solarCurrent_mA, 3);
  Serial.println(" mA");

  Serial.print("Power: ");
  Serial.print(solarPower_W, 3);
  Serial.println(" W");

  Serial.print("Energy: ");
  Serial.print(solarEnergyWh, 6);
  Serial.println(" Wh");

  Serial.println("--- LOAD ---");

  Serial.print("Voltage: ");
  Serial.print(loadBusVoltage, 3);
  Serial.println(" V");

  Serial.print("Shunt: ");
  Serial.print(loadShuntVoltage, 3);
  Serial.println(" mV");

  Serial.print("Current: ");
  Serial.print(loadCurrent_mA, 3);
  Serial.println(" mA");

  Serial.print("Power: ");
  Serial.print(loadPower_W, 3);
  Serial.println(" W");

  Serial.print("Energy: ");
  Serial.print(loadEnergyWh, 6);
  Serial.println(" Wh");

  Serial.print("Surplus: ");
  Serial.print(surplus_W, 3);
  Serial.println(" W");

  // ===================================================
  // MQTT PUBLISH
  // ===================================================

  if (!mqttClient.connected())
  {
    Serial.println(
      "MQTT unavailable - not publishing"
    );

    return;
  }

  char solarPayload[256];

  snprintf(
    solarPayload,
    sizeof(solarPayload),
    "{\"voltage\":%.3f,\"current\":%.6f,\"power\":%.6f,\"energy\":%.6f,\"shunt\":%.3f,\"ok\":%d}",
    solarBusVoltage,
    solarCurrent_mA / 1000.0,
    solarPower_W,
    solarEnergyWh,
    solarShuntVoltage,
    solarReadOK ? 1 : 0
  );

  mqttClient.publish(
    "houseA/solar",
    solarPayload
  );

  char loadPayload[256];

  snprintf(
    loadPayload,
    sizeof(loadPayload),
    "{\"voltage\":%.3f,\"current\":%.6f,\"power\":%.6f,\"energy\":%.6f,\"shunt\":%.3f,\"ok\":%d}",
    loadBusVoltage,
    loadCurrent_mA / 1000.0,
    loadPower_W,
    loadEnergyWh,
    loadShuntVoltage,
    loadReadOK ? 1 : 0
  );

  mqttClient.publish(
    "houseA/load",
    loadPayload
  );

  char surplusPayload[256];

  snprintf(
    surplusPayload,
    sizeof(surplusPayload),
    "{\"solarPower\":%.3f,\"loadPower\":%.3f,\"surplus\":%.3f}",
    solarPower_W,
    loadPower_W,
    surplus_W
  );

  mqttClient.publish(
    "houseA/surplus",
    surplusPayload
  );

  Serial.println(
    "MQTT data published"
  );
}