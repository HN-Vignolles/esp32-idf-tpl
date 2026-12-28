/*
 * Module and development-board hardware profiles for ESP32 PIN STUDIO.
 *
 * This is a classic script, rather than a fetched JSON file, so the configurator
 * can also be opened directly from disk with file://.
 *
 * Layout arrays are in screen order. `number` is the physical module pad or
 * header pin number, never a GPIO number. Numbers in `pin` identify GPIOs;
 * strings identify supply, ground, enable, or unconnected pads.
 * Development-board rows also identify their header with `connector`.
 *
 * Modules describe the exposed pads and memory reservations. Board profiles
 * add header routing and fixed PCB connections. A carrier with a module names it
 * in `module`. A board with a directly mounted chip describes its own hardware.
 * Chip peripheral capabilities and IO MUX mappings belong in the chip data,
 * independently of these physical module and board definitions.
 *
 * Local references:
 *   misc/esp32-s3_datasheet_en.pdf, sections 2.3.4 and 2.6.
 *   misc/SCH_ESP32-S3-DevKitC-1_V1.1_20220413.pdf.
 * Online references are included in ESP32_PIN_DATA.sources below.
 */
(function () {
  'use strict';

  function channels(prefix, pins, first = 0) {
    return Object.fromEntries(pins.map((pin, index) => [prefix + (first + index), pin]));
  }

  // Keys match the peripheral prefix in a signal name, e.g. ADC2_CH0.
  const i2cPullups = 'Use external pull-ups to 3.3 V on both SDA and SCL.';
  const busCaveats = {
    I2C0: i2cPullups,
    I2C1: i2cPullups,
    TWAI: 'An external CAN transceiver is required between TX/RX and the bus.'
  };

  const chips = {
    'ESP32-S3': {
      peripherals: {uart: 3, i2c: 2, spi: 2, i2s: 2, ledc: 8, pcnt: 4, mcpwm: 2},
      signalCaveats: {
        ...busCaveats,
        // ESP32-S3 erratum ADC-183 affects the ADC2 DMA controller.
        ADC2: 'ADC2 reads can time out with Wi-Fi active. Use ADC1 with Wi-Fi or for continuous sampling (DMA).',
        USB: 'USB-OTG and USB Serial/JTAG share GPIO19 and GPIO20. Only one can use the internal PHY at a time.',
        JTAG: 'JTAG defaults to USB. An external probe on these pins requires eFuse configuration.'
      },
      fixedPins: {
        ...channels('ADC1_CH', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]),
        ...channels('ADC2_CH', [11, 12, 13, 14, 15, 16, 17, 18, 19, 20]),
        ...channels('TOUCH', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14], 1),
        'USB_D-': 19, 'USB_D+': 20, JTAG_TMS: 42, JTAG_TDI: 41, JTAG_TDO: 40, JTAG_TCK: 39
      },
      strapping: {
        0: 'Low at reset selects download mode if GPIO46 is also low.',
        3: 'Selects the JTAG source at reset when the strap is enabled by eFuse.',
        45: 'Selects the SPI memory supply voltage at reset unless overridden by eFuse.',
        46: 'Controls ROM boot messages. Keep low or floating at reset to allow download mode.'
      },
      inputOnly: [],
      flashPins: [26, 27, 28, 29, 30, 31, 32],
      cautionPins: [19, 20, 33, 34, 35, 36, 37, 39, 40, 41, 42, 43, 44],
      octalPins: [33, 34, 35, 36, 37],
      xtal32k: [15, 16],
      rtcPins: Array.from({length: 22}, (_, index) => index),
      rtcI2c: {0: 'sar_i2c_scl_0 · F3', 1: 'sar_i2c_sda_0 · F3', 2: 'sar_i2c_scl_1 · F3', 3: 'sar_i2c_sda_1 · F3'},
      // ESP32-S3 datasheet v2.2, Tables 2-4, 2-6 and 2-8. Use Table 2-4
      // for SPI2 names. Each entry is [IO MUX function number, hardware signal].
      ioMux: {
        8: [[3,'SUBSPICS1']],
        9: [[3,'SUBSPIHD'],[4,'FSPIHD']],
        10: [[2,'FSPIIO4'],[3,'SUBSPICS0'],[4,'FSPICS0']],
        11: [[2,'FSPIIO5'],[3,'SUBSPID'],[4,'FSPID']],
        12: [[2,'FSPIIO6'],[3,'SUBSPICLK'],[4,'FSPICLK']],
        13: [[2,'FSPIIO7'],[3,'SUBSPIQ'],[4,'FSPIQ']],
        14: [[2,'FSPIDQS'],[3,'SUBSPIWP'],[4,'FSPIWP']],
        15: [[2,'U0RTS']], 16: [[2,'U0CTS']], 17: [[2,'U1TXD']],
        18: [[2,'U1RXD'],[3,'CLK_OUT3']], 19: [[2,'U1RTS'],[3,'CLK_OUT2']],
        20: [[2,'U1CTS'],[3,'CLK_OUT1']],
        26: [[0,'SPICS1']], 27: [[0,'SPIHD']], 28: [[0,'SPIWP']], 29: [[0,'SPICS0']],
        30: [[0,'SPICLK']], 31: [[0,'SPIQ']], 32: [[0,'SPID']],
        33: [[2,'FSPIHD'],[3,'SUBSPIHD'],[4,'SPIIO4']],
        34: [[2,'FSPICS0'],[3,'SUBSPICS0'],[4,'SPIIO5']],
        35: [[2,'FSPID'],[3,'SUBSPID'],[4,'SPIIO6']],
        36: [[2,'FSPICLK'],[3,'SUBSPICLK'],[4,'SPIIO7']],
        37: [[2,'FSPIQ'],[3,'SUBSPIQ'],[4,'SPIDQS']],
        38: [[2,'FSPIWP'],[3,'SUBSPIWP']],
        39: [[0,'MTCK'],[2,'CLK_OUT3'],[3,'SUBSPICS1']],
        40: [[0,'MTDO'],[2,'CLK_OUT2']], 41: [[0,'MTDI'],[2,'CLK_OUT1']], 42: [[0,'MTMS']],
        43: [[0,'U0TXD'],[2,'CLK_OUT1']], 44: [[0,'U0RXD'],[2,'CLK_OUT2']],
        47: [[0,'SPICLK_P_DIFF'],[2,'SUBSPICLK_P_DIFF']],
        48: [[0,'SPICLK_N_DIFF'],[2,'SUBSPICLK_N_DIFF']]
      }
    },
    ESP32: {
      // LEDC channel numbers 0–7 exist independently in each speed bank.
      peripherals: {uart: 3, i2c: 2, spi: 2, i2s: 2, ledc: 8, ledcHighSpeed: true, pcnt: 8, mcpwm: 2},
      signalCaveats: {
        ...busCaveats,
        ADC2: 'Wi-Fi reserves ADC2 while running. Use ADC1 with Wi-Fi or for continuous sampling (DMA).',
        I2S0: 'Continuous ADC sampling uses I2S0 for DMA. Use I2S1 for simultaneous audio.'
      },
      fixedPins: {
        ...channels('ADC1_CH', [36, 37, 38, 39, 32, 33, 34, 35]),
        ...channels('ADC2_CH', [4, 0, 2, 15, 13, 12, 14, 27, 25, 26]),
        ...channels('TOUCH', [4, 0, 2, 15, 13, 12, 14, 27, 33, 32]),
        DAC_1: 25, DAC_2: 26, JTAG_TMS: 14, JTAG_TDI: 12, JTAG_TDO: 15, JTAG_TCK: 13
      },
      strapping: {
        0: 'Selects download mode when held low during reset with GPIO2 low or floating.',
        2: 'Must be low or floating to enter download mode.',
        5: 'Selects SDIO slave timing at reset.',
        12: 'Keep low at reset for the module’s 3.3 V flash supply.',
        15: 'Controls ROM boot messages and SDIO slave timing at reset.'
      },
      inputOnly: [34, 35, 36, 37, 38, 39],
      flashPins: [6, 7, 8, 9, 10, 11],
      cautionPins: [1, 3, 12, 13, 14, 15],
      xtal32k: [32, 33],
      // Array index is the RTC GPIO number.
      rtcPins: [36, 37, 38, 39, 34, 35, 25, 26, 33, 32, 4, 0, 2, 15, 13, 12, 14, 27],
      rtcI2c: {0: 'I2C_SDA · F1', 2: 'I2C_SCL · F1', 4: 'I2C_SCL · F1', 15: 'I2C_SDA · F1'},
      // ESP32 Technical Reference Manual, IO MUX Functions List. GPIO functions are omitted.
      ioMux: {
        0: [[1,'CLK_OUT1'],[5,'EMAC_TX_CLK']],
        1: [[0,'U0TXD'],[1,'CLK_OUT3'],[5,'EMAC_RXD2']],
        2: [[1,'HSPIWP'],[3,'HS2_DATA0'],[4,'SD_DATA0']],
        3: [[0,'U0RXD'],[1,'CLK_OUT2']],
        4: [[1,'HSPIHD'],[3,'HS2_DATA1'],[4,'SD_DATA1'],[5,'EMAC_TX_ER']],
        5: [[1,'VSPICS0'],[3,'HS1_DATA6'],[5,'EMAC_RX_CLK']],
        6: [[0,'SD_CLK'],[1,'SPICLK'],[3,'HS1_CLK'],[4,'U1CTS']],
        7: [[0,'SD_DATA0'],[1,'SPIQ'],[3,'HS1_DATA0'],[4,'U2RTS']],
        8: [[0,'SD_DATA1'],[1,'SPID'],[3,'HS1_DATA1'],[4,'U2CTS']],
        9: [[0,'SD_DATA2'],[1,'SPIHD'],[3,'HS1_DATA2'],[4,'U1RXD']],
        10: [[0,'SD_DATA3'],[1,'SPIWP'],[3,'HS1_DATA3'],[4,'U1TXD']],
        11: [[0,'SD_CMD'],[1,'SPICS0'],[3,'HS1_CMD'],[4,'U1RTS']],
        12: [[0,'MTDI'],[1,'HSPIQ'],[3,'HS2_DATA2'],[4,'SD_DATA2'],[5,'EMAC_TXD3']],
        13: [[0,'MTCK'],[1,'HSPID'],[3,'HS2_DATA3'],[4,'SD_DATA3'],[5,'EMAC_RX_ER']],
        14: [[0,'MTMS'],[1,'HSPICLK'],[3,'HS2_CLK'],[4,'SD_CLK'],[5,'EMAC_TXD2']],
        15: [[0,'MTDO'],[1,'HSPICS0'],[3,'HS2_CMD'],[4,'SD_CMD'],[5,'EMAC_RXD3']],
        16: [[3,'HS1_DATA4'],[4,'U2RXD'],[5,'EMAC_CLK_OUT']],
        17: [[3,'HS1_DATA5'],[4,'U2TXD'],[5,'EMAC_CLK_OUT_180']],
        18: [[1,'VSPICLK'],[3,'HS1_DATA7']],
        19: [[1,'VSPIQ'],[3,'U0CTS'],[5,'EMAC_TXD0']],
        21: [[1,'VSPIHD'],[5,'EMAC_TX_EN']],
        22: [[1,'VSPIWP'],[3,'U0RTS'],[5,'EMAC_TXD1']],
        23: [[1,'VSPID'],[3,'HS1_STROBE']],
        25: [[5,'EMAC_RXD0']], 26: [[5,'EMAC_RXD1']], 27: [[5,'EMAC_RX_DV']]
      }
    },
    'ESP32-C3': {
      peripherals: {uart: 2, i2c: 1, spi: 1, i2s: 1, ledc: 6, pcnt: 0, mcpwm: 0},
      signalCaveats: {
        I2C0: i2cPullups, TWAI: busCaveats.TWAI,
        ADC2: 'ESP-IDF disables ADC2 one-shot reads by default due to unstable results. Use ADC1 on GPIO0–4 for one-shot or DMA sampling.',
        JTAG: 'JTAG defaults to USB. An external probe on these pins requires eFuse configuration.',
        GPIO_INPUT: 'For a software quadrature encoder, assign two GPIO inputs and label them ENC_A and ENC_B.'
      },
      fixedPins: {
        ...channels('ADC1_CH', [0, 1, 2, 3, 4]), ADC2_CH0: 5,
        JTAG_TMS: 4, JTAG_TDI: 5, JTAG_TCK: 6, JTAG_TDO: 7, 'USB_D-': 18, 'USB_D+': 19
      },
      strapping: {
        2: 'Espressif recommends a pull-up at reset to avoid boot glitches.',
        8: 'Keep high at reset when GPIO9 is low to enter download mode.',
        9: 'High at reset selects flash boot. Hold low with GPIO8 high for download mode.'
      },
      inputOnly: [], flashPins: [12, 13, 14, 15, 16, 17], cautionPins: [4, 5, 6, 7, 18, 19, 20, 21],
      xtal32k: [0, 1], rtcPins: [], deepSleepPins: [0, 1, 2, 3, 4, 5],
      // ESP-IDF esp32c3/soc/io_mux_reg.h and spi_pins.h. SPI2 is the general-purpose bus.
      ioMux: {
        2: [[2,'FSPIQ']], 4: [[0,'MTMS'],[2,'FSPIHD']], 5: [[0,'MTDI'],[2,'FSPIWP']],
        6: [[0,'MTCK'],[2,'FSPICLK']], 7: [[0,'MTDO'],[2,'FSPID']], 10: [[2,'FSPICS0']],
        12: [[0,'SPIHD']], 13: [[0,'SPIWP']], 14: [[0,'SPICS0']], 15: [[0,'SPICLK']],
        16: [[0,'SPID']], 17: [[0,'SPIQ']], 20: [[0,'U0RXD']], 21: [[0,'U0TXD']]
      }
    }
  };

  const s3References = {
    adc: {title: 'ESP32-S3 ADC one-shot limitations', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32s3/api-reference/peripherals/adc/adc_oneshot.html#hardware-limitations'},
    dimensions: {title: 'ESP32-S3-DevKitC-1 v1.1 dimensions', url: 'https://dl.espressif.com/dl/schematics/esp_idf/DXF_ESP32-S3-DevKitC-1_V1.1_20220429.pdf'},
    chip: {title: 'ESP32-S3 Series Datasheet', path: 'misc/esp32-s3_datasheet_en.pdf', section: '#page=26', url: 'https://www.espressif.com/sites/default/files/documentation/esp32-s3_datasheet_en.pdf'},
    schematic: {title: 'ESP32-S3-DevKitC-1 v1.1 schematic', path: 'misc/SCH_ESP32-S3-DevKitC-1_V1.1_20220413.pdf', url: 'https://dl.espressif.com/dl/schematics/SCH_ESP32-S3-DevKitC-1_V1.1_20220413.pdf'},
    guide: {title: 'ESP32-S3-DevKitC-1 v1.1 user guide', url: 'https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32s3/esp32-s3-devkitc-1/user_guide_v1.1.html'},
    manual: {title: 'ESP32-S3 technical reference manual', url: 'https://documentation.espressif.com/esp32-s3_technical_reference_manual_en.pdf'},
    module: {title: 'ESP32-S3-WROOM-1 module datasheet', url: 'https://documentation.espressif.com/esp32-s3-wroom-1_wroom-1u_datasheet_en.pdf'}
  };
  const esp32References = {
    adc: {title: 'ESP32 ADC one-shot limitations', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/adc/adc_oneshot.html#hardware-limitations'},
    dimensions: {title: 'ESP32-DevKitC V4 dimensions', url: 'https://dl.espressif.com/dl/schematics/esp32_devkitc_v4_dimensions.pdf'},
    chip: {title: 'ESP32 Series Datasheet', url: 'https://documentation.espressif.com/esp32_datasheet_en.html'},
    schematic: {title: 'ESP32-DevKitC V4 schematic', url: 'https://dl.espressif.com/dl/schematics/esp32_devkitc_v4_sch.pdf'},
    guide: {title: 'ESP32-DevKitC V4 user guide', url: 'https://docs.espressif.com/projects/esp-idf/en/v5.2.1/esp32/hw-reference/esp32/get-started-devkitc.html'},
    manual: {title: 'ESP32 technical reference manual', url: 'https://www.espressif.com/sites/default/files/documentation/esp32_technical_reference_manual_en.pdf'},
    module: {title: 'ESP32-WROOM-32D module datasheet', url: 'https://www.espressif.com/sites/default/files/documentation/esp32-wroom-32d_esp32-wroom-32u_datasheet_en.pdf'}
  };
  const wroom32eDatasheet = 'https://documentation.espressif.com/esp32-wroom-32e_esp32-wroom-32ue_datasheet_en.pdf';
  const wroom32eReferences = {
    chip: esp32References.chip, manual: esp32References.manual, adc: esp32References.adc,
    module: {title: 'ESP32-WROOM-32E / 32UE module datasheet', url: wroom32eDatasheet},
    guide: {title: 'ESP32-WROOM-32E / 32UE pad layout', url: wroom32eDatasheet + '#page=10'},
    schematic: {title: 'ESP32-WROOM-32E schematic', url: wroom32eDatasheet + '#page=37'},
    moduleDimensions: {title: 'ESP32-WROOM-32E / 32UE module dimensions', url: wroom32eDatasheet + '#page=40'}
  };
  const wroom32ueReferences = {
    ...wroom32eReferences,
    schematic: {title: 'ESP32-WROOM-32UE schematic', url: wroom32eDatasheet + '#page=38'}
  };
  const superMiniManual = 'https://www.botnroll.com/img/cms/ESP32-C3%20SuperMini%20datasheet.pdf';
  const c3References = {
    dimensions: {title: 'SuperMini component-side drawing and dimensions', url: superMiniManual + '#page=1'},
    schematic: {title: 'SuperMini schematic and header pinout', url: superMiniManual + '#page=2'},
    guide: {title: 'ESP32-C3 SuperMini board guide', url: 'https://nuttx.apache.org/docs/latest/platforms/risc-v/esp32c3/boards/esp32c3-supermini/index.html'},
    chip: {title: 'ESP32-C3 Series Datasheet', url: 'https://documentation.espressif.com/esp32-c3_datasheet_en.pdf'},
    manual: {title: 'ESP32-C3 technical reference manual', url: 'https://documentation.espressif.com/esp32-c3_technical_reference_manual_en.pdf'},
    adc: {title: 'ESP32-C3 ADC one-shot limitations', url: 'https://docs.espressif.com/projects/esp-idf/en/stable/esp32c3/api-reference/peripherals/adc/adc_oneshot.html#hardware-limitations'}
  };

  function modulePads(pins, first, step = 1, labels = {}) {
    return pins.map((pin, index) => ({pin, number: first + index * step, label: labels[pin]}));
  }
  const moduleLayout = {
    left: modulePads(['GND', '3V3', 'EN', 4, 5, 6, 7, 15, 16, 17, 18, 8, 19, 20], 1),
    bottom: modulePads([3, 46, 9, 10, 11, 12, 13, 14, 21, 47, 48, 45], 15),
    right: modulePads(['GND', 1, 2, 43, 44, 42, 41, 40, 39, 38, 37, 36, 35, 0], 40, -1)
  };
  // WROOM-32E / 32UE datasheet, Table 3 and Figure 3 (component side).
  const wroom32eLayout = {
    left: modulePads(['GND', '3V3', 'EN', 36, 39, 34, 35, 32, 33, 25, 26, 27, 14, 12], 1, 1, {36: 'SENSOR_VP', 39: 'SENSOR_VN'}),
    bottom: modulePads(['GND', 13, 'NC', 'NC', 'NC', 'NC', 'NC', 'NC', 15, 2], 15),
    right: modulePads(['GND', 23, 22, 1, 3, 21, 'NC', 19, 18, 5, 17, 16, 4, 0], 38, -1, {1: 'TXD0', 3: 'RXD0'}),
    underside: [{pin: 'GND', number: 39}]
  };

  function header(connector, pins, labels = {}) {
    return pins.map((pin, index) => ({pin, number: index + 1, connector, label: labels[pin]}));
  }

  const devkitLayout = {
    left: header('J1', ['3V3', '3V3', 'EN', 4, 5, 6, 7, 15, 16, 17, 18, 8, 3, 46, 9, 10, 11, 12, 13, 14, '5V', 'GND']),
    right: header('J3', ['GND', 43, 44, 1, 2, 42, 41, 40, 39, 38, 37, 36, 35, 0, 45, 48, 47, 21, 20, 19, 'GND', 'GND']),
    bottom: []
  };

  const unexposed = [
    {
      pins: chips['ESP32-S3'].flashPins,
      reason: 'The SPI0/1 flash/PSRAM bus is internal to the WROOM-1 module and is not exposed on its pads.'
    },
    {
      pins: [33, 34],
      reason: 'These chip GPIOs are not exposed on the WROOM-1 module. Their availability inside the chip also depends on the memory interface.'
    }
  ];

  // Nominal top-view dimensions in mm, from the module datasheets. Side pads
  // end 1.50 mm above the bottom edge. Bottom pads are centred across the width.
  const wroomFootprint = {width: 18, height: 25.5, pitch: 1.27, sidePads: 14, firstPinY: 7.49};
  const s3Footprint = {...wroomFootprint, model: 'ESP32-S3-WROOM-1', antenna: 6, bottomPads: 12};
  const wroom32eFootprint = {...wroomFootprint, model: 'ESP32-WROOM-32E', antenna: 6.19, bottomPads: 10};
  const wroom32ueFootprint = {
    ...wroomFootprint, model: 'ESP32-WROOM-32UE', height: 19.2, firstPinY: 1.19, bottomPads: 10,
    antennaConnector: {x: 14.73, y: 3.07}
  };

  function makeModule(name, short, flash, psram, octal) {
    return {
      name,
      short,
      kind: 'module',
      chip: 'ESP32-S3',
      references: s3References,
      flash,
      psram,
      octal,
      default: {},
      layout: moduleLayout,
      footprint: s3Footprint,
      connections: {},
      unexposed,
      reserves: octal ? [{
        pins: [35, 36, 37],
        device: 'octal PSRAM',
        // Datasheet Tables 2-4 and 2-14: native SPI0/1 signals used by Octal PSRAM.
        signals: {
          35: {name: 'SPIIO6', description: 'Octal PSRAM data bit 6 (DQ6)'},
          36: {name: 'SPIIO7', description: 'Octal PSRAM data bit 7 (DQ7)'},
          37: {name: 'SPIDQS', description: 'Octal PSRAM data strobe / data mask (DQS/DM)'}
        },
        reason: 'These module pads are connected to Octal PSRAM and cannot be assigned to other functions.'
      }] : [],
      presentation: {
        diagramLabel: 'Enlarged top view · WROOM-1 · 40 edge pads',
        subnote: octal
          ? 'Memory variant: GPIO35, GPIO36 and GPIO37 are wired to Octal PSRAM and cannot be assigned.'
          : 'Pins shown are external pads/headers. Flash bus GPIO26–32 is internal to the WROOM module and not brought out.'
      }
    };
  }

  function makeWroom32e(footprint, r2 = false) {
    const external = Boolean(footprint.antennaConnector);
    const name = footprint.model + (r2 ? ' (R2)' : '');
    return {
      name, short: name, kind: 'module', chip: 'ESP32', footprint, layout: wroom32eLayout,
      references: external ? wroom32ueReferences : wroom32eReferences,
      flash: '4 / 8 / 16 MB', psram: r2 ? '2 MB QSPI' : 'None',
      default: {}, connections: {},
      unexposed: [
        {pins: chips.ESP32.flashPins, reason: 'GPIO6–11 connect to internal SPI flash. Module pads 17–22 are NC.'},
        {pins: [37, 38], reason: 'These chip GPIOs are not exposed on this module.'}
      ],
      reserves: r2 ? [{
        pins: [16], device: 'embedded QSPI PSRAM',
        signals: {16: {name: 'PSRAM CS', description: 'Embedded PSRAM chip select'}},
        reason: 'On R2 variants, GPIO16 (pad 27) is wired to the 2 MB QSPI PSRAM.'
      }] : [],
      presentation: {
        diagramLabel: external ? 'Top view · external antenna connector' : 'Top view · PCB antenna',
        subnote: 'Pads 17–22 and 32 are NC. ' + (r2 ? 'GPIO16 is reserved for PSRAM on this R2 module.' : 'For part numbers ending in R2, select the R2 profile to reserve GPIO16 for PSRAM.')
      }
    };
  }

  const modules = {
    'wroom-n8': makeModule('ESP32-S3-WROOM-1-N8', 'WROOM-1-N8', '8 MB', 'None', false),
    'wroom-n16r8': makeModule('ESP32-S3-WROOM-1-N16R8', 'WROOM-1-N16R8', '16 MB', '8 MB Octal', true),
    'wroom-32e': makeWroom32e(wroom32eFootprint),
    'wroom-32e-r2': makeWroom32e(wroom32eFootprint, true),
    'wroom-32ue': makeWroom32e(wroom32ueFootprint),
    'wroom-32ue-r2': makeWroom32e(wroom32ueFootprint, true),
    'wroom-32d': {
      name: 'ESP32-WROOM-32D',
      footprint: {...wroomFootprint, model: 'ESP32-WROOM-32D', antenna: 6.19, bottomPads: 10},
      chip: 'ESP32',
      references: esp32References,
      flash: '4 MB',
      psram: 'None',
      octal: false,
      unexposed: [{pins: [37, 38], reason: 'These GPIOs are internal to the ESP32-WROOM-32D module.'}],
      reserves: [{
        pins: chips.ESP32.flashPins,
        device: 'SPI flash',
        signals: {
          6: {name: 'CLK', description: 'Flash clock'},
          7: {name: 'D0', description: 'Flash data bit 0'},
          8: {name: 'D1', description: 'Flash data bit 1'},
          9: {name: 'D2', description: 'Flash data bit 2'},
          10: {name: 'D3', description: 'Flash data bit 3'},
          11: {name: 'CMD', description: 'Flash chip select'}
        },
        reason: 'GPIO6–11 connect to the SPI flash inside the ESP32-WROOM-32D module.'
      }]
    }
  };

  // A connection persists physically even when its configured signal changes.
  // `signal`, when present, supplies that connection's initial assignment.
  const uart0Tx = {label: 'UART TX', description: 'UART0 TX to USB–UART bridge RX', signal: 'UART0_TX'};
  const uart0Rx = {label: 'UART RX', description: 'UART0 RX from USB–UART bridge TX', signal: 'UART0_RX'};
  const devkitConnections = {
    0: {label: 'BOOT', description: 'BOOT pushbutton'},
    19: {label: 'USB D−', description: 'Native USB D− connector', signal: 'USB_D-'},
    20: {label: 'USB D+', description: 'Native USB D+ connector', signal: 'USB_D+'},
    38: {
      label: 'RGB LED', description: 'Onboard SK68XX RGB LED', signal: 'RGB_LED',
      signalCaveats: {RGB_LED: 'The onboard addressable RGB LED expects a timed data stream.'}
    },
    43: uart0Tx,
    44: uart0Rx
  };

  // Coordinates in mm from the upper left of the carrier PCB, antenna up.
  // Header centres follow the dimension drawings. Component centres are read
  // from the top assembly views. USB x coordinates are at the lower PCB edge.
  const s3Pcb = {
    width: 25.4, height: 62.74, pitch: 2.54, firstPinY: 1.4,
    leftHeaderX: 1.27, rightHeaderX: 24.13, antennaOverhang: 6.3,
    usb: [{x: 6.0, label: 'UART'}, {x: 19.4, label: 'USB'}],
    components: [
      {part: 'regulator', x: 13.3, y: 26.5},
      {part: 'power-led', x: 19.1, y: 27.9, label: '3V3'},
      {part: 'rgb-led', x: 7.5, y: 33.8, label: 'RGB'},
      {part: 'transistor', x: 12.6, y: 33.8},
      {part: 'transistor', x: 17.8, y: 33.8},
      {part: 'bridge', x: 13.6, y: 42.7},
      {part: 'switch', x: 7.6, y: 48.8, label: 'BOOT'},
      {part: 'switch', x: 17.9, y: 48.8, label: 'RESET'}
    ]
  };
  const v4Pcb = {
    width: 27.94, height: 48.26, pitch: 2.54, firstPinY: 1.25,
    leftHeaderX: 1.24, rightHeaderX: 26.64, antennaOverhang: 6.04,
    extraSidePads: 5, // Exposed lands of the alternate WROVER footprint on each side.
    usb: [{x: 13.97, label: 'UART'}],
    components: [
      {part: 'regulator', x: 14.0, y: 29.1},
      {part: 'transistor', x: 21.5, y: 28.9},
      {part: 'transistor', x: 21.5, y: 36.8},
      {part: 'power-led', x: 6.2, y: 35.2, label: '5V'},
      {part: 'bridge', x: 14.0, y: 36.0},
      {part: 'switch', x: 6.0, y: 44.4, rotation: 90, label: 'EN'},
      {part: 'switch', x: 22.0, y: 44.4, rotation: 90, label: 'BOOT'}
    ]
  };

  function makeDevkit(board) {
    return {
      ...modules[board.module],
      ...board,
      kind: 'devkit',
      default: Object.fromEntries(Object.entries(board.connections)
        .filter(([, connection]) => connection.signal)
        .map(([pin, connection]) => [pin, connection.signal]))
    };
  }

  function makeS3Devkit(moduleId, variant) {
    return makeDevkit({
      module: moduleId,
      name: `ESP32-S3-DevKitC-1 v1.1 ${variant}`,
      short: `DevKitC-1 ${variant}`,
      layout: devkitLayout,
      pcb: s3Pcb,
      connections: devkitConnections,
      presentation: {diagramLabel: 'Top view · J1 / J3 · rev. 1.1', subnote: modules[moduleId].presentation.subnote}
    });
  }

  const boards = {
    ...Object.fromEntries(Object.entries(modules)
      .filter(([, profile]) => profile.kind === 'module')
      .map(([id, profile]) => [id, {...profile, module: id}])),
    'devkit-n8': makeS3Devkit('wroom-n8', 'N8'),
    'devkit-n16r8': makeS3Devkit('wroom-n16r8', 'N16R8'),
    'devkitc-v4-32d': makeDevkit({
      module: 'wroom-32d',
      name: 'ESP32-DevKitC V4 (ESP32-WROOM-32D)',
      short: 'DevKitC V4',
      pcb: v4Pcb,
      layout: {
        left: header('J2', ['3V3', 'EN', 36, 39, 34, 35, 32, 33, 25, 26, 27, 14, 12, 'GND', 13, 9, 10, 11, '5V'], {36: 'VP', 39: 'VN'}),
        right: header('J3', ['GND', 23, 22, 1, 3, 21, 'GND', 19, 18, 5, 17, 16, 4, 0, 2, 15, 8, 7, 6], {1: 'TX', 3: 'RX'}),
        bottom: []
      },
      connections: {
        0: {
          label: 'BOOT', description: 'BOOT pushbutton and automatic download circuit',
          signalCaveats: {ADC2_CH1: 'The auto-flash circuit prevents one-shot ADC reads on this pin.'}
        },
        1: uart0Tx,
        3: uart0Rx
      },
      presentation: {
        diagramLabel: 'Top view · J2 / J3 · V4',
        subnote: 'GPIO6–11 are wired to SPI flash. GPIO34, 35, 36 (VP) and 39 (VN) are input-only and require external resistors for pull-up or pull-down.'
      }
    }),
    'c3-supermini': makeDevkit({
      name: 'ESP32-C3 SuperMini', short: 'C3 SuperMini', chip: 'ESP32-C3', references: c3References,
      flash: '4 MB', psram: 'None', reserves: [],
      unexposed: [
        {pins: [11, 12, 13, 14, 15, 16, 17], reason: 'The flash supply and in-package flash bus are internal to this board.'},
        {pins: [18, 19], reason: 'USB D− and D+ connect directly to USB-C.'}
      ],
      // Component side with USB-C at the top. The schematic numbers H2 from the antenna end.
      layout: {
        left: header('H1', [5, 6, 7, 8, 9, 10, 20, 21], {20: 'RX', 21: 'TX'}),
        right: header('H2', [0, 1, 2, 3, 4, '3V3', 'GND', '5V']).reverse(),
        bottom: []
      },
      connections: {
        8: {label: 'LED', description: 'Active-low onboard blue LED', signal: 'USER_LED',
          signalCaveats: {USER_LED: 'Drive low to turn the blue LED on.'}},
        9: {label: 'BOOT', description: 'BOOT pushbutton to ground'}
      },
      pcb: {
        width: 18, height: 22.52, pitch: 2.54, firstPinY: 1.55, leftHeaderX: 1.38, rightHeaderX: 16.62,
        castellated: true, usb: [{x: 9, part: 'usb-c', top: true, overhang: 1.8}],
        components: [
          {part: 'mini-switch', x: 6.1, y: 8.8, label: 'BOOT', labelY: 2.5},
          {part: 'mini-switch', x: 11.7, y: 8.8, label: 'RST', labelY: 2.5},
          {part: 'power-led', x: 3.1, y: 5.3, rotation: 90},
          {part: 'blue-led', x: 13.15, y: 11.6},
          {part: 'transistor', x: 3.9, y: 12.9},
          {part: 'c3-qfn', x: 9.8, y: 14.6, rotation: 45},
          {part: 'crystal', x: 4.65, y: 17.7},
          {part: 'ceramic-antenna', x: 9, y: 21.1}
        ]
      },
      presentation: {
        diagramLabel: 'Component side · USB-C at top',
        subnote: 'GPIO8 drives the active-low blue LED. BOOT pulls GPIO9 low. USB Serial/JTAG uses GPIO18 (D−) and GPIO19 (D+) on the USB-C connector only.'
      }
    })
  };

  window.ESP32_PIN_DATA = {
    chips,
    modules,
    boards,
    sources: [...new Set(Object.values(boards).flatMap(board => Object.values(board.references)))]
  };
}());
