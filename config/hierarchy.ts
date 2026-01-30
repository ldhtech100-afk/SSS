import { SDM, SMO, VLE } from '@/lib/types';

const SHEET_URL = "https://docs.google.com/spreadsheets/d/179_3BEpwPIt1kSFgQYb5SzdxkmNYVQpsyFNFN38_l-E/export?format=csv";

// Helper to generate dummy VLEs
const generateVLEs = (smoId: string, count: number): VLE[] => {
  return Array.from({ length: count }).map((_, i) => {
    const id = `${smoId}-vle-${i + 1}`;
    // Generate a pseudo-random mobile number based on ID to be deterministic
    const mobileSuffix = (10000000 + parseInt(smoId.split('-')[1] || '0') * 100 + i).toString().slice(-8);
    return {
      id: `98${mobileSuffix}`, // ID is mobile
      name: `VLE User ${i + 1} (${smoId})`,
      mobile: `98${mobileSuffix}`,
      smoId: smoId,
    };
  });
};

const RAW_HIERARCHY = [
  {
    sdmName: "JAGRAON",
    smos: ["Dr gurbinder", "Dr. Aman Sharma", "Dr. Harwinder"]
  },
  {
    sdmName: "WEST",
    smos: ["Dr Kawaljeet", "Dr. Bindu", "Dr. Ramninder"]
  },
  {
    sdmName: "RAIKOT",
    smos: ["Dr. Mandeep", "Dr. Neelam", "Dr. Davinder"]
  },
  {
    sdmName: "PAYAL",
    smos: ["Dr. Harbinder", "Dr. Harwinder"]
  },
  {
    sdmName: "EAST",
    smos: ["Dr. Rohit", "Dr. Harbinder", "Dr. Ramesh", "Dr. Rupinder Singh Gill", "Dr. Savita"]
  },
  {
    sdmName: "SAMRALA",
    smos: ["Dr. Jasdev", "Dr. Lakhwinder Singh"]
  },
  {
    sdmName: "KHANNA",
    smos: ["Dr. M S Bhasin", "Dr. Sudip Sidhu"]
  }
];

let smoCounter = 0;

export const HIERARCHY: SDM[] = RAW_HIERARCHY.map((sdm) => {
  const sdmId = sdm.sdmName.toLowerCase().replace(/\s+/g, '-');
  
  const smos: SMO[] = sdm.smos.map((smoName) => {
    smoCounter++;
    const smoId = `smo-${smoCounter}`;
    const vles = generateVLEs(smoId, 5); // Generate 5 dummy VLEs per SMO

    return {
      id: smoId,
      name: smoName,
      sdmId: sdmId,
      sheetUrl: SHEET_URL,
      vles: vles
    };
  });

  return {
    id: sdmId,
    name: sdm.sdmName,
    smos: smos
  };
});

// Helper to get all VLEs flattened
export const getAllVLEs = (): VLE[] => {
  return HIERARCHY.flatMap(sdm => sdm.smos.flatMap(smo => smo.vles));
};

export const getAllSMOs = (): SMO[] => {
  return HIERARCHY.flatMap(sdm => sdm.smos);
};

export const getSDM = (id: string): SDM | undefined => {
  return HIERARCHY.find(s => s.id === id);
};

export const getSMO = (id: string): SMO | undefined => {
  const allSmos = getAllSMOs();
  return allSmos.find(s => s.id === id);
};
