// Centralized mock company dataset.
// Mirrors the agreed SQLite schema so swapping this for API responses later
// requires no changes to components — only to the data-fetching layer.
//
// Schema:
//   id: number
//   cin: string              — 21-char Corporate Identification Number
//   name: string
//   previousName: string|null
//   state: string             — one of INDIAN_STATES (filters.js)
//   status: string             — one of COMPANY_STATUSES (filters.js)
//   incorporationDate: string  — ISO date (YYYY-MM-DD)
//   paidUpCapital: number      — INR

export const mockCompanies = 
[
  {
    "id": 1,
    "cin": "U63990MH2018PTC001020",
    "name": "Meridian Realty Private Limited",
    "previousName": null,
    "state": "Maharashtra",
    "status": "Active",
    "incorporationDate": "2018-12-01",
    "paidUpCapital": 1000000
  },
  {
    "id": 2,
    "cin": "U93110KA2014PTC001040",
    "name": "Summit Exports Private Limited",
    "previousName": null,
    "state": "Karnataka",
    "status": "Struck Off",
    "incorporationDate": "2014-08-09",
    "paidUpCapital": 25000000
  },
  {
    "id": 3,
    "cin": "U47190DL2005PTC001062",
    "name": "Kiran Exports Private Limited",
    "previousName": "Rangoli Trading Limited",
    "state": "Delhi",
    "status": "Active",
    "incorporationDate": "2005-01-11",
    "paidUpCapital": 100000
  },
  {
    "id": 4,
    "cin": "U46900GJ2007PTC001089",
    "name": "Veda Textiles Private Limited",
    "previousName": null,
    "state": "Gujarat",
    "status": "Inactive",
    "incorporationDate": "2007-01-07",
    "paidUpCapital": 50000000
  },
  {
    "id": 5,
    "cin": "U85300TN2002PTC001091",
    "name": "Vista Plastics Private Limited",
    "previousName": null,
    "state": "Tamil Nadu",
    "status": "Active",
    "incorporationDate": "2002-09-10",
    "paidUpCapital": 25000000
  },
  {
    "id": 6,
    "cin": "U85300TG2007PTC001119",
    "name": "Kiran Textiles Private Limited",
    "previousName": null,
    "state": "Telangana",
    "status": "Active",
    "incorporationDate": "2007-04-02",
    "paidUpCapital": 50000000
  },
  {
    "id": 7,
    "cin": "U62011WB2001PTC001136",
    "name": "Vikram Foods Private Limited",
    "previousName": null,
    "state": "West Bengal",
    "status": "Inactive",
    "incorporationDate": "2001-07-03",
    "paidUpCapital": 5000000
  },
  {
    "id": 8,
    "cin": "U63990HR2012PTC001170",
    "name": "Sapphire Minerals Private Limited",
    "previousName": null,
    "state": "Haryana",
    "status": "Under Liquidation",
    "incorporationDate": "2012-10-08",
    "paidUpCapital": 10000000
  },
  {
    "id": 9,
    "cin": "U63990RJ2006PLC001190",
    "name": "Fortuna Minerals Limited",
    "previousName": null,
    "state": "Rajasthan",
    "status": "Struck Off",
    "incorporationDate": "2006-11-29",
    "paidUpCapital": 10000000
  },
  {
    "id": 10,
    "cin": "U35106UP2020PLC001216",
    "name": "Dakshin Consultants Limited",
    "previousName": null,
    "state": "Uttar Pradesh",
    "status": "Active",
    "incorporationDate": "2020-11-02",
    "paidUpCapital": 1000000
  },
  {
    "id": 11,
    "cin": "U46900KL2002PTC001235",
    "name": "Blue Ridge Chemicals Private Limited",
    "previousName": null,
    "state": "Kerala",
    "status": "Active",
    "incorporationDate": "2002-12-20",
    "paidUpCapital": 1000000
  },
  {
    "id": 12,
    "cin": "U35106PB2000PTC001265",
    "name": "Novaris Logistics Private Limited",
    "previousName": null,
    "state": "Punjab",
    "status": "Amalgamated",
    "incorporationDate": "2000-11-07",
    "paidUpCapital": 5000000
  },
  {
    "id": 13,
    "cin": "U46900MP1999PTC001282",
    "name": "Quantum Engineering Private Limited",
    "previousName": null,
    "state": "Madhya Pradesh",
    "status": "Struck Off",
    "incorporationDate": "1999-01-15",
    "paidUpCapital": 5000000
  },
  {
    "id": 14,
    "cin": "U72200OR2016PTC001314",
    "name": "Brightwave Realty Private Limited",
    "previousName": null,
    "state": "Odisha",
    "status": "Under Liquidation",
    "incorporationDate": "2016-09-29",
    "paidUpCapital": 50000
  },
  {
    "id": 15,
    "cin": "U85300CH2005PTC001339",
    "name": "Sankalp Realty Private Limited",
    "previousName": null,
    "state": "Chandigarh",
    "status": "Dormant",
    "incorporationDate": "2005-09-14",
    "paidUpCapital": 500000
  },
  {
    "id": 16,
    "cin": "U62011AP2017PTC001341",
    "name": "Blue Ridge Motors Private Limited",
    "previousName": null,
    "state": "Andhra Pradesh",
    "status": "Active",
    "incorporationDate": "2017-11-09",
    "paidUpCapital": 100000
  },
  {
    "id": 17,
    "cin": "U10791MH2009PTC001368",
    "name": "Summit Retail Private Limited",
    "previousName": "Avantika Energy Private Limited",
    "state": "Maharashtra",
    "status": "Active",
    "incorporationDate": "2009-08-30",
    "paidUpCapital": 50000000
  },
  {
    "id": 18,
    "cin": "U93110KA2016PTC001374",
    "name": "Sterling Realty Private Limited",
    "previousName": "Orbit Constructions Limited",
    "state": "Karnataka",
    "status": "Active",
    "incorporationDate": "2016-05-16",
    "paidUpCapital": 2500000
  },
  {
    "id": 19,
    "cin": "U85300DL2020PTC001390",
    "name": "Ventura Infrastructure Private Limited",
    "previousName": null,
    "state": "Delhi",
    "status": "Inactive",
    "incorporationDate": "2020-12-19",
    "paidUpCapital": 10000000
  },
  {
    "id": 20,
    "cin": "U10791GJ2002PTC001398",
    "name": "Pioneer Enterprises Private Limited",
    "previousName": null,
    "state": "Gujarat",
    "status": "Active",
    "incorporationDate": "2002-03-19",
    "paidUpCapital": 5000000
  },
  {
    "id": 21,
    "cin": "U70200TN2023PTC001401",
    "name": "Suvidha Pharma Private Limited",
    "previousName": null,
    "state": "Tamil Nadu",
    "status": "Amalgamated",
    "incorporationDate": "2023-10-04",
    "paidUpCapital": 10000000
  },
  {
    "id": 22,
    "cin": "U63990TG2021PTC001408",
    "name": "Nimbus Plastics Private Limited",
    "previousName": "Shakti Finserv Limited",
    "state": "Telangana",
    "status": "Active",
    "incorporationDate": "2021-12-21",
    "paidUpCapital": 5000000
  },
  {
    "id": 23,
    "cin": "U70200WB2022PTC001436",
    "name": "Udaan Chemicals Private Limited",
    "previousName": null,
    "state": "West Bengal",
    "status": "Active",
    "incorporationDate": "2022-05-04",
    "paidUpCapital": 50000000
  },
  {
    "id": 24,
    "cin": "U63990HR2001PTC001470",
    "name": "Sankalp Agro Private Limited",
    "previousName": "Vikram Agro Private Limited",
    "state": "Haryana",
    "status": "Struck Off",
    "incorporationDate": "2001-08-18",
    "paidUpCapital": 50000000
  },
  {
    "id": 25,
    "cin": "U70200RJ1999PTC001489",
    "name": "Vayu Finserv Private Limited",
    "previousName": "Aarav Engineering Private Limited",
    "state": "Rajasthan",
    "status": "Active",
    "incorporationDate": "1999-01-10",
    "paidUpCapital": 25000000
  },
  {
    "id": 26,
    "cin": "U85300UP2020PLC001526",
    "name": "Udaan Infrastructure Limited",
    "previousName": null,
    "state": "Uttar Pradesh",
    "status": "Active",
    "incorporationDate": "2020-10-14",
    "paidUpCapital": 2500000
  },
  {
    "id": 27,
    "cin": "U85300KL2024PLC001527",
    "name": "Pioneer Systems Limited",
    "previousName": null,
    "state": "Kerala",
    "status": "Active",
    "incorporationDate": "2024-05-02",
    "paidUpCapital": 10000000
  },
  {
    "id": 28,
    "cin": "U35106PB2002PTC001533",
    "name": "Aarav Realty Private Limited",
    "previousName": null,
    "state": "Punjab",
    "status": "Active",
    "incorporationDate": "2002-06-02",
    "paidUpCapital": 250000
  },
  {
    "id": 29,
    "cin": "U35106MP2012PLC001554",
    "name": "Blue Ridge Infrastructure Limited",
    "previousName": null,
    "state": "Madhya Pradesh",
    "status": "Active",
    "incorporationDate": "2012-06-16",
    "paidUpCapital": 2500000
  },
  {
    "id": 30,
    "cin": "U93110OR2023PLC001588",
    "name": "Summit Trading Limited",
    "previousName": "Novaris Ventures Limited",
    "state": "Odisha",
    "status": "Struck Off",
    "incorporationDate": "2023-07-30",
    "paidUpCapital": 2500000
  },
  {
    "id": 31,
    "cin": "U35106CH1998PTC001611",
    "name": "Gokul Healthcare Private Limited",
    "previousName": null,
    "state": "Chandigarh",
    "status": "Amalgamated",
    "incorporationDate": "1998-09-07",
    "paidUpCapital": 5000000
  },
  {
    "id": 32,
    "cin": "U64990AP2022PTC001644",
    "name": "Marigold Engineering Private Limited",
    "previousName": null,
    "state": "Andhra Pradesh",
    "status": "Inactive",
    "incorporationDate": "2022-08-15",
    "paidUpCapital": 25000000
  },
  {
    "id": 33,
    "cin": "U47190MH2012PTC001652",
    "name": "Orbit Motors Private Limited",
    "previousName": "Ventura Electronics Private Limited",
    "state": "Maharashtra",
    "status": "Active",
    "incorporationDate": "2012-08-15",
    "paidUpCapital": 2500000
  },
  {
    "id": 34,
    "cin": "U64990KA2019PTC001655",
    "name": "Novaris Systems Private Limited",
    "previousName": null,
    "state": "Karnataka",
    "status": "Active",
    "incorporationDate": "2019-04-27",
    "paidUpCapital": 10000000
  },
  {
    "id": 35,
    "cin": "U72200DL2016PLC001689",
    "name": "Ventura Energy Limited",
    "previousName": null,
    "state": "Delhi",
    "status": "Active",
    "incorporationDate": "2016-04-08",
    "paidUpCapital": 25000000
  },
  {
    "id": 36,
    "cin": "U25910GJ2019PTC001692",
    "name": "Siddhi Motors Private Limited",
    "previousName": null,
    "state": "Gujarat",
    "status": "Active",
    "incorporationDate": "2019-01-08",
    "paidUpCapital": 100000000
  },
  {
    "id": 37,
    "cin": "U46900TN2024PLC001723",
    "name": "Sterling Solutions Limited",
    "previousName": null,
    "state": "Tamil Nadu",
    "status": "Inactive",
    "incorporationDate": "2024-11-08",
    "paidUpCapital": 25000000
  },
  {
    "id": 38,
    "cin": "U01119TG1997PTC001738",
    "name": "Veda Systems Private Limited",
    "previousName": null,
    "state": "Telangana",
    "status": "Under Liquidation",
    "incorporationDate": "1997-08-31",
    "paidUpCapital": 5000000
  },
  {
    "id": 39,
    "cin": "U62011WB2006PTC001751",
    "name": "Konark Trading Private Limited",
    "previousName": "Clarity Electronics Limited",
    "state": "West Bengal",
    "status": "Inactive",
    "incorporationDate": "2006-05-12",
    "paidUpCapital": 50000000
  },
  {
    "id": 40,
    "cin": "U46900HR2008PTC001757",
    "name": "Avantika Ventures Private Limited",
    "previousName": null,
    "state": "Haryana",
    "status": "Active",
    "incorporationDate": "2008-01-25",
    "paidUpCapital": 5000000
  },
  {
    "id": 41,
    "cin": "U47190RJ2016PTC001786",
    "name": "Anchor Chemicals Private Limited",
    "previousName": null,
    "state": "Rajasthan",
    "status": "Active",
    "incorporationDate": "2016-09-19",
    "paidUpCapital": 500000
  },
  {
    "id": 42,
    "cin": "U71100UP2003PTC001803",
    "name": "Ganga Realty Private Limited",
    "previousName": null,
    "state": "Uttar Pradesh",
    "status": "Active",
    "incorporationDate": "2003-05-23",
    "paidUpCapital": 25000000
  },
  {
    "id": 43,
    "cin": "U35106KL2021PTC001812",
    "name": "Marigold Foods Private Limited",
    "previousName": null,
    "state": "Kerala",
    "status": "Active",
    "incorporationDate": "2021-12-21",
    "paidUpCapital": 2500000
  },
  {
    "id": 44,
    "cin": "U93110PB1998PTC001824",
    "name": "Anchor Infrastructure Private Limited",
    "previousName": null,
    "state": "Punjab",
    "status": "Inactive",
    "incorporationDate": "1998-04-13",
    "paidUpCapital": 5000000
  },
  {
    "id": 45,
    "cin": "U64990MP2018PTC001850",
    "name": "Fortuna Minerals Private Limited",
    "previousName": null,
    "state": "Madhya Pradesh",
    "status": "Active",
    "incorporationDate": "2018-12-26",
    "paidUpCapital": 50000000
  },
  {
    "id": 46,
    "cin": "U01119OR1997PTC001885",
    "name": "Shakti Technologies Private Limited",
    "previousName": null,
    "state": "Odisha",
    "status": "Amalgamated",
    "incorporationDate": "1997-04-13",
    "paidUpCapital": 250000
  },
  {
    "id": 47,
    "cin": "U46900CH2010PTC001906",
    "name": "Fortuna Healthcare Private Limited",
    "previousName": null,
    "state": "Chandigarh",
    "status": "Inactive",
    "incorporationDate": "2010-03-13",
    "paidUpCapital": 50000
  },
  {
    "id": 48,
    "cin": "U70200AP2002PLC001918",
    "name": "Trident Solutions Limited",
    "previousName": "Kiran Healthcare Limited",
    "state": "Andhra Pradesh",
    "status": "Active",
    "incorporationDate": "2002-08-04",
    "paidUpCapital": 100000000
  }
]
;
