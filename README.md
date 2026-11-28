# SmartHydro: IoT-Based Smart Hydroponic Farming System with Automatic Water Circulation

[![Institution](https://img.shields.io/badge/Institution-Sanjivani%20University-blue?style=for-the-badge)](https://sanjivani.edu.in)
[![CAD Software](https://img.shields.io/badge/CAD-Dassault%20SolidWorks-red?style=for-the-badge&logo=dassaultsyst%C3%A8mes)](https://www.solidworks.com)
[![Hardware](https://img.shields.io/badge/Hardware-ESP32%20IoT%20MCU-orange?style=for-the-badge&logo=espressif)](https://www.espressif.com)
[![Status](https://img.shields.io/badge/Project%20Status-Prototype%20Fabricated%20%26%20Verified-brightgreen?style=for-the-badge)]()

---

## 📌 Executive Summary & Abstract
**SmartHydro** is an automated, soil-free hydroponic cultivation system engineered by **Group 18** at the **Department of Mechanical Engineering, Sanjivani University**. The system combines mechanical structural design, SolidWorks CAD modeling, physical workshop metal fabrication, and closed-loop IoT automation.

By utilizing vertical space and continuous real-time monitoring of root-zone moisture and nutrient solution temperature, SmartHydro eliminates manual irrigation, conserves water by reusing suitable treated RO reject water, and prevents root rot through autonomous cycle coordination.

![SmartHydro Assembled Rig](assets/images/workshop_full_rig_assembled.jpg)
*Figure 1: Complete physical prototype assembled and operating at Sanjivani University Campus, Singnapur.*

---

## 💧 Problem Statement
> **A significant amount of RO reject water generated in offices, colleges, and institutions is wasted every day. This creates an opportunity to reuse water resources through a smart hydroponic farming system that promotes water conservation and sustainable agriculture by utilizing suitable treated water for plant cultivation.**

### 🌿 Proposed Solution
1. **IoT-Based Smart Hydroponic Farming System**: To develop an IoT-based smart hydroponic farming system that utilizes suitable treated RO reject water for soil-less plant cultivation. The system uses an ESP32, sensors, and automated water circulation to monitor water conditions, control the pump, prevent overflow and reduce water wastage while promoting sustainable agriculture.
2. **RO Reject Water Conservation**: To reduce water wastage by reusing suitable RO reject water generated in offices and colleges.
3. **Four-Tier Pipe Hydroponic Structure**: To develop a soil-less hydroponic farming system using four horizontal PVC pipes.

---

## 🎯 Project Objectives
- **Automated Irrigation Control**: Automate nutrient water circulation based on real-time root-zone moisture saturation levels.
- **Continuous Thermal Monitoring**: Track reservoir water temperature continuously using a waterproof submerged probe.
- **Space-Efficient Mechanical Architecture**: Fabricate a rugged $4 \times 4 \times 2\text{ ft}$ welded Mild Steel (MS) structure housing 20 net pots in a vertical 4-tier zigzag layout.
- **Closed-Loop IoT Architecture**: Integrate an ESP32 microcontroller with galvanic isolation via a 5V relay module for pump actuation.
- **Academic Documentation & Open Engineering**: Provide full SolidWorks CAD part models, workshop fabrication logs, and interactive web tools.

---

## 📐 SolidWorks CAD & Mechanical Specifications

The mechanical assembly was modeled and stress-verified in **Dassault Systèmes SolidWorks** prior to workshop cutting and fabrication.

![SolidWorks Master Assembly](assets/images/cad_assem_final_elevation.jpg)
*Figure 2: SolidWorks Master Assembly (`Assem_final.SLDASM`) showing structural frame, 4-tier zigzag channels, supply riser, and right reservoir bucket.*

### Verified Engineering Specifications:
| Parameter | Specification | Engineering Description |
| :--- | :--- | :--- |
| **Structural Frame Dimensions** | $4\text{ ft} \times 4\text{ ft} \times 2\text{ ft}$ ($1219 \times 1219 \times 610\text{ mm}$) | Rectangular Mild Steel (MS) square pipe stand with welded rigid joints. |
| **Growth Channels** | 4 Horizontal Pipes (3-inch / 75 mm PVC) | 4 tiers arranged in alternating front-to-back zigzag for balanced load and plant spacing. |
| **Vertical Pitch (Center-to-Center)** | $9\text{ inches}$ ($228.6\text{ mm}$) | Optimized vertical clearance ensuring adequate sunlight and air circulation between tiers. |
| **Channel Orientation** | Pipe 1 (Front) $\rightarrow$ Pipe 2 (Back) $\rightarrow$ Pipe 3 (Front) $\rightarrow$ Pipe 4 (Back) | Alternating front-to-back layout distributes weight evenly across the welded base. |
| **Plant Capacity** | 20 Plants (5 Net Pots per Pipe) | $3\text{-inch}$ apertures cut along the top spine of each pipe fitted with hydroponic net cups. |
| **Reservoir Container** | Calibrated Buffer Bucket | Positioned on the floor to the immediate right of the frame for pump suction and drain collection. |
| **Hydraulic Riser Pipe** | Straight Orthogonal Supply Line | Delivers nutrient solution from submersible pump up to the Pipe 1 top inlet. |
| **Inter-Tier Drainage** | Flexible Elbow Hose Loops | Transfers gravity-fed solution sequentially between adjacent tiers down to Pipe 4. |
| **Return Drain Line** | Horizontal Return Fitting | Channels effluent from Pipe 4 discharge back into the right reservoir container. |

---

## ⚡ IoT Hardware & Automation Architecture

The automation sub-system is driven by an **ESP32 Dual-Core Microcontroller** executing closed-loop threshold control algorithms.

### Component Hardware Map & Pin Assignment:
| Component | Function / Role | ESP32 Pin / Interface | Operating Voltage |
| :--- | :--- | :--- | :--- |
| **ESP32 Development Board** | Main IoT Controller & Logic Processing | Core Microcontroller | 5V DC via Micro-USB |
| **1-Channel 5V Relay Module** | Galvanically isolated motor switching | **GPIO 26** (Digital Output) | 5V DC VCC / 3.3V Logic |
| **Capacitive Moisture Sensor v1.2** | Real-time root-zone moisture telemetry | **GPIO 34** (ADC1_CH6 Analog In) | 3.3V DC |
| **DS18B20 Waterproof Probe** | Nutrient solution temperature tracking | **GPIO 04** (1-Wire Digital Bus) | 3.3V – 5V DC |
| **Submersible Water Pump** | Pressurized hydraulic delivery to top pipe | Switched via Relay NO Contacts | 165–240V AC (18W, IPX8) |
| **HW-038 Water Level Sensor** | Reservoir fluid depth & run-dry protection | **GPIO 35** (ADC1_CH7 Analog In) | 3.3V – 5V DC |
| **Hydroponic Net Cups** | Inert clay pebble / root support mesh | Mechanical Mounting (5/pipe) | N/A |

👉 **[📂 Explore the Complete IoT Hardware & Electronics Directory](Electronics/)**

---

## 🛠️ Physical Fabrication & Workshop Journey

The prototype was constructed by Group 18 at the **Sanjivani University Makerspace**:

1. **Material Sizing & Pipe Cutting**: Mild steel square hollow sections cut to $4\text{ ft}$ and $2\text{ ft}$ lengths using an abrasive chop saw.
2. **Welding & Frame Fabrication**: Arc welding performed to construct the $4 \times 4 \times 2\text{ ft}$ structural stand with horizontal crossbars.
3. **Weld Polishing & Surface Finishing**: Welded joints hand-polished and smoothed with emery paper.
4. **Corrosion-Resistant Coating**: Application of uniform protective spray paint coating for humid greenhouse durability.
5. **PVC Pipe Slot Cutting**: Four 3-inch PVC pipes measured and cut with 5 net-cup apertures per tier ($9\text{ in}$ center-to-center pitch).
6. **Hydraulic Plumb & Loop Assembly**: Installation of inter-tier elbow hoses, vertical supply riser, and gravity return drain line to the right bucket reservoir.
7. **Sensors & Electronics Integration**: Housing ESP32, relay module, and waterproof wiring harnesses onto protective mounts.

---

## 📁 Repository Directory Structure

```text
SmartHydro/
├── Electronics/
│   ├── README.md
│   └── 01..06_hw_*.jpg
├── assets/
│   ├── css/style.css
│   ├── js/
│   │   ├── main.js
│   │   └── viewer3d.js
│   ├── images/
│   │   ├── electronics/
│   │   ├── cad_*.jpg
│   │   └── workshop_*.jpg
│   └── videos/
│       └── smart_hydro_physical_demo_v2.mp4
├── cad/
│   ├── Assem_final.SLDASM
│   ├── *.SLDASM / *.SLDPRT
│   └── SmartHydro_SolidWorks_CAD_Group18.zip
├── data/
│   └── test-data-template.csv
├── .nojekyll
├── index.html
└── README.md
```

---

## 👥 Project Team & Academic Credits

* **Academic Institution**: Department of Mechanical Engineering, Sanjivani University, Kopargaon, Maharashtra, India
* **Project Guide**: **Dr. Kiran Wakchaure**
* **Project Team (Group 18)**:
  1. **Omkar Chaudhary**
  2. **Sarthak Boste**
  3. **Darshan Mahajan**
  4. **Rushikesh Sonawane**

*© 2026 SmartHydro Project Team (Group 18) · Sanjivani University.*
