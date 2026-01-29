// Telehandler 12K Inspection Checklists - Extracted from SSE documentation

export const dailyChecklist = {
  title: "Daily Telehandler Inspection",
  subtitle: "Extendable Reach Forklift - 12,000 lb Capacity (JLG / Caterpillar)",
  sections: [
    {
      name: "PRE-START VISUAL INSPECTION",
      items: [
        { id: "d1", label: "Tires - condition, inflation, lug nuts tight" },
        { id: "d2", label: "Forks/carriage - cracks, wear, pins secured" },
        { id: "d3", label: "Boom sections - no damage, dents, cracks" },
        { id: "d4", label: "Boom wear pads - condition" },
        { id: "d5", label: "Hydraulic cylinders - no leaks or damage" },
        { id: "d6", label: "Hoses & fittings - secure, no leaks, no rubbing" },
        { id: "d7", label: "Frame & chassis - cracks, damage, welds" },
        { id: "d8", label: "Stabilizers/outriggers - pads, cylinders, pins" },
        { id: "d9", label: "Counterweight - secure" },
        { id: "d10", label: "Fluid levels (engine oil, coolant, hydraulic, fuel)" },
        { id: "d11", label: "No visible leaks under unit" },
        { id: "d12", label: "Fire extinguisher - present & charged" }
      ]
    },
    {
      name: "OPERATOR COMPARTMENT",
      items: [
        { id: "d13", label: "Cab/ROPS - structural integrity, secure" },
        { id: "d14", label: "Seat & seatbelt - condition, operation" },
        { id: "d15", label: "All mirrors - present, clean, adjusted" },
        { id: "d16", label: "Gauges & warning lights functional" },
        { id: "d17", label: "Joystick controls - boots intact, moves freely" },
        { id: "d18", label: "Load moment indicator (LMI) - functional" },
        { id: "d19", label: "Floor - clean, no loose items" },
        { id: "d20", label: "Load chart - present, legible" }
      ]
    },
    {
      name: "OPERATIONAL CHECKS (ENGINE RUNNING)",
      items: [
        { id: "d21", label: "Engine starts properly - no unusual noise" },
        { id: "d22", label: "Steering - smooth, full range (all modes)" },
        { id: "d23", label: "Service brake - firm pedal, holds" },
        { id: "d24", label: "Parking brake - holds on grade" },
        { id: "d25", label: "Transmission - forward/reverse/neutral" },
        { id: "d26", label: "Boom extend - smooth, full extension" },
        { id: "d27", label: "Boom retract - smooth, full retraction" },
        { id: "d28", label: "Boom raise - smooth operation" },
        { id: "d29", label: "Boom lower - smooth, controlled" },
        { id: "d30", label: "Fork tilt - forward and back smooth" },
        { id: "d31", label: "Auxiliary hydraulics - smooth (if equipped)" },
        { id: "d32", label: "Stabilizers - deploy/retract properly" },
        { id: "d33", label: "Frame level indicator - functional" },
        { id: "d34", label: "Horn - functional" },
        { id: "d35", label: "Backup alarm - functional" },
        { id: "d36", label: "Lights - head, work, warning, turn signals" },
        { id: "d37", label: "Strobe/beacon - functional" }
      ]
    }
  ]
};

export const weeklyChecklist = {
  title: "Weekly Telehandler Inspection",
  subtitle: "Extendable Reach Forklift - 12,000 lb Capacity (JLG / Caterpillar)",
  sections: [
    {
      name: "LUBRICATION",
      items: [
        { id: "w1", label: "Grease boom pivot pins" },
        { id: "w2", label: "Grease boom extend/retract slides" },
        { id: "w3", label: "Grease carriage and fork pins" },
        { id: "w4", label: "Grease steering linkage fittings" },
        { id: "w5", label: "Grease stabilizer pivot points" },
        { id: "w6", label: "Grease axle pivot points" },
        { id: "w7", label: "Lubricate boom wear pads" }
      ]
    },
    {
      name: "FLUID SYSTEMS - DETAILED CHECK",
      items: [
        { id: "w8", label: "Engine oil - level and condition" },
        { id: "w9", label: "Hydraulic fluid - level and condition" },
        { id: "w10", label: "Coolant - level and condition" },
        { id: "w11", label: "Transmission fluid - level and condition" },
        { id: "w12", label: "Axle/differential oil - level" },
        { id: "w13", label: "Brake fluid - level (if applicable)" },
        { id: "w14", label: "Fuel/water separator - drain water" }
      ]
    },
    {
      name: "BATTERY & ELECTRICAL",
      items: [
        { id: "w15", label: "Battery terminals - clean, tight, no corrosion" },
        { id: "w16", label: "Battery hold-down - secure" },
        { id: "w17", label: "Cables - no fraying, secure connections" },
        { id: "w18", label: "Alternator belt - tension and condition" },
        { id: "w19", label: "All electrical connections - secure, no damage" }
      ]
    },
    {
      name: "TIRES & WHEELS - DETAILED",
      items: [
        { id: "w20", label: "Tire tread depth - adequate" },
        { id: "w21", label: "Check for cuts, chunking, sidewall damage" },
        { id: "w22", label: "Wheel studs/lugs - torqued to spec" },
        { id: "w23", label: "Rim condition - no cracks or damage" }
      ]
    },
    {
      name: "BOOM SYSTEM - DETAILED",
      items: [
        { id: "w24", label: "Boom sections - wear, damage, alignment" },
        { id: "w25", label: "Boom wear pads - thickness, condition" },
        { id: "w26", label: "Extend/retract cylinder - leaks, rod condition" },
        { id: "w27", label: "Lift cylinder - leaks, rod condition" },
        { id: "w28", label: "Boom pivot pins - wear, retention" },
        { id: "w29", label: "All boom hydraulic fittings - tightness" }
      ]
    },
    {
      name: "SAFETY SYSTEMS",
      items: [
        { id: "w30", label: "Load moment indicator (LMI) - calibration check" },
        { id: "w31", label: "Load chart - legible, matches machine" },
        { id: "w32", label: "All safety decals - present and legible" },
        { id: "w33", label: "Seat belt - webbing condition, latch function" },
        { id: "w34", label: "ROPS/FOPS - structural integrity" }
      ]
    }
  ]
};

