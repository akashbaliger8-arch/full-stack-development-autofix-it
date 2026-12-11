export const seedDtcCodes = [
  {
    code: "P0524",
    severity: "CRITICAL",
    repairCostRange: "$35 - $850",
    title: "Engine Oil Pressure Too Low",
    summary:
      "ECM detected engine oil pressure below minimum threshold. Stop driving immediately to prevent bearing damage.",
    confidence: 96,
    subsystem: "engine_oil",
    repairSteps: [
      "Shut off engine immediately and wait 5 minutes to check oil level on the dipstick.",
      "Top up with manufacturer-spec engine oil if low and check under car for drain plug or filter leaks.",
      "Verify oil pressure mechanically with a gauge before restarting; replace faulty oil pressure sensor if mechanical pressure is normal.",
      "Inspect oil filter bypass valve and clean or replace clogged oil pickup screen / failing oil pump.",
    ],
  },
  {
    code: "P0011",
    severity: "MODERATE ALERT",
    repairCostRange: "$55 - $340",
    title: "Camshaft Position Timing Over-Advanced (Often Dirty/Low Oil)",
    summary:
      "Variable Valve Timing (VVT) actuator cannot hold target cam phase, frequently caused by sludged, low, or wrong-viscosity engine oil.",
    confidence: 89,
    subsystem: "engine_oil",
    repairSteps: [
      "Check engine oil level and inspect oil color/thickness for sludge or overdue change.",
      "Perform full synthetic oil and OEM filter change using the exact factory viscosity.",
      "Remove and clean the VVT oil control solenoid and its micro mesh filter screen.",
      "Clear code and road test to verify camshaft timing response stabilizes.",
    ],
  },
  {
    code: "P0171",
    severity: "MODERATE ALERT",
    repairCostRange: "$85 - $290",
    title: "System Too Lean (Bank 1)",
    summary:
      "Unmetered air entering after the Mass Airflow sensor or weak fuel delivery causing lean air-fuel mixture.",
    confidence: 91,
    subsystem: "engine_ignition",
    repairSteps: [
      "Inspect rubber intake boot, PCV hoses, and vacuum lines for cracks or loose clamps.",
      "Clean MAF sensor element with dedicated MAF sensor cleaner.",
      "Check fuel filter and measure fuel rail pressure under load.",
      "Clear DTC and confirm Short-Term & Long-Term Fuel Trims return near 0%.",
    ],
  },
  {
    code: "P0217",
    severity: "CRITICAL",
    repairCostRange: "$120 - $650",
    title: "Engine Coolant Overtemperature Condition",
    summary:
      "Coolant temperature exceeded safe operating range; continuing to drive risks cylinder head warping.",
    confidence: 95,
    subsystem: "cooling",
    repairSteps: [
      "Pull over, turn off A/C, switch cabin heater to full hot temporarily, and shut off engine if temperature keeps climbing.",
      "Wait until completely cool before opening expansion cap; check coolant level and inspect hoses.",
      "Verify electric radiator cooling fan turns on when hot or with A/C on.",
      "Replace stuck thermostat, faulty coolant temp sensor, or leaking water pump.",
    ],
  },
  {
    code: "P0302",
    severity: "MODERATE ALERT",
    repairCostRange: "$70 - $340",
    title: "Cylinder 2 Misfire Detected",
    summary:
      "Engine computer detected missed combustion events in Cylinder 2, causing rough idle or power loss.",
    confidence: 88,
    subsystem: "engine_ignition",
    repairSteps: [
      "Check spark plug in Cylinder 2 for oil fouling, worn electrode, or cracked porcelain.",
      "Swap Cylinder 2 ignition coil with Cylinder 1 to see if misfire code moves to P0301.",
      "Inspect fuel injector connector and spray flow if spark & coil are good.",
      "Run cylinder compression test if misfire persists.",
    ],
  },
  {
    code: "P0562",
    severity: "MODERATE ALERT",
    repairCostRange: "$25 - $480",
    title: "System Charging Voltage Low",
    summary:
      "Battery or alternator voltage dropped below 12.0V while running, causing dim lights or starting failures.",
    confidence: 92,
    subsystem: "battery_electrical",
    repairSteps: [
      "Test battery resting voltage (should be 12.6V) and running voltage (should be 13.8V - 14.4V).",
      "Clean corroded battery terminals and tighten loose ground straps.",
      "Inspect serpentine belt for slipping, glazing, or cracks.",
      "Load-test battery and replace failing battery or alternator.",
    ],
  },
  {
    code: "P0420",
    severity: "ADVISORY",
    repairCostRange: "$150 - $1,100",
    title: "Catalytic Converter Efficiency Below Threshold",
    summary:
      "Downstream O2 sensor indicates reduced catalytic converter efficiency, often triggered by upstream misfires or oil burning.",
    confidence: 84,
    subsystem: "exhaust",
    repairSteps: [
      "Fix any oil-burning, misfire, or vacuum leak codes first before blaming the catalytic converter.",
      "Inspect exhaust manifold and flex pipe for leaks ahead of the O2 sensor.",
      "Compare upstream vs downstream O2 sensor signals on live scan.",
      "Replace failing O2 sensor or clogged catalytic converter.",
    ],
  },
  {
    code: "P0700",
    severity: "HIGH",
    repairCostRange: "$140 - $1,250",
    title: "Transmission Control System Malfunction",
    summary:
      "Transmission Control Module requested Check Engine Light due to shift solenoid, pressure, or fluid condition fault.",
    confidence: 86,
    subsystem: "transmission",
    repairSteps: [
      "Scan the Transmission Control Module (TCM) directly for detailed sub-codes.",
      "Check automatic transmission fluid (ATF) level, bright-red color, and check for burnt odor.",
      "Inspect external transmission speed sensor wiring and shift linkage.",
      "Perform ATF drain-and-fill with OEM fluid and replace faulty shift solenoid if required.",
    ],
  },
];
