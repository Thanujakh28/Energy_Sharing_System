#if !defined(ESP32) && !defined(ESP8266)
#error "Select an ESP32 or ESP8266 board in Tools > Board"
#endif

#if defined(ESP8266)
#include <ESP8266WiFi.h>
#else
#include <WiFi.h>
#endif
#include <PubSubClient.h>
#include <Wire.h>
#include <Adafruit_INA219.h>

// =====================================================
// HOUSE B - ESP32
// =====================================================

// Wi-Fi  (must be the SAME 2.4 GHz network as the PC running Mosquitto)
const char* WIFI_SSID = "vivo";
const char* WIFI_PASSWORD = "12345678";

// MQTT
const char* MQTT_SERVER = "10.253.166.132";
const int MQTT_PORT = 1883;

// =====================================================
// PINS
// =====================================================

#define I2C_SDA 21
#define I2C_SCL 22

#define RELAY_PIN 26

// =====================================================
// INA219
// =====================================================

Adafruit_INA219 ina219(0x40);

bool ina219OK = false;

// =====================================================
// MQTT
// =====================================================

WiFiClient espClient;
PubSubClient mqttClient(espClient);

// =====================================================
// SOLAR DECISION
// =====================================================

const float SOLAR_ON_THRESHOLD = 0.30;
const float SOLAR_OFF_THRESHOLD = 0.20;

// If House A stops reporting for this long, fall back to Government (fail-safe)
const unsigned long HOUSE_A_STALE_MS = 30000;

float houseASolarPower = 0.0;

unsigned long lastHouseAMessage = 0;

bool solarMode = false;

// =====================================================
// TIMERS
// =====================================================

const unsigned long SENSOR_INTERVAL = 5000;
const unsigned long MQTT_RETRY_INTERVAL = 5000;

unsigned long lastSensorRead = 0;
unsigned long lastMQTTAttempt = 0;
unsigned long lastEnergyMillis = 0;

// Wi-Fi connection state machine
bool wifiConnecting = false;
unsigned long wifiStartTime = 0;
unsigned long lastWiFiRetry = 0;
const unsigned long WIFI_RETRY_INTERVAL = 10000;

// =====================================================
// ENERGY
// =====================================================

double loadEnergyWh = 0.0;

// =====================================================
// RELAY
// =====================================================

void setRelay(bool solar)
{
  if (solar == solarMode)
  {
    return;
  }

  solarMode = solar;

  if (solarMode)
  {
    // ON = SOLAR
    digitalWrite(
      RELAY_PIN,
      HIGH
    );

    Serial.println();
    Serial.println("================================");
    Serial.println("SOURCE: SOLAR");
    Serial.println("RELAY: ON");
    Serial.println("================================");
  }
  else
  {
    // OFF = GOVERNMENT
    digitalWrite(
      RELAY_PIN,
      LOW
    );

    Serial.println();
    Serial.println("================================");
    Serial.println("SOURCE: GOVERNMENT");
    Serial.println("RELAY: OFF");
    Serial.println("================================");
  }
}

// =====================================================
// GOVERNMENT FAIL-SAFE
// =====================================================

void selectGovernment()
{
  solarMode = false;

  digitalWrite(
    RELAY_PIN,
    LOW
  );
}

// =====================================================
// TCP TEST
// =====================================================

void testMQTT_TCP()
{
  Serial.println();
  Serial.println("================================");
  Serial.println("MQTT TCP NETWORK TEST - HOUSE B");
  Serial.println("================================");

  Serial.print("ESP32 IP: ");
  Serial.println(WiFi.localIP());

  Serial.print("Gateway: ");
  Serial.println(WiFi.gatewayIP());

  Serial.print("Testing: ");
  Serial.print(MQTT_SERVER);
  Serial.print(":");
  Serial.println(MQTT_PORT);

  WiFiClient testClient;

  unsigned long start = millis();

  if (
    testClient.connect(
      MQTT_SERVER,
      MQTT_PORT
    )
  )
  {
    Serial.println(
      "TCP PORT 1883: OPEN"
    );

    Serial.println(
      "ESP32 CAN REACH MOSQUITTO"
    );

    testClient.stop();
  }
  else
  {
    Serial.println(
      "TCP PORT 1883: FAILED"
    );

    Serial.println(
      "ESP32 CANNOT REACH MOSQUITTO"
    );
  }

  Serial.print("Test time: ");
  Serial.print(millis() - start);
  Serial.println(" ms");

  Serial.println(
    "================================"
  );
}

// =====================================================
// WIFI
// =====================================================