export const monthlyChecklist = {
  title: "Monthly Telehandler Inspection",
  subtitle: "Extendable Reach Forklift - 12,000 lb Capacity (JLG / Caterpillar)",
  sections: [
    {
      name: "ENGINE & DRIVETRAIN",
      items: [
        { id: "m1", label: "Air filter - condition (clean or replace)" },
        { id: "m2", label: "Fuel filter - condition" },
        { id: "m3", label: "Engine belts - all belts condition & tension" },
        { id: "m4", label: "Radiator - fins clean, no debris" },
        { id: "m5", label: "Exhaust system - leaks, condition, mounting" },
        { id: "m6", label: "Engine mounts - condition, tightness" },
        { id: "m7", label: "Transmission - operation, shifting, noises" },
        { id: "m8", label: "Drive axle - leaks, noises, operation" },
        { id: "m9", label: "Axle oscillation/pivot - operation, wear" }
      ]
    },
    {
      name: "HYDRAULIC SYSTEM - COMPREHENSIVE",
      items: [
        { id: "m10", label: "Hydraulic tank - level, breather cap condition" },
        { id: "m11", label: "Hydraulic filter - condition/replacement due" },
        { id: "m12", label: "Hydraulic oil - sample for analysis (if due)" },
        { id: "m13", label: "Boom lift cylinder - drift test (hold load 10 min)" },
        { id: "m14", label: "Boom extend cylinder - drift test" },
        { id: "m15", label: "Control valve - operation, leaks" },
        { id: "m16", label: "Hydraulic pump - noise, pressure, operation" },
        { id: "m17", label: "All hydraulic hose routing - chafing, support" }
      ]
    },
    {
      name: "STEERING SYSTEM",
      items: [
        { id: "m18", label: "Steering cylinder(s) - leaks, operation" },
        { id: "m19", label: "Steering linkage - wear, play" },
        { id: "m20", label: "Steering mode selector - all modes function" },
        { id: "m21", label: "Power steering fluid - level (if separate)" }
      ]
    },
    {
      name: "BRAKE SYSTEM - COMPREHENSIVE",
      items: [
        { id: "m22", label: "Service brake - adjustment, effectiveness" },
        { id: "m23", label: "Parking brake - adjustment, holding" },
        { id: "m24", label: "Brake lines/hoses - leaks, condition" },
        { id: "m25", label: "Brake pads/shoes - wear measurement" }
      ]
    },
    {
      name: "BOOM & STRUCTURAL INSPECTION",
      items: [
        { id: "m26", label: "Frame - cracks, damage, corrosion, welds" },
        { id: "m27", label: "Boom base section - cracks, welds, pins" },
        { id: "m28", label: "Boom mid section(s) - cracks, wear, alignment" },
        { id: "m29", label: "Boom nose section - cracks, carriage mount" },
        { id: "m30", label: "All boom pins - wear, retention devices" },
        { id: "m31", label: "Carriage - cracks, wear, roller condition" },
        { id: "m32", label: "Forks - crack inspection, wear, thickness" },
        { id: "m33", label: "Fork thickness - measure heel (record below)" }
      ]
    },
    {
      name: "STABILIZER SYSTEM",
      items: [
        { id: "m34", label: "Stabilizer beams - cracks, damage, pins" },
        { id: "m35", label: "Stabilizer cylinders - leaks, rod condition" },
        { id: "m36", label: "Stabilizer pads - condition, attachment" },
        { id: "m37", label: "Stabilizer controls - operation" }
      ]
    },
    {
      name: "ELECTRICAL & SAFETY SYSTEMS",
      items: [
        { id: "m38", label: "All lights - operation and aim" },
        { id: "m39", label: "Wiring harness - routing, chafing, connections" },
        { id: "m40", label: "Load moment indicator - full function test" },
        { id: "m41", label: "Overload warning/cutout - test function" },
        { id: "m42", label: "Boom angle/length indicators - accuracy" },
        { id: "m43", label: "ROPS/FOPS certification current" }
      ]
    }
  ]
};

export const preventiveMaintenanceItems = [
  { service: "Engine Oil & Filter Change", interval: "" },
  { service: "Hydraulic Filter Change", interval: "" },
  { service: "Transmission Service", interval: "" },
  { service: "Air Filter Replacement", interval: "" },
  { service: "Axle Oil Change", interval: "" },
  { service: "Fuel Filter Change", interval: "" },
  { service: "LMI Calibration/Certification", interval: "" }
];

export default {
  dailyChecklist,
  weeklyChecklist,
  monthlyChecklist,
  preventiveMaintenanceItems
};
