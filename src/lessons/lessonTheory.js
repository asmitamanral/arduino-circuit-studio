/**
 * Detailed Electronics & Embedded Theory Reference for All 12 Ardence Lessons
 * Keyed by lesson.id (1..12).
 */
export const LESSON_THEORY = {
  1: {
    headline: 'Microcontroller Architecture & Digital Logic',
    summary:
      'The Arduino Uno is built around the ATmega328P — an 8-bit Harvard-architecture microcontroller. It fetches machine instructions from 32 KB Flash memory while executing arithmetic and I/O register updates inside 2 KB of SRAM at 16 million clock ticks per second.',
    sections: [
      {
        title: 'Digital Logic Levels (5V TTL)',
        body: 'Digital pins interpret voltages as binary states: anything near 0 V (below ~1.5 V) is LOW (0), and anything near 5 V (above ~3.0 V) is HIGH (1). Internal CMOS push-pull transistors actively pull an OUTPUT pin to either the 5V rail or ground.'
      },
      {
        title: 'setup() vs loop() Execution Model',
        body: 'When powered on, the bootloader checks briefly for new code over USB-serial, then jumps into setup() once to configure pin directions and peripherals. After setup() returns, the MCU runs loop() indefinitely inside a hidden while(true) loop.'
      },
      {
        title: 'Voltage Regulation & Protection',
        body: 'The barrel jack feeds a linear 5V regulator (NCP1117) that sheds excess voltage as heat. USB power bypasses it through a 500 mA resettable polyfuse and an automatic MOSFET switch so USB and external power never collide.'
      }
    ],
    formula: {
      label: 'Clock Period & Instruction Timing',
      expr: 'T = 1 / f = 1 / 16 MHz = 62.5 ns',
      example: 'A delay(500) pauses for 8,000,000 CPU clock cycles — enough time for millions of basic instructions.'
    },
    mistakes: [
      'Drawing more than 20 mA from a single I/O pin or 200 mA total across all pins can overheat the ATmega328P output drivers.',
      'Connecting a 9V or 12V battery directly to the 5V pin bypasses the regulator and permanently destroys the microcontroller.'
    ]
  },

  2: {
    headline: 'Semiconductor Diodes & Ohm’s Law Current Limiting',
    summary:
      'An LED (Light-Emitting Diode) is a polarized P–N junction semiconductor. Above its forward voltage threshold (Vf), current rises exponentially — so without a series resistor, an LED connected to a 5V pin acts almost like a short circuit and burns out in milliseconds.',
    sections: [
      {
        title: 'Polarity: Anode (+) vs Cathode (−)',
        body: 'Current only flows forward from the longer Anode leg (+) to the shorter Cathode leg (−), marked by a flat edge on the epoxy rim. Reversing the LED blocks current flow completely up to its reverse breakdown voltage (~5 V).'
      },
      {
        title: 'Why Color Changes Forward Voltage',
        body: 'Each color uses a different semiconductor bandgap: red LEDs drop ~1.8–2.0 V, amber/yellow ~2.1 V, green ~2.2–3.0 V, and blue/white ~3.0–3.3 V. Higher-energy blue photons literally require more voltage per electron.'
      },
      {
        title: 'Reading 4-Band Resistor Color Codes',
        body: 'The first two bands are digits, the third is the multiplier (power of 10), and the fourth is tolerance (gold = ±5%). For 220 Ω: Red (2) – Red (2) – Brown (×10) – Gold (±5%).'
      }
    ],
    formula: {
      label: 'Series Resistor Calculation (Ohm’s Law)',
      expr: 'R = (Vs − Vf) / I',
      example: 'For a red LED (Vf = 2.0 V) on 5 V targeting 14 mA: R = (5.0 − 2.0) / 0.014 = 214 Ω → pick standard 220 Ω.'
    },
    mistakes: [
      'Forgetting the resistor or placing it in parallel instead of series with the LED.',
      'Installing the LED backwards (cathode toward Pin 13), which leaves the circuit dark with no current.'
    ]
  },

  3: {
    headline: 'Floating Inputs, Pull-Up Resistors & Contact Debouncing',
    summary:
      'An unconnected digital input behaves like a tiny antenna — stray electric fields cause it to flicker randomly between HIGH and LOW. A pull-up (or pull-down) resistor gently anchors the pin to a known default voltage until the pushbutton forces the opposite state.',
    sections: [
      {
        title: 'Active-LOW with INPUT_PULLUP',
        body: 'The ATmega328P includes internal ~20–50 kΩ pull-up resistors. Enabling INPUT_PULLUP holds Pin 2 firmly at 5 V (HIGH) when unpressed; pressing the button connects Pin 2 straight to GND, reading LOW without needing an extra external resistor.'
      },
      {
        title: 'Why Buttons Are Straddled Across the Center Trench',
        body: 'A 4-pin tactile switch internally shorts its pins in pairs along each side. Spanning the breadboard center trench ensures you bridge the open contact gap rather than shorting the switch permanently.'
      },
      {
        title: 'Mechanical Contact Bounce',
        body: 'Physical metal springs vibrate for 1–10 ms when clicked, creating dozens of rapid HIGH/LOW transitions. Software debouncing ignores follow-up edges inside a short time window (typically 20–50 ms).'
      }
    ],
    formula: {
      label: 'Current When Button Presses (Internal Pull-Up)',
      expr: 'I = Vs / R_pullup ≈ 5 V / 30 kΩ ≈ 0.17 mA',
      example: 'Only 170 microamps flow to ground while pressed — practically zero wasted power.'
    },
    mistakes: [
      'Leaving an input floating with plain pinMode(2, INPUT) and no resistor, causing phantom triggers.',
      'Rotating a 4-pin tactile switch 90° so you accidentally wire to two permanently shorted legs.'
    ]
  },

  4: {
    headline: 'Voltage Dividers & Analog-to-Digital Conversion (ADC)',
    summary:
      'A potentiometer is a variable resistor with a sliding wiper moving across a resistive track. Wired between 5 V and GND, it acts as a ratiometric voltage divider — outputting any smooth voltage between 0 V and 5 V that the Uno’s 10-bit ADC converts into a number.',
    sections: [
      {
        title: 'How the 10-Bit Successive Approximation ADC Works',
        body: 'The Uno compares the wiper voltage against an internal sample-and-hold capacitor across 10 binary steps (2¹⁰ = 1,024 levels). 0 V maps to 0, 2.5 V maps to ~512, and 5.0 V maps to 1023.'
      },
      {
        title: 'Mapping ADC Readings to PWM Brightness',
        body: 'analogWrite() uses an 8-bit timer (0–255), whereas analogRead() returns 10-bit values (0–1023). Dividing by 4 (or using map(val, 0, 1023, 0, 255)) cleanly translates knob angle to LED duty cycle.'
      },
      {
        title: 'Potentiometer Taper: Linear (B) vs Logarithmic (A)',
        body: 'Linear pots (marked B10K) change resistance evenly with angle — ideal for sensors, dimmer knobs, and servos. Audio/log pots (A10K) match human hearing perception for volume controls.'
      }
    ],
    formula: {
      label: 'ADC Resolution & Voltage Conversion',
      expr: 'V_in = (raw / 1023) × V_ref',
      example: 'Each step is 5.0 V / 1023 ≈ 4.88 mV. A reading of 614 equals (614 / 1023) × 5 V ≈ 3.00 V.'
    },
    mistakes: [
      'Connecting the outer ends of the pot to signal instead of 5 V and GND (the wiper is always the middle pin).',
      'Using a very low-value pot (like 100 Ω) across 5 V, which wastes 50 mA continuously as heat.'
    ]
  },

  5: {
    headline: 'Piezoelectricity & Square-Wave Audio Synthesis',
    summary:
      'A passive piezo buzzer contains a thin brass disc bonded to a piezoelectric ceramic crystal. Applying a fluctuating voltage bends the crystal physically back and forth — pushing air molecules at the exact frequency of the electrical signal to produce musical pitches.',
    sections: [
      {
        title: 'Passive vs Active Buzzers',
        body: 'An active buzzer contains an internal oscillator and emits one fixed beep whenever DC power is applied. A passive buzzer has no oscillator — it needs a toggled square wave (like Arduino’s tone(pin, freq)) to play melodies and chimes.'
      },
      {
        title: 'Frequency, Period & Musical Pitch',
        body: 'Pitch depends purely on oscillation frequency in Hertz (Hz). Doubling the frequency raises the note by one octave: A4 is 440 Hz, A5 is 880 Hz, and middle C (C4) is 261.6 Hz.'
      },
      {
        title: 'Resonance Peak & Loudness',
        body: 'The plastic housing acts like a tiny acoustic chamber tuned near 2–4 kHz. Notes around the resonant peak sound noticeably louder even at the exact same driving voltage.'
      }
    ],
    formula: {
      label: 'Square-Wave Half-Period Timing',
      expr: 't_half = 1 / (2 × f)',
      example: 'To play Concert A4 (440 Hz), flip the pin every 1 / (2 × 440) = 1.136 ms (1,136 µs).'
    },
    mistakes: [
      'Using tone() simultaneously with analogWrite() on Pins 3 or 11 — both share Hardware Timer2 on the Uno.',
      'Connecting a speaker with very low impedance (4–8 Ω) straight to an I/O pin without a series resistor or transistor.'
    ]
  },

  6: {
    headline: 'Closed-Loop Servo Control & 50 Hz PWM Timing',
    summary:
      'Unlike a free-spinning DC motor, an SG90 micro servo integrates a DC motor, reduction gearbox, position potentiometer, and feedback controller inside one housing. It moves directly to a commanded angle and actively holds position against external force.',
    sections: [
      {
        title: 'The 50 Hz Pulse-Width Protocol',
        body: 'Hobby servos expect one control pulse every 20 ms (50 Hz). Unlike standard PWM brightness control, only the pulse duration matters: ~1.0 ms (or 544 µs) commands 0°, ~1.5 ms commands center 90°, and ~2.0 ms (or 2,400 µs) commands 180°.'
      },
      {
        title: 'Internal Feedback Loop',
        body: 'An internal comparator continuously compares the commanded pulse width against the voltage from the output shaft potentiometer. Any error drives the H-bridge motor until error reaches zero.'
      },
      {
        title: 'Inrush & Stall Current Considerations',
        body: 'While idling quietly, an SG90 draws ~10 mA. However, starting under load or stalling can spike to 500–750 mA — enough to dip the 5V rail and cause brownout resets on the Uno if power is weak.'
      }
    ],
    formula: {
      label: 'Pulse Width to Angle Mapping',
      expr: 'PW(µs) ≈ 1000 + (angle / 180) × 1000',
      example: '90° center position corresponds to 1000 + 500 = 1,500 µs HIGH every 20,000 µs frame (7.5% duty cycle).'
    },
    mistakes: [
      'Powering multiple servos directly from the Uno 5V pin instead of an external 5V supply with shared GND.',
      'Forgetting to connect the external servo power supply GND to Arduino GND, causing jittery or erratic motion.'
    ]
  },

  7: {
    headline: 'Dual-Core 32-Bit SoC & 3.3V RF Architecture',
    summary:
      'The ESP32 (ESP-WROOM-32) upgrades from an 8-bit 16 MHz controller to a dual-core 32-bit Xtensa LX6 processor running up to 240 MHz with integrated 2.4 GHz Wi-Fi and Bluetooth/BLE — all protected inside a stamped steel RF shield.',
    sections: [
      {
        title: 'Strict 3.3V Logic Levels',
        body: 'Unlike the 5V Arduino Uno, every ESP32 GPIO pin operates at 3.3 V and is NOT 5V-tolerant. Feeding 5 V signals directly into an ESP32 input can permanently damage the silicon pad.'
      },
      {
        title: 'FreeRTOS Dual-Core Task Split',
        body: 'Core 0 handles the high-priority Wi-Fi and Bluetooth protocol stacks automatically, while Core 1 executes your Arduino setup()/loop() or MicroPython code smoothly without blocking radio packets.'
      },
      {
        title: 'PCB Meander Wi-Fi Antenna',
        body: 'The gold zigzag trace at the tip of the module is a quarter-wave impedance-matched 2.4 GHz antenna (~31 mm quarter-wavelength in air, shortened on FR-4 PCB substrate). Never cover it with metal or route copper underneath.'
      }
    ],
    formula: {
      label: '2.4 GHz Quarter-Wave Antenna Length',
      expr: 'λ/4 = c / (4 × f) ≈ 3×10⁸ / (4 × 2.45×10⁹) ≈ 30.6 mm',
      example: 'On FR-4 fiberglass (εr ≈ 4.3), wave velocity slows, letting the PCB meander fold compactly into ~15 mm.'
    },
    mistakes: [
      'Applying 5V sensor outputs straight to ESP32 GPIOs instead of using a voltage divider or logic level shifter.',
      'Using ADC2 pins while Wi-Fi is active — the Wi-Fi radio claims ADC2 hardware exclusively.'
    ]
  },

  8: {
    headline: 'Connected Status Beacons & Non-Blocking IoT Loops',
    summary:
      'Wireless microcontrollers need responsive status feedback while negotiating DHCP, TLS handshakes, or MQTT brokers. Blocking with long delay() calls starves heartbeat checks — professional firmware uses millis() timers or hardware LEDC PWM.',
    sections: [
      {
        title: '3.3V LED Resistor Sizing',
        body: 'Because GPIO2 outputs 3.3 V instead of 5 V, a blue or white LED (Vf ≈ 3.0 V) leaves only 0.3 V across the resistor! A 100 Ω–220 Ω resistor yields a gentle, safe glow; 1 kΩ makes it barely visible.'
      },
      {
        title: 'Strapping Pins & Boot Mode',
        body: 'GPIO2, GPIO0, and GPIO12 are sampled at reset to choose between normal Flash boot and UART download mode. Keep heavy loads or pull-downs off strapping pins so flashing never fails.'
      },
      {
        title: 'Hardware LEDC PWM Channels',
        body: 'The ESP32 includes 16 independent hardware PWM channels with configurable bit resolution (up to 16-bit), enabling flicker-free LED breathing and gamma-corrected dimming with zero CPU overhead.'
      }
    ],
    formula: {
      label: 'Blue LED Current on 3.3V ESP32 GPIO',
      expr: 'I = (3.3 − Vf) / R',
      example: 'With Vf = 2.8 V and R = 220 Ω: I = 0.5 / 220 ≈ 2.3 mA — crisp modern indicator brightness.'
    },
    mistakes: [
      'Holding a strong external pull-up on GPIO2 during USB flashing, which prevents entering bootloader mode.',
      'Exceeding the ~12–20 mA per-pin comfort zone across many simultaneous outputs.'
    ]
  },

  9: {
    headline: 'Single-Board Computer vs Microcontroller Architecture',
    summary:
      'The Raspberry Pi 4B is a complete Linux computer powered by a quad-core ARM Cortex-A72 SoC (BCM2711) with gigabytes of LPDDR4 RAM, HDMI video, Ethernet, and USB 3.0. Unlike a microcontroller, it runs a preemptive multitasking OS alongside its 40-pin GPIO header.',
    sections: [
      {
        title: 'Deterministic vs OS-Scheduled Timing',
        body: 'Microcontrollers guarantee microsecond timing every cycle. Linux juggles hundreds of background threads, so software loops can jitter by milliseconds — use hardware PWM, SPI/I2C peripherals, or pair a Pi with an MCU for strict real-time tasks.'
      },
      {
        title: '40-Pin 3.3V Unbuffered GPIO Header',
        body: 'All 28 usable GPIOs connect directly to the Broadcom SoC at 3.3 V with NO onboard voltage protection. Each pin should source/sink no more than ~16 mA, and total current across all GPIOs must stay below ~50 mA.'
      },
      {
        title: 'Board vs BCM Pin Numbering',
        body: 'Physical Board numbering counts pins 1–40 left-to-right down the header. BCM numbering references the internal Broadcom chip channels (e.g., GPIO17 is physical pin 11). Always confirm which scheme your library expects.'
      }
    ],
    formula: {
      label: 'Safe Power Supply Headroom (USB-C)',
      expr: 'P = V × I = 5.1 V × 3.0 A = 15.3 W',
      example: 'The SoC + USB 3.0 devices easily pull 1.5–2.5 A during bursts; weak phone chargers trigger under-voltage throttling.'
    },
    mistakes: [
      'Unplugging power without running sudo shutdown now, which risks corrupting the microSD root filesystem.',
      'Shorting the 5V pin (pin 2) to a neighboring 3.3V or GPIO pin (pin 1/3) — even a brief slip can destroy the PMIC.'
    ]
  },

  10: {
    headline: 'Memory-Mapped GPIO & Event-Driven Python Control',
    summary:
      'High-level Python libraries like gpiozero map the BCM2711 hardware registers into user space via /dev/gpiomem so scripts can toggle pins safely without root privileges — letting you combine real hardware with web APIs, dashboards, and computer vision.',
    sections: [
      {
        title: 'gpiozero Object Model',
        body: 'Instead of manually toggling bitmasks, gpiozero models physical devices as objects: LED(17), Button(2), PWMLED(18). Methods like .on(), .off(), .blink(), and .when_pressed handle background threading cleanly.'
      },
      {
        title: 'Safe Current Budget Across the Header',
        body: 'With 3.3 V logic and a red LED (Vf = 2.0 V), a 330 Ω resistor limits current to ~3.9 mA — giving bright visibility while staying comfortably inside the Pi’s 50 mA total GPIO budget.'
      },
      {
        title: 'Clean Shutdown & Signal Handling',
        body: 'Calling pause() or using a try/finally block ensures GPIOs are released gracefully on Ctrl+C, preventing stuck outputs or "GPIO busy" warnings on the next script run.'
      }
    ],
    formula: {
      label: 'GPIO17 Current with 330 Ω Resistor',
      expr: 'I = (3.3 V − 2.0 V) / 330 Ω = 3.94 mA',
      example: 'Less than 8% of the total 50 mA GPIO rail budget — room for many simultaneous indicators.'
    },
    mistakes: [
      'Forgetting pause() at the end of a non-blocking blink() script, causing Python to exit immediately and turn the LED off.',
      'Confusing GPIO17 (BCM) with physical pin 17 (which is actually a 3.3V power rail!).'
    ]
  },

  11: {
    headline: 'Cellular GSM RF Modules & High-Current Burst Power',
    summary:
      'The SIM800L is a compact quad-band GSM/GPRS modem (850/900/1800/1900 MHz) that connects microcontrollers directly to cellular towers anywhere there is 2G coverage — independent of local Wi-Fi or broadband infrastructure.',
    sections: [
      {
        title: 'The 2A RF Transmit Current Spike',
        body: 'Although idle current is only ~15–20 mA, GSM transmits using Time-Division Multiple Access (TDMA) bursts that demand up to 2.0 A peaks for 577 µs every 4.6 ms. Weak USB rails drop voltage immediately, causing endless reboot loops.'
      },
      {
        title: 'Why Supply Voltage Is 3.4V–4.4V (Not 5V)',
        body: 'The SIM800L is designed to run straight from a single-cell Li-Po battery (3.7 V nominal, 4.2 V full). Powering it directly from 5 V exceeds the absolute maximum rating and triggers over-voltage damage unless you use a dedicated buck converter.'
      },
      {
        title: 'Reading the NET LED Diagnostic Blink',
        body: 'The onboard NET LED tells you exact network status: 1 blink every 1 s = searching; 1 blink every 2 s = GPRS active; 1 blink every 3 s = registered on cellular network and ready for SMS/calls.'
      }
    ],
    formula: {
      label: 'Bulk Decoupling Capacitor for TDMA Bursts',
      expr: 'C = I × Δt / ΔV',
      example: 'To keep voltage droop ΔV < 0.2 V during a 1.5 A, 0.58 ms RF pulse: C ≈ 1.5 × 0.00058 / 0.2 ≈ 4,350 µF (use a low-ESR 1000–4700 µF cap close to VCC!).'
    },
    mistakes: [
      'Powering SIM800L from the Arduino 5V or 3.3V pin — neither can supply 2A bursts or the right 3.7–4.2V range.',
      'Running without the helical spring or PCB antenna attached, which dramatically degrades signal and spikes transmit power.'
    ]
  },

  12: {
    headline: 'UART Serial Framing & AT Command State Machines',
    summary:
      'AT ("Attention") commands are a classic human-readable ASCII protocol sent over asynchronous UART (TX/RX). Your host microcontroller sends a command terminated with CR+LF (\\r\\n), waits for the modem’s prompt or OK response, and streams SMS payloads cleanly.',
    sections: [
      {
        title: 'Crossed TX/RX & Logic Level Shifting',
        body: 'UART requires crossing TX → RX and RX → TX between host and modem, plus a shared GND reference. Because the SIM800L uses 2.8 V internal logic, place a resistor voltage divider (e.g., 1 kΩ + 2 kΩ) on the 5V Arduino TX → SIM800L RX line.'
      },
      {
        title: 'SMS Text Mode Handshake Sequence',
        body: 'Sending a text takes three deterministic steps: (1) AT+CMGF=1 switches from binary PDU mode to plain ASCII text mode, (2) AT+CMGS="+1..." asks the modem to reply with the ">" prompt, (3) send the message body terminated by ASCII 26 (Ctrl+Z).'
      },
      {
        title: 'Handling Asynchronous URC Responses',
        body: 'Modems emit Unsolicited Result Codes (like +CMTI: for incoming SMS or RING for calls) at any moment. Robust firmware parses responses line-by-line rather than blindly calling delay() after each command.'
      }
    ],
    formula: {
      label: '5V Arduino TX → 2.8V–3.3V SIM800L RX Divider',
      expr: 'V_out = V_in × R2 / (R1 + R2)',
      example: 'Using R1 = 1 kΩ and R2 = 2 kΩ: V_out = 5.0 × 2 / (1 + 2) = 3.33 V (use 2.2 kΩ + 3.3 kΩ for 3.0 V).'
    },
    mistakes: [
      'Wiring TX-to-TX and RX-to-RX instead of crossing them — produces complete silence.',
      'Forgetting the final Ctrl+Z byte (0x1A / ASCII 26), leaving the modem stuck waiting indefinitely for the end of the SMS.'
    ]
  },

  13: {
    headline: 'Acoustic Time-of-Flight & Ultrasonic Echo Ranging',
    summary:
      'The HC-SR04 fires an 8-cycle burst of 40 kHz ultrasound from its transmitter drum (T) and listens for the reflected wave on its receiver drum (R). By timing the microsecond pulse width on ECHO, your controller computes exact distance to the target.',
    sections: [
      {
        title: 'Why 40 kHz Ultrasound?',
        body: 'Human hearing stops near 20 kHz. Operating at 40 kHz keeps ranging completely silent while still reflecting cleanly off wood, plastic, skin, and walls.'
      },
      {
        title: 'Divide by Two for One-Way Distance',
        body: 'The sound wave travels out to the object AND back to the sensor. Multiplying total echo duration by the speed of sound (0.0343 cm/µs) and dividing by 2 yields one-way distance.'
      },
      {
        title: 'Speed of Sound & Temperature Drift',
        body: 'Warm air carries sound faster than cold air (~0.6 m/s faster per °C). High-accuracy industrial gauges pair ultrasonic sensors with a temperature sensor like the DHT22 to compensate.'
      }
    ],
    formula: {
      label: 'Time-of-Flight Distance Equation',
      expr: 'd(cm) = (t_echo × 0.0343) / 2',
      example: 'An echo pulse lasting 1,458 µs corresponds to (1458 × 0.0343) / 2 ≈ 25.0 cm.'
    },
    mistakes: [
      'Measuring soft angled surfaces (like fabric or foam), which absorb or deflect sound away from the receiver.',
      'Triggering new pings faster than every ~60 ms — leftover echoes from the previous ping cause false readings.'
    ]
  },

  14: {
    headline: 'Additive RGB Color Mixing & Independent PWM Channels',
    summary:
      'A common-cathode RGB LED integrates three microscopic diodes (Red, Green, Blue) sharing one negative ground leg. Independently modulating each channel’s PWM duty cycle between 0 and 255 mixes up to 16.7 million perceived colors.',
    sections: [
      {
        title: 'Common-Cathode vs Common-Anode',
        body: 'In a common-cathode LED, the longest pin connects to GND and HIGH PWM values turn colors brighter. In a common-anode LED, the common pin connects to 5V and LOW turns colors on.'
      },
      {
        title: 'Separate Resistors per Color Channel',
        body: 'Red LEDs drop ~2.0 V while Green and Blue drop ~3.0–3.2 V. Using one shared resistor causes Red to steal all the current and starve Blue — always give each color leg its own resistor.'
      },
      {
        title: 'Gamma Correction for Smooth Fades',
        body: 'Human eyes perceive brightness logarithmically. Stepping PWM linearly from 0 → 128 looks almost full brightness; applying a gamma ~2.2 curve makes color fades feel silky smooth.'
      }
    ],
    formula: {
      label: 'Total Possible 24-Bit Colors',
      expr: 'N = 256 × 256 × 256 = 16,777,216',
      example: 'Setting R=255, G=90, B=180 creates neon rose; R=0, G=255, B=255 creates pure cyan.'
    },
    mistakes: [
      'Connecting the common cathode leg straight to 5V instead of GND.',
      'Forgetting separate current-limiting resistors for the three color legs.'
    ]
  },

  15: {
    headline: 'Photoconductivity & CdS Voltage Dividers',
    summary:
      'A Light-Dependent Resistor (LDR) is made of semiconductor cadmium sulfide whose electrical resistance drops sharply when photons excite free electrons inside the serpentine track.',
    sections: [
      {
        title: 'Turning Resistance into Voltage',
        body: 'Microcontroller ADCs measure voltage, not resistance. Pairing the LDR with a fixed 10 kΩ resistor across 5V and GND converts changing light intensity into a smooth 0–5 V signal for Pin A0.'
      },
      {
        title: 'Adding Hysteresis to Stop Flicker',
        body: 'At twilight, ambient light hovers right on the threshold. Using two thresholds (turn ON below 360, turn OFF above 440) stops the night light from rapidly flickering at dusk.'
      },
      {
        title: 'Slow Response Time',
        body: 'CdS cells react in tens of milliseconds — perfect for automatic lamps and solar trackers, though too slow for high-speed optical data links.'
      }
    ],
    formula: {
      label: 'LDR Voltage Divider Output',
      expr: 'V_out = 5V × R_fixed / (R_LDR + R_fixed)',
      example: 'In daylight (R_LDR ≈ 5 kΩ) with 10 kΩ fixed: V_out ≈ 3.33 V. In darkness (R_LDR ≈ 500 kΩ): V_out ≈ 0.10 V.'
    },
    mistakes: [
      'Placing the night light LED right next to the LDR so its own glow tricks the sensor into switching right back off!',
      'Using plain == instead of < / > with hysteresis around the switching point.'
    ]
  },

  16: {
    headline: 'Single-Wire Digital Sensing & I2C Display Buses',
    summary:
      'Combining calibrated digital sensors with an I2C OLED display demonstrates how modern IoT nodes collect environmental data over one pin and push crisp live dashboards over just two shared bus wires.',
    sections: [
      {
        title: 'DHT22 Capacitive Humidity & NTC Thermistor',
        body: 'Inside the white vented shell sit a polymer capacitor (whose capacitance shifts with moisture) and an NTC thermistor, read by a tiny factory-calibrated ASIC outputting 40-bit digital packets.'
      },
      {
        title: 'How I2C Addresses Share Two Wires',
        body: 'I2C uses open-drain SDA (data) and SCL (clock) lines pulled up to 3.3 V. Every device listens for its unique 7-bit address (SSD1306 defaults to 0x3C), letting dozens of parts share two pins.'
      },
      {
        title: 'Respecting Sensor Sampling Intervals',
        body: 'The DHT22 updates measurements at most once every 2 seconds. Polling faster returns stale readings or checksum errors.'
      }
    ],
    formula: {
      label: 'I2C Bus Pull-Up Time Constant',
      expr: 'τ = R_pullup × C_bus',
      example: 'Standard 4.7 kΩ pull-ups on a 100 pF trace give τ ≈ 0.47 µs — crisp enough for 400 kHz Fast-Mode I2C.'
    },
    mistakes: [
      'Missing pull-up resistors on bare I2C lines (most breakout OLED modules already include 4.7–10 kΩ pull-ups).',
      'Polling the DHT22 continuously inside loop() with no delay.'
    ]
  },

  17: {
    headline: 'Organic LEDs, Framebuffers & Linux I2C Drivers',
    summary:
      'Unlike backlit LCDs, every pixel on an SSD1306 OLED emits its own light. Pure black pixels turn completely off — delivering infinite contrast, ultra-wide viewing angles, and tiny ~15 mA power draw.',
    sections: [
      {
        title: 'Dual-Zone Yellow/Cyan OLED Panels',
        body: 'Popular 0.96" hobby OLEDs apply a fixed yellow phosphor overlay across the top 16 pixel rows and cyan across the lower 48 rows — ideal for crisp dashboard headers.'
      },
      {
        title: 'In-Memory Framebuffer Updates',
        body: 'Graphics libraries draw text, bars, and plots into a 1 KB RAM buffer (128 × 64 ÷ 8 bits = 1,024 bytes), then blast the whole frame across I2C in one transaction.'
      },
      {
        title: 'Preventing Static Burn-In',
        body: 'Because organic emitters dim slowly with constant illumination, dashboards gently shift content or dim brightness during idle periods.'
      }
    ],
    formula: {
      label: 'Monochrome 128×64 Framebuffer Size',
      expr: 'Bytes = (W × H) / 8 = (128 × 64) / 8 = 1,024 bytes',
      example: 'A single 1 KB payload refreshes all 8,192 pixels on the screen!'
    },
    mistakes: [
      'Forgetting to enable the I2C kernel interface on Raspberry Pi before running Python scripts.',
      'Re-initializing the display inside every loop iteration instead of once at startup.'
    ]
  },

  18: {
    headline: 'Electromechanical Relays & Galvanic Load Isolation',
    summary:
      'A relay uses a tiny low-current electromagnet to physically close heavy metal switch contacts — creating complete electrical isolation between your microcontroller and mains-powered pumps, heaters, or lamps.',
    sections: [
      {
        title: 'COM, NO, and NC Contact Wiring',
        body: 'COM is the moving center arm. When the coil is OFF, COM rests against NC (Normally Closed). When energized, the magnet snaps COM across to NO (Normally Open), completing the external load circuit.'
      },
      {
        title: 'Why Flyback Diodes Are Essential',
        body: 'De-energizing an inductive relay coil generates a sharp reverse voltage spike (back-EMF). Modules include a flyback diode right across the coil to clamp spikes safely.'
      },
      {
        title: 'Remote Cellular Fail-Safes',
        body: 'Always design remote SMS switches with default-safe wiring (e.g., pumps connected to NO so a power failure or MCU reboot turns equipment OFF, not stuck ON).'
      }
    ],
    formula: {
      label: 'Relay Coil Power Dissipation',
      expr: 'P = V_coil × I_coil ≈ 5.0 V × 0.072 A ≈ 0.36 W',
      example: 'A Songle 5V coil draws ~72 mA — always drive it through a transistor/driver stage, never straight from a bare GPIO.'
    },
    mistakes: [
      'Connecting high-voltage loads directly to the logic header pins instead of the green screw terminals.',
      'Touching exposed mains AC terminals while testing on a live bench.'
    ]
  },

  19: {
    headline: 'Hierarchical Verilog Design & Carry Propagation Delay',
    summary:
      'A 4-bit Ripple Carry Adder chains four identical 1-bit full adders together. It is the classic first Vivado RTL design showing how small combinational blocks scale into full CPU datapaths.',
    sections: [
      {
        title: 'Full Adder Logic Equations',
        body: 'Each stage produces Sum = A ⊕ B ⊕ Cin and Cout = (A · B) + (Cin · (A ⊕ B)). Three XOR/AND/OR gates compute both outputs in parallel for one bit position.'
      },
      {
        title: 'Why It Is Called "Ripple" Carry',
        body: 'Bit 1 cannot finalize its sum until Bit 0 settles its carry, creating a worst-case delay proportional to bit width N. Fast CPUs solve this with Carry Lookahead Adders (CLA).'
      },
      {
        title: 'Verifying in Vivado Behavioral Simulation',
        body: 'Writing a self-checking testbench applies corner cases (0+0, 7+8+1, 15+1) and inspects the bus waveform before ever generating a bitstream.'
      }
    ],
    formula: {
      label: 'Worst-Case Ripple Delay',
      expr: 't_total = N × t_carry',
      example: 'For N = 4 bits and t_carry = 2 ns per stage, total ripple delay is ~8 ns (max ~125 MHz).'
    },
    mistakes: [
      'Leaving Cin unconnected (floating X state in simulation).',
      'Confusing Verilog bitwise (&, |, ^) with logical (&&, ||) operators.'
    ]
  },

  20: {
    headline: 'Synchronous Sequential Logic & Non-Blocking Assignments',
    summary:
      'Sequential FPGA circuits store state inside flip-flops driven by a shared clock. Using non-blocking assignments (<=) inside always @(posedge clk) blocks prevents race conditions during synthesis and simulation.',
    sections: [
      {
        title: 'Blocking (=) vs Non-Blocking (<=)',
        body: 'Use = for combinational logic and <= for clocked registers. Non-blocking assignments schedule all register updates simultaneously on the rising clock edge.'
      },
      {
        title: 'Synchronous Reset Stability',
        body: 'Checking if (rst) inside posedge clk guarantees reset release aligns cleanly with the clock, avoiding metastability glitches across an 8-bit bus.'
      },
      {
        title: 'Modulo Wrap-Around Behavior',
        body: 'An unsigned 8-bit register naturally wraps from 255 (0xFF) to 0 when counting up, and from 0 to 255 when counting down.'
      }
    ],
    formula: {
      label: 'Maximum Toggle Frequency',
      expr: 'f_max = 1 / (t_clk2q + t_comb + t_setup)',
      example: 'With t_clk2q = 0.5 ns, t_comb = 2.0 ns, and t_setup = 0.5 ns, f_max ≈ 333 MHz.'
    },
    mistakes: [
      'Using blocking assignment (=) inside clocked always blocks across multiple registers.',
      'Forgetting to initialize clk = 0 and rst = 1 in the Vivado testbench.'
    ]
  },

  21: {
    headline: 'TTL 74xx Logic Families, De Morgan Laws & Truth Tables',
    summary:
      'Hands-on patching with 74LS series DIP ICs bridges abstract Boolean algebra and physical 5V voltage levels — teaching how every logic function builds from universal NAND and NOR gates.',
    sections: [
      {
        title: 'Active High/Low Logic Thresholds',
        body: 'Standard 5V TTL interprets 0.0–0.8 V as logic LOW (0) and 2.0–5.0 V as logic HIGH (1), leaving a safety noise margin between thresholds.'
      },
      {
        title: 'Universal Gates (74LS00 NAND & 74LS02 NOR)',
        body: 'By De Morgan\'s theorem, any Boolean expression (NOT, AND, OR, XOR) can be implemented using exclusively NAND gates or exclusively NOR gates.'
      },
      {
        title: 'Breadboard / Trainer Kit Power Hygiene',
        body: 'Always wire Pin 14 (VCC +5V) and Pin 7 (GND) before flipping input switches, and tie unused TTL inputs cleanly instead of leaving them floating.'
      }
    ],
    formula: {
      label: 'De Morgan Equivalence',
      expr: '¬(A · B) = ¬A + ¬B   |   ¬(A + B) = ¬A · ¬B',
      example: 'A 74LS00 NAND gate with tied inputs behaves as a NOT inverter!'
    },
    mistakes: [
      'Forgetting the DIP notch orientation and powering a 74LS chip backwards.',
      'Leaving unused inputs floating — floating TTL pins pick up noise and float HIGH.'
    ]
  },

  22: {
    headline: 'JK Flip-Flops, Toggle Action & Shift Register Pipelines',
    summary:
      'The JK flip-flop eliminates the forbidden state of SR latches by adding a clean TOGGLE mode (J=1, K=1). Chaining flip-flops creates shift registers used everywhere from LED matrices to SPI buses.',
    sections: [
      {
        title: 'Four Characteristic Modes of JK Flip-Flop',
        body: 'At each clock edge: J=0, K=0 holds Q; J=0, K=1 resets Q to 0; J=1, K=0 sets Q to 1; J=1, K=1 inverts (toggles) Q.'
      },
      {
        title: 'Serial-In Parallel-Out (SIPO) Shifting',
        body: 'Each clock pulse advances Q0 into Q1, Q1 into Q2, and Q2 into Q3 — converting a 1-wire serial bitstream into 4 parallel LED indicator outputs.'
      },
      {
        title: 'Switch Bounce & Debounced Clocks',
        body: 'Mechanical pushbuttons bounce for ~5–20 ms, generating dozens of false clock edges. Training kits provide a dedicated debounced pulser button for single-stepping flip-flops.'
      }
    ],
    formula: {
      label: 'JK Characteristic Equation',
      expr: 'Q(next) = J · ¬Q + ¬K · Q',
      example: 'When J=1 and K=1: Q(next) = ¬Q (divides clock frequency by 2!).'
    },
    mistakes: [
      'Using a raw un-debounced toggle switch as a clock input and seeing multiple random shifts.',
      'Forgetting to release active-low CLR before pulsing the clock.'
    ]
  },
  23: {
    headline: 'Finite State Machines & Multi-Channel Output Control',
    summary: 'Modeling traffic lights as explicit states (GREEN, YELLOW, RED) keeps timing predictable, readable, and easy to extend with pedestrian buttons or emergency overrides.',
    sections: [
      { title: 'Why Separate Resistors Per LED?', body: 'Parallel LEDs sharing one resistor suffer uneven current distribution because of slight Vf differences. Always give each LED its own 220 Ω current limiter.' },
      { title: 'Non-Blocking Evolution', body: 'Replace delay() with millis() timestamps once you add crosswalk buttons so inputs stay responsive during long green phases.' }
    ],
    formula: { label: 'Total Cycle Time', expr: 'T_cycle = T_green + T_yellow + T_red', example: '4.0 s + 1.5 s + 3.5 s = 9.0 s per complete intersection phase.' },
    mistakes: ['Sharing one resistor across all three LEDs.', 'Nesting blocking delays that prevent reading a pedestrian button.']
  },
  24: {
    headline: 'Embedded HTTP Servers & TCP/IP on ESP32',
    summary: 'The ESP32 integrates a full lwIP TCP/IP stack in silicon, letting it host lightweight HTTP routes directly on your local Wi-Fi network with no external server.',
    sections: [
      { title: 'Request / Response Lifecycle', body: 'A browser sends GET /on over TCP port 80; handleClient() matches the route lambda, flips GPIO2, and responds with HTTP 200.' }
    ],
    formula: { label: 'Link Budget (Free Space)', expr: 'FSPL(dB) = 20log10(d) + 20log10(f) + 32.44', example: 'At 2.4 GHz indoor walls attenuate signal by ~3–12 dB each.' },
    mistakes: ['Blocking inside loop() with long delay() calls, making HTTP routes time out.', 'Using a 5 GHz SSID (ESP32 supports 2.4 GHz only).']
  },
  25: {
    headline: 'Bluetooth Low Energy Advertising & GATT',
    summary: 'BLE broadcasts tiny advertising frames on 3 dedicated channels (37, 38, 39) so phones can discover beacons while drawing microamps on average.',
    sections: [{ title: 'Advertising vs Connected Mode', body: 'Beacons stay connectionless for ultra-low power, while connected GATT exchanges allow bidirectional characteristic reads/writes.' }],
    formula: { label: 'Path-Loss Distance Estimate', expr: 'RSSI = TxPower − 10 · n · log10(d)', example: 'With n ≈ 2.2 indoors, every ~6.6 dB drop roughly doubles distance.' },
    mistakes: ['Setting advertising interval too short and draining coin cells quickly.']
  },
  26: {
    headline: 'Self-Capacitance Touch Sensing',
    summary: 'ESP32 touch pins charge and discharge a pad continuously. Bringing a finger close adds body capacitance, slowing charge cycles and lowering touchRead().',
    sections: [{ title: 'Noise Filtering', body: 'Average 4–8 consecutive samples and add hysteresis between press and release thresholds to eliminate flicker.' }],
    formula: { label: 'RC Time Constant', expr: 'τ = R · (C_pad + C_finger)', example: 'Adding ~10–30 pF of finger capacitance noticeably increases τ.' },
    mistakes: ['Hardcoding a threshold without calibrating for wire length and humidity.']
  },
  27: {
    headline: 'MQTT Publish / Subscribe Telemetry',
    summary: 'MQTT decouples sensors from dashboards using a central broker. Devices publish compact topics like ardence/esp32/temp with minimal bandwidth overhead.',
    sections: [{ title: 'QoS Levels', body: 'QoS 0 is fire-and-forget; QoS 1 guarantees at-least-once delivery; QoS 2 guarantees exactly-once delivery.' }],
    formula: { label: 'Header Overhead', expr: 'MQTT Fixed Header = 2 bytes', example: 'Dozens of times smaller than a typical HTTP request header.' },
    mistakes: ['Publishing inside every loop() iteration without a timer and flooding the broker.']
  },
  28: {
    headline: 'Deep Sleep & RTC Power Domains',
    summary: 'Putting the ESP32 main cores and Wi-Fi radio to sleep drops consumption from ~160 mA down to ~10 µA, stretching battery life from hours to months.',
    sections: [{ title: 'RTC Memory Retention', body: 'Variables tagged with RTC_DATA_ATTR live inside the always-on RTC SRAM domain and survive deep sleep resets.' }],
    formula: { label: 'Estimated Battery Life', expr: 'Life(h) ≈ Capacity(mAh) / I_avg(mA)', example: '2000 mAh at 0.2 mA average ≈ 10,000 hours (~13 months).' },
    mistakes: ['Forgetting to configure a wake source before calling esp_deep_sleep_start().']
  },
  29: {
    headline: 'Dual-Partition Over-The-Air Updates',
    summary: 'ESP32 OTA writes incoming firmware to an inactive flash partition (ota_0 / ota_1), verifies the checksum, and switches the bootloader atomically.',
    sections: [{ title: 'Fail-Safe Rollback', body: 'If power drops mid-upload, the currently running partition remains intact so the board cannot brick easily.' }],
    formula: { label: 'Flash Partition Requirement', expr: 'Min Flash ≥ 2 × AppSize + Bootloader + NVS', example: 'Use a 4 MB flash layout for comfortable OTA headroom.' },
    mistakes: ['Uploading over slow Wi-Fi without calling ArduinoOTA.handle() frequently.']
  },
  30: {
    headline: 'ESP-NOW Direct Peer-to-Peer Protocol',
    summary: 'ESP-NOW sends encrypted or unencrypted frames straight across 2.4 GHz Wi-Fi vendor action packets with zero router or DHCP latency.',
    sections: [{ title: 'Router-Free Speed', body: 'Skipping TCP handshakes achieves sub-5 ms delivery ideal for wireless robotics and remote triggers.' }],
    formula: { label: 'Max Frame Size', expr: 'Payload ≤ 250 bytes', example: 'Pack sensor readings in compact binary structs instead of long strings.' },
    mistakes: ['Mismatched struct padding or byte order between sender and receiver nodes.']
  },
  31: {
    headline: 'Event-Driven Motion & Linux Vision',
    summary: 'Pairing a passive infrared (PIR) sensor with Raspberry Pi Python callbacks lets the system capture high-resolution photos only when real motion occurs.',
    sections: [{ title: '3.3V Safety Rule', body: 'Raspberry Pi GPIO pins are NOT 5V tolerant. Verify your PIR module outputs 3.3V logic (most HC-SR501 boards do internally).' }],
    formula: { label: 'Debounce Cooldown', expr: 'T_next = T_event + T_cooldown', example: 'A 5 s cooldown prevents dozens of duplicate frames per walk-by.' },
    mistakes: ['Connecting 5V sensor logic directly to a 3.3V Pi GPIO pin.']
  },
  32: {
    headline: 'Thermal Feedback & Hardware PWM Fans',
    summary: 'Proportional PWM fan control ramps cooling smoothly as CPU temperature climbs, keeping enclosures whisper-quiet at idle and cool under load.',
    sections: [{ title: 'Flyback Protection', body: 'Always place a flyback diode across inductive fan coils to protect the transistor from voltage spikes when PWM switches off.' }],
    formula: { label: 'Linear Duty Curve', expr: 'duty = clamp((T − 45) / 30, 0, 1)', example: 'At 60 °C the fan runs smoothly at 50% duty cycle.' },
    mistakes: ['Powering a fan motor straight from a Pi GPIO pin.']
  },
  33: {
    headline: 'SPI Bus & External Analog-to-Digital Conversion',
    summary: 'Because the Raspberry Pi lacks built-in analog inputs, connecting an MCP3008 over SPI0 adds 8 channels of 10-bit analog sensing.',
    sections: [{ title: 'Full-Duplex 4-Wire Bus', body: 'SCLK synchronizes simultaneous bit transfers on MOSI (Pi→ADC) and MISO (ADC→Pi) while CE0 selects the chip.' }],
    formula: { label: 'ADC Voltage Step', expr: 'LSB = Vref / 1024', example: 'At 3.3V reference: 3.3 / 1024 ≈ 3.22 mV per step.' },
    mistakes: ['Powering the MCP3008 at 5V and feeding 5V MISO back into the Pi.']
  },
  34: {
    headline: 'Full-Stack Web GPIO Control with Flask',
    summary: 'Running a Flask web app on Raspberry Pi transforms physical pins into clean REST API endpoints reachable from any browser on your local network.',
    sections: [{ title: 'Separation of Concerns', body: 'Keep hardware calls inside small route handlers and avoid long blocking sleeps inside request threads.' }],
    formula: { label: 'LAN Binding', expr: 'host="0.0.0.0", port=5000', example: 'Allows phones and laptops on the same Wi-Fi to reach the dashboard.' },
    mistakes: ['Leaving host="127.0.0.1" (blocks external devices from connecting).']
  },
  35: {
    headline: 'Embedded Time-Series Logging with SQLite',
    summary: 'SQLite gives Raspberry Pi projects a single-file, ACID-compliant SQL database with zero daemon overhead — perfect for reliable field data logging.',
    sections: [{ title: 'Parameterized Queries', body: 'Always use ? placeholders instead of string concatenation to keep queries safe and fast.' }],
    formula: { label: 'Storage Estimate', expr: 'Bytes ≈ Rows × ~40 bytes', example: '1 sample/minute for a year (525,600 rows) takes ~21 MB.' },
    mistakes: ['Forgetting conn.commit() so newly inserted rows vanish on exit.']
  },
  36: {
    headline: 'Scheduled Automation with Linux Cron',
    summary: 'Cron executes maintenance, sensor logging, and startup tasks automatically in the background using compact 5-field calendar expressions.',
    sections: [{ title: 'Environment Hygiene', body: 'Cron runs with a minimal PATH, so always specify full absolute paths for python3, scripts, and log files.' }],
    formula: { label: 'Cron Field Order', expr: 'minute hour day-of-month month day-of-week', example: '*/5 * * * * runs at every 5-minute mark.' },
    mistakes: ['Using relative paths that fail silently under cron’s default working directory.']
  },
  37: {
    headline: 'Edge Computer Vision & HSV Color Tracking',
    summary: 'Converting camera frames from BGR into HSV isolates hue from brightness shifts, making real-time color segmentation robust under changing room light.',
    sections: [{ title: 'Frame Budget', body: 'Downscale frames to 320×240 or 640×480 to maintain responsive real-time frame rates on Raspberry Pi 4.' }],
    formula: { label: 'Frame Period', expr: 'T_frame = 1 / FPS', example: 'At 25 FPS you have 40 ms to capture, mask, and actuate.' },
    mistakes: ['Thresholding directly in RGB where shadows break detection.']
  },
  38: {
    headline: 'Cellular AT Commands & Modem Diagnostics',
    summary: 'AT (Attention) commands form the standard serial control language for GSM modems, letting you verify SIM state, signal bars, and network registration.',
    sections: [{ title: 'Signal Quality (CSQ)', body: 'AT+CSQ returns 0–31 (99 = unknown). Values ≥ 15 provide reliable SMS and voice links.' }],
    formula: { label: 'RSSI Conversion', expr: 'dBm ≈ −113 + (2 × CSQ)', example: 'CSQ = 20 corresponds to −73 dBm strong signal.' },
    mistakes: ['Feeding 5V into the SIM800L VCC pin (destroys the RF module).']
  },
  39: {
    headline: 'Off-Grid GPRS HTTP Telemetry',
    summary: 'Opening a GPRS PDP context lets remote microcontrollers push lightweight HTTP telemetry packets anywhere cellular towers exist.',
    sections: [{ title: 'Session Cleanup', body: 'Always terminate HTTP sessions cleanly with AT+HTTPTERM after reading the response status.' }],
    formula: { label: 'Minimum Link', expr: 'AT+SAPBR=1,1 → AT+HTTPINIT → AT+HTTPACTION=0', example: 'Status code 200 confirms server receipt.' },
    mistakes: ['Omitting the carrier-specific APN string.']
  },
  40: {
    headline: 'Cellular Voice Call Alerts',
    summary: 'Dialing a voice alert with ATD<number>; provides an unmistakable high-priority notification when SMS messages might go unnoticed.',
    sections: [{ title: 'Voice vs Data Dialing', body: 'The trailing semicolon tells the modem to initiate a voice call instead of a legacy CSD data call.' }],
    formula: { label: 'Alert Window', expr: 'ATD+num; → wait 15 s → ATH', example: 'Rings the recipient several times without leaving costly voicemail.' },
    mistakes: ['Forgetting the trailing semicolon in the ATD command.']
  },
  41: {
    headline: 'GPS NMEA Parsing & SMS Geolocation',
    summary: 'Combining a GPS module’s $GPRMC stream with SIM800L SMS turns any microcontroller into a standalone real-time asset tracker.',
    sections: [{ title: 'RF Separation', body: 'Separate the GPS ceramic patch antenna from the GSM coil to prevent strong 2W cellular bursts from desensitizing GPS reception.' }],
    formula: { label: 'NMEA Coordinate Format', expr: 'DD + (MM.MMMM / 60)', example: 'Converts NMEA degrees-minutes into decimal degrees for map links.' },
    mistakes: ['Forgetting Ctrl+Z (ASCII 26) to dispatch the SMS payload.']
  },
  42: {
    headline: 'Remote Hardware Control via SMS Commands',
    summary: 'Configuring AT+CNMI=2,2 pushes incoming SMS text straight to UART so your microcontroller can react instantly to authorized remote commands.',
    sections: [{ title: 'Security Best Practice', body: 'Parse the caller ID header and whitelist authorized phone numbers before switching pumps, locks, or relays.' }],
    formula: { label: 'Init Sequence', expr: 'AT+CMGF=1 → AT+CNMI=2,2,0,0,0', example: 'Enables plain-text SMS push mode on the serial stream.' },
    mistakes: ['Executing SMS commands without validating the sender number.']
  },
  43: {
    headline: 'Bulk Capacitance & GSM Burst Power Design',
    summary: 'SIM800L transmits in short 2 A TDMA bursts. Without a dedicated 4.0 V supply and large local bulk capacitor, voltage sag forces endless reboot loops.',
    sections: [{ title: 'Decoupling Strategy', body: 'Pair a 1000 µF low-ESR electrolytic cap (absorbs 577 µs bursts) with a 100 nF ceramic cap (shunts MHz noise).' }],
    formula: { label: 'Capacitor Voltage Droop', expr: 'ΔV = (I · Δt) / C', example: 'With 2 A for 577 µs across 1000 µF: ΔV ≈ 1.15 V max ideal; keep wires short & thick.' },
    mistakes: ['Trying to power SIM800L from the Arduino 5V/3.3V regulator pins.']
  },
  44: {
    headline: 'Self-Healing Watchdog Recovery for Field Nodes',
    summary: 'Off-grid cellular nodes face dropped towers and RF glitches. A hardware reset watchdog detects unresponsive states and recovers automatically.',
    sections: [{ title: 'Escalating Recovery', body: 'Retry AT ping first, then toggle RST LOW for 200 ms, and finally re-run network registration cleanly.' }],
    formula: { label: 'Reset Threshold', expr: 'Failures ≥ 3 → Pulse RST LOW 200 ms', example: 'Prevents unnecessary reboots during brief single-packet glitches.' },
    mistakes: ['Resetting on the very first timeout instead of using a retry threshold.']
  }
};