void connectWiFi()
{
  // ---------------------------------------------------
  // Already connected
  // ---------------------------------------------------
  if (WiFi.status() == WL_CONNECTED)
  {
    if (wifiConnecting)
    {
      wifiConnecting = false;

      Serial.println();
      Serial.println("Wi-Fi CONNECTED");

      // Force an immediate MQTT (re)connect after Wi-Fi is up
      lastMQTTAttempt = 0;

      Serial.print("IP: ");
      Serial.println(WiFi.localIP());

      Serial.print("Gateway: ");
      Serial.println(WiFi.gatewayIP());

      Serial.print("RSSI: ");
      Serial.print(WiFi.RSSI());
      Serial.println(" dBm");
    }

    return;
  }

  // ---------------------------------------------------
  // Attempt in progress -> just wait for it
  // ---------------------------------------------------
  if (wifiConnecting)
  {
    if (millis() - wifiStartTime < 15000)
    {
      return;
    }

    // Timed out
    wifiConnecting = false;

    Serial.println();
    Serial.println("Wi-Fi CONNECTION FAILED");

    Serial.print("Wi-Fi status code: ");
    Serial.println(WiFi.status());

    selectGovernment();
  }

  // ---------------------------------------------------
  // Start a new attempt (only when the radio is idle,
  // otherwise esp_wifi rejects the config with
  // "sta is connecting, cannot set config")
  // ---------------------------------------------------
  if (lastWiFiRetry != 0 &&
      millis() - lastWiFiRetry < WIFI_RETRY_INTERVAL)
  {
    return;
  }

  lastWiFiRetry = millis();

  Serial.println();
  Serial.println("Connecting Wi-Fi...");
  Serial.print("SSID: ");
  Serial.println(WIFI_SSID);

  // Tear down MQTT / socket before touching the radio
  mqttClient.disconnect();
  espClient.stop();

  WiFi.persistent(false);
  WiFi.disconnect(true);
  delay(50);
  WiFi.mode(WIFI_STA);
#if defined(ESP8266)
  WiFi.setSleepMode(WIFI_NONE_SLEEP);
#else
  WiFi.setSleep(false);
#endif
  WiFi.setAutoReconnect(false);

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

  wifiStartTime = millis();
  wifiConnecting = true;
}

// =====================================================
// WIFI DIAGNOSTIC SCAN
// =====================================================

void wifiScan()
{
  Serial.println("Scanning Wi-Fi networks...");

  int n = WiFi.scanNetworks();

  if (n <= 0)
  {
    Serial.println("No Wi-Fi networks found");
  }
  else
  {
    Serial.print(n);
    Serial.println(" networks found:");

    for (int i = 0; i < n; i++)
    {
      Serial.print("  ");
      Serial.print(WiFi.SSID(i));
      Serial.print("  ");
      Serial.print(WiFi.RSSI(i));
      Serial.print(" dBm  ch");
      Serial.println(WiFi.channel(i));
    }
  }

  WiFi.scanDelete();
}

// =====================================================
// MQTT CALLBACK
// =====================================================

void mqttCallback(
  char* topic,
  byte* payload,
  unsigned int length
)
{
  String message = "";

  for (
    unsigned int i = 0;
    i < length;
    i++
  )
  {
    message +=
      (char)payload[i];
  }

  Serial.println();
  Serial.println(
    "========== MQTT MESSAGE =========="
  );

  Serial.print(
    "Topic: "
  );

  Serial.println(
    topic
  );

  Serial.print(
    "Payload: "
  );

  Serial.println(
    message
  );

  // ===================================================
  // HOUSE A SOLAR
  // ===================================================

  if (
    String(topic) ==
    "houseA/solar"
  )
  {
    int powerPosition =
      message.indexOf(
        "\"power\":"
      );

    if (
      powerPosition >= 0
    )
    {
      int start =
        powerPosition + 8;

      int end =
        message.indexOf(
          ",",
          start
        );

      if (end < 0)
      {
        end =
          message.indexOf(
            "}",
            start
          );
      }

      if (
        end > start
      )
      {
        String powerString =
          message.substring(
            start,
            end
          );

        houseASolarPower =
          powerString.toFloat();

        lastHouseAMessage = millis();

        Serial.print(
          "House A Solar Power: "
        );

        Serial.print(
          houseASolarPower,
          3
        );

        Serial.println(
          " W"
        );

        // =============================================
        // SOLAR AVAILABLE
        // =============================================

        if (
          !solarMode &&
          houseASolarPower >=
            SOLAR_ON_THRESHOLD
        )
        {
          Serial.println(
            "Solar sufficient -> SOLAR"
          );

          setRelay(true);
        }

        // =============================================
        // SOLAR NOT AVAILABLE
        // =============================================

        else if (
          solarMode &&
          houseASolarPower <=
            SOLAR_OFF_THRESHOLD
        )
        {
          Serial.println(
            "Solar insufficient -> GOVERNMENT"
          );

          setRelay(false);
        }
      }
    }
  }
}

// =====================================================
// MQTT CONNECT
// =====================================================

bool connectMQTT()
{
  if (
    mqttClient.connected()
  )
  {
    return true;
  }

  // Close any half-open socket so the reconnect starts clean
  espClient.stop();

  Serial.println();
  Serial.println(
    "Trying MQTT..."
  );

  Serial.print(
    "Broker: "
  );

  Serial.print(
    MQTT_SERVER
  );

  Serial.print(
    ":"
  );

  Serial.println(
    MQTT_PORT
  );

  String clientID =
    "HouseB-";

  clientID +=
    WiFi.macAddress();

  if (
    mqttClient.connect(
      clientID.c_str()
    )
  )
  {
    Serial.println(
      "MQTT CONNECTED"
    );

    mqttClient.subscribe(
      "houseA/solar"
    );

    Serial.println(
      "Subscribed: houseA/solar"
    );

    return true;
  }

  Serial.print(
    "MQTT failed, state = "
  );

  Serial.println(
    mqttClient.state()
  );

  selectGovernment();

  return false;
}

// =====================================================
// MQTT CHECK
// =====================================================

void checkMQTT()
{
  if (
    WiFi.status() !=
    WL_CONNECTED
  )
  {
    selectGovernment();
    return;
  }

  if (
    mqttClient.connected()
  )
  {
    mqttClient.loop();
    return;
  }

  if (
    millis() -
    lastMQTTAttempt >=
    MQTT_RETRY_INTERVAL
  )
  {
    lastMQTTAttempt =
      millis();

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
  Serial.println(
    "================================"
  );

  Serial.println(
    "SMART RESOURCE EQUITY GRID"
  );

  Serial.println(
    "HOUSE B - ESP32"
  );

  Serial.println(
    "================================"
  );

  // ===================================================
  // RELAY
  // ===================================================

  pinMode(
    RELAY_PIN,
    OUTPUT
  );

  // DEFAULT = GOVERNMENT
  selectGovernment();

  Serial.println(
    "Initial source: GOVERNMENT"
  );

  // ===================================================
  // I2C
  // ===================================================

  Wire.begin(
    I2C_SDA,
    I2C_SCL
  );

  // ===================================================
  // INA219
  // ===================================================

  ina219OK =
    ina219.begin();

  // Adafruit BusIO calls Wire.begin() with no arguments inside begin();
  // restore the intended SDA/SCL pins before taking any readings.
  Wire.begin(
    I2C_SDA,
    I2C_SCL
  );

  if (ina219OK)
  {
    Serial.println(
      "INA219 DETECTED"
    );
  }
  else
  {
    Serial.println(
      "INA219 NOT DETECTED"
    );
  }

  // ===================================================
  // WIFI
  // ===================================================

  connectWiFi();

  // Wait for the initial Wi-Fi connection (max 15 s)
  {
    unsigned long wifiWaitStart = millis();

    while (WiFi.status() != WL_CONNECTED &&
           millis() - wifiWaitStart < 15000)
    {
      delay(200);
    }

    if (WiFi.status() == WL_CONNECTED)
    {
      wifiConnecting = false;

      Serial.println();
      Serial.println("Wi-Fi CONNECTED");

      Serial.print("IP: ");
      Serial.println(WiFi.localIP());

      lastMQTTAttempt = 0;
    }
    else
    {
      wifiConnecting = false;

      Serial.println();
      Serial.println("Wi-Fi CONNECTION FAILED");

      Serial.print("Wi-Fi status code: ");
      Serial.println(WiFi.status());

      wifiScan();
    }
  }

  // ===================================================
  // MQTT
  // ===================================================

  mqttClient.setServer(
    MQTT_SERVER,
    MQTT_PORT
  );

  mqttClient.setCallback(
    mqttCallback
  );

  // Longer keepalive + socket timeout tolerate weak Wi-Fi without false drops.
  mqttClient.setKeepAlive(120);

  mqttClient.setSocketTimeout(10);

  mqttClient.setBufferSize(512);

  // TCP TEST
  testMQTT_TCP();

  // MQTT TEST
  connectMQTT();

  // ===================================================
  // ENERGY
  // ===================================================

  lastEnergyMillis =
    millis();

  Serial.println();
  Serial.println(
    "================================"
  );

  Serial.println(
    "HOUSE B READY"
  );

  Serial.println(
    "================================"
  );
}

// =====================================================
// LOOP
// =====================================================

void loop()
{
  // ===================================================
  // WIFI
  // ===================================================

  if (
    WiFi.status() !=
    WL_CONNECTED
  )
  {
    selectGovernment();
    connectWiFi();
  }

  // ===================================================
  // MQTT
  // ===================================================

  checkMQTT();

  // ===================================================
  // FAIL-SAFE: House A silent -> Government
  // ===================================================

  if (
    solarMode &&
    millis() - lastHouseAMessage >=
      HOUSE_A_STALE_MS
  )
  {
    Serial.println(
      "House A data stale -> GOVERNMENT"
    );

    setRelay(false);
  }

  // ===================================================
  // SENSOR
  // ===================================================

  if (
    millis() -
    lastSensorRead >=
    SENSOR_INTERVAL
  )
  {
    lastSensorRead =
      millis();

    readAndPublishLoad();
  }
}

// =====================================================
// HOUSE B LOAD
// =====================================================

void readAndPublishLoad()
{
  if (!ina219OK)
  {
    return;
  }

  float shunt_mV =
    ina219.getShuntVoltage_mV();

  float busVoltage =
    ina219.getBusVoltage_V();

  float current_mA =
    ina219.getCurrent_mA();

  float power_mW =
    ina219.getPower_mW();

  // Do not publish garbage if the I2C transaction failed.
  if (!ina219.success())
  {
    Serial.println(
      "WARNING: INA219 read failed - skipping publish"
    );

    return;
  }

  float power_W =
    power_mW / 1000.0;

  // ===================================================
  // ENERGY
  // ===================================================

  unsigned long now =
    millis();

  double hoursElapsed =
    (now - lastEnergyMillis)
    / 3600000.0;

  lastEnergyMillis =
    now;

  loadEnergyWh +=
    power_W *
    hoursElapsed;

  // ===================================================
  // SERIAL
  // ===================================================

  Serial.println();
  Serial.println(
    "========== HOUSE B =========="
  );

  Serial.print(
    "Voltage: "
  );

  Serial.print(
    busVoltage,
    3
  );

  Serial.println(
    " V"
  );

  Serial.print(
    "Shunt: "
  );

  Serial.print(
    shunt_mV,
    3
  );

  Serial.println(
    " mV"
  );

  Serial.print(
    "Current: "
  );

  Serial.print(
    current_mA,
    3
  );

  Serial.println(
    " mA"
  );

  Serial.print(
    "Power: "
  );

  Serial.print(
    power_W,
    3
  );

  Serial.println(
    " W"
  );

  Serial.print(
    "Energy: "
  );

  Serial.print(
    loadEnergyWh,
    6
  );

  Serial.println(
    " Wh"
  );

  Serial.print(
    "House A Solar: "
  );

  Serial.print(
    houseASolarPower,
    3
  );

  Serial.println(
    " W"
  );

  Serial.print(
    "Source: "
  );

  if (solarMode)
  {
    Serial.println(
      "SOLAR"
    );
  }
  else
  {
    Serial.println(
      "GOVERNMENT"
    );
  }

  // ===================================================
  // MQTT
  // ===================================================

  if (
    !mqttClient.connected()
  )
  {
    Serial.println(
      "MQTT unavailable"
    );

    return;
  }

  // ===================================================
  // HOUSE B LOAD
  // ===================================================

  char loadPayload[256];

  snprintf(
    loadPayload,
    sizeof(loadPayload),

    "{\"voltage\":%.3f,\"current\":%.3f,\"power\":%.3f,\"energy\":%.6f,\"shunt\":%.3f,\"ok\":1}",

    busVoltage,
    current_mA / 1000.0,
    power_W,
    loadEnergyWh,
    shunt_mV
  );

  mqttClient.publish(
    "houseB/load",
    loadPayload
  );

  // ===================================================
  // HOUSE B SOURCE
  // ===================================================

  char sourcePayload[256];

  snprintf(
    sourcePayload,
    sizeof(sourcePayload),

    "{\"source\":\"%s\",\"solarPower\":%.3f}",

    solarMode
      ? "Solar"
      : "Government",

    houseASolarPower
  );

  mqttClient.publish(
    "houseB/source",
    sourcePayload
  );

  // ===================================================
  // HOUSE B RELAY
  // ===================================================

  char relayPayload[256];

  snprintf(
    relayPayload,
    sizeof(relayPayload),

    "{\"relay\":\"%s\",\"source\":\"%s\"}",

    solarMode
      ? "ON"
      : "OFF",

    solarMode
      ? "Solar"
      : "Government"
  );

  mqttClient.publish(
    "houseB/relay",
    relayPayload
  );

  Serial.println(
    "House B MQTT data published"
  );
}